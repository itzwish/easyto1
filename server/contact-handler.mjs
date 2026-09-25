import {
    isEmailOctopusConfigured,
    isEmailOctopusNewsletterAutomationConfigured,
    queueNewsletterAutomation,
    syncContactToEmailOctopus
} from './emailoctopus.mjs'
import {
    SENDER_EMAIL,
    createSmtpTransport,
    getSafeErrorDetails,
    getSmtpConfig,
    getString,
    isRecord,
    isValidEmail,
    sendSmtpMessage
} from './smtp.mjs'

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

function formatField(label, value) {
    if (!value) return ''
    return `${label}: ${value}`
}

function buildInquiryText({ name, email, message, projectType, budget, links }) {
    const meta = [
        formatField('Name', name),
        formatField('Email', email),
        formatField('Project type', projectType),
        formatField('Budget', budget),
        formatField('Links', links)
    ].filter(Boolean)

    return [
        'New contact form submission',
        '',
        ...meta,
        '',
        'Message:',
        message
    ].join('\n')
}

function buildInquiryHtml({ name, email, message, projectType, budget, links }) {
    const rows = [
        ['Name', name],
        ['Email', email],
        ['Project type', projectType],
        ['Budget', budget],
        ['Links', links]
    ].filter(([, value]) => value)

    const rowsHtml = rows.map(([label, value]) => `
                    <tr>
                        <td style="padding:6px 16px 6px 0;color:#8b8b8b;font-size:13px;white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td>
                        <td style="padding:6px 0;color:#ffffff;font-size:14px;">${escapeHtml(value)}</td>
                    </tr>`).join('')

    return `<div style="background:#08080c;padding:24px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;">
                <div style="max-width:640px;margin:0 auto;background:#0f0f14;border:1px solid rgba(255,255,255,0.08);">
                    <div style="padding:20px 24px;border-bottom:1px solid rgba(255,255,255,0.08);color:#D4FF00;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;">EasyTo.ME &mdash; new inquiry</div>
                    <div style="padding:24px;">
                        <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin-bottom:20px;">${rowsHtml}
                        </table>
                        <div style="padding:16px;background:#14141c;border-left:2px solid #D4FF00;color:#e6e6e6;font-size:14px;line-height:1.6;white-space:pre-wrap;word-break:break-word;">${escapeHtml(message)}</div>
                    </div>
                </div>
            </div>`
}

