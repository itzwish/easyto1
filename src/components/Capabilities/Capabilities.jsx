import { useEffect, useRef } from 'react'
import './Capabilities.css'
import CurvedLoop from '../CurvedLoop'

const capabilities = [
    {
        icon: 'ri-code-s-slash-line',
        title: 'Frontend Engineering',
        description: 'React.js, Next.js, and TypeScript interfaces that stay fast and maintainable.',
    },
    {
        icon: 'ri-server-line',
        title: 'Backend & APIs',
        description: 'Node.js services, REST and GraphQL APIs, auth, integrations, and clear contracts.',
    },
    {
        icon: 'ri-database-2-line',
        title: 'Database Architecture',
        description: 'PostgreSQL schemas, migrations, indexing, and data models built for change.',
    },
    {
        icon: 'ri-git-branch-line',
        title: 'DevOps & CI/CD',
        description: 'Docker, automated pipelines, repeatable environments, and observable releases.',
    },
    {
        icon: 'ri-refresh-line',
        title: 'Code Audits & Refactoring',
        description: 'Technical debt reduction, architecture reviews, and safer incremental upgrades.',
    },
    {
        icon: 'ri-community-line',
        title: 'Community & Hackathons',
        description: 'Collaborative builds, mentorship, open-source contribution, and shared context.',
    },
]

const tools = ['REACT.JS', 'NEXT.JS', 'TYPESCRIPT', 'POSTGRESQL', 'DOCKER', 'NODE.JS', 'TAILWIND CSS']

function Capabilities() {
    const sectionRef = useRef(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible')
                    }
                })
            },
            { threshold: 0.1, rootMargin: '-50px' }
        )

        const elements = sectionRef.current?.querySelectorAll('.reveal')
        elements?.forEach((el) => observer.observe(el))

        return () => observer.disconnect()
    }, [])

    return (
        <section id="capabilities" className="capabilities" ref={sectionRef}>
            <div className="container">
                <div className="cap-header-row reveal">
                    <span className="section-label mono">Capabilities / Core Skills</span>
                    <h2 className="capabilities-title">
                        Core skills for<br />
                        <span className="accent">shipping well</span>
                    </h2>
                </div>

                <div className="cap-grid">
                    {capabilities.map((cap, index) => (
                        <div
                            className={`cap-card reveal reveal-delay-${(index % 3) + 1}`}
                            key={index}
                        >
                            <div className="cap-icon">
                                <i className={cap.icon}></i>
                            </div>
                            <div className="cap-text">
                                <h3 className="cap-title">{cap.title}</h3>
                                <p className="cap-desc">{cap.description}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tool curved loop */}
                <div className="reveal" style={{ margin: '1rem 0' }}>
                    <CurvedLoop
                        marqueeText={tools.join(' ✦ ') + ' ✦ '}
                        speed={0.8}
                        curveAmount={0}
                        direction="left"
                        interactive
                        className="capabilities-loop-text"
                    />
                </div>
            </div>
        </section>
    )
}

export default Capabilities
