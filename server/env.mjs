/**
 * Runtime environment diagnostics.
 *
 * The Vercel build log cannot show whether environment variables exist, and
 * `Contact service is not configured.` on its own does not say which one is
 * absent. These helpers report the NAMES of missing variables only - never
 * their values - so failures become actionable without leaking credentials.
 */

const REQUIRED_KEYS = {
  contact: [
    'SMTP_USER',
    'SMTP_PASSWORD',
    'EMAIL_OCTOPUS_API_KEY',
    'EMAIL_OCTOPUS_CONTACT_LIST_ID'
  ],
  newsletter: [
    'SMTP_USER',
    'SMTP_PASSWORD',
    'EMAIL_OCTOPUS_API_KEY',
    'EMAIL_OCTOPUS_NEWSLETTER_LIST_ID'
  ]
}

export function missingEnvKeys(scope) {
  const keys = REQUIRED_KEYS[scope] || []
  return keys.filter(key => {
    const value = process.env[key]
    return typeof value !== 'string' || value.trim() === ''
  })
}

export function reportMissingEnv(scope) {
  const missing = missingEnvKeys(scope)
  if (missing.length > 0) {
    console.error(`[${scope}] missing environment variables: ${missing.join(', ')}`)
  }
  return missing
}
