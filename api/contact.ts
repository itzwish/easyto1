import { render } from '@react-email/render'
import { createElement } from 'react'
import NewsletterEmail from '../emails/NewsletterEmail'
import WelcomeEmail from '../emails/WelcomeEmail'
import { handleContactRequest } from '../server/contact-handler.mjs'

export const config = { runtime: 'nodejs', maxDuration: 60 }

export default async function handler(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
        return Response.json({ error: 'Method not allowed.' }, { status: 405 })
    }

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

    return Response.json(result.body, { status: result.status })
}
