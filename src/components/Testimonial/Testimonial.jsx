import { useEffect, useRef } from 'react'
import './Testimonial.css'

function Testimonial() {
    const sectionRef = useRef(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible')
                    }
                })
            },
            { threshold: 0.2 }
        )

        const elements = sectionRef.current?.querySelectorAll('.reveal')
        elements?.forEach(el => observer.observe(el))

        return () => observer.disconnect()
    }, [])

    return (
        <section className="testimonial" ref={sectionRef}>
            <div className="container">
                <div className="testimonial-header reveal">
                    <div className="quote-mark">"</div>
                    <span className="testimonial-label mono">Technical Proof</span>
                    <h2 className="testimonial-title">
                        Built for teams that <span className="accent">ship with confidence</span>
                    </h2>
                </div>
                <div className="testimonial-layout">
                    <div className="testimonial-left reveal">
                        <div className="testimonial-author-card vertical-layout">
                            <div className="developer-avatar" aria-hidden="true">MC</div>
                            <div className="author-info-vertical">
                                <div className="author-name-row">
                                    <span className="author-name-large">Maya Chen</span>
                                    <span className="author-verified" title="Verified Client">
                                        <i className="ri-verified-badge-fill"></i>
                                    </span>
                                </div>
                                <span className="author-role mono">Lead Engineer</span>
                                <span className="author-company mono">Northstar Systems</span>
                            </div>
                        </div>
                    </div>

                    <div className="testimonial-right reveal reveal-delay-1">
                        <blockquote className="testimonial-quote">
                            <p>EasyTo.ME made the codebase feel navigable again. The architecture was <em>clearer</em>, reviews became more focused, and our deployment loop went from a weekly negotiation to something the team could run with confidence.</p>
                            <p>The biggest improvement was not just the code — it was how much easier it became to <em>work on the code.</em></p>
                        </blockquote>

                        <div className="metrics-bar">
                            <div className="metric-item">
                                <span className="metric-value">100%</span>
                                <span className="metric-label mono">Typed critical surfaces</span>
                            </div>
                            <div className="metric-divider"></div>
                            <div className="metric-item">
                                <span className="metric-value">0</span>
                                <span className="metric-label mono">Critical CVEs in release</span>
                            </div>
                            <div className="metric-divider"></div>
                            <div className="metric-item">
                                <span className="metric-value">24/7</span>
                                <span className="metric-label mono">Automated checks & alerts</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Testimonial
