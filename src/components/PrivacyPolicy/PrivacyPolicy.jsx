import './PrivacyPolicy.css'

function PrivacyPolicy() {
    return (
        <section className="privacy-policy" aria-labelledby="privacy-policy-title">
            <div className="privacy-policy-shell">
                <header className="privacy-policy-header">
                    <span className="privacy-policy-kicker">(Legal / 01)</span>
                    <h1 id="privacy-policy-title">Privacy Policy</h1>
                    <p className="privacy-policy-date">Effective Date: September 25, 2026</p>
                </header>

                <div className="privacy-policy-content">
                    <section className="privacy-policy-section" aria-labelledby="privacy-policy-introduction">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">01</span>
                            <h2 id="privacy-policy-introduction">Introduction</h2>
                        </div>
                        <p>
                            Welcome to EasyTo.ME (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We respect your privacy and are committed to protecting your personal data. This Privacy Policy will inform you as to how we look after your personal data when you visit our website and tell you about your privacy rights.
                        </p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="privacy-policy-data">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">02</span>
                            <h2 id="privacy-policy-data">The Data We Collect About You</h2>
                        </div>
                        <p>We may collect, use, store, and transfer different kinds of personal data about you, which we have grouped together as follows:</p>
                        <ul className="privacy-policy-list">
                            <li><strong>Identity Data:</strong> Includes first name, last name, or similar identifiers provided via our contact forms.</li>
                            <li><strong>Contact Data:</strong> Includes email address.</li>
                            <li><strong>Message Data:</strong> Includes the contents of any project inquiries or messages you send to us through our contact form.</li>
                            <li><strong>Technical Data:</strong> Includes internet protocol (IP) address, browser type and version, time zone setting, and operating system used to access our site.</li>
                        </ul>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="privacy-policy-use">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">03</span>
                            <h2 id="privacy-policy-use">How We Use Your Personal Data</h2>
                        </div>
                        <p>We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:</p>
                        <ul className="privacy-policy-list">
                            <li>To respond to your direct inquiries and project requests.</li>
                            <li>To send you our developer newsletter, if you have actively opted in.</li>
                            <li>To operate and maintain our website infrastructure securely.</li>
                        </ul>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="privacy-policy-providers">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">04</span>
                            <h2 id="privacy-policy-providers">Third-Party Service Providers</h2>
                        </div>
                        <p>We do not sell your personal data. We share your data only with trusted third-party vendors who assist us in operating our website and business. These include:</p>
                        <ul className="privacy-policy-list">
                            <li><strong>EmailOctopus:</strong> Used to manage our newsletter subscriptions and distribute emails.</li>
                            <li><strong>Lark Suite:</strong> Used as our internal communication and email routing infrastructure for contact form submissions.</li>
                        </ul>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="privacy-policy-security">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">05</span>
                            <h2 id="privacy-policy-security">Data Security &amp; Retention</h2>
                        </div>
                        <p>We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way. We will only retain your personal data for as long as necessary to fulfill the purposes we collected it for, including for the purposes of satisfying any legal, accounting, or reporting requirements.</p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="privacy-policy-rights">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">06</span>
                            <h2 id="privacy-policy-rights">Your Legal Rights</h2>
                        </div>
                        <p>Under certain circumstances, you have rights under data protection laws in relation to your personal data, including the right to:</p>
                        <ul className="privacy-policy-list">
                            <li>Request access to your personal data.</li>
                            <li>Request correction of your personal data.</li>
                            <li>Request erasure of your personal data.</li>
                            <li>Withdraw consent at any time (e.g., unsubscribing from our newsletter via the link provided in every email).</li>
                        </ul>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="privacy-policy-contact">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">07</span>
                            <h2 id="privacy-policy-contact">Contact Us</h2>
                        </div>
                        <p>If you have any questions about this Privacy Policy or our privacy practices, please contact us at: <a href="mailto:team@easyto.me">team@easyto.me</a>.</p>
                    </section>
                </div>

                <footer className="privacy-policy-footer">
                    <a className="privacy-policy-back" href="/">← Back to EasyTo.ME</a>
                    <a className="privacy-policy-email" href="mailto:team@easyto.me">Contact the team <span aria-hidden="true">↗</span></a>
                </footer>
            </div>
        </section>
    )
}

export default PrivacyPolicy
