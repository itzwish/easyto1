import { useCallback, useEffect, useRef, useState } from 'react'
import styled, { css } from 'styled-components'

const initialForm = {
    name: '',
    email: '',
    projectType: '',
    budget: '',
    links: '',
    message: '',
    wantsBuild: false,
    botField: ''
}

const ModalShell = styled.div`
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 1rem;
    background: rgba(0, 0, 0, 0.82);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);

    @media (max-width: 640px) {
        padding: 0.5rem;
    }
`

const ModalCard = styled.section`
    position: relative;
    display: flex;
    flex-direction: column;
    width: min(100%, 900px);
    max-height: min(900px, calc(100dvh - 2rem));
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-left: 4px solid #d4ff00;
    background: #0b1118;
    box-shadow: 0 24px 90px rgba(0, 0, 0, 0.55), 0 0 70px rgba(212, 255, 0, 0.1);

    @media (max-width: 640px) {
        max-height: calc(100dvh - 1rem);
        border-left-width: 3px;
    }
`

const ModalHeader = styled.header`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1.5rem;
    padding: 1.5rem 1.75rem 1.25rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    background: #0b1118;

    @media (max-width: 640px) {
        padding: 1.25rem 1.25rem 1rem;
    }
`

const HeaderCopy = styled.div`
    min-width: 0;
`

const Eyebrow = styled.p`
    margin: 0 0 0.55rem;
    color: #d4ff00;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.68rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    line-height: 1.4;
    text-transform: uppercase;
`

const Title = styled.h2`
    margin: 0;
    color: #ffffff;
    font-family: 'Clash Display', sans-serif;
    font-size: clamp(1.65rem, 4vw, 2.35rem);
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.05;
`

const Intro = styled.p`
    max-width: 620px;
    margin: 0.7rem 0 0;
    color: #a0a0a0;
    font-size: 0.9rem;
    line-height: 1.6;
`

const CloseButton = styled.button`
    display: grid;
    flex: 0 0 auto;
    width: 2.5rem;
    height: 2.5rem;
    place-items: center;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: #111923;
    color: #d4ff00;
    cursor: pointer;
    font-size: 1.45rem;
    line-height: 1;
    transition: background 180ms ease, border-color 180ms ease, color 180ms ease;

    &:hover,
    &:focus-visible {
        border-color: #d4ff00;
        background: #d4ff00;
        color: #0b1118;
        outline: none;
    }
`

const ModalBody = styled.div`
    min-height: 0;
    flex: 1 1 auto;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 1.5rem 1.75rem 1.75rem;
    scrollbar-gutter: stable;

    @media (max-width: 640px) {
        padding: 1.25rem 1.25rem 1.5rem;
    }
`

const ContactForm = styled.form`
    display: grid;
    gap: 1.25rem;
`

const FieldGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;

    @media (max-width: 640px) {
        grid-template-columns: minmax(0, 1fr);
    }
`

const Field = styled.div`
    display: grid;
    min-width: 0;
    gap: 0.5rem;
`

const Checkbox = styled.input`
    flex: 0 0 auto;
    width: 1.1rem;
    height: 1.1rem;
    margin: 0;
    accent-color: #d4ff00;
    cursor: pointer;
`

const ChoiceCard = styled.label`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: #111923;
    padding: 0.85rem 0.9rem;
    cursor: pointer;
    transition: border-color 180ms ease, background 180ms ease;

    &:hover,
    &:focus-within {
        border-color: #d4ff00;
        background: #131e2a;
    }
`

const ChoiceText = styled.span`
    color: #ffffff;
    font-size: 0.9rem;
    line-height: 1.4;
`

const Label = styled.label`
    color: #d4ff00;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.13em;
    line-height: 1.4;
    text-transform: uppercase;
`

const OptionalLabel = styled.span`
    color: #6f7a86;
    font-weight: 400;
    letter-spacing: normal;
    text-transform: none;
