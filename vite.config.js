import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { render } from '@react-email/render'
import { Buffer } from 'node:buffer'
import { createElement } from 'react'
import path from 'path'
import { fileURLToPath } from 'node:url'
import { handleContactRequest } from './server/contact-handler.mjs'
import { handleNewsletterRequest } from './server/newsletter-handler.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function readRequestBody(request) {
  const chunks = []
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks).toString('utf8')
}

function createJsonRequest(url, request, body) {
  const contentType = request.headers['content-type']
  return new Request(url, {
    method: 'POST',
    headers: {
      'content-type': Array.isArray(contentType) ? contentType[0] : contentType || 'application/json'
    },
    body
  })
}

function sendApiResult(response, result) {
  response.statusCode = result.status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.end(JSON.stringify(result.body))
}

function addJsonApiMiddleware(server, path, handler) {
  server.middlewares.use(path, async (request, response, next) => {
    if (request.method !== 'POST') {
      next()
      return
    }

    try {
      const body = await readRequestBody(request)
      const apiRequest = createJsonRequest(`http://localhost${path}`, request, body)
      const result = await handler(apiRequest)
      sendApiResult(response, result)
    } catch {
      sendApiResult(response, { status: 500, body: { error: 'Unable to process your request right now.' } })
    }
  })
}

async function loadContactRenderers(server) {
  const [welcomeModule, newsletterModule] = await Promise.all([
    server.ssrLoadModule('/emails/WelcomeEmail.tsx'),
    server.ssrLoadModule('/emails/NewsletterEmail.tsx')
  ])

  return {
    renderWelcomeEmail: (name) => render(createElement(welcomeModule.default, { name })),
    renderNewsletterEmail: (email) => render(createElement(newsletterModule.default, { email }))
  }
}

async function loadNewsletterRenderer(server) {
  const newsletterModule = await server.ssrLoadModule('/emails/NewsletterEmail.tsx')
  return (email) => render(createElement(newsletterModule.default, { email }))
}

function contactApiPlugin() {
  return {
    name: 'contact-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, '')

      addJsonApiMiddleware(server, '/api/contact', async (request) => {
        const renderers = await loadContactRenderers(server)
        return handleContactRequest(request, {
          smtpHost: env.SMTP_HOST,
          smtpPort: env.SMTP_PORT,
          smtpSecure: env.SMTP_SECURE,
          smtpUser: env.SMTP_USER,
          smtpPassword: env.SMTP_PASSWORD,
          emailOctopusApiKey: env.EMAIL_OCTOPUS_API_KEY,
          emailOctopusNewsletterListId: env.EMAIL_OCTOPUS_NEWSLETTER_LIST_ID,
          emailOctopusContactListId: env.EMAIL_OCTOPUS_CONTACT_LIST_ID,
          emailOctopusNewsletterAutomationId: env.EMAIL_OCTOPUS_NEWSLETTER_AUTOMATION_ID,
          ...renderers
        })
      })

      addJsonApiMiddleware(server, '/api/newsletter', async (request) => {
        const renderNewsletterEmail = await loadNewsletterRenderer(server)
        return handleNewsletterRequest(request, {
          smtpHost: env.SMTP_HOST,
          smtpPort: env.SMTP_PORT,
          smtpSecure: env.SMTP_SECURE,
          smtpUser: env.SMTP_USER,
          smtpPassword: env.SMTP_PASSWORD,
          emailOctopusApiKey: env.EMAIL_OCTOPUS_API_KEY,
          emailOctopusNewsletterListId: env.EMAIL_OCTOPUS_NEWSLETTER_LIST_ID,
          emailOctopusContactListId: env.EMAIL_OCTOPUS_CONTACT_LIST_ID,
          emailOctopusNewsletterAutomationId: env.EMAIL_OCTOPUS_NEWSLETTER_AUTOMATION_ID,
          renderNewsletterEmail
        })
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), contactApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
