// Serves a built app (SPA fallback) plus an in-memory mock of the Spring Boot API contract.
// For end-to-end and accessibility tests only. Usage: node e2e/mock-server.mjs [distDir] [port]
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const port = Number(process.argv[3] ?? 4300);

const PLANS = [
  {
    id: 'essential',
    name: 'Essential',
    description: 'Straightforward term life protection at the lowest price.',
    ratePer1000: 0.09,
    features: ['Death benefit', 'Fixed premium for the whole term'],
  },
  {
    id: 'plus',
    name: 'Plus',
    description: 'Adds living benefits for serious illness.',
    ratePer1000: 0.12,
    features: ['Death benefit', 'Fixed premium for the whole term', 'Critical illness advance'],
  },
  {
    id: 'premier',
    name: 'Premier',
    description: 'Our most complete cover, including waiver of premium.',
    ratePer1000: 0.16,
    features: [
      'Death benefit',
      'Fixed premium for the whole term',
      'Critical illness advance',
      'Waiver of premium on disability',
    ],
  },
];
const DEMO = { 'demo@example.com': { fullName: 'Demo User', password: 'Password123!' } };
let users, enrollments;
const reset = () => {
  users = structuredClone(DEMO);
  enrollments = {};
};
reset();

const empty = () => ({
  status: 'DRAFT',
  personalInfo: null,
  coverage: null,
  beneficiaries: [],
  monthlyPremium: null,
  confirmationNumber: null,
  submittedAt: null,
});
const error = (status, message) => ({ status, message, fieldErrors: {} });
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function api(req, body) {
  const url = req.url.split('?')[0];
  if (url === '/api/__reset') return (reset(), [204]);
  if (url === '/api/auth/login') {
    const u = users[body.email?.trim().toLowerCase()];
    return u && u.password === body.password
      ? [
          200,
          {
            token: 'mock-' + body.email.toLowerCase(),
            email: body.email.toLowerCase(),
            fullName: u.fullName,
          },
        ]
      : [401, error(401, 'Incorrect email or password')];
  }
  if (url === '/api/auth/register') {
    const email = body.email.trim().toLowerCase();
    if (users[email]) return [409, error(409, 'An account with this email already exists')];
    users[email] = { fullName: body.fullName, password: body.password };
    return [201, { token: 'mock-' + email, email, fullName: body.fullName }];
  }
  if (url === '/api/auth/logout') return [204];

  const email = (req.headers.authorization ?? '').replace(/^Bearer mock-/, '');
  if (!users[email]) return [401, error(401, 'Unauthorized')];
  if (url === '/api/plans') return [200, PLANS];
  const e = (enrollments[email] ??= empty());
  if (url === '/api/enrollment' && req.method === 'GET') return [200, e];
  if (e.status === 'SUBMITTED' && req.method === 'PUT')
    return [409, error(409, 'This enrolment has already been submitted')];
  if (url === '/api/enrollment/personal-info') e.personalInfo = body;
  else if (url === '/api/enrollment/coverage') e.coverage = body;
  else if (url === '/api/enrollment/beneficiaries') {
    const total = body.beneficiaries.reduce((s, b) => s + b.percentage, 0);
    if (total !== 100)
      return [400, error(400, `Beneficiary shares must add up to 100% (currently ${total}%)`)];
    e.beneficiaries = body.beneficiaries;
  } else if (url === '/api/enrollment/submit') {
    if (e.status !== 'SUBMITTED')
      Object.assign(e, {
        status: 'SUBMITTED',
        confirmationNumber: 'POL-K7M2QX9A',
        submittedAt: '2026-12-10T16:29:53Z',
      });
  } else return [404, error(404, 'Not found')];
  if (e.coverage) {
    const plan = PLANS.find((p) => p.id === e.coverage.planId);
    e.monthlyPremium =
      Math.round(
        plan.ratePer1000 *
          (e.coverage.coverageAmount / 1000) *
          1.2 *
          (e.coverage.smoker ? 1.75 : 1) *
          100,
      ) / 100;
  }
  return [200, e];
}

createServer((req, res) => {
  if (req.url.startsWith('/api/')) {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      const [status, payload] = api(req, raw ? JSON.parse(raw) : {});
      res.writeHead(status, payload ? { 'Content-Type': 'application/json' } : {});
      res.end(payload ? JSON.stringify(payload) : undefined);
    });
    return;
  }
  let file = join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory())
    file = join(dist, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`mock server: ${dist} on http://localhost:${port}`));
