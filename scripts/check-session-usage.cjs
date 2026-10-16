const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { demoCheckAccounts, browserLaunchOptions } = require('./demo-check-config.cjs');
const base = 'http://localhost:3240';
(async () => {
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', '3240', '-H', 'localhost'], { cwd: path.resolve(__dirname, '..'), stdio: 'ignore', windowsHide: true });
  let browser;
  try {
    for (let attempt = 0; ; attempt++) { try { if ((await fetch(base)).ok) break; } catch {} if (attempt === 100) throw Error('Test server unavailable.'); await new Promise(resolve => setTimeout(resolve, 100)); }
    browser = await chromium.launch(browserLaunchOptions);
    const contexts = {};
    for (const [role, [accountId, password]] of Object.entries(demoCheckAccounts)) { const context = await browser.newContext(); assert.equal((await context.request.post(base + '/api/demo/login', { data: { accountId, password } })).status(), 200); contexts[role] = context; }
    const call = async (role, method, route, data, status = 200) => { const response = await contexts[role].request.fetch(base + route, { method, ...(data === undefined ? {} : { data }) }); assert.equal(response.status(), status, await response.text()); return response.json(); };
    const read = role => call(role, 'GET', '/api/demo/operations');
    const mutate = (role, data, status) => call(role, 'POST', '/api/demo/operations', data, status);
    const { classes } = await call('faculty', 'GET', '/api/demo/schedule');
    const clock = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    for (const laboratory of ['physics', 'circuits']) {
      const subject = classes.find(row => row.laboratory === laboratory); assert.ok(subject);
      const { request } = await call('faculty', 'POST', '/api/demo/requests', { laboratory, activityType: 'LABORATORY_ACTIVITY', scheduleType: 'ON_SCHEDULE', schedule: { classId: subject.id, roomId: subject.roomId, requestFor: 'ONE_TIME', date: '2026-04-29', startTime: clock(subject.start), endTime: clock(subject.end) }, items: [], notes: 'Room-only completion regression' }, 201);
      assert.equal(request.status, 'Approved');
      const before = await read('headlab');
      await mutate(laboratory === 'physics' ? 'circuits' : 'physics', { action: 'complete-session', reference: request.reference }, 400);
      await mutate('faculty', { action: 'complete-session', reference: request.reference }, 403);
      await mutate(laboratory, { action: 'issue', reference: request.reference, items: [], students: [{ name: 'Test Student', studentId: '2024-1900999' }] }, 400);
      assert.deepEqual(await read('headlab'), before, 'Rejected actions preserve all records');
      const page = await contexts[laboratory].newPage();
      await page.goto(base + `/dashboard/${laboratory}-laboratory/reservation-requests`);
      const row = page.locator('tr').filter({ hasText: request.reference });
      assert.equal(await row.getByRole('button', { name: 'Issue Items', exact: true }).count(), 0);
      await row.getByRole('button', { name: 'Complete Session', exact: true }).click();
      await page.getByRole('dialog').getByRole('checkbox').check();
      await page.getByRole('button', { name: 'Confirm Completion', exact: true }).click();
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      const after = await read('headlab');
      assert.equal(after.requests.find(row => row.reference === request.reference).status, 'Completed');
      assert.deepEqual(after.inventory, before.inventory, 'Room-only use does not change stock');
      assert.deepEqual(after.slips, before.slips, 'Room-only use does not create any slip');
      const usage = after.usage.filter(row => row.reservation === request.reference);
      assert.equal(usage.length, 1); assert.equal(usage[0].laboratory, laboratory); assert.equal(usage[0].slipId, null); assert.ok(usage[0].completedAt);
      assert.ok(!(await read(laboratory === 'physics' ? 'circuits' : 'physics')).usage.some(row => row.reservation === request.reference));
      await mutate(laboratory, { action: 'complete-session', reference: request.reference }, 400);
      assert.deepEqual(await read('headlab'), after, 'Repeated completion is rejected without duplicate usage');
      await page.goto(base + `/dashboard/${laboratory}-laboratory/laboratory-records`);
      const log = page.locator('tr').filter({ hasText: request.reference });
      await log.getByText('No borrowed items', { exact: true }).waitFor();
      await log.getByRole('button', { name: 'View Usage', exact: true }).click();
      await page.getByRole('dialog').waitFor();
      await page.goto(base + `/dashboard/${laboratory}-laboratory`);
      await page.getByRole('heading', { name: 'Professor / Requester Usage', exact: true }).waitFor();
      await page.locator('.requester-chart').waitFor();
      await page.close();
    }
    const classSchedule = await call('classrep', 'GET', '/api/demo/schedule');
    const subject = classSchedule.classes[0];
    const { request: studentRequest } = await call('classrep', 'POST', '/api/demo/requests', { laboratory: subject.laboratory, requestType: 'STUDENT_ONLY', students: [{ name: 'Room Only Student', studentId: '2024-1900998' }], approver: 'FACULTY', scheduleType: 'ON_SCHEDULE', schedule: { classId: subject.id, roomId: subject.roomId, requestFor: 'ONE_TIME', date: '2026-05-06', startTime: clock(subject.start), endTime: clock(subject.end) }, items: [], notes: 'Student room-only completion' }, 201);
    await call('faculty', 'POST', `/api/demo/requests/${studentRequest.reference}/decision`, { decision: 'Approved', remarks: '' });
    await mutate('headlab', { action: 'complete-session', reference: studentRequest.reference });
    const studentUsage = (await read('classrep')).usage.find(row => row.reservation === studentRequest.reference);
    assert.equal(studentUsage.participantCount, 1); assert.equal(studentUsage.slipId, null);
    await mutate('circuits', { action: 'complete-session', reference: 'PROTOTYPE-APPROVED' }, 400);
    await mutate('headlab', { action: 'complete-session', reference: 'PROTOTYPE-FACULTY-REVIEW' }, 400);
    console.log('PASS: both laboratories complete room-only reservations without slips or stock changes; usage views, access restrictions, empty-issue rejection and duplicate completion checks.');
  } finally { if (browser) await browser.close(); server.kill(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
