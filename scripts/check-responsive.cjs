/*
 * Run after npm run build with the installed Node runtime:
 * .runtime/node-v24.21.0-win-x64/node.exe scripts/check-responsive.cjs
 * PLAYWRIGHT_MODULE and BROWSER_EXECUTABLE may point to existing installations.
 * RESPONSIVE_URL uses an already running server; otherwise an isolated production
 * server starts on RESPONSIVE_PORT (3216 by default). Only demo sessions are created.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const {demoCheckAccounts,browserLaunchOptions}=require('./demo-check-config.cjs');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'artifacts/responsive');
const port = process.env.RESPONSIVE_PORT || '3216';
const base = process.env.RESPONSIVE_URL || `http://localhost:${port}`;
const viewports = [320, 390, 600, 768, 800, 801, 860, 861, 1024, 1101, 1440].map(width => ({ width, height: 1000 }));
viewports.push({ width: 768, height: 390 }, { width: 1024, height: 600 });
const accounts = {
  headlab: [...demoCheckAccounts.headlab, 'head-laboratory', ['overview', 'account-management', 'schedule-management', 'inventory-overview', 'daily-tasks', 'waste-disposal', 'notifications', 'reservation-requests', 'borrowing-returns', 'clearance-management', 'physics-logs', 'circuits-logs', 'profile']],
  faculty: [...demoCheckAccounts.faculty, 'faculty', ['', 'service-request', 'request-review', 'schedule', 'borrowing-slips', 'profile']],
  classrep: [...demoCheckAccounts.classrep, 'classrep', ['', 'service-request', 'my-reservations', 'schedule', 'borrowing-slips', 'profile']],
  dean: [...demoCheckAccounts.dean, 'dean', ['', 'request-review', 'decision-history', 'profile']],
  physics: [...demoCheckAccounts.physics, 'physics-laboratory', ['', 'manage-inventory', 'borrowing-slip-records', 'laboratory-records', 'profile']],
  circuits: [...demoCheckAccounts.circuits, 'circuits-laboratory', ['', 'manage-inventory', 'reservation-requests', 'waste-disposal', 'profile']],
};

fs.mkdirSync(out, { recursive: true });
const report = { base, viewports, screens: [], navigation: [], stress: [], errors: [], failures: [] };
function check(condition, message, detail) {
  if (!condition) {
    report.failures.push({ message, ...(detail ? { detail } : {}) });
    console.error(`FAIL: ${message}${detail ? `\n${JSON.stringify(detail, null, 2)}` : ''}`);
  }
}
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

// Inspect the actual painted bounds, accounting for ancestor clipping. A table may
// scroll within its own container, but the container must still fit the page.
async function inspectLayout(page) {
  return page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const identify = element => {
      const classes = typeof element.className === 'string' ? element.className.trim().split(/\s+/).filter(Boolean) : [];
      return `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${classes.slice(0, 3).map(value => `.${value}`).join('')}`;
    };
    const visible = element => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0 && rect.width > 1 && rect.height > 1 && element.getClientRects().length > 0;
    };
    const inScrollingTable = element => {
      for (let ancestor = element.parentElement; ancestor && ancestor !== document.body; ancestor = ancestor.parentElement) {
        if (/^(auto|scroll)$/.test(getComputedStyle(ancestor).overflowX) && ancestor.querySelector('table, [role="table"]')) return true;
      }
      return false;
    };
    const paintedBounds = element => {
      const rect = element.getBoundingClientRect();
      let left = rect.left;
      let right = rect.right;
      for (let ancestor = element.parentElement; ancestor && ancestor !== document.body && ancestor !== document.documentElement; ancestor = ancestor.parentElement) {
        if (/^(hidden|clip|auto|scroll)$/.test(getComputedStyle(ancestor).overflowX)) {
          const clip = ancestor.getBoundingClientRect();
          left = Math.max(left, clip.left);
          right = Math.min(right, clip.right);
        }
      }
      return { left, right };
    };
    const offenders = [];
    const clippedText = [];
    const scrollingTables = [];
    for (const element of document.body.querySelectorAll('*')) {
      if (!visible(element) || element.closest('svg') || inScrollingTable(element)) continue;
      const style = getComputedStyle(element);
      const bounds = paintedBounds(element);
      if (bounds.right > bounds.left && (bounds.left < -1 || bounds.right > viewportWidth + 1)) {
        offenders.push({ element: identify(element), left: Math.round(bounds.left * 10) / 10, right: Math.round(bounds.right * 10) / 10, text: element.textContent.trim().replace(/\s+/g, ' ').slice(0, 100) });
      }
      if (element.querySelector('table, [role="table"]') && /^(auto|scroll)$/.test(style.overflowX) && element.scrollWidth > element.clientWidth + 1) {
        scrollingTables.push({ element: identify(element), width: element.clientWidth, scrollWidth: element.scrollWidth });
      }
      const textElement = /^(H[1-6]|P|SPAN|STRONG|A|BUTTON|LABEL|DT|DD)$/.test(element.tagName);
      if (textElement && element.scrollWidth > element.clientWidth + 2 && element.clientWidth > 0 && style.textOverflow !== 'ellipsis' && !/^(auto|scroll)$/.test(style.overflowX) && !element.querySelector('table')) {
        clippedText.push({ element: identify(element), width: element.clientWidth, scrollWidth: element.scrollWidth, text: element.textContent.trim().replace(/\s+/g, ' ').slice(0, 100) });
      }
    }
    const header = document.querySelector('.admin-topbar, .lab-topbar');
    const heading = document.querySelector('.account-page-heading, .lab-page-heading');
    const main = document.querySelector('main');
    const title = main?.querySelector('h1, h2');
    return {
      viewportWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      offenders,
      clippedText,
      scrollingTables,
      headerBottom: header?.getBoundingClientRect().bottom ?? null,
      headingTop: (heading || title)?.getBoundingClientRect().top ?? null,
      titleSize: title ? parseFloat(getComputedStyle(title).fontSize) : null,
      titleTag: title?.tagName ?? null,
      contentWidth: main?.getBoundingClientRect().width ?? null,
      mainLabel: main?.getAttribute('aria-label') ?? null,
      outerIntroductions: main?.querySelectorAll(':scope > .proto-heading, :scope > .account-page-heading, :scope > .lab-page-heading, :scope > .request-page-heading').length ?? 0,
      footerCount: main?.querySelectorAll('footer').length ?? 0,
      outsideTitles: main?.classList.contains('login-page') ? [] : [...(main?.querySelectorAll('h1') ?? [])].filter(element => !element.closest('.account-panel, .lab-panel, .request-laboratory-panel')).map(element => element.textContent.trim()),
      refreshActions: [...(main?.querySelectorAll('button') ?? [])].filter(button => /^Refresh(?: Data| Requests| blocks)?$/.test(button.textContent.trim())).map(button => {
        const panel = button.closest('.account-panel, .lab-panel, .request-availability-panel');
        const action = button.getBoundingClientRect(), bounds = panel?.getBoundingClientRect();
        return { label: button.textContent.trim(), visible: visible(button), insidePanel: !!panel, visibleContainer: !!panel && parseFloat(getComputedStyle(panel).borderTopWidth) > 0, fits: !!bounds && action.left >= bounds.left && action.right <= bounds.right && action.top >= bounds.top && action.bottom <= bounds.bottom };
      }),
      menuVisible: (() => {
        const button = document.querySelector('button[aria-label="Open navigation"]');
        return button ? visible(button) : false;
      })(),
    };
  });
}

async function waitForPage(page) {
  await page.locator('main h1, main h2, main .account-panel').first().waitFor();
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(150);
}

async function captureScreen(page, role, section, viewport) {
  await page.setViewportSize(viewport);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(80);
  const layout = await inspectLayout(page);
  const label = `${role}/${section || 'home'} ${viewport.width}x${viewport.height}`;
  report.screens.push({ role, section: section || 'home', ...viewport, ...layout });
  check(layout.documentWidth <= layout.viewportWidth + 1 && layout.bodyWidth <= layout.viewportWidth + 1, `${label}: no horizontal page scrolling`, layout.offenders.slice(0, 12));
  check(layout.offenders.length === 0, `${label}: content remains inside the viewport`, layout.offenders.slice(0, 12));
  check(layout.clippedText.length === 0, `${label}: text does not spill out of its layout box`, layout.clippedText.slice(0, 12));
  check(layout.outerIntroductions === 0 && layout.footerCount === 0, `${label}: no duplicate outer introductions or footers`);
  check(layout.outsideTitles.length === 0, `${label}: section titles are inside their content panels`, layout.outsideTitles);
  if (layout.headerBottom !== null && layout.headingTop !== null) {
    check(layout.headingTop >= layout.headerBottom - 1, `${label}: page heading starts below navigation`, { headerBottom: layout.headerBottom, headingTop: layout.headingTop });
  }
  if (layout.titleSize !== null) check(layout.titleSize >= (layout.titleTag === 'H1' ? 22 : 14) && layout.titleSize <= 44, `${label}: heading stays readable`, { titleSize: layout.titleSize });
  else check(Boolean(layout.mainLabel), `${label}: content without a heading has an accessible name`);
  for (const action of layout.refreshActions) check(action.visible && action.insidePanel && action.visibleContainer && action.fits, `${label}: ${action.label} is visible inside its container`, action);
  const isHome = section === '' || section === 'overview';
  if ((isHome && [320, 390, 768, 1101, 1440].includes(viewport.width) && viewport.height === 1000) || (section === 'account-management' && [320, 768].includes(viewport.width) && viewport.height === 1000) || (section === 'borrowing-slips' && [390, 1440].includes(viewport.width)) || (section === 'service-request' && viewport.width === 390) || (section === 'login' && [320, 390, 768, 1440].includes(viewport.width)) || viewport.height === 390 && isHome) {
    await page.screenshot({ path: path.join(out, `${role}-${section || 'home'}-${viewport.width}x${viewport.height}.png`), fullPage: true });
  }
}

async function checkNavigation(page, role, homePath, viewport) {
  await page.goto(`${base}${homePath}`);
  await page.setViewportSize(viewport);
  await waitForPage(page);
  const label = `${role} menu ${viewport.width}x${viewport.height}`;
  const trigger = page.locator('button[aria-label="Open navigation"]');
  const drawer = page.locator('dialog.admin-mobile-nav, dialog.lab-mobile-nav');
  check(await trigger.isVisible(), `${label}: mobile trigger is visible`);
  if (!await trigger.isVisible()) return;
  check(await trigger.getAttribute('aria-expanded') === 'false', `${label}: closed trigger exposes aria-expanded=false`);

  async function open() {
    await trigger.click();
    await drawer.waitFor({ state: 'visible' });
    await drawer.evaluate(async element => {
      await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => {})));
    });
    check(await trigger.getAttribute('aria-expanded') === 'true', `${label}: open trigger exposes aria-expanded=true`);
    const state = await drawer.evaluate(element => ({
      modal: element.matches(':modal'),
      left: element.getBoundingClientRect().left,
      right: element.getBoundingClientRect().right,
      bottom: element.getBoundingClientRect().bottom,
      height: innerHeight,
      focusInside: element.contains(document.activeElement),
      htmlOverflow: getComputedStyle(document.documentElement).overflowY,
      bodyOverflow: getComputedStyle(document.body).overflowY,
    }));
    check(state.modal, `${label}: navigation is modal above the page`);
    check(state.focusInside, `${label}: focus enters the navigation`);
    check(state.left >= -1 && state.right <= viewport.width + 1 && state.bottom <= viewport.height + 1, `${label}: navigation fits the viewport`, state);
    // Wheel the uncovered backdrop, not the independently scrollable drawer.
    const position = await page.evaluate(() => scrollY);
    await page.mouse.move(viewport.width - 3, Math.min(viewport.height - 3, 200));
    await page.mouse.wheel(0, 420);
    await page.waitForTimeout(100);
    check(await page.evaluate(() => scrollY) === position, `${label}: background does not scroll while navigation is open`, state);
  }
  async function closed(reason, restoreFocus = true) {
    await drawer.waitFor({ state: 'hidden' });
    await page.waitForTimeout(30);
    check(await trigger.getAttribute('aria-expanded') === 'false', `${label}: ${reason} resets aria-expanded`);
    check(!await drawer.evaluate(element => element.open), `${label}: ${reason} closes the dialog`);
    if (restoreFocus) check(await trigger.evaluate(element => element === document.activeElement), `${label}: ${reason} restores trigger focus`);
    const locked = await page.evaluate(() => [document.body, document.documentElement].some(element => /^(hidden|clip)$/.test(getComputedStyle(element).overflowY)));
    check(!locked, `${label}: ${reason} restores background scrolling`);
  }

  await open();
  await page.screenshot({ path: path.join(out, `${role}-navigation-${viewport.width}x${viewport.height}.png`) });
  // A native dialog can hand focus to browser chrome at a tab boundary; page
  // controls must remain inert and the next tab must return to the drawer.
  await page.keyboard.press('Shift+Tab');
  const keyboardState = await drawer.evaluate(element => ({
    inNavigation: element.contains(document.activeElement),
    inBrowserChrome: document.activeElement === document.body,
    activeElement: document.activeElement?.tagName,
    activeLabel: document.activeElement?.getAttribute('aria-label'),
  }));
  check(keyboardState.inNavigation || keyboardState.inBrowserChrome, `${label}: keyboard cannot focus background controls`, keyboardState);
  await page.keyboard.press('Tab');
  check(await drawer.evaluate(element => element.contains(document.activeElement)), `${label}: tab returns focus to navigation`);
  const interiorPoint = await drawer.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const points = [
      { x: rect.right - 0.5, y: rect.top + 70 },
      { x: rect.left + 0.5, y: rect.top + 70 },
      { x: rect.left + 10, y: rect.bottom - 1 },
    ];
    return points.find(point => document.elementFromPoint(point.x, point.y) === element);
  });
  check(Boolean(interiorPoint), `${label}: an interior drawer edge can be clicked`);
  if (interiorPoint) {
    await page.mouse.click(interiorPoint.x, interiorPoint.y);
    check(await drawer.evaluate(element => element.open), `${label}: clicking inside drawer padding keeps navigation open`);
  }
  const branding = await drawer.evaluate(element => {
    const brand = element.querySelector('.admin-brand img, .lab-brand img');
    const close = element.querySelector('button[aria-label="Close navigation"]');
    return { brandTop: brand?.getBoundingClientRect().top, closeBottom: close?.getBoundingClientRect().bottom };
  });
  check(branding.brandTop >= branding.closeBottom - 1, `${label}: close control does not overlap branding`, branding);
  await drawer.getByRole('button', { name: 'Close navigation', exact: true }).click();
  await closed('close button');

  await open();
  await page.keyboard.press('Escape');
  await closed('Escape');

  await open();
  await page.mouse.click(viewport.width - 3, Math.min(viewport.height - 3, 120));
  await closed('backdrop click');

  await open();
  // Select by href to avoid coupling the test to role-specific label copy.
  const currentPath = new URL(page.url()).pathname;
  const links = await drawer.locator('nav a').evaluateAll(elements => elements.map(element => ({ href: element.getAttribute('href'), text: element.textContent })));
  const destination = (viewport.height < 500 ? links.toReversed() : links).find(item => item.href && item.href !== currentPath);
  assert.ok(destination, `${label}: navigation has another destination`);
  const destinationLink = drawer.locator(`nav a[href="${destination.href}"]`);
  if (viewport.height < 500) {
    await destinationLink.scrollIntoViewIfNeeded();
    const bounds = await destinationLink.boundingBox();
    check(bounds.y >= 0 && bounds.y + bounds.height <= viewport.height + 1, `${label}: final navigation link is reachable on a short screen`, bounds);
  }
  await destinationLink.click();
  await page.waitForURL(url => url.pathname === destination.href);
  await closed('navigation link', false);
  await waitForPage(page);
  const afterNavigation = await inspectLayout(page);
  check(afterNavigation.documentWidth <= afterNavigation.viewportWidth + 1, `${label}: navigation destination fits`);

  await open();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await closed('desktop resize', false);
  check(!await trigger.isVisible(), `${label}: desktop resize hides mobile trigger`);
  await page.setViewportSize(viewport);
  check(await trigger.getAttribute('aria-expanded') === 'false', `${label}: returning to mobile keeps navigation closed`);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open();
  const animationCount = await drawer.evaluate(element => element.getAnimations().length);
  check(animationCount === 0, `${label}: reduced motion disables drawer animation`, { animationCount });
  await page.keyboard.press('Escape');
  await closed('reduced-motion Escape');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  report.navigation.push({ role, ...viewport, checked: ['open', 'focus', 'background scroll', 'close', 'Escape', 'backdrop', 'link', 'desktop resize'] });
}

async function checkPaginationStress(page) {
  await page.setViewportSize({ width: 320, height: 900 });
  const pagination = page.locator('.account-pagination nav').first();
  assert.equal(await pagination.count(), 1, 'Account pagination exists for the stress check');
  await pagination.evaluate(element => {
    const next = element.lastElementChild;
    for (const text of ['4', '5', '…', '20']) {
      const item = document.createElement('span');
      item.className = 'account-page-item';
      const control = document.createElement(text === '…' ? 'span' : 'button');
      control.textContent = text;
      if (text === '…') control.className = 'account-page-ellipsis';
      else { control.type = 'button'; control.setAttribute('aria-label', `Stress page ${text}`); }
      item.append(control);
      element.insertBefore(item, next);
    }
  });
  const layout = await inspectLayout(page);
  const controls = await pagination.locator('button').evaluateAll(elements => elements.map(element => ({ text: element.textContent, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height })));
  check(layout.documentWidth <= 321 && layout.offenders.length === 0, '320px pagination with extra page controls wraps inside the page', layout.offenders);
  check(controls.every(control => control.width >= 40 && control.height >= 40), 'Wrapped pagination preserves useful touch targets', controls);
  report.stress.push({ scenario: '320px account pagination with extra DOM-only page controls', layout, controls });
  await page.screenshot({ path: path.join(out, 'headlab-account-pagination-stress-320.png'), fullPage: true });
}

(async () => {
  let server;
  let browser;
  try {
    if (!process.env.RESPONSIVE_URL) {
      try { await fetch(base, { signal: AbortSignal.timeout(800) }); throw new Error(`Port ${port} is already in use. Choose RESPONSIVE_PORT or specify RESPONSIVE_URL.`); }
      catch (error) { if (error.message.includes('already in use')) throw error; }
      server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', port, '-H', 'localhost'], { cwd: root, stdio: 'ignore', windowsHide: true });
      server.on('error', error => report.errors.push(`Server: ${error.message}`));
    }
    for (let attempt = 0; attempt < 120; attempt++) {
      try { if ((await fetch(base, { signal: AbortSignal.timeout(1500) })).ok) break; } catch {}
      if (attempt === 119) throw new Error('Responsive test server unavailable. Run npm run build first.');
      await pause(250);
    }
    browser = await chromium.launch(browserLaunchOptions);
    const anonymous = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const login = await anonymous.newPage();
    login.on('pageerror', error => report.errors.push(`login: ${error.message}`));
    await login.goto(base);
    await waitForPage(login);
    for (const viewport of viewports) await captureScreen(login, 'anonymous', 'login', viewport);
    await anonymous.close();

    for (const [role, [accountId, password, workspace, sections]] of Object.entries(accounts)) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      const response = await context.request.post(`${base}/api/demo/login`, { data: { accountId, password } });
      assert.equal(response.status(), 200, `${role} login`);
      const page = await context.newPage();
      page.on('pageerror', error => report.errors.push(`${role}: ${error.message}`));
      for (const section of sections) {
        const url = `${base}/dashboard/${workspace}${section ? `/${section}` : ''}`;
        const result = await page.goto(url);
        assert.equal(result.status(), 200, `${role}/${section || 'home'} loads`);
        await waitForPage(page);
        for (const viewport of viewports) await captureScreen(page, role, section, viewport);
        if (role === 'headlab' && section === 'account-management') await checkPaginationStress(page);
      }
      const homePath = `/dashboard/${workspace}${role === 'headlab' ? '/overview' : ''}`;
      for (const viewport of [{ width: 390, height: 900 }, { width: 768, height: 390 }]) {
        try { await checkNavigation(page, role, homePath, viewport); }
        catch (error) { check(false, `${role} navigation ${viewport.width}x${viewport.height}: ${error.message}`); }
      }
      await context.close();
      console.log(`Checked ${role}: ${sections.length} routes, ${viewports.length} viewports, portrait and landscape navigation.`);
    }
    check(report.errors.length === 0, 'No browser runtime errors', report.errors);
    console.log(`${report.failures.length ? 'FAIL' : 'PASS'}: ${report.screens.length} responsive screens and ${report.navigation.length} mobile navigation scenarios. Report and screenshots: artifacts/responsive.`);
    if (report.failures.length) process.exitCode = 1;
  } catch (error) {
    report.errors.push(error.stack || error.message);
    console.error(error);
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
    await browser?.close();
    server?.kill();
  }
})();
