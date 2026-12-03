import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { MagneticLink, Media, SocialLinks } from '../components/Common'
import { profile } from '../data/profile'

const HeroScene = lazy(() => import('../components/three/HeroScene'))
const nameParts = profile.name.trim().split(/\s+/)
const surname = nameParts.length > 1 ? nameParts.pop() : ''

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

const entrance = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
}

export default function Hero() {
  const reduced = useReducedMotion()
  const pointer = useRef({ x: 0, y: 0 })
  const visual = useRef(null)
  const [visible, setVisible] = useState(false)
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 767px)').matches)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setCompact(query.matches)
    query.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(visual.current)
    return () => {
      observer.disconnect()
      query.removeEventListener('change', update)
    }
  }, [])

  function parallax(event, reset = false) {
    if (reduced || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = reset ? 0 : ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
    const y = reset ? 0 : ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
    pointer.current = { x, y }
    visual.current.style.setProperty('--portrait-x', x * 8 + 'px')
    visual.current.style.setProperty('--portrait-y', y * 7 + 'px')
  }

  return <section id="home" className="hero" aria-labelledby="hero-title" onPointerMove={parallax} onPointerLeave={event => parallax(event, true)}>
    <div className="container">
      <div className="row align-items-center gy-4">
        <motion.div className="col-lg-6 hero-copy" initial={reduced ? false : 'hidden'} animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
          <motion.p className="eyebrow hero-greeting" variants={reduced ? undefined : entrance}>Hello, I'm</motion.p>
          <motion.h1 id="hero-title" variants={reduced ? undefined : entrance}>{nameParts.join(' ')}{surname && <> <em>{surname}</em></>}</motion.h1>
          <motion.p className="hero-role" variants={reduced ? undefined : entrance}>{profile.title}</motion.p>
          <motion.p className="hero-tagline" variants={reduced ? undefined : entrance}>{profile.tagline}</motion.p>
          <motion.div className="actions" variants={reduced ? undefined : entrance}>
            <MagneticLink className="action action-primary" href="#projects">Explore My Work</MagneticLink>
            <MagneticLink className="action action-outline" href="#contact">Contact Me</MagneticLink>
          </motion.div>
          <motion.div className="hero-socials" variants={reduced ? undefined : entrance}><SocialLinks /></motion.div>
        </motion.div>
        <div className="col-lg-6">
          <figure className="hero-visual" ref={visual}>
            <div className="orbit-lines" aria-hidden="true" />
            <div className="hero-canvas" aria-hidden="true">
              {visible && !reduced && <SceneBoundary><Suspense fallback={null}><HeroScene pointer={pointer} compact={compact} /></Suspense></SceneBoundary>}
            </div>
            <div className="portrait">
              <Media path={profile.portrait} alt={'Professional portrait of ' + profile.name} lazy={false} placeholder={
                <div className="portrait-placeholder" role="img" aria-label="Portrait placeholder">
                  <span aria-hidden="true">{profile.monogram}<i>.</i></span>
                </div>
              } />
            </div>
            <figcaption className="eyebrow">{profile.location}</figcaption>
          </figure>
        </div>
      </div>
      <a className="scroll-cue" href="#about"><ChevronDown size={17} aria-hidden="true" /> Scroll to About</a>
    </div>
  </section>
}


