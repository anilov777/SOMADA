const path = require('node:path');
const fs = require('node:fs');
require('@next/env').loadEnvConfig(path.resolve(__dirname, '..'));

const logins = {
  headlab: ['headlab@nu-fairview.edu.ph', 'HEADLAB'],
  faculty: ['faculty@nu-fairview.edu.ph', 'FACULTY'],
  classrep: ['2024-1031816', 'CLASSREP'],
  dean: ['dean@nu-fairview.edu.ph', 'DEAN'],
  physics: ['physics@nu-fairview.edu.ph', 'PHYSICS_STAFF'],
  circuits: ['circuits@nu-fairview.edu.ph', 'CIRCUITS_STAFF'],
};
module.exports.demoCheckAccounts = Object.fromEntries(Object.entries(logins).map(([role, [login, key]]) => {
  const password = process.env[`DEMO_${key}_PASSWORD`];
  if (!password) throw new Error(`Set DEMO_${key}_PASSWORD in .env.local before running browser checks.`);
  return [role, [login, password]];
}));
const brave = 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe';
const executablePath = process.env.BROWSER_EXECUTABLE || (process.platform === 'win32' && fs.existsSync(brave) ? brave : undefined);
module.exports.browserLaunchOptions = { headless: true, ...(executablePath ? { executablePath } : {}) };
