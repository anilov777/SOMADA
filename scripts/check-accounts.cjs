const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { demoCheckAccounts, browserLaunchOptions } = require('./demo-check-config.cjs');
const root = path.resolve(__dirname, '..');
const base = (process.env.ACCOUNTS_URL || 'http://localhost:3219').replace(/\/$/, '');
const runTag = Date.now().toString(36);
const studentIdBase = 9000000 + Date.now() % 900000;
const accountPath = '/dashboard/head-laboratory/account-management';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const server = process.env.ACCOUNTS_URL ? null : spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', '3219', '-H', 'localhost'], { cwd: root, stdio: 'ignore', windowsHide: true });
  let browser, head;
  const createdIds = [];
  try {
    for (let attempt = 0; ; attempt++) {
      try { if ((await fetch(base)).ok) break; } catch {}
      if (attempt === 100) throw new Error('Account regression server unavailable.');
      await pause(100);
    }
    browser = await chromium.launch(browserLaunchOptions);
    head = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await head.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.getByRole('button', { name: 'Laboratory Personnel', exact: true }).click();
    await page.waitForFunction(() => document.activeElement?.id === 'account-id');
    await page.getByLabel('Account ID', { exact: true }).fill(demoCheckAccounts.headlab[0]);
    await page.getByLabel('Password', { exact: true }).fill(demoCheckAccounts.headlab[1]);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL(base + '/dashboard/head-laboratory/overview');
    await page.getByRole('link', { name: 'Account Management', exact: true }).click();
    await page.getByRole('button', { name: 'Create Faculty Account', exact: true }).waitFor();
    assert.equal(await page.getByRole('link', { name: 'Faculty Management', exact: true }).count(), 0);
    assert.equal(await page.getByRole('link', { name: 'Class Representative Management', exact: true }).count(), 0);
    assert.equal(await page.getByText(/Education that/).count(), 0);
    assert.equal(await page.locator('main footer, .proto-footnote, .staff-demo-note, .lab-preview-note').count(), 0);
    const initial = await (await head.request.get(base + '/api/demo/accounts')).json();
    const template = initial.accounts.find(row => row.role === 'faculty' && row.status === 'active');
    const passwords = new Set();

    for (let index = 0; index < 4; index++) {
      // Reload after API deactivation so the next form uses current account status.
      await page.goto(base + accountPath);
      const role = index < 2 ? 'faculty' : 'classrep';
      const label = role === 'faculty' ? 'Faculty' : 'Class Representative';
      const email = `account.check.${runTag}.${index}@${role === 'faculty' ? 'nu-fairview.edu.ph' : 'student.nu-fairview.edu.ph'}`;
      const accountId = role === 'faculty' ? email : `2026-${studentIdBase + index}`;
      await page.getByRole('tab', { name: role === 'faculty' ? 'Faculty Accounts' : 'Class Representative Accounts', exact: true }).click();
      await page.getByRole('button', { name: `Create ${label} Account`, exact: true }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('First Name').fill('Account');
      await dialog.getByLabel('Last Name').fill(`Check ${index}`);
      await dialog.getByLabel(role === 'faculty' ? 'NU Fairview Email' : 'Student Email').fill(email);
      await dialog.getByLabel('Contact Number').fill('09171234567');
      if (role === 'faculty') {
        await dialog.getByLabel('Department / Program').selectOption(template.department);
        await dialog.getByLabel('Assigned Laboratory').selectOption(template.laboratory);
        await dialog.locator('.account-section-picker summary').click();
        await dialog.getByRole('checkbox', { name: template.assignedSections[0], exact: true }).check();
      } else {
        const latest = await (await head.request.get(base + '/api/demo/accounts')).json();
        const assignment = latest.classes.find(row => latest.accounts.some(member => member.id === row.facultyId && member.status === 'active') && !latest.accounts.some(member => member.role === 'classrep' && member.section === row.section && member.status === 'active'));
        assert.ok(assignment, 'Available class assignment for creation');
        await dialog.locator('#account-student-id').fill(accountId);
        await dialog.locator('#account-section').selectOption(assignment.section);
        await dialog.getByLabel('Designated Faculty').selectOption(assignment.facultyId);
        await dialog.getByLabel('Existing Subject / Class Assignment').selectOption(assignment.id);
      }
      const responsePromise = page.waitForResponse(response => response.url() === base + '/api/demo/accounts' && response.request().method() === 'POST');
      await dialog.getByRole('button', { name: `Create ${label} Account`, exact: true }).click();
      const response = await responsePromise;
      assert.equal(response.status(), 200, `${label} creation succeeds`);
      const created = await response.json();
      createdIds.push(created.account.id);
      await dialog.waitFor({ state: 'hidden' });
      await page.getByRole('heading', { name: `${label} account created`, exact: true }).waitFor();
      const password = await page.getByLabel('Generated password', { exact: true }).inputValue();
      assert.equal(await page.getByLabel('Sign-in ID', { exact: true }).inputValue(), accountId);
      assert.equal(password, created.credential.password, 'Displayed password matches the created account');
      assert.ok(password.length >= 20, 'Generated password length');
      assert.ok(!passwords.has(password), 'Every account receives a different password');
      passwords.add(password);
      await page.getByRole('button', { name: 'Copy login details', exact: true }).click();
      await page.getByText('Login details copied.', { exact: true }).waitFor();
      const clipboard = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(clipboard.includes(accountId) && clipboard.includes(password), 'Copied credential matches');
      await page.evaluate(() => navigator.clipboard.writeText(''));
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${label} credential card fits ${width}`);
        if (index === 0 && (width === 390 || width === 1440)) {
          const out = path.join(root, 'artifacts/accounts');
          fs.mkdirSync(out, { recursive: true });
          await page.screenshot({ path: path.join(out, `generated-credentials-${width}.png`), fullPage: true, animations: 'disabled', mask: [page.locator('.account-credentials-fields')] });
        }
      }
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.getByRole('button', { name: 'Dismiss login details', exact: true }).click();
      assert.equal(await page.getByLabel('Generated password', { exact: true }).count(), 0);
      const stored = await (await head.request.get(base + '/api/demo/accounts')).json();
      assert.ok(!JSON.stringify(stored).includes(password), 'Account list does not reveal generated passwords');
      assert.ok(!JSON.stringify(stored).includes('passwordHash'), 'Account list does not reveal hashes');

      const user = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      const login = await user.newPage();
      login.on('pageerror', error => errors.push(error.message));
      assert.equal((await user.request.post(base + '/api/demo/login', { data: { accountId, password: password + 'wrong' } })).status(), 401, 'Incorrect generated password rejected');
      await login.goto(base);
      await login.getByRole('button', { name: label, exact: true }).click();
      await login.waitForFunction(() => document.activeElement?.id === 'account-id');
      await login.getByLabel('Account ID', { exact: true }).fill(accountId);
      await login.getByLabel('Password', { exact: true }).fill(password);
      await login.getByRole('button', { name: 'Sign In', exact: true }).click();
      await login.waitForURL(base + '/dashboard/' + role);
      await login.locator('main h1, main h2').first().waitFor();
      const session = await (await user.request.get(base + '/api/demo/session')).json();
      assert.equal(session.user.role, role);
      assert.equal(session.user.principalId, created.account.id);
      const sidebarLinks = await login.locator('.lab-sidebar nav a').evaluateAll(links => links.map(link => new URL(link.href).pathname));
      assert.ok(sidebarLinks.length >= 4 && sidebarLinks.every(href => href.startsWith('/dashboard/' + role)), 'Only the account role appears in the sidebar');
      assert.equal(await login.getByRole('link', { name: 'Account Management', exact: true }).count(), 0);
      assert.equal(await login.getByRole('link', { name: role === 'faculty' ? 'My Reservation' : 'Request Review', exact: true }).count(), 0);
      for (const route of ['accounts', 'inventory', 'staff']) assert.equal((await user.request.get(base + '/api/demo/' + route)).status(), 403, `${role} blocked from ${route}`);
      assert.equal((await user.request.post(base + '/api/demo/accounts', { data: { account: created.account } })).status(), 403);
      for (const target of ['head-laboratory/account-management', role === 'faculty' ? 'classrep' : 'faculty', 'dean', 'physics-laboratory', 'circuits-laboratory']) {
        await login.goto(base + '/dashboard/' + target);
        await login.waitForURL(base + '/dashboard/' + role);
        assert.equal(await login.getByRole('link', { name: 'Account Management', exact: true }).count(), 0, 'Direct URL cannot expose admin UI');
      }
      await head.request.post(base + '/api/demo/accounts', { data: { account: { ...created.account, notes: 'Verify edit preserves generated password.' } } });
      assert.equal((await user.request.post(base + '/api/demo/login', { data: { accountId, password } })).status(), 200, 'Existing password works after edit');
      await head.request.post(base + '/api/demo/accounts', { data: { account: { ...created.account, status: 'inactive' } } });
      assert.equal((await user.request.get(base + '/api/demo/session')).status(), 401, 'Inactive account loses its session');
      assert.equal((await user.request.post(base + '/api/demo/login', { data: { accountId, password } })).status(), 401, 'Inactive account cannot sign in');
      await user.close();
      console.log(`PASS: ${label} account ${role === 'faculty' ? index + 1 : index - 1} created in UI, credential copied, generated-password login, role-only interface, direct URL/API isolation, edit and deactivation.`);
    }
    for (const id of createdIds) assert.equal((await head.request.post(base + '/api/demo/accounts', { data: { action: 'delete', id } })).status(), 200);
    createdIds.length = 0;
    for (const alias of ['faculty-management', 'classrep-management']) {
      await page.goto(base + '/dashboard/head-laboratory/' + alias);
      await page.waitForURL(base + accountPath);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.locator('.workspace-page-transition').evaluate(element => getComputedStyle(element).animationName), 'none');
    await page.getByRole('tab', { name: 'Class Representative Accounts', exact: true }).click();
    assert.equal(await page.getByRole('tabpanel').evaluate(element => getComputedStyle(element).animationName), 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await page.locator('.workspace-page-transition').evaluate(element => getComputedStyle(element).animationName), 'workspace-enter');
    const transition = await page.locator('.workspace-page-transition').elementHandle();
    await page.getByRole('link', { name: 'Waste Disposal', exact: true }).click();
    await page.waitForURL(base + '/dashboard/head-laboratory/waste-disposal');
    assert.equal(await transition.evaluate(element => element.isConnected), false, 'Page transition remounts after sidebar navigation');
    await page.getByRole('link', { name: 'Account Management', exact: true }).click();
    await page.waitForURL(base + accountPath);
    await page.getByRole('button', { name: 'Create Faculty Account', exact: true }).waitFor();
    const out = path.join(root, 'artifacts/accounts');
    fs.mkdirSync(out, { recursive: true });
    await page.screenshot({ path: path.join(out, 'account-management-desktop.png'), fullPage: true, animations: 'disabled' });
    assert.deepEqual(errors, [], 'No browser runtime errors');
    console.log('PASS: two Faculty and two Class Representative accounts, no password leakage, legacy redirects, page transitions and reduced-motion support.');
  } finally {
    // Remote checks clean up only the accounts created by this run, even on failure.
    if (head) for (const id of createdIds) { try { await head.request.post(base + '/api/demo/accounts', { data: { action: 'delete', id } }); } catch {} }
    if (browser) await browser.close();
    server?.kill();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
