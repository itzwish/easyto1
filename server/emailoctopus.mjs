import { createHash } from 'node:crypto'

const EMAIL_OCTOPUS_API_URL = 'https://api.emailoctopus.com'

function getString(value, maxLength) {
    if (typeof value !== 'string') return null
    const normalized = value.trim()
    return normalized.length <= maxLength ? normalized : null
}

export function getEmailOctopusConfig(options = {}) {
    const apiKey = getString(options.emailOctopusApiKey ?? options.apiKey, 500)
    const newsletterListId = getString(options.emailOctopusNewsletterListId ?? options.newsletterListId, 200)
    const contactListId = getString(options.emailOctopusContactListId ?? options.contactListId, 200)
    const newsletterAutomationId = getString(options.emailOctopusNewsletterAutomationId ?? options.newsletterAutomationId, 200)
    const fetchImpl = options.fetchImpl || globalThis.fetch

    if (!apiKey || !newsletterListId || typeof fetchImpl !== 'function') return null

    return {
        apiKey,
        newsletterListId,
        contactListId: contactListId || '',
        newsletterAutomationId: newsletterAutomationId || '',
        fetchImpl
    }
}

export function isEmailOctopusConfigured(options = {}, requireContactList = false) {
    const config = getEmailOctopusConfig(options)
    return Boolean(config && (!requireContactList || config.contactListId))
}

export function isEmailOctopusNewsletterAutomationConfigured(options = {}) {
    return Boolean(getEmailOctopusConfig(options)?.newsletterAutomationId)
}

function createRequestError(stage, status) {
    const error = new Error('EmailOctopus request failed')
    error.stage = stage
    if (typeof status === 'number') error.status = status
    return error
}

function getContactId(email) {
    return createHash('md5').update(email.trim().toLowerCase()).digest('hex')
}

async function makeRequest({ url, method, apiKey, fetchImpl, body }) {
    try {
        return await fetchImpl(url, {
            method,
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${apiKey}`,
                ...(body ? { 'Content-Type': 'application/json' } : {})
            },
            ...(body ? { body: JSON.stringify(body) } : {})
        })
    } catch (error) {
        const wrappedError = createRequestError('email_octopus')
        wrappedError.code = error?.code
        throw wrappedError
    }
}

async function createResponseError(stage, response) {
    const error = createRequestError(stage, response.status)

    try {
        const body = await response.json()
        if (typeof body?.title === 'string') error.title = body.title
        if (typeof body?.detail === 'string') error.detail = body.detail
    } catch {}

    return error
}

function waitForRetry(delay) {
    return new Promise((resolve) => setTimeout(resolve, delay))
}

async function getContact({ listId, email, apiKey, fetchImpl }) {
    const url = `${EMAIL_OCTOPUS_API_URL}/lists/${encodeURIComponent(listId)}/contacts/${getContactId(email)}`
    const response = await makeRequest({ url, method: 'GET', apiKey, fetchImpl })

    if (response.status === 404) return null
    if (!response.ok) throw createRequestError('email_octopus', response.status)

    try {
        return await response.json()
    } catch {
        return {}
    }
}

async function createContact({ listId, email, apiKey, fetchImpl }) {
    const url = `${EMAIL_OCTOPUS_API_URL}/lists/${encodeURIComponent(listId)}/contacts`
    const response = await makeRequest({
        url,
        method: 'POST',
        apiKey,
        fetchImpl,
        body: {
            email_address: email,
            status: 'subscribed'
        }
    })

    if (response.status === 409) return { alreadyExists: true }
    if (!response.ok) throw createRequestError('email_octopus', response.status)
    return { alreadyExists: false }
}

async function upsertContact({ listId, email, apiKey, fetchImpl }) {
    const url = `${EMAIL_OCTOPUS_API_URL}/lists/${encodeURIComponent(listId)}/contacts`
    const response = await makeRequest({
        url,
        method: 'PUT',
        apiKey,
        fetchImpl,
        body: {
            email_address: email,
            status: 'subscribed'
        }
    })

    if (!response.ok) throw createRequestError('email_octopus', response.status)
}

export async function queueNewsletterAutomation(options = {}) {
    const config = getEmailOctopusConfig(options)
    if (!config || !config.newsletterAutomationId) {
        throw createRequestError('email_octopus_automation_config')
    }

    const url = `${EMAIL_OCTOPUS_API_URL}/automations/${encodeURIComponent(config.newsletterAutomationId)}/queue`
    let response = await makeRequest({
        url,
        method: 'POST',
        apiKey: config.apiKey,
        fetchImpl: config.fetchImpl,
        body: {
            contact_id: getContactId(options.email)
        }
    })

    if (response.status === 403) {
        await waitForRetry(750)
        response = await makeRequest({
            url,
            method: 'POST',
            apiKey: config.apiKey,
            fetchImpl: config.fetchImpl,
            body: {
                contact_id: getContactId(options.email)
            }
        })
    }

    if (response.status === 409) return { alreadyStarted: true }
    if (!response.ok) throw await createResponseError('email_octopus_automation', response)
    return { alreadyStarted: false }
}

export async function syncContactToEmailOctopus(options = {}) {
    const config = getEmailOctopusConfig(options)
    if (!config || !config.contactListId) {
        throw createRequestError('email_octopus_config')
    }

    await Promise.all([
        upsertContact({ listId: config.newsletterListId, email: options.email, apiKey: config.apiKey, fetchImpl: config.fetchImpl }),
        upsertContact({ listId: config.contactListId, email: options.email, apiKey: config.apiKey, fetchImpl: config.fetchImpl })
    ])
}

export async function subscribeToNewsletter(options = {}) {
    const config = getEmailOctopusConfig(options)
    if (!config) {
        throw createRequestError('email_octopus_config')
    }

    const existingContact = await getContact({
        listId: config.newsletterListId,
        email: options.email,
        apiKey: config.apiKey,
        fetchImpl: config.fetchImpl
    })

    if (existingContact) {
        if (String(existingContact.status || '').toLowerCase() === 'subscribed') {
            return { alreadySubscribed: true }
        }

        await upsertContact({
            listId: config.newsletterListId,
            email: options.email,
            apiKey: config.apiKey,
            fetchImpl: config.fetchImpl
        })
        return { alreadySubscribed: false, reactivated: true }
    }

    const result = await createContact({
        listId: config.newsletterListId,
        email: options.email,
        apiKey: config.apiKey,
        fetchImpl: config.fetchImpl
    })

    return { alreadySubscribed: result.alreadyExists }
}
