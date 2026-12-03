import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ExternalLink, Github, Users } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Media } from '../components/Common'
import { projects } from '../data/projects'
import '../styles/projects.css'

gsap.registerPlugin(ScrollTrigger)
const BasketScene = lazy(() => import('../components/three/BasketScene'))
const desktop = '(min-width: 992px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)'
const projectHold = 4
const scrollIdle = 0.8

function fanStyle(index, count) {
  const left = index % 2 === 1
  const sideCount = Math.floor((count - (left ? 0 : 1)) / 2)
  const edge = index === 0 ? 0 : Math.ceil(index / 2) / sideCount
  return {
    '--fan-offset': left ? -edge : edge,
    '--fan-edge': edge,
    '--fan-order': count - index + 2,
  }
}

class BasketBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

function ProjectCard({ project }) {
  const { id, title, subtitle, category, featured, description, technologies, teamSize, url, repo, image } = project
  return <article className="project-card">
    <div className={'project-media media-' + id}>
      <Media path={image} alt={title + ' application screenshot'} lazy={false} placeholder={
        <div className="project-placeholder" role="img" aria-label={title + ' screenshot placeholder'}>
          <span aria-hidden="true">{title.charAt(0)}</span>
        </div>
      } />
    </div>
    <div className="project-copy">
      <p className="eyebrow project-meta">{featured ? 'Featured ' : ''}{category}
        {teamSize && <span><Users size={15} aria-hidden="true" /> {teamSize} members</span>}
      </p>
      <h3>{title}</h3>
      {subtitle && <p className="project-description">{subtitle}</p>}
      <p className="project-description">{description}</p>
      {technologies && <p className="project-description">{technologies.join(' · ')}</p>}
      <div className="project-links">
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={'View Live Project: ' + title}>
          View Live Project <ExternalLink size={16} aria-hidden="true" />
        </a>
        {repo && <a href={repo} target="_blank" rel="noopener noreferrer"><Github size={17} aria-hidden="true" /> GitHub</a>}
      </div>
    </div>
  </article>
}

