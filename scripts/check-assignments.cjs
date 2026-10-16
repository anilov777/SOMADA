const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { demoCheckAccounts, browserLaunchOptions } = require('./demo-check-config.cjs');
const root = path.resolve(__dirname, '..');
const port = Number(process.env.ASSIGNMENTS_PORT || 3226);
const base = `http://localhost:${port}`;
const clock = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

(async () => {
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-p', String(port), '-H', 'localhost'], { cwd: root, stdio: 'ignore', windowsHide: true });
  let browser;
  try {
    for (let attempt = 0; ; attempt++) {
      try { if ((await fetch(base)).ok) break; } catch {}
      if (attempt === 100) throw new Error('Assignment regression server unavailable.');
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    browser = await chromium.launch(browserLaunchOptions);
    async function login(role, credential) {
      const context = await browser.newContext();
      const [accountId, password] = credential || demoCheckAccounts[role];
      assert.equal((await context.request.post(base + '/api/demo/login', { data: { accountId, password } })).status(), 200);
      return context;
    }
    async function call(context, method, route, data, status = 200) {
      const response = await context.request.fetch(base + route, { method, ...(data === undefined ? {} : { data }) });
      assert.equal(response.status(), status, `${method} ${route}: ${await response.text()}`);
      return response.json();
    }
    const head = await login('headlab'), rep = await login('classrep'), demoFaculty = await login('faculty');
    for (const [role, laboratory] of [['physics', 'physics'], ['circuits', 'circuits']]) {
      const staff = await login(role);
      assert.ok((await call(staff, 'GET', '/api/demo/schedule')).classes.every(subject => subject.laboratory === laboratory));
    }
    const accounts = await call(head, 'GET', '/api/demo/accounts');
    const template = accounts.accounts.find(account => account.role === 'faculty');
    const createFaculty = (firstName, email) => call(head, 'POST', '/api/demo/accounts', { account: { ...template, id: undefined, firstName, middleName: '', lastName: 'Reviewer', email, laboratory: 'Circuits Lab', status: 'active' } });
    const created = await createFaculty('Assignment', 'assignment.reviewer@nu-fairview.edu.ph');
    const faculty = await login(null, [created.credential.accountId, created.credential.password]);
    const schedule = await call(head, 'GET', '/api/demo/schedule');
    const block = schedule.blocks.find(row => row.assignedClassId === 'circuits-electronics');
    const patchBlock = (values = {}) => call(head, 'PATCH', '/api/demo/schedule/' + encodeURIComponent(block.id), { ...block, startTime: clock(block.start), endTime: clock(block.end), faculty: created.account.fullName, section: created.account.assignedSections[0], ...values });
    await patchBlock();
    const repDraft = { laboratory: 'circuits', requestType: 'STUDENT_ONLY', students: [{ name: 'Assignment Borrower', studentId: '2024-1999998' }], scheduleType: 'OUT_OF_SCHEDULE', schedule: { classId: 'circuits-electronics', roomId: 'circuits-301', requestFor: 'ONE_TIME', date: '2026-04-18', startTime: '07:00', endTime: '07:20' }, items: [], notes: '', approver: 'FACULTY' };
    const pending = (await call(rep, 'POST', '/api/demo/requests', repDraft, 201)).request;
    assert.equal(pending.reviewerPrincipalId, created.account.id);
    assert.equal(pending.snapshot.recipient.name, created.account.fullName);
    assert.ok((await call(faculty, 'GET', '/api/demo/requests')).requests.some(row => row.reference === pending.reference));
    assert.ok(!(await call(demoFaculty, 'GET', '/api/demo/requests')).requests.some(row => row.reference === pending.reference));
    await call(demoFaculty, 'POST', `/api/demo/requests/${pending.reference}/decision`, { decision: 'Approved', remarks: '' }, 404);
    await call(faculty, 'POST', `/api/demo/requests/${pending.reference}/decision`, { decision: 'Approved', remarks: '' });
    const scoped = (await call(faculty, 'GET', '/api/demo/schedule')).classes;
    assert.deepEqual(scoped.map(row => row.id), ['circuits-electronics']);
    const facultyDraft = { laboratory: 'circuits', activityType: 'LABORATORY_ACTIVITY', scheduleType: 'ON_SCHEDULE', schedule: { ...repDraft.schedule, date: '2026-04-29', startTime: clock(block.start), endTime: clock(block.end) }, items: [], notes: '' };
    assert.equal((await call(faculty, 'POST', '/api/demo/requests', facultyDraft, 201)).request.status, 'Approved');
    await call(faculty, 'POST', '/api/demo/requests', { ...facultyDraft, laboratory: 'physics', schedule: { ...facultyDraft.schedule, classId: 'physics-general', roomId: 'physics-201', startTime: '17:20', endTime: '21:00' } }, 400);
    await call(faculty, 'POST', '/api/demo/requests', { ...facultyDraft, schedule: { ...facultyDraft.schedule, classId: 'circuits-analysis' } }, 400);
    await call(rep, 'POST', '/api/demo/requests', { ...repDraft, laboratory: 'physics', schedule: { ...repDraft.schedule, classId: 'physics-general', roomId: 'physics-201' } }, 400);
    const page = await faculty.newPage();
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/dashboard/faculty/service-request');
    await page.waitForFunction(() => document.querySelector('input[name="laboratory"][value="physics"]')?.disabled === true);
    assert.equal(await page.locator('input[name="laboratory"][value="circuits"]').isChecked(), true);
    await page.getByRole('button', { name: 'Next: Activity Type', exact: true }).click();
    await page.locator('input[value="LABORATORY_ACTIVITY"]').check();
    await page.getByRole('button', { name: 'Next: Schedule & Room Availability', exact: true }).click();
    assert.equal(await page.locator('#request-assigned-class option').count(), 1);
    assert.equal(await page.locator('#request-assigned-class').inputValue(), 'circuits-electronics');
    assert.deepEqual(errors, []);
    await call(head, 'POST', '/api/demo/accounts', { account: { ...created.account, status: 'inactive' } });
    await call(rep, 'POST', '/api/demo/requests', { ...repDraft, schedule: { ...repDraft.schedule, startTime: '07:20', endTime: '07:40' } }, 400);
    await call(head, 'POST', '/api/demo/accounts', { account: created.account });
    const unrecognised = await patchBlock({ faculty: 'Unassigned Faculty' });
    assert.ok(unrecognised.block);
    await call(rep, 'POST', '/api/demo/requests', { ...repDraft, schedule: { ...repDraft.schedule, startTime: '07:20', endTime: '07:40' } }, 400);
    await patchBlock();
    const duplicate = await createFaculty('Assignment', 'assignment.duplicate@nu-fairview.edu.ph');
    await call(rep, 'POST', '/api/demo/requests', { ...repDraft, schedule: { ...repDraft.schedule, startTime: '07:20', endTime: '07:40' } }, 400);
    await call(head, 'POST', '/api/demo/accounts', { action: 'delete', id: duplicate.account.id });
    const second = (await call(rep, 'POST', '/api/demo/requests', { ...repDraft, schedule: { ...repDraft.schedule, startTime: '07:20', endTime: '07:40' } }, 201)).request;
    const next = await createFaculty('Second', 'assignment.second@nu-fairview.edu.ph');
    const nextFaculty = await login(null, [next.credential.accountId, next.credential.password]);
    await patchBlock({ faculty: next.account.fullName });
    const rescheduled = (await call(rep, 'POST', `/api/demo/requests/${second.reference}/change`, { action: 'reschedule', schedule: { ...second.snapshot.schedule, date: '2026-04-20' } })).record;
    assert.equal(rescheduled.reviewerPrincipalId, next.account.id);
    assert.equal(rescheduled.snapshot.recipient.name, next.account.fullName);
    await call(faculty, 'POST', `/api/demo/requests/${second.reference}/decision`, { decision: 'Approved', remarks: '' }, 404);
    await call(nextFaculty, 'POST', `/api/demo/requests/${second.reference}/decision`, { decision: 'Approved', remarks: '' });
    const existingRep = accounts.accounts.find(row => row.role === 'classrep' && row.status === 'inactive' && accounts.accounts.some(owner => owner.id === row.facultyId && owner.status === 'active'));
    const owner = accounts.accounts.find(row => row.id === existingRep.facultyId);
    const assigned = accounts.classes.find(row => row.id === existingRep.subjectClassId);
    const managedRep = await call(head, 'POST', '/api/demo/accounts', { account: { ...existingRep, id: undefined, firstName: 'Assignment', lastName: 'Representative', accountId: '2024-1999999', email: 'assignment.rep@student.nu-fairview.edu.ph', status: 'active' } });
    const representative = await login(null, [managedRep.credential.accountId, managedRep.credential.password]);
    const ownBlock = schedule.blocks.find(row => row.assignedClassId === 'circuits-analysis');
    await call(head, 'PATCH', '/api/demo/schedule/' + encodeURIComponent(ownBlock.id), { ...ownBlock, startTime: clock(ownBlock.start), endTime: clock(ownBlock.end), section: existingRep.section, faculty: owner.fullName, title: assigned.subjectCode });
    assert.deepEqual((await call(representative, 'GET', '/api/demo/schedule')).classes.map(row => row.id), ['circuits-analysis']);
    const own = (await call(representative, 'POST', '/api/demo/requests', { ...repDraft, schedule: { ...repDraft.schedule, classId: 'circuits-analysis', startTime: '08:00', endTime: '08:20' } }, 201)).request;
    assert.equal(own.reviewerPrincipalId, owner.id);
    await call(representative, 'POST', '/api/demo/requests', repDraft, 400);
    await call(representative, 'POST', '/api/demo/requests', { ...repDraft, laboratory: 'physics', schedule: { ...repDraft.schedule, classId: 'physics-general', roomId: 'physics-201' } }, 400);
    console.log('PASS: assigned Faculty routing, laboratory/class restrictions, form choices, inactive/unknown/ambiguous reviewer rejection, and reschedule reassignment.');
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