`

const fieldStyles = css`
    display: block;
    width: 100%;
    min-width: 0;
    min-height: 3rem;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 0;
    background: #111923;
    color: #ffffff;
    font: inherit;
    font-size: 0.9rem;
    line-height: 1.45;
    padding: 0.75rem 0.85rem;
    transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;

    &::placeholder {
        color: #6f7a86;
        opacity: 1;
    }

    &:focus {
        border-color: #d4ff00;
        background: #131e2a;
        box-shadow: 0 0 0 3px rgba(212, 255, 0, 0.14);
        outline: none;
    }
`

const Input = styled.input`
    ${fieldStyles}
`

const CurrencyInput = styled(Input)`
    padding-left: 1.8rem;
`

const CurrencyField = styled.div`
    position: relative;

    &::before {
        position: absolute;
        top: 50%;
        left: 0.85rem;
        color: #d4ff00;
        content: '$';
        font-size: 0.9rem;
        font-weight: 700;
        pointer-events: none;
        transform: translateY(-50%);
    }
`

const Select = styled.select`
    ${fieldStyles}
    color-scheme: dark;
    cursor: pointer;

    option {
        background: #111923;
        color: #ffffff;
    }
`

const Textarea = styled.textarea`
    ${fieldStyles}
    min-height: 9rem;
    resize: vertical;
`

const Honeypot = styled.div`
    position: absolute;
    left: -10000px;
    width: 1px;
    height: 1px;
    overflow: hidden;
`

const ErrorMessage = styled.p`
    margin: 0;
    border: 1px solid rgba(248, 113, 113, 0.35);
    background: rgba(127, 29, 29, 0.25);
    color: #fecaca;
    font-size: 0.85rem;
    line-height: 1.5;
    padding: 0.8rem 0.9rem;
`

const Actions = styled.div`
    display: flex;
    flex-direction: column-reverse;
    gap: 1rem;
    padding-top: 0.25rem;

    @media (min-width: 641px) {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
    }
`

const PrivacyNote = styled.p`
    max-width: 360px;
    margin: 0;
    color: #6f7a86;
    font-size: 0.75rem;
    line-height: 1.55;
`

const SubmitButton = styled.button`
    width: 100%;
    min-height: 3rem;
    border: 1px solid #d4ff00;
    background: #d4ff00;
    color: #0b1118;
    cursor: pointer;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    line-height: 1.2;
    padding: 0.85rem 1.25rem;
    text-transform: uppercase;
    transition: background 180ms ease, color 180ms ease, opacity 180ms ease;

    &:hover,
    &:focus-visible {
        background: transparent;
        color: #d4ff00;
        outline: none;
    }

    &:disabled {
        cursor: wait;
        opacity: 0.55;
    }

    @media (min-width: 641px) {
        width: auto;
        min-width: 190px;
    }
`

const SuccessPanel = styled.div`
    display: grid;
    min-height: min(390px, 55vh);
    place-items: center;
    padding: 1rem;
    text-align: center;
`

const SuccessContent = styled.div`
    max-width: 430px;
`

const SuccessIcon = styled.div`
    display: grid;
    width: 3.5rem;
    height: 3.5rem;
    margin: 0 auto 1.25rem;
    place-items: center;
    border: 1px solid #d4ff00;
    background: #d4ff00;
    color: #0b1118;
    font-size: 1.45rem;
    font-weight: 800;
`

const SuccessTitle = styled.h3`
    margin: 0;
    color: #ffffff;
    font-family: 'Clash Display', sans-serif;
    font-size: 1.8rem;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.1;
`

const SuccessText = styled.p`
    margin: 0.9rem 0 0;
    color: #a0a0a0;
    font-size: 0.9rem;
    line-height: 1.65;

    span {
        color: #d4ff00;
    }
