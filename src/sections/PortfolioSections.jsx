import { ArrowUp, BrainCircuit, ExternalLink, Github, Mail, MapPin, Phone, Users } from 'lucide-react'
import { Monogram, SocialLinks, Media, Tilt } from '../components/Common'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { skills } from '../data/skills'
import { achievements, education } from '../data/journey'
import { certifications } from '../data/certifications'

function Section({ id, title, children }) {
  return <section id={id} className="portfolio-section" aria-labelledby={id + '-title'}>
    <div className="container">
      <h2 id={id + '-title'} data-reveal>{title}</h2>
      {children}
    </div>
  </section>
}

export function About() {
  return <Section id="about" title="About Me">
    <div className="row gy-4 align-items-center">
      <div className="col-lg-4 d-none d-lg-block" aria-hidden="true">
        <div className="about-mark"><span>{profile.monogram}<i>.</i></span></div>
      </div>
      <div className="col-lg-7 offset-lg-1 about-copy">
        {profile.about.map(paragraph => <p key={paragraph} data-reveal>{paragraph}</p>)}
      </div>
    </div>
  </Section>
}

export function Skills() {
  return <Section id="skills" title="My Technical Toolkit">
    <div className="row g-3">
      {skills.map(({ title, items }) => <div className="col-md-6" key={title} data-reveal>
        <Tilt className="skill-card">
          <h3>{title}</h3>
          <ul className="skill-list">
            {items.map(({ name, icon }) => <li key={name}>
              {icon ? <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={icon.path} /></svg> : <BrainCircuit size={19} aria-hidden="true" />}{name}
            </li>)}
          </ul>
        </Tilt>
      </div>)}
    </div>
  </Section>
}

function ProjectCard({ project }) {
  const { id, title, category, featured, description, teamSize, url, repo, image } = project
  return <Tilt className={'project-card ' + (featured ? 'featured' : '')}>
    <div className={'project-media media-' + id}>
      <Media path={image} alt={title + ' application screenshot'} placeholder={
        <div className="project-placeholder" role="img" aria-label={title + ' screenshot placeholder'}>
          <span aria-hidden="true">{title.charAt(0)}</span>
        </div>
      } />
    </div>
    <div className="project-copy">
      <p className="eyebrow project-meta">{category}{teamSize && <span><Users size={15} aria-hidden="true" /> {teamSize} members</span>}</p>
      <h3>{title}</h3>
      <p className="project-description">{description}</p>
      <div className="project-links">
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={'View Live Project: ' + title}>View Live Project <ExternalLink size={16} aria-hidden="true" /></a>
        {repo && <a href={repo} target="_blank" rel="noopener noreferrer" aria-label={title + ' on GitHub'}><Github size={17} aria-hidden="true" /> GitHub</a>}
      </div>
    </div>
  </Tilt>
}

export function Projects() {
  const ordered = [...projects].sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)))
  return <Section id="projects" title="Selected Projects">
    <div className="row g-4">
      {ordered.map(project => <div className={project.featured ? 'col-12' : 'col-md-6'} key={project.id} data-reveal>
        <ProjectCard project={project} />
      </div>)}
    </div>
  </Section>
}

export function Journey() {
  return <Section id="journey" title="My Journey">
    <section aria-labelledby="education-title">
      <h3 id="education-title" className="journey-subheading" data-reveal>Education</h3>
      <ul className="row row-cols-1 row-cols-md-3 g-3 list-unstyled mb-0">
        {education.map(({ title, year, status, school, stream }) => <li className="col" key={title} data-reveal>
          <article className="education-card">
            <p className="eyebrow education-meta"><time dateTime={year}>{year}</time> <span>{status}</span></p>
            <h4>{title}</h4>
            {stream && <p className="education-stream">{stream}</p>}
            <p className="education-school">{school}</p>
          </article>
        </li>)}
      </ul>
    </section>
    <section className="journey-achievements" aria-labelledby="journey-achievements-title">
      <h3 id="journey-achievements-title" className="journey-subheading" data-reveal>Achievements</h3>
      <div className="timeline">
        <div className="timeline-line" aria-hidden="true" />
        <ol>
          {achievements.map(({ title, date, dateTime }) => <li className="timeline-entry" key={title} data-reveal>
            <h4>{title}</h4>
            {date && <time className="eyebrow" dateTime={dateTime}>{date}</time>}
          </li>)}
        </ol>
      </div>
    </section>
  </Section>
}

export function Certifications({ items = certifications }) {
  if (!items.length) return null
  return <Section id="certifications" title="Certifications and Achievements">
    <ul className="cert-list">{items.map(({ title, issuer, url }) => <li key={title} data-reveal>
      <h3>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{title}</a> : title}</h3>
      {issuer && <p>{issuer}</p>}
    </li>)}</ul>
  </Section>
}

export function Contact() {
  return <Section id="contact" title="Let's Build Something Meaningful.">
    <div className="row gy-4">
      <div className="col-lg-6" data-reveal>
        <p className="contact-intro">I'm excited to connect, collaborate and explore new opportunities.</p>
        <SocialLinks labeled />
      </div>
      <address className="col-lg-5 offset-lg-1 contact-details" data-reveal>
        <a href={'mailto:' + profile.email}><Mail size={19} aria-hidden="true" />{profile.email}</a>
        <span><MapPin size={19} aria-hidden="true" />{profile.location}</span>
        {profile.phone && <a href={'tel:' + profile.phone}><Phone size={19} aria-hidden="true" />{profile.phone}</a>}
      </address>
    </div>
  </Section>
}

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-inner">
      <Monogram />
      <div className="footer-credit"><p>© {new Date().getFullYear()} {profile.name}</p><p>Designed and Developed by {profile.name}.</p></div>
      <SocialLinks />
      <a href="#home" className="back-top"><ArrowUp size={16} aria-hidden="true" /> Back to Top</a>
    </div>
  </footer>
}

