import { useEffect, useRef, useState } from 'react'
import { Download, Menu, X } from 'lucide-react'
import { Monogram } from './Common'
import { profile } from '../data/profile'
import { assetUrl } from '../utils/assets'

const sections = ['Home', 'About', 'Skills', 'Projects', 'Journey', 'Contact']

export default function Navigation() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const button = useRef(null)
  const resume = assetUrl(profile.resume)

  useEffect(() => {
    let frame
    const nodes = sections.map(label => document.getElementById(label.toLowerCase()))
    function update() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 20)
        const marker = Math.min(window.innerHeight * 0.35, 240)
        const active = nodes.findLast(node => node?.getBoundingClientRect().top <= marker)
        const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
        setCurrent(atBottom ? 'contact' : active?.id || 'home')
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return <header className={'site-header ' + (scrolled || open ? 'solid' : '')}>
    <nav className="navbar navbar-expand-lg container" aria-label="Main navigation" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        button.current?.focus()
      }
    }}>
      <div className="brand" onClick={() => setOpen(false)}><Monogram /></div>
      <button ref={button} type="button" className="navbar-toggler menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <div id="site-menu" className={'collapse navbar-collapse ' + (open ? 'show' : '')}>
        <ul className="navbar-nav mx-lg-auto">
          {sections.map(label => {
            const id = label.toLowerCase()
            return <li className="nav-item" key={id}><a className={'nav-link ' + (id === current ? 'active' : '')} href={'#' + id} aria-current={id === current ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a></li>
          })}
        </ul>
        {resume && <a className="action action-outline cv-link" href={resume} download><Download size={16} aria-hidden="true" /> Download CV</a>}
      </div>
    </nav>
  </header>
}

