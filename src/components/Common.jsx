import { useState } from 'react'
import { Github, Linkedin, BookOpen } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { profile } from '../data/profile'
import { assetUrl } from '../utils/assets'

const socialIcons = { GitHub: Github, LinkedIn: Linkedin, Medium: BookOpen }

export function SocialLinks({ labeled = false }) {
  return <ul className={'socials ' + (labeled ? 'socials-labeled' : '')}>
    {profile.socials.map(({ name, url }) => {
      const Icon = socialIcons[name] || BookOpen
      return <li key={name}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
        <Icon size={17} aria-hidden="true" />{labeled && name}
      </a></li>
    })}
  </ul>
}

export function Monogram() {
  return <a href="#home" className="monogram" aria-label={profile.name + ', home'}>{profile.monogram}<span>.</span></a>
}

export function Media({ path, alt, placeholder, lazy = true }) {
  const [failed, setFailed] = useState(false)
  const src = assetUrl(path)
  return src && !failed
    ? <img src={src} alt={alt} loading={lazy ? 'lazy' : 'eager'} decoding="async" onError={() => setFailed(true)} />
    : placeholder
}

export function MagneticLink({ children, ...props }) {
  const reduced = useReducedMotion()
  const [point, setPoint] = useState({ x: 0, y: 0 })
  return <a {...props} onPointerMove={event => {
    if (reduced || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    setPoint({ x: (event.clientX - rect.left - rect.width / 2) * 0.1, y: (event.clientY - rect.top - rect.height / 2) * 0.18 })
  }} onPointerLeave={() => setPoint({ x: 0, y: 0 })}>
    <motion.span animate={reduced ? { x: 0, y: 0 } : point} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>{children}</motion.span>
  </a>
}

export function Tilt({ as: Element = 'article', className = '', children }) {
  const reduced = useReducedMotion()
  function reset(event) {
    event.currentTarget.style.removeProperty('--tilt-x')
    event.currentTarget.style.removeProperty('--tilt-y')
  }
  return <Element className={'tilt ' + className} onPointerMove={event => {
    if (reduced || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--tilt-x', (0.5 - (event.clientY - rect.top) / rect.height) * 5 + 'deg')
    event.currentTarget.style.setProperty('--tilt-y', ((event.clientX - rect.left) / rect.width - 0.5) * 5 + 'deg')
  }} onPointerLeave={reset}>{children}</Element>
}
