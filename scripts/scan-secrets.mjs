#!/usr/bin/env node
// Looks for secrets in the code without printing them.
//
//   node scripts/scan-secrets.mjs              scan every tracked file
//   node scripts/scan-secrets.mjs --diff main  scan only the lines added since main
//
// Exits with code 1 when it finds something, so it can block a review or a build.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const RULES = [
  {
    id: 'private-key',
    description: 'Private key block',
    pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/
  },
  {
    id: 'cloud-access-key-id',
    description: 'Cloud access key ID',
    pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/
  },
  {
    id: 'hardcoded-credential',
    description: 'Credential assigned in code',
    pattern:
      /(?:api[_-]?key|secret|token|passw(?:or)?d|access[_-]?key|client[_-]?secret|auth)[\w-]*["']?\s*[:=]\s*["'`]([^"'`\s]{12,})["'`]/i
  },
  {
    id: 'high-entropy-string',
    description: 'Random-looking string that may be a secret',
    pattern: /["'`]([A-Za-z0-9+/_\-]{32,})["'`]/,
    entropyAtLeast: 4.2
  }
];

// Agreed in SECURITY-DECISIONS.md: test fixtures may hold obviously fake values.
const ALLOWED_VALUE = /^FAKE_/;
const SKIP_FILES = [/^package-lock\.json$/, /^SECURITY-DECISIONS\.md$/, /^scripts\/scan-secrets\.mjs$/];

function shannonEntropy(text) {
  const counts = {};
  for (const ch of text) counts[ch] = (counts[ch] || 0) + 1;
  let entropy = 0;
  for (const n of Object.values(counts)) {
    const p = n / text.length;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function mask(value) {
  return `${value.slice(0, 4)}${'*'.repeat(8)} (${value.length} chars)`;
}

function scanLine(file, lineNumber, line) {
  const findings = [];
  for (const rule of RULES) {
    const match = line.match(rule.pattern);
    if (!match) continue;
    const value = match[1] || match[0];
    if (ALLOWED_VALUE.test(value)) continue;
    if (rule.entropyAtLeast && shannonEntropy(value) < rule.entropyAtLeast) continue;
    findings.push({ file, line: lineNumber, rule: rule.id, description: rule.description, value: mask(value) });
    break; // one finding per line is enough
  }
  return findings;
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
}

function scanTrackedFiles() {
  const findings = [];
  const files = git(['ls-files']).split('\n').filter(Boolean);
  for (const file of files) {
    if (SKIP_FILES.some((re) => re.test(file))) continue;
    let text;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    text.split('\n').forEach((line, i) => findings.push(...scanLine(file, i + 1, line)));
  }
  return findings;
}

function scanDiff(base) {
  const findings = [];
  const diff = git(['diff', '--unified=0', `${base}...HEAD`]);
  let file = null;
  let lineNumber = 0;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line.slice(4).replace(/^b\//, '');
    } else if (line.startsWith('@@')) {
      lineNumber = Number(line.match(/\+(\d+)/)[1]);
    } else if (line.startsWith('+') && file && !SKIP_FILES.some((re) => re.test(file))) {
      findings.push(...scanLine(file, lineNumber, line.slice(1)));
      lineNumber++;
    }
  }
  return findings;
}

const diffIndex = process.argv.indexOf('--diff');
const findings = diffIndex === -1 ? scanTrackedFiles() : scanDiff(process.argv[diffIndex + 1] || 'main');

if (findings.length === 0) {
  console.log('No secrets found.');
  process.exit(0);
}

console.log(`Found ${findings.length} possible secret(s):`);
for (const f of findings) {
  console.log(`  ${f.file}:${f.line}  ${f.description} [${f.rule}]  ${f.value}`);
}
process.exit(1);
