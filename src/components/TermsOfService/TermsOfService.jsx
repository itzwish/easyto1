import '../PrivacyPolicy/PrivacyPolicy.css'
import './TermsOfService.css'

function TermsOfService() {
    return (
        <section className="privacy-policy terms-of-service" aria-labelledby="terms-of-service-title">
            <div className="privacy-policy-shell">
                <header className="privacy-policy-header">
                    <span className="privacy-policy-kicker">(Legal / 02)</span>
                    <h1 id="terms-of-service-title">Terms of Service</h1>
                    <p className="privacy-policy-date">Effective Date: September 25, 2026</p>
                </header>

                <div className="privacy-policy-content">
                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-agreement">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">01</span>
                            <h2 id="terms-of-service-agreement">Agreement to Terms</h2>
                        </div>
                        <p>
                            By accessing or using EasyTo.ME, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, then you may not access the website or use our services.
                        </p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-ip">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">02</span>
                            <h2 id="terms-of-service-ip">Intellectual Property Rights</h2>
                        </div>
                        <p>
                            Unless otherwise indicated, the website is our proprietary property. All source code, databases, functionality, software, website designs, audio, video, text, photographs, and graphics on the site (collectively, the &quot;Content&quot;) are owned or controlled by us.
                        </p>
                        <p className="terms-of-service-note">
                            <strong>Note:</strong> Client projects and codebases developed by EasyTo.ME for third parties are governed by their respective independent Master Services Agreements (MSAs) or freelance contracts, independent of these website terms.
                        </p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-conduct">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">03</span>
                            <h2 id="terms-of-service-conduct">User Representations and Conduct</h2>
                        </div>
                        <p>By using the Site, you represent and warrant that:</p>
                        <ul className="privacy-policy-list">
                            <li>All registration or contact information you submit will be true, accurate, current, and complete.</li>
                            <li>You will not use the Site for any illegal or unauthorized purpose.</li>
                            <li>You will not access the Site through automated or non-human means (e.g., bots, scripts) to extract data or spam our contact systems.</li>
                        </ul>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-third-party">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">04</span>
                            <h2 id="terms-of-service-third-party">Third-Party Websites and Content</h2>
                        </div>
                        <p>
                            The Site may contain links to other websites (&quot;Third-Party Websites&quot;). Such Third-Party Websites are not investigated, monitored, or checked for accuracy, appropriateness, or completeness by us, and we are not responsible for any Third-Party Websites accessed through the Site.
                        </p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-warranties">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">05</span>
                            <h2 id="terms-of-service-warranties">Disclaimer of Warranties</h2>
                        </div>
                        <p>
                            The site is provided on an AS-IS and AS-AVAILABLE basis. You agree that your use of the site and our services will be at your sole risk. To the fullest extent permitted by law, we disclaim all warranties, express or implied, in connection with the site and your use thereof.
                        </p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-liability">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">06</span>
                            <h2 id="terms-of-service-liability">Limitation of Liability</h2>
                        </div>
                        <p>
                            In no event will we, our directors, employees, or agents be liable to you or any third party for any direct, indirect, consequential, exemplary, incidental, special, or punitive damages, including lost profit, lost revenue, loss of data, or other damages arising from your use of the site, even if we have been advised of the possibility of such damages.
                        </p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-law">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">07</span>
                            <h2 id="terms-of-service-law">Governing Law</h2>
                        </div>
                        <p>
                            These Terms shall be governed by and defined following the laws of Bangladesh. EasyTo.ME and yourself irrevocably consent that the courts of Sylhet, Bangladesh shall have exclusive jurisdiction to resolve any dispute which may arise in connection with these terms.
                        </p>
                    </section>

                    <section className="privacy-policy-section" aria-labelledby="terms-of-service-modifications">
                        <div className="privacy-policy-section-heading">
                            <span className="privacy-policy-section-number">08</span>
                            <h2 id="terms-of-service-modifications">Modifications to Terms</h2>
                        </div>
                        <p>
                            We reserve the right, in our sole discretion, to make changes or modifications to these Terms of Service at any time and for any reason. We will alert you about any changes by updating the &quot;Effective Date&quot; of these Terms.
                        </p>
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

export default TermsOfService
