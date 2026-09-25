import React, { useEffect, useRef } from 'react';
import './CTA.css';
import Button from '../Button/Button';

function CTA({ onStartBuild }) {
    const ctaRef = useRef(null);

    useEffect(() => {
        const cta = ctaRef.current;
        if (!cta) return;

        const handleMouseMove = (e) => {
            const rect = cta.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            cta.style.setProperty('--mouse-x', `${x}%`);
            cta.style.setProperty('--mouse-y', `${y}%`);
        };

        cta.addEventListener('mousemove', handleMouseMove);
        return () => cta.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <section id="community" className="thin-cta" ref={ctaRef}>
            <div className="thin-cta-glow"></div>
            <div className="thin-cta-content">
                <div className="thin-cta-left">
                    <span className="thin-cta-status">
                        <span className="pulse-dot"></span>
                        Open for new systems
                    </span>
                    <span className="thin-cta-text mono">Let's write some exceptional code together.</span>
                </div>
                
                <div className="thin-cta-buttons">
                    <Button variant="ghost" className="thin-cta-btn secondary" magnetic onClick={onStartBuild}>
                        Contact
                    </Button>
                    <Button href="#github" variant="primary" className="thin-cta-btn primary" magnetic>
                        Join the club
                    </Button>
                </div>
            </div>
        </section>
    );
}

export default CTA;
