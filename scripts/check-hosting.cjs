const assert = require('node:assert/strict');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { demoCheckAccounts } = require('./demo-check-config.cjs');
const root = path.resolve(__dirname, '..');
const port = Number(process.env.HOSTING_PORT || 3218);
const base = `http://127.0.0.1:${port}`;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function checkDeployment(appOrigin, renderOrigin) {
  const probe = net.createServer();
  await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(port, '0.0.0.0', resolve); });
  await new Promise(resolve => probe.close(resolve));
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '--hostname', '0.0.0.0'], {
    cwd: root, stdio: 'ignore', windowsHide: true,
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), APP_ORIGIN: appOrigin, RENDER_EXTERNAL_URL: renderOrigin },
  });
  let startError;
  server.on('error', error => { startError = error; });
  try {
    for (let attempt = 0; ; attempt++) {
      if (startError) throw startError;
      if (server.exitCode !== null) throw new Error('Hosting check server exited before startup.');
      try { if ((await fetch(base)).ok) break; } catch {}
      if (attempt === 120) throw new Error('Hosting check server did not start using PORT.');
      await pause(100);
    }
    const publicOrigin = new URL(appOrigin || renderOrigin).origin;
    // Only server configuration selects the public origin, regardless of forwarded headers.
    const headers = { 'Content-Type': 'application/json', Origin: publicOrigin, 'X-Forwarded-Host': 'untrusted.example', 'X-Forwarded-Proto': 'http', 'Sec-Fetch-Site': 'same-origin' };
    const [accountId, password] = demoCheckAccounts.headlab;
    const call = (route, method = 'GET', extraHeaders = {}, body) => fetch(base + route, { method, redirect: 'manual', headers: { ...headers, ...extraHeaders }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const unauthorized = await call('/api/demo/accounts');
    assert.equal(unauthorized.status, 401);
    assert.equal(unauthorized.headers.get('cache-control'), 'no-store');
    const login = await call('/api/demo/login', 'POST', {}, { accountId, password });
    assert.equal(login.status, 200, 'Public-origin login behind the HTTPS proxy');
    assert.equal(login.headers.get('cache-control'), 'no-store');
    const cookie = login.headers.get('set-cookie');
    assert.match(cookie, /;\s*Secure(?:;|$)/i, 'HTTPS cookies stay Secure behind an HTTP proxy');
    assert.match(cookie, /;\s*HttpOnly(?:;|$)/i);
    assert.match(cookie, /;\s*SameSite=Lax(?:;|$)/i);
    const sessionHeaders = { Cookie: cookie.split(';')[0] };
    for (const route of ['/api/demo/session', '/api/demo/accounts']) {
      const response = await call(route, 'GET', sessionHeaders);
      assert.equal(response.status, 200, 'Session shared across protected API routes');
      assert.equal(response.headers.get('cache-control'), 'no-store');
    }
    const untrustedOrigin = await call('/api/demo/logout', 'POST', { ...sessionHeaders, Origin: 'https://untrusted.example', 'X-Forwarded-Host': 'untrusted.example', 'X-Forwarded-Proto': 'https' });
    assert.equal(untrustedOrigin.status, 403, 'Forwarded headers cannot authorize a different origin');
    const crossSite = await call('/api/demo/logout', 'POST', { ...sessionHeaders, 'Sec-Fetch-Site': 'cross-site' });
    assert.equal(crossSite.status, 403);
    const logout = await call('/api/demo/logout', 'POST', sessionHeaders);
    assert.equal(logout.status, 303);
    assert.equal(logout.headers.get('location'), publicOrigin + '/', 'Logout redirects to the public website');
    assert.equal(logout.headers.get('cache-control'), 'no-store');
    assert.match(logout.headers.get('set-cookie'), /;\s*Secure(?:;|$)/i);
    assert.equal((await call('/api/demo/session', 'GET', sessionHeaders)).status, 401);
  } finally {
    if (server.exitCode === null && server.signalCode === null && server.pid) {
      await new Promise(resolve => { server.once('exit', resolve); server.kill(); });
    }
  }
}

(async () => {
  await checkDeployment('', 'https://somada-hosting-check.onrender.com');
  await checkDeployment('https://laboratory.example/', 'https://somada-hosting-check.onrender.com');
  console.log('PASS: PORT startup, Render and custom origins, HTTPS proxy login, private API sessions, Secure cookies, forged-origin rejection, public logout redirect, and session invalidation.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
