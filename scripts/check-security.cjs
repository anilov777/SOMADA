const assert = require('node:assert/strict');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { demoCheckAccounts, browserLaunchOptions } = require('./demo-check-config.cjs');
const root = path.resolve(__dirname, '..');
const port = Number(process.env.SECURITY_PORT || 3217);
const base = `http://localhost:${port}`;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function checkPort() {
  const probe = net.createServer();
  await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(port, 'localhost', resolve); });
  await new Promise(resolve => probe.close(resolve));
}

(async () => {
  await checkPort();
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', String(port), '-H', 'localhost'], { cwd: root, stdio: 'ignore', windowsHide: true });
  let browser;
  try {
    for (let attempt = 0; ; attempt++) {
      try { if ((await fetch(base)).ok) break; } catch {}
      if (attempt === 100) throw new Error('Isolated regression server unavailable.');
      await pause(100);
    }
    browser = await chromium.launch(browserLaunchOptions);
    const contexts = {};
    async function call(context, method, route, payload, status = 200, headers) {
      const response = await context.request.fetch(base + route, { method, ...(payload === undefined ? {} : { data: payload }), headers });
      assert.equal(response.status(), status, `${method} ${route}: ${await response.text()}`);
      assert.equal(response.headers()['cache-control'], 'no-store', `${route} must not cache authenticated responses`);
      return response.json();
    }
    const anonymous = await browser.newContext();
    for (const route of ['accounts', 'catalog', 'operations', 'inventory', 'staff', 'requests', 'schedule', 'session']) {
      const result = await call(anonymous, 'GET', '/api/demo/' + route, undefined, 401);
      assert.equal(result.accounts, undefined);
    }
    for (const [role, [accountId, password]] of Object.entries(demoCheckAccounts)) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      contexts[role] = context;
      await call(context, 'POST', '/api/demo/login', { accountId, password });
    }
    const head = contexts.headlab, rep = contexts.classrep;
    const accountData = await call(head, 'GET', '/api/demo/accounts');
    const template = accountData.accounts.find(row => row.role === 'faculty');
    const { id: ignoredId, ...newFaculty } = template;
    const before = JSON.stringify(accountData.accounts);
    for (const email of ['headlab@nu-fairview.edu.ph', ' HEADLAB@NU-FAIRVIEW.EDU.PH ', 'dean@nu-fairview.edu.ph', 'faculty@nu-fairview.edu.ph', 'physics@nu-fairview.edu.ph', 'circuits@nu-fairview.edu.ph']) {
      await call(head, 'POST', '/api/demo/accounts', { account: { ...newFaculty, email } }, 400);
    }
    assert.equal(JSON.stringify((await call(head, 'GET', '/api/demo/accounts')).accounts), before, 'Reserved login failures preserve all accounts');
    const seededRepresentative = accountData.accounts.find(row => row.id === 'demo-classrep-1');
    await call(head, 'POST', '/api/demo/accounts', { account: seededRepresentative });
    await call(rep, 'GET', '/api/demo/session');
    const created = await call(head, 'POST', '/api/demo/accounts', { account: { ...newFaculty, email: 'cleanup.identity@nu-fairview.edu.ph', firstName: 'Cleanup', lastName: 'Identity', status: 'active' } });
    const managed = await browser.newContext();
    await call(managed, 'POST', '/api/demo/login', created.credential);
    let session = (await call(managed, 'GET', '/api/demo/session')).user;
    assert.equal(session.role, 'faculty');
    assert.equal(session.principalId, created.account.id);
    await call(managed, 'GET', '/api/demo/accounts', undefined, 403);
    await call(head, 'POST', '/api/demo/accounts', { account: { ...created.account, email: 'headlab@nu-fairview.edu.ph' } }, 400);
    const initial = await call(head, 'GET', '/api/demo/operations');
    const timetable = (await call(head, 'GET', '/api/demo/schedule')).blocks;
    function freeSchedule(roomId) {
      const date = '2026-04-18';
      const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
      const time = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
      for (let start = 7 * 60; start < 21 * 60; start += 20) {
        if (!timetable.some(block => block.roomId === roomId && block.weekday === weekday && start < block.end && start + 20 > block.start)) return { date, startTime: time(start), endTime: time(start + 20) };
      }
      throw new Error('No isolated regression slot available.');
    }
    const facultySnapshot = initial.requests.find(row => row.requester.role === 'faculty').snapshot;
    const ownedBlock = timetable.find(block => block.assignedClassId === facultySnapshot.schedule.classId);
    const clock = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    await call(head, 'PATCH', '/api/demo/schedule/' + encodeURIComponent(ownedBlock.id), { ...ownedBlock, startTime: clock(ownedBlock.start), endTime: clock(ownedBlock.end), faculty: created.account.fullName, section: created.account.assignedSections[0] });
    const draft = { ...facultySnapshot, items: [], schedule: { ...facultySnapshot.schedule, ...freeSchedule(facultySnapshot.schedule.roomId) } };
    const submitted = await call(managed, 'POST', '/api/demo/requests', draft, 201);
    assert.equal(submitted.request.requester.principalId, created.account.id);
    const renamed = { ...created.account, email: 'cleanup.renamed@nu-fairview.edu.ph' };
    await call(head, 'POST', '/api/demo/accounts', { account: renamed });
    session = (await call(managed, 'GET', '/api/demo/session')).user;
    assert.equal(session.principalId, created.account.id);
    assert.equal(session.accountId, renamed.email);
    assert.ok((await call(managed, 'GET', '/api/demo/requests')).requests.some(row => row.reference === submitted.request.reference), 'History stays with the immutable account');
    const reused = await call(head, 'POST', '/api/demo/accounts', { account: { ...newFaculty, email: created.account.email, firstName: 'Cleanup', lastName: 'Other', status: 'active' } });
    const other = await browser.newContext();
    await call(other, 'POST', '/api/demo/login', reused.credential);
    assert.ok(!(await call(other, 'GET', '/api/demo/requests')).requests.some(row => row.reference === submitted.request.reference), 'Reusing a login cannot transfer history');
    await call(managed, 'POST', `/api/demo/requests/${submitted.request.reference}/change`, { action: 'cancel' });
    await call(head, 'POST', '/api/demo/accounts', { account: { ...renamed, status: 'inactive' } });
    await call(managed, 'GET', '/api/demo/session', undefined, 401);
    await call(managed, 'POST', '/api/demo/login', { ...created.credential, accountId: renamed.email }, 401);
    await call(head, 'POST', '/api/demo/accounts', { action: 'delete', id: created.account.id });
    await call(head, 'POST', '/api/demo/accounts', { action: 'delete', id: reused.account.id });
    await call(head, 'PATCH', '/api/demo/schedule/' + encodeURIComponent(ownedBlock.id), { ...ownedBlock, startTime: clock(ownedBlock.start), endTime: clock(ownedBlock.end) });

    const operationsBefore = await call(head, 'GET', '/api/demo/operations');
    await call(head, 'POST', '/api/demo/operations', { action: 'task', laboratory: 'circuits', activity: 'Impossible date', date: '2026-02-31' }, 400);
    assert.equal(Object.hasOwn(operationsBefore, 'tasks'), false);
    assert.deepEqual(await call(head, 'GET', '/api/demo/operations'), operationsBefore);
    await call(head, 'POST', '/api/demo/operations', { action: 'task', laboratory: 'circuits', activity: 'Cross-origin', date: '2026-03-10' }, 403, { origin: 'https://unrelated.example' });
    await call(head, 'POST', '/api/demo/operations', { action: 'task', laboratory: 'circuits', activity: 'Cross-site', date: '2026-03-10' }, 403, { 'sec-fetch-site': 'cross-site' });
    const oscilloscope = operationsBefore.inventory.find(row => row.catalogId === 'oscilloscope');
    await call(head, 'PATCH', '/api/demo/inventory/' + oscilloscope.id, { ...oscilloscope, stock: 2 });
    assert.equal((await call(rep, 'GET', '/api/demo/catalog')).catalog.find(row => row.id === 'oscilloscope').stock, 2);
    const repSnapshot = operationsBefore.requests.find(row => row.reference === 'PROTOTYPE-FACULTY-REVIEW').snapshot;
    const repDraft = { ...repSnapshot, approver: 'FACULTY', schedule: { ...repSnapshot.schedule, ...freeSchedule(repSnapshot.schedule.roomId) } };
    const stockRequest = await call(rep, 'POST', '/api/demo/requests', { ...repDraft, items: [{ rowId: 1, catalogId: 'oscilloscope', kind: 'Equipment', name: 'Oscilloscope', quantity: 2 }] }, 201);
    await call(rep, 'POST', `/api/demo/requests/${stockRequest.request.reference}/change`, { action: 'cancel' });
    await call(rep, 'POST', '/api/demo/requests', { ...repDraft, items: [{ rowId: 1, kind: 'Equipment', name: 'Breadboard', quantity: 999 }] }, 400);
    const breadboard = operationsBefore.inventory.find(row => row.catalogId === 'breadboard');
    await call(rep, 'POST', '/api/demo/requests', { ...repDraft, items: [{ rowId: 1, catalogId: 'breadboard', kind: 'Equipment', name: 'Breadboard', quantity: breadboard.stock }, { rowId: 2, kind: 'Equipment', name: ' breadboard ', quantity: 1 }] }, 400);

    const ongoing = operationsBefore.slips.find(row => row.status === 'Ongoing');
    const outcomes = ongoing.items.map((item, index) => ({ ...item, returned: index === 0 ? item.issued - 1 : item.kind === 'Equipment' ? item.issued : 0, broken: index === 0 ? 1 : 0, lost: 0, consumed: index > 0 && item.kind === 'Material' ? item.issued : 0 }));
    await call(contexts.circuits, 'POST', '/api/demo/operations', { action: 'return', id: ongoing.id, items: outcomes });
    const item = outcomes[0];
    await call(head, 'POST', '/api/demo/operations', { action: 'disposal', laboratory: 'circuits', inventoryId: item.inventoryId, quantity: 1, reason: `[${ongoing.id}] free text is not a source`, hazardous: false, confirmedUnrepairable: true });
    await call(head, 'POST', '/api/demo/operations', { action: 'disposal', laboratory: 'circuits', inventoryId: item.inventoryId, slipId: ongoing.id, quantity: 1, reason: 'Recorded broken board', hazardous: false, confirmedUnrepairable: true });
    await call(head, 'POST', '/api/demo/operations', { action: 'disposal', laboratory: 'circuits', inventoryId: item.inventoryId, slipId: ongoing.id, quantity: 1, reason: 'Duplicate', hazardous: false, confirmedUnrepairable: true }, 400);
    assert.ok((await call(head, 'GET', '/api/demo/operations')).disposals.some(row => row.slipId === ongoing.id));
    await call(head, 'POST', '/api/demo/operations', { action: 'clearance', slipId: ongoing.id, inventoryId: item.inventoryId, reason: 'Broken', studentId: ongoing.students[0].studentId, notes: 'Assignment visibility regression' });
    assert.ok((await call(rep, 'GET', '/api/demo/operations')).clearances.some(row => row.slipId === ongoing.id));

    const page = await head.newPage();
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/dashboard/head-laboratory/notifications');
    await page.getByRole('button', { name: 'Refresh Data', exact: true }).waitFor();
    await page.locator('.proto-mini-list li').first().waitFor();
    await page.getByRole('searchbox').fill('query-that-matches-no-event');
    await page.getByRole('heading', { name: 'No recent activity' }).waitFor();
    assert.equal(await page.locator('.proto-mini-list li').count(), 0);
    await page.goto(base + '/dashboard/head-laboratory/circuits-logs');
    const usage = page.getByRole('tab', { name: 'Usage', exact: true });
    await usage.focus(); await usage.press('ArrowRight');
    assert.equal(await page.getByRole('tab', { name: 'Broken', exact: true }).getAttribute('aria-selected'), 'true');
    await page.getByRole('tab', { name: 'Broken', exact: true }).press('End');
    assert.equal(await page.getByRole('tab', { name: 'Consumed', exact: true }).getAttribute('tabindex'), '0');
    assert.equal(await page.getByRole('tabpanel').getAttribute('aria-labelledby'), 'log-tab-Consumed');
    await page.goto(base + '/dashboard/head-laboratory/account-management');
    await page.getByRole('button', { name: 'Edit ' + template.fullName, exact: true }).click();
    await page.route('**/api/demo/accounts', async route => { if (route.request().method() === 'POST') { await pause(350); await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'Regression save failure' }) }); } else await route.continue(); });
    await page.getByRole('button', { name: 'Save Changes', exact: true }).click();
    await page.getByRole('dialog').press('Escape');
    await page.getByRole('alert').filter({ hasText: 'Regression save failure' }).waitFor();
    assert.equal(await page.getByRole('dialog').isVisible(), true, 'Busy dialog keeps failed-save feedback visible');
    assert.deepEqual(errors, [], 'No browser runtime errors');
    console.log('PASS: reserved identities, immutable ownership, role isolation, no-store responses, mutation origins, live stock, alias budgets, disposal sources, removed actions, assignment visibility, notification filters, keyboard tabs, and save-error dialogs.');
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
