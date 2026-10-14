const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { demoCheckAccounts, browserLaunchOptions } = require('./demo-check-config.cjs');
const root = path.resolve(__dirname, '..');
const port = Number(process.env.LOGIN_PORT || 3220);
const base = (process.env.LOGIN_URL || `http://localhost:${port}`).replace(/\/$/, '');
const out = path.join(root, 'artifacts/login');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const roles = [
  ['classrep', 'Class Representative', 'classrep', 'classrep'],
  ['faculty', 'Faculty', 'faculty', 'faculty'],
  ['dean', 'Dean', 'dean', 'dean'],
  ['headlab', 'Laboratory Personnel', 'laboratory', 'head-laboratory/overview'],
  ['physics', 'Laboratory Personnel', 'laboratory', 'physics-laboratory'],
  ['circuits', 'Laboratory Personnel', 'laboratory', 'circuits-laboratory'],
];
const sessionRoles = { physics: 'physics-staff', circuits: 'circuits-staff' };

async function waitForChoices(page) {
  await page.getByRole('group', { name: 'Choose your role' }).waitFor();
  await page.waitForFunction(() => {
    const step = document.querySelector('.login-step');
    return step && !step.inert && getComputedStyle(step).animationName === 'none';
  });
}

async function checkErrorPlacement(page) {
  const alert = page.locator('.login-card').getByRole('alert');
  assert.equal(await alert.evaluate(element => getComputedStyle(element).color), 'rgb(180, 35, 24)', 'Sign-in error is red');
  const errorBounds = await alert.boundingBox();
  const fieldBounds = await page.locator('label[for="account-id"]').boundingBox();
  assert.ok(errorBounds.y + errorBounds.height <= fieldBounds.y, 'Sign-in error sits above Account ID');
  assert.equal(await page.locator('.welcome p, form > .form-notice').count(), 0, 'Instruction captions and bottom notices are removed');
}

