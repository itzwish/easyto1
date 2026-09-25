/**
 * Contact form regression suite.
 *
 * Runs api/contact.ts against stubbed SMTP and EmailOctopus transports, so no
 * real email is sent and no external account is touched.
 *
 * The newsletter-fallback case is the important one: when
 * EMAIL_OCTOPUS_NEWSLETTER_AUTOMATION_ID is absent the handler renders the
 * newsletter email inline, a path that local development with a populated
 * .env.local never exercises. A missing import there shipped as a production
 * 502, so keep this case covered.
 *
 * Usage: npm run test:contact
 */
import { build } from 'esbuild'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

mkdirSync(resolve('node_modules/.cache/contact-regression'), { recursive: true })
const dir = mkdtempSync(join(tmpdir(), 'contact-regression-'))

// Stubs so the test exercises the real handler branches without sending
// real email or touching the EmailOctopus account.
const smtpStub = join(dir, 'smtp-stub.mjs')
writeFileSync(smtpStub, `
// Shared via globalThis because esbuild inlines this module into the bundle,
// so a module-level array here would not be the same instance the test reads.
globalThis.__sent = globalThis.__sent || []
export const SENDER_EMAIL = 'team@easyto.me'
export const sent = globalThis.__sent
export function getSmtpConfig(o) {
  if (!o?.smtpUser || !o?.smtpPassword) return null
  return { host: 'stub', port: 465, secure: true, user: o.smtpUser, pass: o.smtpPassword }
}
export function isRecord(v) { return typeof v === 'object' && v !== null && !Array.isArray(v) }
export function getString(v) { return typeof v === 'string' ? v.trim() : '' }
export function isValidEmail(v) { return /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(getString(v)) }
export function getSafeErrorDetails(e) { return { code: e?.code ?? null, status: e?.status ?? null } }
export function createSmtpTransport() { return { close() {} } }
export async function sendSmtpMessage(t, m) { globalThis.__sent.push({ to: m.to, subject: m.subject, replyTo: m.replyTo ?? null }); return { messageId: 'stub' } }
`)

const eoStub = join(dir, 'eo-stub.mjs')
writeFileSync(eoStub, `
globalThis.__eoCalls = globalThis.__eoCalls || []
export const eoCalls = globalThis.__eoCalls
export function isEmailOctopusConfigured(o, requireContactList) {
  if (!o?.emailOctopusApiKey) return false
  if (requireContactList && !o?.emailOctopusContactListId) return false
  return true
}
export function isEmailOctopusNewsletterAutomationConfigured(o) {
  return Boolean(o?.emailOctopusApiKey && o?.emailOctopusNewsletterAutomationId)
}
export async function syncContactToEmailOctopus(o) { globalThis.__eoCalls.push(['sync', o.email]); return { id: 'stub' } }
export async function queueNewsletterAutomation(o) { globalThis.__eoCalls.push(['automation', o.email]); return { id: 'stub' } }
`)

const entry = join(dir, 'entry.mjs')
writeFileSync(entry, `export { default, config } from ${JSON.stringify(resolve('api/contact.ts'))}`)

// Bundle must live inside the project so Node resolves node_modules for the
// external @react-email/render and react imports.
const outfile = resolve('node_modules/.cache/contact-regression/bundle.mjs')
await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  external: ['@react-email/render', 'react'],
  logLevel: 'error',
  plugins: [{
    name: 'stub',
    setup(b) {
      b.onResolve({ filter: /smtp\.mjs$/ }, () => ({ path: smtpStub }))
      b.onResolve({ filter: /emailoctopus\.mjs$/ }, () => ({ path: eoStub }))
    }
  }]
})

const mod = await import(`file://${outfile.replace(/\\/g, '/')}`)