export async function handleContactRequest(request, options = {}) {
    const {
        smtpHost,
        smtpPort,
        smtpSecure,
        smtpUser,
        smtpPassword,
        smtpPass,
        emailOctopusApiKey,
        emailOctopusNewsletterListId,
        emailOctopusContactListId,
        emailOctopusNewsletterAutomationId,
        emailOctopusFetch,
        renderWelcomeEmail,
        renderNewsletterEmail,
        notificationEmail = SENDER_EMAIL
    } = options
    const createTransport = options.createSmtpTransport || createSmtpTransport
    const sendMessage = options.sendSmtpMessage || sendSmtpMessage
    let body

    try {
        body = await request.json()
    } catch {
        return { status: 400, body: { error: 'Request body must be valid JSON.' } }
    }

    if (!isRecord(body)) {
        return { status: 400, body: { error: 'Invalid request payload.' } }
    }

    const botField = body.botField
    if (typeof botField === 'string' && botField.trim()) {
        return { status: 200, body: { success: true } }
    }

    const name = getString(body.name, 120)
    const email = getString(body.email, 254)
    const message = getString(body.message, 5000)
    const projectType = getString(body.projectType, 120) || ''
    const budget = getString(body.budget, 100) || ''
    const links = getString(body.links, 1000) || ''

    if (!name || !email || !message || !isValidEmail(email)) {
        return { status: 400, body: { error: 'Name, a valid email, and message are required.' } }
    }

    const smtpConfig = getSmtpConfig({ smtpHost, smtpPort, smtpSecure, smtpUser, smtpPassword, smtpPass })
    const emailOctopusOptions = {
        emailOctopusApiKey,
        emailOctopusNewsletterListId,
        emailOctopusContactListId,
        emailOctopusNewsletterAutomationId,
        fetchImpl: emailOctopusFetch
    }
    const useNewsletterAutomation = isEmailOctopusNewsletterAutomationConfigured(emailOctopusOptions)

    if (!smtpConfig || !isEmailOctopusConfigured(emailOctopusOptions, true)) {
        return { status: 500, body: { error: 'Contact service is not configured.' } }
    }

    if (typeof renderWelcomeEmail !== 'function' || (!useNewsletterAutomation && typeof renderNewsletterEmail !== 'function')) {
        return { status: 500, body: { error: 'Contact service is not configured.' } }
    }

    let transporter
    let stage = 'render'

    try {
        const welcomeHtml = await renderWelcomeEmail(name)
        const newsletterHtml = useNewsletterAutomation ? null : await renderNewsletterEmail(email)

        stage = 'email_octopus'
        await syncContactToEmailOctopus({ ...emailOctopusOptions, email })

        transporter = createTransport(smtpConfig)
        const from = `EasyTo.ME <${SENDER_EMAIL}>`
        const replyTo = isValidEmail(email) ? email : SENDER_EMAIL

        // Forward the full inquiry to the studio inbox. This is the primary
        // purpose of the form, so it must not be treated as an optional step.
        stage = 'inquiry_email'
        await sendMessage(transporter, {
            from,
            to: notificationEmail,
            replyTo,
            subject: `New inquiry from ${name}`,
            text: buildInquiryText({ name, email, message, projectType, budget, links }),
            html: buildInquiryHtml({ name, email, message, projectType, budget, links })
        }, stage)

        // Auto-reply to the sender. Non-fatal: the inquiry is already safe.
        stage = 'contact_email'
        try {
            await sendMessage(transporter, {
                from,
                to: email,
                replyTo: SENDER_EMAIL,
                subject: 'We received your message - EasyTo.ME',
                html: welcomeHtml,
                text: `Hi ${name},\n\nWe received your message and will be in touch shortly.\n\nThe EasyTo.ME team`
            }, stage)
        } catch (replyError) {
            const replyDetails = getSafeErrorDetails(replyError, stage)
            console.error('Contact auto-reply failed (inquiry was delivered)', replyDetails)
        }

        // Newsletter automation is a side effect. Never fail the request on it.
        try {
            if (useNewsletterAutomation) {
                stage = 'email_octopus_automation'
                await queueNewsletterAutomation({ ...emailOctopusOptions, email })
            } else {
                stage = 'newsletter_email'
                await sendMessage(transporter, {
                    from,
                    to: email,
                    replyTo: SENDER_EMAIL,
                    subject: 'You are on the EasyTo.ME list',
                    html: newsletterHtml,
                    text: `You are now subscribed to EasyTo.ME updates.\n\nThanks for joining the community.\n\nThe EasyTo.ME team`
                }, stage)
            }
        } catch (automationError) {
            const automationDetails = getSafeErrorDetails(automationError, stage)
            console.error('Newsletter automation failed (inquiry was delivered)', automationDetails)
        }

        return { status: 200, body: { success: true } }
    } catch (error) {
        const details = getSafeErrorDetails(error, stage)
        console.error('Contact delivery failed', details)

        const responseBody = { error: 'Unable to process your request right now.' }
        if (process.env.NODE_ENV !== 'production') {
            if (details.stage) responseBody.stage = details.stage
            if (details.code !== undefined) responseBody.code = details.code
            if (details.command !== undefined) responseBody.command = details.command
            if (details.status !== undefined) responseBody.status = details.status
            if (details.title) responseBody.title = details.title
            if (details.detail) responseBody.detail = details.detail
        }

        return { status: 502, body: responseBody }
    } finally {
        transporter?.close()
    }
}
