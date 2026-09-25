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
        renderNewsletterEmail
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

        stage = 'contact_email'
        await sendMessage(transporter, {
            from,
            to: email,
            replyTo: SENDER_EMAIL,
            subject: 'We received your message - EasyTo.ME',
            html: welcomeHtml,
            text: `Hi ${name},\n\nWe received your message and will be in touch shortly.\n\nThe EasyTo.ME team`
        }, stage)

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