(async () => {
  let server, browser;
  const errors = [];
  try {
    if (!process.env.LOGIN_URL) {
      const probe = net.createServer();
      await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(port, 'localhost', resolve); });
      await new Promise(resolve => probe.close(resolve));
      server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', String(port), '-H', 'localhost'], { cwd: root, stdio: 'ignore', windowsHide: true });
    }
    for (let attempt = 0; ; attempt++) {
      try { if ((await fetch(base, { signal: AbortSignal.timeout(2000) })).ok) break; } catch {}
      if (attempt === 100) throw new Error('Login regression server unavailable.');
      await pause(100);
    }
    fs.mkdirSync(out, { recursive: true });
    browser = await chromium.launch(browserLaunchOptions);
    const visitor = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    const page = await visitor.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await waitForChoices(page);
    assert.equal(await page.locator('form, input').count(), 0, 'Sign-in fields appear only after selection');
    assert.equal(await page.locator('.login-role-option').count(), 4);
    assert.equal(await page.locator('.welcome p').count(), 0, 'Role chooser has no instructional caption');
    const initialLayout = await page.locator('.login-layout').boundingBox();
    await page.evaluate(() => {
      window.loginAnimations = [];
      const active = new WeakMap();
      document.addEventListener('animationstart', event => {
        if (!event.target.classList.contains('login-step')) return;
        const trace = { name: event.animationName, start: performance.now(), hasForm: !!event.target.querySelector('form'), samples: [] };
        window.loginAnimations.push(trace);
        active.set(event.target, trace);
        const sample = () => {
          trace.samples.push(Number(getComputedStyle(event.target).opacity));
          if (!trace.end && event.target.isConnected) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      document.addEventListener('animationend', event => {
        const trace = active.get(event.target);
        if (trace) { trace.end = performance.now(); trace.duration = trace.end - trace.start; }
      });
    });
    for (const label of ['Class Representative', 'Faculty', 'Dean', 'Laboratory Personnel']) {
      await page.getByRole('button', { name: label, exact: true }).click();
      await page.getByLabel('Account ID', { exact: true }).waitFor();
      await page.waitForFunction(() => document.activeElement?.id === 'account-id');
      assert.equal(await page.locator('.login-selected-role').innerText(), label);
      const selectedLayout = await page.locator('.login-layout').boundingBox();
      assert.ok(Math.abs(initialLayout.height - selectedLayout.height) <= 1, `Desktop panel stays stable during role selection (${initialLayout.height}px / ${selectedLayout.height}px)`);
      await page.getByLabel('Account ID', { exact: true }).fill('discarded-account');
      await page.getByLabel('Password', { exact: true }).fill('discarded-password');
      await page.getByRole('button', { name: 'Show password', exact: true }).click();
      await page.getByRole('button', { name: 'Forgot password?', exact: true }).click();
      await page.getByRole('button', { name: 'Change role', exact: true }).click();
      await waitForChoices(page);
      assert.equal(await page.locator('input').count(), 0, 'Returning to choices unmounts credentials');
      await page.waitForFunction(expected => document.activeElement?.getAttribute('aria-label') === expected, label);
    }
    const animations = await page.evaluate(() => window.loginAnimations);
    assert.equal(animations.length, 16, 'Every role selection and return completes both fades');
    for (const trace of animations) {
      const outgoing = trace.name === 'login-fade-out';
      assert.ok(trace.duration >= (outgoing ? 300 : 360), 'Fade is visible long enough to be smooth');
      assert.ok(trace.duration < 1000, 'Fade finishes without relying on recovery');
      assert.ok(trace.samples.filter(opacity => opacity > 0.1 && opacity < 0.9).length >= 5, 'Fade paints multiple intermediate opacity frames');
      assert.ok(outgoing ? trace.samples[0] > trace.samples.at(-1) : trace.samples[0] < trace.samples.at(-1), 'Opacity moves in the correct direction');
    }
    fs.writeFileSync(path.join(out, 'fade-report.json'), JSON.stringify(animations, null, 2));

    await page.getByRole('button', { name: 'Faculty', exact: true }).click();
    await page.waitForFunction(() => document.activeElement?.id === 'account-id');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.getByText('Please enter your Account ID.', { exact: true }).waitFor();
    await checkErrorPlacement(page);
    await page.getByLabel('Account ID', { exact: true }).fill('unfilled-password');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.getByText('Please enter your password.', { exact: true }).waitFor();
    await checkErrorPlacement(page);
    await page.getByRole('button', { name: 'Change role', exact: true }).click();
    await waitForChoices(page);

    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Choices fit ${width}px`);
      await page.screenshot({ path: path.join(out, `role-choices-${width}.png`), fullPage: true, animations: 'disabled' });
      for (const label of ['Class Representative', 'Faculty', 'Dean', 'Laboratory Personnel']) {
        await page.getByRole('button', { name: label, exact: true }).click();
        await page.getByLabel('Account ID', { exact: true }).waitFor();
        await page.waitForFunction(() => document.activeElement?.id === 'account-id');
        assert.equal(await page.getByLabel('Account ID', { exact: true }).inputValue(), '', 'Role change clears previous ID');
        assert.equal(await page.getByLabel('Password', { exact: true }).inputValue(), '', 'Role change clears previous password');
        assert.equal(await page.getByLabel('Password', { exact: true }).getAttribute('type'), 'password');
        assert.equal(await page.locator('.form-notice').innerText(), '', 'Role change clears notices');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${label} form fits ${width}px`);
        if (label === 'Faculty') await page.screenshot({ path: path.join(out, `sign-in-${width}.png`), fullPage: true, animations: 'disabled' });
        await page.getByRole('button', { name: 'Change role', exact: true }).click();
        await waitForChoices(page);
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Faculty', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.getByLabel('Account ID', { exact: true }).waitFor();
    await page.waitForFunction(() => document.activeElement?.id === 'account-id');
    assert.equal(await page.locator('.login-selected-role').innerText(), 'Faculty', 'Keyboard selection chooses the focused role');
    assert.equal(await page.locator('.login-step').evaluate(element => getComputedStyle(element).animationName), 'none');
    await page.getByRole('button', { name: 'Change role', exact: true }).click();
    await waitForChoices(page);
    assert.equal(await page.locator('.login-step').evaluate(element => getComputedStyle(element).animationName), 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // Changing the accessibility setting during a fade must not leave the UI inert.
    await page.getByRole('button', { name: 'Faculty', exact: true }).click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.activeElement?.id === 'account-id');
    await page.getByRole('button', { name: 'Change role', exact: true }).click();
    await waitForChoices(page);
    await visitor.close();
    console.log('PASS: painted intermediate opacity frames in both fade directions, animation completion, red errors above Account ID, no instruction captions, keyboard focus, changing reduced-motion preferences, and 320–1440px layouts.');

    for (const [key, label, loginRole, destination] of roles) {
      const [accountId, password] = demoCheckAccounts[key];
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      const login = await context.newPage();
      login.on('pageerror', error => errors.push(error.message));
      for (const invalid of ['headlab', 'admin', null, ['faculty']]) {
        const response = await context.request.post(base + '/api/demo/login', { data: { accountId, password, loginRole: invalid } });
        assert.equal(response.status(), 400, 'Invalid role selection rejected');
        assert.equal(response.headers()['set-cookie'], undefined);
      }
      const mismatch = loginRole === 'faculty' ? 'laboratory' : 'faculty';
      const mismatched = await context.request.post(base + '/api/demo/login', { data: { accountId, password, loginRole: mismatch } });
      assert.equal(mismatched.status(), 401, 'Valid credentials cannot sign in under another selection');
      assert.equal(mismatched.headers()['set-cookie'], undefined);
      assert.equal((await context.request.get(base + '/api/demo/session')).status(), 401);
      await login.goto(base);
      await login.getByRole('button', { name: label, exact: true }).click();
      await login.waitForFunction(() => document.activeElement?.id === 'account-id');
      await login.getByLabel('Account ID', { exact: true }).fill(accountId);
      await login.getByLabel('Password', { exact: true }).fill(password + 'incorrect');
      await login.getByRole('button', { name: 'Sign In', exact: true }).click();
      await login.getByText('Incorrect Account ID or password.', { exact: true }).waitFor();
      await checkErrorPlacement(login);
      await login.getByLabel('Password', { exact: true }).fill(password);
      await login.getByRole('button', { name: 'Sign In', exact: true }).click();
      await login.waitForURL(base + '/dashboard/' + destination);
      await login.locator('main h1, main h2').first().waitFor();
      const user = (await (await context.request.get(base + '/api/demo/session')).json()).user;
      assert.equal(user.role, sessionRoles[key] || key, 'Server uses the authenticated role');
      const prefix = '/dashboard/' + destination.split('/')[0];
      const links = await login.locator('.admin-sidebar nav a, .lab-sidebar nav a').evaluateAll(elements => elements.map(link => new URL(link.href).pathname));
      assert.ok(links.length > 0 && links.every(href => href.startsWith(prefix + '/') || href === prefix), 'Role-only sidebar');
      const cookie = (await context.cookies()).find(value => value.name === 'somada_demo_session');
      assert.ok(cookie, 'Authenticated session cookie exists');
      assert.equal((await context.request.post(base + '/api/demo/login', { data: { accountId, password, loginRole: mismatch } })).status(), 401);
      assert.equal((await context.cookies()).find(value => value.name === cookie.name)?.value, cookie.value, 'Mismatched selection preserves the existing session');
      assert.equal((await context.request.get(base + '/api/demo/session')).status(), 200);
      await login.getByRole('button', { name: 'Log out', exact: true }).click();
      await login.waitForURL(base + '/');
      await login.getByRole('group', { name: 'Choose your role' }).waitFor();
      assert.equal((await context.request.get(base + '/api/demo/session')).status(), 401, 'Logout returns to choices and revokes the session');
      await context.close();
      console.log(`PASS: ${key} selected-role login, incorrect-password/mismatched-role rejection, dedicated dashboard, and session preservation.`);
    }
    // Check the browser also surfaces a wrong-role error without redirecting.
    const wrong = await browser.newContext();
    const login = await wrong.newPage();
    await login.goto(base);
    await login.getByRole('button', { name: 'Faculty', exact: true }).click();
    await login.waitForFunction(() => document.activeElement?.id === 'account-id');
    await login.getByLabel('Account ID', { exact: true }).fill(demoCheckAccounts.dean[0]);
    await login.getByLabel('Password', { exact: true }).fill(demoCheckAccounts.dean[1]);
    await login.getByRole('button', { name: 'Sign In', exact: true }).click();
    await login.getByText('This account does not match the selected role. Choose the correct role and try again.', { exact: true }).waitFor();
    await checkErrorPlacement(login);
    for (const width of [320, 390, 1440]) {
      await login.setViewportSize({ width, height: 1000 });
      await checkErrorPlacement(login);
      assert.equal(await login.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Error text fits the viewport');
      await login.screenshot({ path: path.join(out, `sign-in-error-${width}.png`), fullPage: true, mask: [login.locator('input')], maskColor: '#e7edf5' });
    }
    assert.equal(new URL(login.url()).pathname, '/');
    assert.equal((await wrong.request.get(base + '/api/demo/session')).status(), 401);
    await wrong.close();
    assert.deepEqual(errors, [], 'No browser runtime errors');
    console.log('PASS: six account roles through all four choices; selection never grants permissions.');
  } finally {
    if (browser) await browser.close();
    server?.kill();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
