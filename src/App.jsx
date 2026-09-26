import { useEffect, useState } from 'react'
import Header from './components/Header/Header'
import Hero from './components/Hero/Hero'
import Narrative from './components/Narrative/Narrative'
import Work from './components/Work/Work'
import Capabilities from './components/Capabilities/Capabilities'
import Testimonial from './components/Testimonial/Testimonial'
import CTA from './components/CTA/CTA'
import Footer from './components/Footer/Footer'
import Dither from './components/Dither'
import BuildModal from './components/BuildModal'
import PrivacyPolicy from './components/PrivacyPolicy/PrivacyPolicy'
import TermsOfService from './components/TermsOfService/TermsOfService'
import ErrorBoundary from './components/ErrorBoundary'
import { getRouteMeta, resolveRoute } from './seo/routes'
import './App.css'

function getCurrentPath() {
  if (typeof window === 'undefined') return globalThis.__EASYTO_ROUTE__ || '/'
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

function setMetaTag(selector, key, content) {
  let tag = document.head.querySelector(selector)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(key, content)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function applyRouteMeta(path) {
  const meta = getRouteMeta(resolveRoute(path))

  document.title = meta.title

  let canonical = document.head.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', meta.canonical)

  setMetaTag('meta[property="og:url"]', 'property', meta.canonical)
  setMetaTag('meta[property="og:title"]', 'property', meta.title)
  setMetaTag('meta[property="og:description"]', 'property', meta.description)
  setMetaTag('meta[name="twitter:title"]', 'name', meta.title)
  setMetaTag('meta[name="twitter:description"]', 'name', meta.description)
}

function App() {
  const [isBuildModalOpen, setIsBuildModalOpen] = useState(false)
  const [currentPath, setCurrentPath] = useState(getCurrentPath)
  const isPrivacyPolicy = currentPath === '/privacy' || currentPath === '/privacy-policy'
  const isTermsOfService = currentPath === '/terms' || currentPath === '/terms-of-service'
  const isLegalPage = isPrivacyPolicy || isTermsOfService
  const openBuildModal = () => setIsBuildModalOpen(true)
  const closeBuildModal = () => setIsBuildModalOpen(false)

  useEffect(() => {
    const handlePopState = () => setCurrentPath(getCurrentPath())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    applyRouteMeta(currentPath)
  }, [currentPath])

  return (
    <div className="app-container">
      {/* Dither Background - Full screen, receives pointer events */}
      <div className="dither-background">
        <ErrorBoundary fallback={<div className="dither-background-fallback" aria-hidden="true" />}>
          <Dither
            waveColor={[0, 0.09803921568627451, 0.8392156862745098]}
            disableAnimation={false}
            enableMouseInteraction={true}
            mouseRadius={0.2}
            colorNum={5}
            pixelSize={2}
            waveAmplitude={0.3}
            waveFrequency={2.5}
            waveSpeed={0.1}
          />
        </ErrorBoundary>
      </div>

      {/* Content layer - pointer events pass through to Dither */}
      <div className="content-layer">
        <Header onStartBuild={openBuildModal} isLegalPage={isLegalPage} />
        <main>
          {isPrivacyPolicy ? <PrivacyPolicy /> : isTermsOfService ? <TermsOfService /> : (
            <>
              <Hero />
              <Narrative />
              <Work />
              <Capabilities />
              <Testimonial />
              <CTA onStartBuild={openBuildModal} />
            </>
          )}
        </main>
        <Footer isLegalPage={isLegalPage} />
      </div>

      <BuildModal isOpen={isBuildModalOpen} onClose={closeBuildModal} />
    </div>
  )
}

export default App

