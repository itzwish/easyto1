import { useEffect, useRef } from 'react'
import './Hero.css'
import Button from '../Button/Button'

function Hero() {
    const heroRef = useRef(null)

    useEffect(() => {
        const hero = heroRef.current
        if (!hero) return

        const handleMouseMove = (e) => {
            const rect = hero.getBoundingClientRect()
            const x = ((e.clientX - rect.left) / rect.width) * 100
            const y = ((e.clientY - rect.top) / rect.height) * 100
            hero.style.setProperty('--mouse-x', `${x}%`)
            hero.style.setProperty('--mouse-y', `${y}%`)
        }

        hero.addEventListener('mousemove', handleMouseMove)
        return () => hero.removeEventListener('mousemove', handleMouseMove)
    }, [])

    return (
        <section className="hero" ref={heroRef}>
            <div className="hero-spotlight"></div>

            <div className="container">
                <div className="hero-content">
                    <div className="hero-eyebrow">
                        <span className="eyebrow-line"></span>
                        <span className="mono">OPEN SOURCE • COMMUNITY-DRIVEN • BUILT TO SHIP</span>
                    </div>

                    <h1 className="hero-title">
                        <span className="title-line">
                            <span className="title-word">RAW CODE</span>
                            <span className="title-arrow">→</span>
                            <span className="title-word accent">REFINED SYSTEMS</span>
                        </span>
                    </h1>

                    <p className="hero-tagline">The developer den for people who care how things work.</p>

                    <p className="hero-subtitle">
                        We partner with engineering teams to architect, build, and deploy scalable software with zero tech debt.
                    </p>

                    <div className="hero-cta">
                        <Button href="https://github.com/itzwish" target="_blank" rel="noreferrer" variant="primary" magnetic>
                            Explore Repos <i className="ri-arrow-right-line"></i>
                        </Button>
                        <Button href="#community" className="hero-booking-button" magnetic>
                            <span className="hero-booking-title">Join the Club</span>
                            <span className="hero-booking-chip mono">DISCORD</span>
                        </Button>
                    </div>

                    <div className="hero-trust">
                        <span className="trust-label mono">Modern Stack</span>
                        <div className="trust-logos">
                            <span className="trust-logo">React.js</span>
                            <span className="trust-divider">•</span>
                            <span className="trust-logo">Next.js</span>
                            <span className="trust-divider">•</span>
                            <span className="trust-logo">TypeScript</span>
                            <span className="trust-divider">•</span>
                            <span className="trust-logo">PostgreSQL</span>
                            <span className="trust-divider">•</span>
                            <span className="trust-logo">Docker</span>
                            <span className="trust-divider">•</span>
                            <span className="trust-logo">Node.js</span>
                            <span className="trust-divider">•</span>
                            <span className="trust-logo">Tailwind CSS</span>
                        </div>
                    </div>
                </div>

                <div className="hero-stats">
                    <div className="stat">
                        <span className="stat-number">100%</span>
                        <span className="stat-label mono">Typed Critical Surfaces</span>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="stat">
                        <span className="stat-number">1</span>
                        <span className="stat-label mono">Commit-to-Prod Pipeline</span>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="stat">
                        <span className="stat-number">24/7</span>
                        <span className="stat-label mono">Automated Monitoring</span>
                    </div>
                </div>
            </div>

            {/* Scroll indicator */}
            <div className="hero-scroll">
                <span className="mono">Scroll</span>
                <div className="scroll-line"></div>
            </div>
        </section>
    )
}

export default Hero
