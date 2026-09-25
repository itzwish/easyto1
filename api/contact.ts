import { render } from '@react-email/render'
import { createElement } from 'react'
import NewsletterEmail from '../emails/NewsletterEmail'
import WelcomeEmail from '../emails/WelcomeEmail'
import { handleContactRequest } from '../server/contact-handler.mjs'
import { reportMissingEnv } from '../server/env.mjs'

export const config = { runtime: 'nodejs', maxDuration: 60 }

export default async function handler(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
        return Response.json({ error: 'Method not allowed.' }, { status: 405 })
    }

    // Names only, never values. Without this a missing variable is
    // indistinguishable from any other 500 in the function logs.
    const missingEnv = reportMissingEnv('contact')

    const result = await handleContactRequest(request, {
        smtpHost: process.env.SMTP_HOST,
        smtpPort: process.env.SMTP_PORT,
        smtpSecure: process.env.SMTP_SECURE,
        smtpUser: process.env.SMTP_USER,
        smtpPassword: process.env.SMTP_PASSWORD,
        emailOctopusApiKey: process.env.EMAIL_OCTOPUS_API_KEY,
        emailOctopusNewsletterListId: process.env.EMAIL_OCTOPUS_NEWSLETTER_LIST_ID,
        emailOctopusContactListId: process.env.EMAIL_OCTOPUS_CONTACT_LIST_ID,
        emailOctopusNewsletterAutomationId: process.env.EMAIL_OCTOPUS_NEWSLETTER_AUTOMATION_ID,
        renderWelcomeEmail: (name: string) => render(createElement(WelcomeEmail, { name })),
        renderNewsletterEmail: (email: string) => render(createElement(NewsletterEmail, { email }))
    })

    // Variable names are already public via .env.example, so naming the
    // missing ones turns a generic 500 into something the user can act on.
    if (result.status === 500 && missingEnv.length > 0) {
        return Response.json(
            { ...result.body, detail: `${result.body.detail} Missing: ${missingEnv.join(', ')}` },
            { status: result.status }
        )
    }

    return Response.json(result.body, { status: result.status })
}
