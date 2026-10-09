const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const normalize = file => path.resolve(file).replaceAll('\\', '/');
const relative = file => path.relative(root, file).replaceAll('\\', '/');
const config = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const program = ts.createProgram(parsed.fileNames, parsed.options);
const files = program.getSourceFiles().filter(file => normalize(file.fileName).startsWith(normalize(path.join(root, 'src')) + '/'));
const edges = new Map(), runtimeEdges = new Map(), roots = [];
for (const file of files) {
  const imports = [], runtimeImports = [];
  function add(specifier, typeOnly = false) {
    const result = ts.resolveModuleName(specifier, file.fileName, parsed.options, ts.sys).resolvedModule;
    if (!result) return;
    imports.push(normalize(result.resolvedFileName));
    if (!typeOnly) runtimeImports.push(normalize(result.resolvedFileName));
  }
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) add(node.moduleSpecifier.text, node.importClause?.isTypeOnly || node.isTypeOnly);
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteral(node.arguments[0])) add(node.arguments[0].text);
    ts.forEachChild(node, visit);
  }
  visit(file);
  edges.set(normalize(file.fileName), imports);
  runtimeEdges.set(normalize(file.fileName), runtimeImports);
  if (/\/app\/(?:.*\/)?(page|layout|route|loading|error|not-found|template|default|head)\.tsx?$/.test(normalize(file.fileName))) roots.push(normalize(file.fileName));
  if (normalize(file.fileName).includes('/src/server/')) assert.match(file.text, /import ["']server-only["']/, `Missing server-only guard: ${relative(file.fileName)}`);
}
function reachedFrom(starts, graph) {
  const reached = new Set();
  function visit(name) { if (reached.has(name)) return; reached.add(name); for (const target of graph.get(name) ?? []) visit(target); }
  starts.forEach(visit);
  return reached;
}
const reached = reachedFrom(roots, edges);
assert.deepEqual(files.filter(file => !reached.has(normalize(file.fileName))).map(file => relative(file.fileName)), [], 'Unreachable source files must be archived.');
for (const file of files.filter(file => /^["']use client["']/m.test(file.text))) {
  const imports = reachedFrom([normalize(file.fileName)], runtimeEdges);
  assert.equal([...imports].some(name => name.includes('/src/server/')), false, `Server code enters a browser import: ${relative(file.fileName)}`);
}
const envFile = path.join(root, '.env.local');
const privateValues = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter(line => !line.startsWith('#') && line.includes('=')).map(line => line.slice(line.indexOf('=') + 1).trim()).filter(value => value.length >= 8) : [];
const sensitivePattern = /(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|sk-(?:proj-)?[A-Za-z0-9_-]{30,})/;
const candidates = [...files.map(file => file.fileName), ...fs.readdirSync(path.join(root, 'scripts')).map(name => path.join(root, 'scripts', name)), ...fs.readdirSync(path.join(root, 'docs')).filter(name => name.endsWith('.md')).map(name => path.join(root, 'docs', name)), path.join(root, 'README.md'), path.join(root, '.env.example'), path.join(root, 'render.yaml')];
for (const candidate of candidates) {
  const text = fs.readFileSync(candidate, 'utf8');
  assert.equal(privateValues.some(value => text.includes(value)) || sensitivePattern.test(text), false, `Possible private value in ${relative(candidate)}; inspect locally.`);
}
assert.equal(fs.readFileSync(path.join(root, '.env.example'), 'utf8').split(/\r?\n/).some(line => /^DEMO_\w+_PASSWORD=.+/.test(line)), false, 'Example configuration must not contain passwords.');
const chunks = path.join(root, '.next/static/chunks');
function chunkFiles(folder) { return fs.readdirSync(folder, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? chunkFiles(path.join(folder, entry.name)) : [path.join(folder, entry.name)]); }
if (fs.existsSync(chunks)) for (const chunk of chunkFiles(chunks).filter(name => name.endsWith('.js'))) {
  const text = fs.readFileSync(chunk, 'utf8');
  assert.equal(privateValues.some(value => text.includes(value)), false, `Local password found in a browser bundle: ${relative(chunk)}`);
  assert.equal(text.includes('prototypePasswordHashes') || text.includes('scryptSync') || text.includes('Maria Santos"') && text.includes('Juan Dela Cruz"'), false, `Private account implementation found in a browser bundle: ${relative(chunk)}`);
}
console.log(`PASS: ${files.length} reachable modules, guarded server imports, private configuration, source scan${fs.existsSync(chunks) ? ', and browser-bundle scan' : ''}.`);
