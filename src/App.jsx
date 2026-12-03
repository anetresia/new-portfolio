import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navigation from './components/Navigation'
import Hero from './sections/Hero'
import { About, Skills, Projects, Journey, Certifications, Contact, Footer } from './sections/PortfolioSections'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const main = useRef(null)

  useEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('[data-reveal]', main.current).forEach(element => {
        if (element.getBoundingClientRect().bottom < 0) return
        gsap.fromTo(element, { y: 14 }, {
          y: 0, duration: 0.62, ease: 'power2.out', clearProps: 'transform',
          scrollTrigger: { trigger: element, start: 'top 94%', once: true },
        })
      })
      gsap.fromTo('.timeline-line', { scaleY: 0.2 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 88%', end: 'bottom 72%', scrub: true },
      })
    }, main.current)
    return () => media.revert()
  }, [])

  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Navigation />
    <main id="main-content" ref={main} tabIndex={-1}>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Journey />
      <Certifications />
      <Contact />
    </main>
    <Footer />
  </>
}