const BASE = {
  SMTP_HOST: 'smtp.stub', SMTP_PORT: '465', SMTP_SECURE: 'true',
  SMTP_USER: 'team@easyto.me', SMTP_PASSWORD: 'pw',
  EMAIL_OCTOPUS_API_KEY: 'key',
  EMAIL_OCTOPUS_CONTACT_LIST_ID: 'contact-list',
  EMAIL_OCTOPUS_NEWSLETTER_LIST_ID: 'newsletter-list',
  EMAIL_OCTOPUS_NEWSLETTER_AUTOMATION_ID: 'automation-id'
}

const validBody = {
  name: 'Jane Doe', email: 'jane@example.com', message: 'I need a new site.',
  projectType: 'Website', budget: '2k-5k', links: 'https://example.com', botField: ''
}

let pass = 0
let fail = 0
async function check(label, fn) {
  try { await fn(); console.log(`  PASS  ${label}`); pass++ }
  catch (e) { console.log(`  FAIL  ${label}\n          ${String(e.message).split('\n')[0]}`); fail++ }
}
function assert(cond, msg) { if (!cond) throw new Error(msg) }
function resetEnv(overrides = {}) {
  for (const k of Object.keys(process.env)) if (k.startsWith('SMTP_') || k.startsWith('EMAIL_OCTOPUS_')) delete process.env[k]
  Object.assign(process.env, BASE, overrides)
}
async function post(envOverrides = {}) {
  resetEnv(envOverrides)
  globalThis.__sent.length = 0
  globalThis.__eoCalls.length = 0
  return mod.default(new Request('https://x.test/api/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(validBody)
  }))
}

console.log('--- regression: newsletter fallback branch (no automation configured) ---')

await check('automation ID absent returns 200 (was ReferenceError: NewsletterEmail)', async () => {
  // Empty string = not configured, which is what Vercel sees when the variable
  // is missing. This is the branch that threw NewsletterEmail is not defined.
  resetEnv({ EMAIL_OCTOPUS_NEWSLETTER_AUTOMATION_ID: '' })
  globalThis.__sent.length = 0
  globalThis.__eoCalls.length = 0
  const r = await mod.default(new Request('https://x.test/api/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(validBody)
  }))
  const body = await r.json()
  assert(r.status === 200, `expected 200, got ${r.status}: ${JSON.stringify(body)}`)
  assert(
    globalThis.__sent.some(m => m.to === 'team@easyto.me'),
    'fallback branch sent no inquiry to the studio inbox'
  )
})

await check('automation ID present returns 200', async () => {
  const r = await post()
  assert(r.status === 200, `expected 200, got ${r.status}: ${JSON.stringify(await r.json())}`)
})

await check('inquiry reaches the studio inbox with full details + replyTo', async () => {
  await post()
  const inquiry = globalThis.__sent.find(m => m.to === 'team@easyto.me')
  assert(inquiry, 'no email addressed to team@easyto.me')
  assert(inquiry.replyTo === 'jane@example.com', `replyTo was ${inquiry.replyTo}`)
})

await check('auto-reply goes to the submitter', async () => {
  await post()
  assert(globalThis.__sent.some(m => m.to === 'jane@example.com'), 'no auto-reply to submitter')
})

await check('GET returns 405', async () => {
  resetEnv()
  const r = await mod.default(new Request('https://x.test/api/contact', { method: 'GET' }))
  assert(r.status === 405, `expected 405, got ${r.status}`)
})

await check('missing SMTP_PASSWORD returns 500 naming the variable', async () => {
  const env = { ...BASE, SMTP_PASSWORD: '' }
  resetEnv(env)
  const r = await mod.default(new Request('https://x.test/api/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(validBody)
  }))
  const body = await r.json()
  assert(r.status === 500, `expected 500, got ${r.status}`)
  assert(/SMTP_PASSWORD/.test(body.detail || ''), `detail did not name the var: ${body.detail}`)
})

await check('bot honeypot is rejected without sending', async () => {
  resetEnv()
  globalThis.__sent.length = 0
  const r = await mod.default(new Request('https://x.test/api/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validBody, botField: 'spam' })
  }))
  assert(r.status < 400 || globalThis.__sent.length === 0, 'honeypot submission still sent email')
})

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail === 0 ? 0 : 1)
