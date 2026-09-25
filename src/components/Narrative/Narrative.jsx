import { useEffect, useRef } from 'react'
import './Narrative.css'

const problems = [
    {
        number: '01',
        title: 'Tech debt compounds quietly',
        description: 'Quick patches become permanent architecture. Naming drifts, responsibilities blur, and every new feature takes longer than it should.'
    },
    {
        number: '02',
        title: 'The pipeline is the bottleneck',
        description: 'Manual releases, inconsistent environments, and unclear ownership turn shipping into a process of fire drills.'
    },
    {
        number: '03',
        title: 'Good code gets stuck in silos',
        description: 'Ideas fragment across tickets, tools, and people. Without shared context or thoughtful review, hard-won knowledge disappears.'
    }
]

function Narrative() {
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
        <section id="process" className="narrative" ref={sectionRef}>
            <div className="container">
                {/* Section header */}
                <div className="narrative-header reveal">
                    <span className="section-label mono">The Problem</span>
                    <h2 className="narrative-title">
                        The codebase should not<br />
                        <span className="strike">fight your team.</span>
                    </h2>
                </div>

                {/* Problem cards */}
                <div className="problem-grid">
                    {problems.map((problem, index) => (
                        <div
                            className={`problem-card reveal reveal-delay-${index + 1}`}
                            key={problem.number}
                        >
                            <span className="problem-number mono">{problem.number}</span>
                            <h3 className="problem-title">{problem.title}</h3>
                            <p className="problem-desc">{problem.description}</p>
                        </div>
                    ))}
                </div>

                {/* Solution */}
                <div className="solution reveal">
                    <div className="solution-line"></div>
                    <div className="solution-content">
                        <span className="section-label mono accent">The Solution</span>
                        <h3 className="solution-title">
                            Build the system<br />
                            <span className="accent">around the team.</span>
                        </h3>
                        <p className="solution-desc">
                            We create the technical foundation your team needs to move quickly without sacrificing clarity or control. The result is software that is easier to build, easier to operate, and easier for the next developer to understand.
                        </p>
                        <ul className="solution-list">
                            <li><strong>Clean architecture.</strong> Clear boundaries, predictable dependencies, and code that stays easy to navigate.</li>
                            <li><strong>CI/CD automation.</strong> Repeatable environments and deployment workflows that remove guesswork from shipping.</li>
                            <li><strong>Peer review by default.</strong> Focused review loops that improve quality and keep architectural decisions visible.</li>
                            <li><strong>Performance from day one.</strong> Fast pages, efficient queries, and observable systems designed for production.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Narrative
