import {
    isEmailOctopusConfigured,
    isEmailOctopusNewsletterAutomationConfigured,
    queueNewsletterAutomation,
    subscribeToNewsletter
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

export async function handleNewsletterRequest(request, options = {}) {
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

    const email = getString(body.email, 254)
    if (!email || !isValidEmail(email)) {
        return { status: 400, body: { error: 'A valid email address is required.' } }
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

    if (!isEmailOctopusConfigured(emailOctopusOptions) || (!useNewsletterAutomation && (!smtpConfig || typeof renderNewsletterEmail !== 'function'))) {
        return { status: 500, body: { error: 'Newsletter service is not configured.' } }
    }

    let transporter
    let stage = 'render'

    try {
        stage = 'email_octopus'
        const subscription = await subscribeToNewsletter({ ...emailOctopusOptions, email })

        if (subscription.alreadySubscribed) {
            return { status: 200, body: { success: true, alreadySubscribed: true } }
        }

        if (useNewsletterAutomation) {
            stage = 'email_octopus_automation'
            await queueNewsletterAutomation({ ...emailOctopusOptions, email })
            return { status: 200, body: { success: true, alreadySubscribed: false } }
        }

        stage = 'render'
        const newsletterHtml = await renderNewsletterEmail(email)
        transporter = createTransport(smtpConfig)

        stage = 'newsletter_email'
        await sendMessage(transporter, {
            from: `EasyTo.ME <${SENDER_EMAIL}>`,
            to: email,
            replyTo: SENDER_EMAIL,
            subject: 'You are on the EasyTo.ME list',
            html: newsletterHtml,
            text: `You are now subscribed to EasyTo.ME updates.\n\nThanks for joining the community.\n\nThe EasyTo.ME team`
        }, stage)

        return { status: 200, body: { success: true, alreadySubscribed: false } }
    } catch (error) {
        const details = getSafeErrorDetails(error, stage)
        console.error('Newsletter delivery failed', details)

        const responseBody = { error: 'Unable to join the newsletter right now.' }
        if (process.env.NODE_ENV !== 'production') {
            if (details.stage) responseBody.stage = details.stage
            if (details.code !== undefined) responseBody.code = details.code
            if (details.command !== undefined) responseBody.command = details.command
            if (details.status !== undefined) responseBody.status = details.status
        }

        return { status: 502, body: responseBody }
    } finally {
        transporter?.close()
    }
}