`

const SuccessButton = styled.button`
    min-height: 2.75rem;
    margin-top: 1.5rem;
    border: 1px solid #d4ff00;
    background: transparent;
    color: #d4ff00;
    cursor: pointer;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    padding: 0.75rem 1.25rem;
    text-transform: uppercase;
    transition: background 180ms ease, color 180ms ease;

    &:hover,
    &:focus-visible {
        background: #d4ff00;
        color: #0b1118;
        outline: none;
    }
`

function Form({ isOpen, onClose }) {
    const [formData, setFormData] = useState(initialForm)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [submittedEmail, setSubmittedEmail] = useState('')
    const [error, setError] = useState('')
    const requestControllerRef = useRef(null)

    const handleClose = useCallback(() => {
        requestControllerRef.current?.abort()
        requestControllerRef.current = null
        setFormData(initialForm)
        setIsSubmitting(false)
        setIsSuccess(false)
        setSubmittedEmail('')
        setError('')
        onClose()
    }, [onClose])

    useEffect(() => {
        if (!isOpen) return

        const handleEscape = (event) => {
            if (event.key === 'Escape') handleClose()
        }

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = previousOverflow
        }
    }, [isOpen, handleClose])

    useEffect(() => {
        return () => {
            requestControllerRef.current?.abort()
        }
    }, [])

    if (!isOpen) return null

    const handleChange = (event) => {
        const { name, value } = event.target
        setFormData((current) => ({ ...current, [name]: value }))
        if (error) setError('')
    }

    const handleCheckboxChange = (event) => {
        const { name, checked } = event.target
        setFormData((current) => ({
            ...current,
            [name]: checked,
            ...(name === 'wantsBuild' && !checked ? { projectType: '', budget: '', links: '' } : {})
        }))
        if (error) setError('')
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setIsSubmitting(true)
        setError('')

        const controller = new AbortController()
        requestControllerRef.current?.abort()
        requestControllerRef.current = controller

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
                signal: controller.signal
            })
            const contentType = response.headers.get('content-type') || ''
            // Read the body as text first: a non-JSON body (for example a Vercel
            // platform error) still carries the reason, and parsing it blindly
            // with response.json() is what discarded that reason before.
            const raw = await response.text().catch(() => '')
            let payload = null
            try { payload = raw ? JSON.parse(raw) : null } catch { payload = null }

            if (!response.ok) {
                const reason = payload?.detail || payload?.error
                if (reason) {
                    throw new Error(`${reason} (HTTP ${response.status})`)
                }
                const snippet = raw.replace(/\s+/g, ' ').trim().slice(0, 200)
                if (snippet) {
                    throw new Error(`Server error (HTTP ${response.status}, ${contentType.split(';')[0] || 'unknown type'}): ${snippet}`)
                }
                throw new Error(`Unable to send your request right now. (HTTP ${response.status})`)
            }

            setSubmittedEmail(formData.email)
            setIsSuccess(true)
        } catch (submissionError) {
            if (submissionError instanceof DOMException && submissionError.name === 'AbortError') return
            setError(submissionError instanceof Error ? submissionError.message : 'Unable to send your request right now.')
        } finally {
            if (requestControllerRef.current === controller) requestControllerRef.current = null
            if (!controller.signal.aborted) setIsSubmitting(false)
        }
    }

    const handleBackdropMouseDown = (event) => {
        if (event.target === event.currentTarget) handleClose()
    }

    return (
        <ModalShell onMouseDown={handleBackdropMouseDown}>
            <ModalCard role="dialog" aria-modal="true" aria-labelledby="contact-modal-title" aria-describedby="build-modal-description">
                <ModalHeader>
                    <HeaderCopy>
                        <Eyebrow>EasyTo.ME / Contact</Eyebrow>
                        <Title id="contact-modal-title">Contact</Title>
                        <Intro id="build-modal-description">Tell us what you need. We will review your message and get back to you with a clear next step.</Intro>
                    </HeaderCopy>
                    <CloseButton type="button" onClick={handleClose} aria-label="Close contact form">
                        ×
                    </CloseButton>
                </ModalHeader>

                <ModalBody>
                    {isSuccess ? (
                        <SuccessPanel aria-live="polite">
                            <SuccessContent>
                                <SuccessIcon aria-hidden="true">✓</SuccessIcon>
                                <SuccessTitle>Message sent</SuccessTitle>
                                <SuccessText>
                                    Check your inbox—we sent a contact confirmation and newsletter welcome to <span>{submittedEmail}</span>.
                                </SuccessText>
                                <SuccessButton type="button" onClick={handleClose}>
                                    Close
                                </SuccessButton>
                            </SuccessContent>
                        </SuccessPanel>
                    ) : (
                        <ContactForm onSubmit={handleSubmit} aria-busy={isSubmitting}>
                            <FieldGrid>
                                <Field>
                                    <Label htmlFor="contact-name">Name</Label>
                                    <Input id="contact-name" name="name" type="text" value={formData.name} onChange={handleChange} placeholder="Your name" autoComplete="name" required maxLength={120} />
                                </Field>
                                <Field>
                                    <Label htmlFor="contact-email">Email</Label>
                                    <Input id="contact-email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="you@company.com" autoComplete="email" required maxLength={254} />
                                </Field>
                            </FieldGrid>

                            <ChoiceCard>
                                <Checkbox type="checkbox" name="wantsBuild" checked={formData.wantsBuild} onChange={handleCheckboxChange} />
                                <ChoiceText>Do you want a build?</ChoiceText>
                            </ChoiceCard>

                            {formData.wantsBuild && (
                                <>
                                    <FieldGrid>
                                        <Field>
                                            <Label htmlFor="contact-project-type">Project type</Label>
                                            <Select id="contact-project-type" name="projectType" value={formData.projectType} onChange={handleChange} required>
                                                <option value="">Select a project type</option>
                                                <option value="Full-Stack App">Full-Stack App</option>
                                                <option value="API Development">API Development</option>
                                                <option value="UI/UX Design">UI/UX Design</option>
                                                <option value="Open Source/Club">Open Source/Club</option>
                                            </Select>
                                        </Field>
                                        <Field>
                                            <Label htmlFor="contact-budget">Budget</Label>
                                            <CurrencyField>
                                                <CurrencyInput id="contact-budget" name="budget" type="text" inputMode="decimal" value={formData.budget} onChange={handleChange} placeholder="e.g. 5000" required />
                                            </CurrencyField>
                                        </Field>
                                    </FieldGrid>

                                    <Field>
                                        <Label htmlFor="contact-links">Relevant links <OptionalLabel>(optional)</OptionalLabel></Label>
                                        <Input id="contact-links" name="links" type="text" value={formData.links} onChange={handleChange} placeholder="Repository, brief, or reference" maxLength={1000} />
                                    </Field>
                                </>
                            )}

                            <Field>
                                <Label htmlFor="contact-message">{formData.wantsBuild ? 'Project details' : 'Message'}</Label>
                                <Textarea id="contact-message" name="message" value={formData.message} onChange={handleChange} placeholder={formData.wantsBuild ? 'What are you building, and where are you in the process?' : 'How can we help?'} required maxLength={5000} />
                            </Field>

                            <Honeypot aria-hidden="true">
                                <label htmlFor="botField">Leave this field empty</label>
                                <input id="botField" name="botField" type="text" value={formData.botField} onChange={handleChange} tabIndex={-1} autoComplete="off" />
                            </Honeypot>

                            {error && <ErrorMessage role="alert">{error}</ErrorMessage>}

                            <Actions>
                                <PrivacyNote>We use your details to respond and send the EasyTo.ME newsletter.</PrivacyNote>
                                <SubmitButton type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Sending...' : 'Send contact request'}
                                </SubmitButton>
                            </Actions>
                        </ContactForm>
                    )}
                </ModalBody>
            </ModalCard>
        </ModalShell>
    )
}

export default Form