export function Projects() {
  const section = useRef(null)
  const stage = useRef(null)
  const trigger = useRef(null)
  const selectProject = useRef(null)
  const [near, setNear] = useState(false)
  const [desktopLayout, setDesktopLayout] = useState(() => window.matchMedia(desktop).matches)
  const [interactive, setInteractive] = useState(false)
  const [active, setActive] = useState(-1)

  useEffect(() => {
    const viewport = window.matchMedia(desktop)
    const onViewportChange = () => setDesktopLayout(viewport.matches)
    viewport.addEventListener('change', onViewportChange)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      observer.disconnect()
    }, { rootMargin: '320px' })
    observer.observe(section.current)
    return () => {
      viewport.removeEventListener('change', onViewportChange)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const media = gsap.matchMedia()
    media.add(desktop, () => {
      const root = stage.current
      const cards = gsap.utils.toArray('.basket-project', root)
      root.classList.add('basket-pinned')
      let current = -1
      setInteractive(true)
      const timeline = gsap.timeline({
        paused: true,
        onUpdate() {
          const time = timeline.time()
          const step = Math.min(cards.length - 1, Math.floor(time))
          const elapsed = time - step
          const index = elapsed >= 0.42 && (elapsed <= 0.84 ||
            (step === cards.length - 1 && time <= cards.length)) ? step : -1
          if (index !== current) {
            current = index
            setActive(index)
          }
        },
      })
      cards.forEach((slot, index) => {
        // CSS defines the resting fan. Scroll only supplies the lift and focus amounts.
        timeline.set(slot, { '--front': 30 }, index + 0.10)
        timeline.to(slot, { '--lift': 1, duration: 0.21, ease: 'power1.inOut' }, index + 0.10)
        timeline.set(slot, { '--clip-drop': '100%' }, index + 0.31)
        timeline.to(slot, { '--focus': 1, duration: 0.22, ease: 'power2.out' }, index + 0.31)
        const returnAt = index === cards.length - 1 ? cards.length : index + 0.72
        timeline.to(slot, { '--focus': 0, duration: 0.18, ease: 'power1.in' }, returnAt)
        timeline.set(slot, { '--clip-drop': '0%' }, returnAt + 0.18)
        timeline.to(slot, { '--lift': 0, duration: 0.19, ease: 'power2.out' }, returnAt + 0.18)
        timeline.set(slot, { '--front': 0 }, returnAt + 0.37)
      })
      let visible = false
      let hovered = false
      let scrolling = false
      let playback
      let lastProgress = 0

      function syncPlayback() {
        const canPlay = visible && !document.hidden && !scrolling && !hovered &&
          !root.contains(document.activeElement)
        if (!canPlay) {
          playback?.pause()
        } else if (playback) {
          playback.resume()
        } else {
          revealNext()
        }
      }

      function play(next) {
        playback = next
        syncPlayback()
      }

      function revealNext() {
        const time = timeline.time()
        if (time >= timeline.duration()) timeline.time(0)
        const position = timeline.time()
        const step = Math.min(cards.length - 1, Math.floor(position))
        const returnAt = step === cards.length - 1 ? cards.length : step + 0.72
        const index = position > returnAt ? step + 1 : step
        if (index === cards.length) {
          play(timeline.tweenTo(timeline.duration(), { paused: true, onComplete: revealNext }))
          return
        }
        function hold() {
          play(gsap.delayedCall(projectHold, () => {
            const end = index === cards.length - 1 ? timeline.duration() : index + 1.09
            play(timeline.tweenTo(end, { paused: true, onComplete: revealNext }))
          }).pause())
        }
        const openAt = index + 0.53
        if (position >= openAt) hold()
        else play(timeline.tweenTo(openAt, { paused: true, onComplete: hold }))
      }

      const settleScroll = gsap.delayedCall(scrollIdle, () => {
        scrolling = false
        syncPlayback()
      }).pause()
      function onPageScroll() {
        if (!visible || document.hidden) return
        scrolling = true
        settleScroll.restart(true)
        syncPlayback()
      }
      function useScroll(progress) {
        playback?.kill()
        playback = null
        scrolling = true
        timeline.time(progress * cards.length)
        settleScroll.restart(true)
      }
      const scroll = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: () => '+=' + cards.length * Math.min(330, window.innerHeight * 0.36),
        pin: true,
        onUpdate({ progress }) {
          if (progress === lastProgress) return
          lastProgress = progress
          if (visible && !document.hidden) useScroll(progress)
        },
      })
      trigger.current = scroll
      selectProject.current = index => {
        useScroll((index + 0.60) / cards.length)
        window.scrollTo({
          top: scroll.start + (scroll.end - scroll.start) * ((index + 0.60) / cards.length),
          behavior: 'instant',
        })
      }
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= 0.5
        syncPlayback()
      }, { threshold: 0.5 })
      observer.observe(root)
      function trackHover(event) {
        if (event.pointerType === 'touch') return
        const target = event.type === 'pointerout' ? event.relatedTarget : event.target
        hovered = target instanceof Element && root.contains(target) &&
          Boolean(target.closest('.basket-project:not([inert])'))
        syncPlayback()
      }
      function onFocusOut() {
        queueMicrotask(() => {
          if (trigger.current === scroll) syncPlayback()
        })
      }
      root.addEventListener('pointerover', trackHover)
      root.addEventListener('pointerout', trackHover)
      root.addEventListener('focusin', syncPlayback)
      root.addEventListener('focusout', onFocusOut)
      document.addEventListener('visibilitychange', syncPlayback)
      window.addEventListener('scroll', onPageScroll, { passive: true })
      return () => {
        observer.disconnect()
        playback?.kill()
        settleScroll.kill()
        root.removeEventListener('pointerover', trackHover)
        root.removeEventListener('pointerout', trackHover)
        root.removeEventListener('focusin', syncPlayback)
        root.removeEventListener('focusout', onFocusOut)
        document.removeEventListener('visibilitychange', syncPlayback)
        window.removeEventListener('scroll', onPageScroll)
        trigger.current = null
        selectProject.current = null
        root.classList.remove('basket-pinned')
        setInteractive(false)
        setActive(-1)
      }
    })
    media.add('(max-width: 991px) and (prefers-reduced-motion: no-preference), (max-height: 649px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.from('.basket-vessel', {
        y: 20, opacity: 0.35, duration: 0.75, clearProps: 'transform,opacity',
        scrollTrigger: { trigger: stage.current, start: 'top 85%', once: true },
      })
    }, stage.current)
    media.add('(max-width: 991px) and (prefers-reduced-motion: no-preference), (max-height: 649px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.basket-project', stage.current).forEach(card => {
        gsap.from(card, { y: 18, duration: 0.55, clearProps: 'transform',
          scrollTrigger: { trigger: card, start: 'top 92%', once: true } })
      })
    })
    return () => media.revert()
  }, [])

  return <section id="projects" ref={section} className="portfolio-section projects-basket" aria-labelledby="projects-title">
    <div ref={stage} className="basket-stage">
      <div className="basket-heading">
        <h2 id="projects-title">Selected Projects</h2>
        {interactive && <p className="basket-hint"><span aria-hidden="true" />Scroll to explore</p>}
      </div>
      <div className="basket-vessel" aria-hidden="true">
        <div className="basket-shadow" />
        <div className="basket-woven" />
        {near && desktopLayout && <BasketBoundary><Suspense fallback={null}><BasketScene /></Suspense></BasketBoundary>}
      </div>
      <div className="basket-decoration" aria-hidden="true">
        <span className="basket-ribbon" />
        <span className="basket-tag">My Projects</span>
      </div>
      {interactive && <nav className="basket-controls" aria-label="Explore projects">
        {projects.map(({ id, title }, index) => <button type="button" key={id}
          aria-label={'Show ' + title} aria-current={active === index ? 'true' : undefined}
          onClick={() => selectProject.current?.(index)}><span /></button>)}
      </nav>}
      <div className="basket-projects">
        {projects.map((project, index) => <div className="basket-project" key={project.id} style={fanStyle(index, projects.length)}
          inert={interactive && index !== active ? true : undefined}>
          <div className="basket-preview"><ProjectCard project={project} /></div>
        </div>)}
      </div>
    </div>
  </section>
}
