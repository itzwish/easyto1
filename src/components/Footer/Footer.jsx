import { useState } from 'react'
import logo from '../../assets/logo.png'
import './Footer.css'

function Footer({ isLegalPage = false }) {
    const getSectionHref = (section) => isLegalPage ? `/#${section}` : `#${section}`
    const [newsletterEmail, setNewsletterEmail] = useState('')
    const [newsletterState, setNewsletterState] = useState('idle')
    const [newsletterError, setNewsletterError] = useState('')

    const handleNewsletterSubmit = async (event) => {
        event.preventDefault()
        if (!newsletterEmail.trim() || newsletterState === 'submitting') return

        setNewsletterState('submitting')
        setNewsletterError('')

        try {
            const response = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: newsletterEmail })
            })
            const payload = await response.json().catch(() => null)

            if (!response.ok) {
                throw new Error(payload?.error || 'Unable to join the newsletter right now.')
            }

            setNewsletterEmail('')
            setNewsletterState(payload?.alreadySubscribed ? 'already' : 'success')
        } catch (submissionError) {
            setNewsletterState('error')
            setNewsletterError(submissionError instanceof Error ? submissionError.message : 'Unable to join the newsletter right now.')
        }
    }

    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-kicker">(Connect)</div>

                <div className="footer-hero">
                    <h2>JOIN THE</h2>
                    <h2>COMMUNITY</h2>
                    <div className="footer-rule" aria-hidden="true">
                        <span>+</span>
                        <i></i>
                        <span>+</span>
                    </div>
                    <p>A developer den for people who care how things work. Open source, thoughtful systems, and tools built to ship.</p>
                </div>

                <div className="footer-cards">
                    <section className="footer-card footer-newsletter-card">
                        <div className="footer-card-label"><span className="footer-status-dot"></span>Newsletter</div>
                        <h3>Stay updated</h3>
                        {newsletterState === 'success' ? (
                            <p className="footer-newsletter-success" role="status">You&apos;re on the list. Check your inbox for confirmation.</p>
                        ) : newsletterState === 'already' ? (
                            <p className="footer-newsletter-success" role="status">This email is already subscribed to the newsletter.</p>
                        ) : (
                            <form className="footer-newsletter-form" onSubmit={handleNewsletterSubmit} aria-busy={newsletterState === 'submitting'}>
                                <label className="sr-only" htmlFor="footer-newsletter-email">Email address</label>
                                <input
                                    id="footer-newsletter-email"
                                    type="email"
                                    required
                                    value={newsletterEmail}
                                    onChange={(event) => setNewsletterEmail(event.target.value)}
                                    placeholder="you@domain.com"
                                    disabled={newsletterState === 'submitting'}
                                />
                                <button type="submit" disabled={newsletterState === 'submitting'}>
                                    {newsletterState === 'submitting' ? 'Joining...' : <>Join <span aria-hidden="true">↗</span></>}
                                </button>
                            </form>
                        )}
                        {newsletterState === 'error' && <p className="footer-newsletter-error" role="alert">{newsletterError}</p>}
                    </section>

                    <section className="footer-card">
                        <h4>Explore</h4>
                        <ul>
                            <li><a href="https://github.com/itzwish" target="_blank" rel="noreferrer">GitHub</a></li>
                            <li><a href={getSectionHref('work')}>Selected work</a></li>
                            <li><a href={getSectionHref('capabilities')}>Capabilities</a></li>
                            <li><a href={getSectionHref('process')}>Our approach</a></li>
                        </ul>
                    </section>

                    <section className="footer-card">
                        <h4>Services</h4>
                        <ul>
                            <li><a href={getSectionHref('capabilities')}>Full-stack apps</a></li>
                            <li><a href={getSectionHref('capabilities')}>API development</a></li>
                            <li><a href={getSectionHref('capabilities')}>UI/UX design</a></li>
                            <li><a href="mailto:team@easyto.me">Start a conversation</a></li>
                        </ul>
                    </section>

                    <section className="footer-card">
                        <h4>Company</h4>
                        <ul>
                            <li><a href={getSectionHref('work')}>Work</a></li>
                            <li><a href={getSectionHref('community')}>Community</a></li>
                            <li><a href="/privacy">Privacy Policy</a></li>
                            <li><a href="/terms">Terms of Service</a></li>
                            <li><a href="mailto:team@easyto.me">Contact</a></li>
                            <li><a href="https://github.com/itzwish" target="_blank" rel="noreferrer">Open source</a></li>
                        </ul>
                    </section>
                </div>

                <div className="footer-bottom">
                    <div className="footer-brand">
                        <img src={logo} alt="EasyTo.ME" className="footer-logo" />
                        <div className="footer-meta">
                            <span>© 2026 EasyTo.ME</span>
                            <span className="footer-meta-divider">·</span>
                            <span>Built for better systems</span>
                        </div>
                    </div>
                    <div className="footer-bottom-links">
                        <a href="mailto:team@easyto.me">Email</a>
                        <a href="https://github.com/itzwish" target="_blank" rel="noreferrer" aria-label="EasyTo.ME on GitHub">
                            <i className="ri-github-fill" aria-hidden="true"></i>
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
