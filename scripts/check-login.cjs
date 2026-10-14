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
    const visitor = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await visitor.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.getByRole('group', { name: 'Choose your role' }).waitFor();
    assert.equal(await page.locator('form, input').count(), 0, 'Sign-in fields appear only after selection');
    assert.equal(await page.locator('.login-role-option').count(), 4);
    const initialLayout = await page.locator('.login-layout').boundingBox();
    await page.evaluate(() => {
      window.loginAnimations = [];
      document.addEventListener('animationstart', event => {
        if (event.target.classList.contains('login-step')) window.loginAnimations.push(event.animationName);
      });
    });
    for (const label of ['Class Representative', 'Faculty', 'Dean', 'Laboratory Personnel']) {
      await page.getByRole('button', { name: label, exact: true }).click();
      await page.getByLabel('Account ID', { exact: true }).waitFor();
      await page.waitForFunction(() => document.activeElement?.id === 'account-id');
      assert.equal(await page.locator('.login-selected-role').innerText(), label);
      const selectedLayout = await page.locator('.login-layout').boundingBox();
      assert.ok(Math.abs(initialLayout.height - selectedLayout.height) <= 1, 'Desktop panel stays stable during role selection');
      await page.getByLabel('Account ID', { exact: true }).fill('discarded-account');
      await page.getByLabel('Password', { exact: true }).fill('discarded-password');
      await page.getByRole('button', { name: 'Show password', exact: true }).click();
      await page.getByRole('button', { name: 'Forgot password?', exact: true }).click();
      await page.getByRole('button', { name: 'Change role', exact: true }).click();
      await page.getByRole('group', { name: 'Choose your role' }).waitFor();
      assert.equal(await page.locator('input').count(), 0, 'Returning to choices unmounts credentials');
      await page.waitForFunction(expected => document.activeElement?.getAttribute('aria-label') === expected, label);
    }
    const animations = await page.evaluate(() => window.loginAnimations);
    assert.ok(animations.includes('login-fade-out') && animations.includes('login-fade-in'), 'Selection and back both fade');

    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Choices fit ${width}px`);
      await page.screenshot({ path: path.join(out, `role-choices-${width}.png`), fullPage: true, animations: 'disabled' });
      for (const label of ['Class Representative', 'Faculty', 'Dean', 'Laboratory Personnel']) {
        await page.getByRole('button', { name: label, exact: true }).click();
        await page.getByLabel('Account ID', { exact: true }).waitFor();
        assert.equal(await page.getByLabel('Account ID', { exact: true }).inputValue(), '', 'Role change clears previous ID');
        assert.equal(await page.getByLabel('Password', { exact: true }).inputValue(), '', 'Role change clears previous password');
        assert.equal(await page.getByLabel('Password', { exact: true }).getAttribute('type'), 'password');
        assert.equal(await page.locator('.form-notice').innerText(), '', 'Role change clears notices');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${label} form fits ${width}px`);
        if (label === 'Faculty') await page.screenshot({ path: path.join(out, `sign-in-${width}.png`), fullPage: true, animations: 'disabled' });
        await page.getByRole('button', { name: 'Change role', exact: true }).click();
        await page.getByRole('group', { name: 'Choose your role' }).waitFor();
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Faculty', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.getByLabel('Account ID', { exact: true }).waitFor();
    assert.equal(await page.locator('.login-step').evaluate(element => getComputedStyle(element).animationName), 'none');
    await page.getByRole('button', { name: 'Change role', exact: true }).click();
    await page.getByRole('group', { name: 'Choose your role' }).waitFor();
    assert.equal(await page.locator('.login-step').evaluate(element => getComputedStyle(element).animationName), 'none');
    await visitor.close();
    console.log('PASS: four role choices, fade in/out, back navigation, cleared credentials, keyboard focus, reduced motion, and 320–1440px layouts.');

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
      await login.getByLabel('Account ID', { exact: true }).fill(accountId);
      await login.getByLabel('Password', { exact: true }).fill(password + 'incorrect');
      await login.getByRole('button', { name: 'Sign In', exact: true }).click();
      await login.getByText('Incorrect Account ID or password.', { exact: true }).waitFor();
      await login.getByLabel('Password', { exact: true }).fill(password);
      await login.getByRole('button', { name: 'Sign In', exact: true }).click();
      await login.waitForURL(base + '/dashboard/' + destination);
      await login.locator('main h1').waitFor();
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
    await login.getByLabel('Account ID', { exact: true }).fill(demoCheckAccounts.dean[0]);
    await login.getByLabel('Password', { exact: true }).fill(demoCheckAccounts.dean[1]);
    await login.getByRole('button', { name: 'Sign In', exact: true }).click();
    await login.getByText('This account does not match the selected role. Choose the correct role and try again.', { exact: true }).waitFor();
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
