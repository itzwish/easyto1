import nodemailer from 'nodemailer'

const DEFAULT_SMTP_HOST = 'smtp.larksuite.com'
const DEFAULT_SMTP_PORT = 465

export const SENDER_EMAIL = 'team@easyto.me'

export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function getString(value, maxLength) {
    if (typeof value !== 'string') return null
    const normalized = value.trim()
    return normalized.length <= maxLength ? normalized : null
}

export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function parseBoolean(value, fallback) {
    if (typeof value === 'boolean') return value
    if (typeof value !== 'string') return fallback
    return ['true', '1', 'yes'].includes(value.trim().toLowerCase())
}

export function getSmtpConfig(options = {}) {
    const host = getString(options.smtpHost, 253) || DEFAULT_SMTP_HOST
    const port = Number(options.smtpPort ?? DEFAULT_SMTP_PORT)
    const user = getString(options.smtpUser, 254)
    const password = typeof (options.smtpPassword ?? options.smtpPass) === 'string'
        ? (options.smtpPassword ?? options.smtpPass)
        : ''
    const secure = parseBoolean(options.smtpSecure, port === 465)

    if (!Number.isInteger(port) || port < 1 || port > 65535 || !user || !password) return null

    return { host, port, secure, user, password }
}

export function createSmtpTransport(config) {
    return nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        requireTLS: !config.secure,
        auth: {
            user: config.user,
            pass: config.password
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 20000
    })
}

export function getSafeErrorDetails(error, fallbackStage) {
    return {
        stage: typeof error?.stage === 'string' ? error.stage : fallbackStage,
        code: error?.code,
        command: error?.command,
        status: error?.status,
        title: typeof error?.title === 'string' ? error.title : undefined,
        detail: typeof error?.detail === 'string' ? error.detail : undefined
    }
}

export async function sendSmtpMessage(transporter, message, stage) {
    try {
        await transporter.sendMail(message)
    } catch (error) {
        const wrappedError = new Error('SMTP delivery failed')
        wrappedError.stage = stage
        if (error && typeof error.code !== 'undefined') wrappedError.code = error.code
        if (error && typeof error.command !== 'undefined') wrappedError.command = error.command
        throw wrappedError
    }
}
