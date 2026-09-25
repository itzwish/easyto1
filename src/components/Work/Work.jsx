import { useEffect, useRef } from 'react'
import './Work.css'

const workItems = [
    {
        index: '01',
        title: 'LAUNCHPAD',
        category: 'SaaS Infrastructure',
        metric: 'Multi-tenant',
        href: '#github',
        description: 'A modular SaaS foundation with authentication, role-based access, and production-grade.'
    },
    {
        index: '02',
        title: 'RELAY API',
        category: 'APIs & Developer Tools',
        metric: 'Typed contracts',
        href: '#github',
        description: 'A typed API layer with predictable contracts, useful error states, and clear documentation.'
    },
    {
        index: '03',
        title: 'EASYKIT',
        category: 'Open Source & Community',
        metric: 'Open packages',
        href: '#github',
        description: 'Reusable React and TypeScript packages built for consistency, accessibility, and fast iteration.'
    }
]

function Work() {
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
            { threshold: 0.1, rootMargin: '-50px' }
        )

        const elements = sectionRef.current?.querySelectorAll('.reveal')
        elements?.forEach(el => observer.observe(el))

        return () => observer.disconnect()
    }, [])

    return (
        <section id="work" className="work" ref={sectionRef}>
            <div className="container">
                <div className="work-header reveal">
                    <div className="work-header-left">
                        <span className="section-label mono">Selected Work</span>
                        <h2 className="work-title">
                            Built for<br />
                            <span className="text-muted">real-world scale</span>
                        </h2>
                    </div>
                </div>

                <div className="work-grid">
                    {workItems.map((item, idx) => (
                        <a
                            href={item.href}
                            className={`work-item reveal reveal-delay-${idx + 1}`}
                            key={item.index}
                        >
                            <div className="work-item-header">
                                <span className="work-index mono">{item.index}</span>
                                <div className="work-meta">
                                    <span className="work-category">{item.category}</span>
                                    <span className="work-metric mono">{item.metric}</span>
                                </div>
                            </div>
                            <h3 className="work-item-title">{item.title}</h3>
                            <p className="work-item-desc">{item.description}</p>
                            <div className="work-item-arrow">
                                <i className="ri-arrow-right-up-line"></i>
                            </div>
                        </a>
                    ))}
                    
                    <a 
                        id="github"
                        href="https://github.com/itzwish"
                        target="_blank"
                        rel="noreferrer"
                        className="portfolio-window reveal reveal-delay-4"
                    >
                        {/* macOS title bar */}
                        <div className="window-titlebar">
                            <div className="window-dots">
                                <span className="dot dot-red"></span>
                                <span className="dot dot-yellow"></span>
                                <span className="dot dot-green"></span>
                            </div>
                            <span className="window-title mono">github — source code</span>
                        </div>
                        
                        {/* Window body */}
                        <div className="window-body">
                            <div className="window-folder-icon">
                                <i className="ri-folder-5-fill"></i>
                            </div>
                            <div className="window-info">
                                <span className="window-heading">Explore the repositories</span>
                                <span className="window-sub mono">Open source, documented, ready to fork</span>
                            </div>
                            <div className="window-cta">
                                <span className="window-cta-text mono">View GitHub</span>
                                <i className="ri-arrow-right-up-line"></i>
                            </div>
                        </div>
                    </a>
                </div>
            </div>
        </section>
    )
}

export default Work
