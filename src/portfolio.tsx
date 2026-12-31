import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { engineering, faq, profile, projects, route, services, steps } from './content'
import { Drawer, Icon, LinkButton, Photo, SwipeSurface, ToastStack, prefersReduced, useToasts } from './ui'

const Scene = lazy(() => import('./scene'))

type Project = typeof projects[number]

function Eyebrow({ children }: { children: string }) {
  return <p className="eyebrow"><span />{children}</p>
}

function Decode({ value }: { value: string }) {
  const [display, setDisplay] = useState(value)
  useEffect(() => {
    if (prefersReduced()) return
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    let tick = 0
    const timer = window.setInterval(() => {
      tick += 3
      setDisplay([...value].map((letter, index) => index < tick || letter === ' ' ? letter : alphabet[(index * 13 + tick) % alphabet.length]).join(''))
      if (tick >= value.length) window.clearInterval(timer)
    }, 28)
    return () => window.clearInterval(timer)
  }, [value])
  return <><span className="sr-only">{value}</span><span aria-hidden="true">{display}</span></>
}

function Hero() {
  const visual = useRef<HTMLDivElement>(null)
  const [enhance, setEnhance] = useState(false)
  useEffect(() => {
    const query = matchMedia('(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const update = () => setEnhance(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!enhance) return
    let frame = 0
    const update = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        visual.current?.style.setProperty('--parallax', Math.min(window.scrollY * .16, 72) + 'px')
        frame = 0
      })
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => { window.removeEventListener('scroll', update); cancelAnimationFrame(frame) }
  }, [enhance])
  return <section className="hero">
    <div className="wrap hero-inner">
      <div className="hero-copy">
        <p className="eyebrow"><span /><Decode value="INDEPENDENT WEB DEVELOPER" /></p>
        <h1>Websites built<br />to <em>stand out.</em></h1>
        <p className="hero-description">I’m Ishan Shukla, a full-stack developer building custom websites for businesses, online stores and hospitality brands.</p>
        <div className="hero-actions">
          <LinkButton className="gold" href="#work">View my work <Icon name="down" /></LinkButton>
          <a className="hero-contact" href="#contact">Let’s talk <Icon /></a>
        </div>
      </div>
      <div ref={visual} className="hero-visual" onPointerMove={(event) => {
        if (!enhance) return
        const box = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty('--spot-x', (event.clientX - box.left) + 'px')
        event.currentTarget.style.setProperty('--spot-y', (event.clientY - box.top) + 'px')
      }}>
        <div className="hero-frame" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="hero-art"><Photo file="shoe" priority alt="Ivory and graphite running shoe from the FORM Footwear concept" /></div>
        {enhance && <Suspense fallback={null}><Scene type="hero" /></Suspense>}
        <div className="hero-caption"><span>01 / 02</span><a href={route('work/form/')}>FORM Footwear <Icon size={16} /></a></div>
      </div>
    </div>
    <div className="hero-bottom"><div className="wrap"><p><span className="status-dot" /> Available for freelance projects</p><p>Based in {profile.location} <span>·</span> Working worldwide</p></div></div>
  </section>
}

function Projects() {
  return <section className="work section-block" id="work">
    <div className="wrap">
      <div className="section-intro grid">
        <div><Eyebrow>PORTFOLIO</Eyebrow><h2>Selected <em>work.</em></h2></div>
        <p>Two self-initiated concepts that turn a visual direction into a complete, interactive website.</p>
      </div>
      <div className="project-grid grid">
        {projects.map((project, index) => <article key={project.id} className={`project-card project-${project.id}`} data-reveal>
          <a className="project-image" href={route(`work/${project.id}/`)} aria-label={`${project.name} case study`}>
            <Photo file={project.id + '-capture'} alt={project.name + ' live concept screenshot'} raw />
            <span className="card-jump"><Icon size={23} /></span>
          </a>
          <div className="project-meta"><span>0{index + 1} / {project.category}</span><span>Sample project</span></div>
          <h3><a href={route(`work/${project.id}/`)}>{project.name}</a></h3>
          <p>{project.description}</p>
          <div className="project-links"><a className="underlink" href={route(`work/${project.id}/`)}>Case study <Icon size={16} /></a><a className="underlink" href={route(`demo/${project.id}/`)}>Live demo <Icon size={16} /></a></div>
        </article>)}
      </div>
    </div>
  </section>
}

function Services() {
  return <section id="services" className="services section-block"><div className="wrap grid split-section">
    <div className="split-title" data-reveal><Eyebrow>HOW I CAN HELP</Eyebrow><h2>Web development <em>services.</em></h2><p>We’ll agree on the pages, integrations and handover before development begins.</p><a className="underlink" href="#contact">Discuss your project <Icon /></a></div>
    <div className="split-body line-list">{services.map(([title, detail], index) =>
      <details key={title} open={index === 0 ? true : undefined} name="service"><summary><span className="list-index">{String(index + 1).padStart(2, '0')}</span><span>{title}</span><Icon name="plus" /></summary><div className="details-body"><p>{detail}</p></div></details>
    )}</div>
  </div></section>
}

function Process() {
  return <section className="section-block process"><div className="wrap">
    <div className="section-intro grid"><div><Eyebrow>THE PROCESS</Eyebrow><h2>From idea <em>to launch.</em></h2></div><p>Five stages with clear review points and a handover you can use.</p></div>
    <ol className="process-list">{steps.map(([title, detail], index) => <li key={title} data-reveal style={{ '--stagger': index * 40 + 'ms' } as React.CSSProperties}><span>0{index + 1}</span><h3>{title}</h3><p>{detail}</p></li>)}</ol>
  </div></section>
}

function About() {
  return <section className="about section-block" id="about"><div className="wrap grid split-section">
    <div className="split-title" data-reveal><Eyebrow>ABOUT ME</Eyebrow><h2>I’m Ishan <em>Shukla.</em></h2><div className="about-links"><a className="underlink" href={route('ishan-shukla-resume.pdf')} download>Download résumé <Icon name="down" /></a><a className="underlink" href={profile.github}>GitHub <Icon /></a><a className="underlink" href={profile.linkedin}>LinkedIn <Icon /></a></div></div>
    <div className="split-body about-copy" data-reveal>
      <p className="body-lead">I build custom web experiences and bring a backend engineering perspective to the way interfaces are designed, tested and handed over.</p>
      <p>I’m pursuing a B.Tech in Computer Science and Engineering at Hindustan College of Science and Technology, Mathura, with expected graduation in July 2028.</p>
      <p>My work uses JavaScript, Python, SQL, FastAPI, PostgreSQL, WebSockets, Git, Docker and pytest. For client projects, I work within the agreed scope and pay attention to keyboard access, performance and limiting unnecessary data collection.</p>
    </div>
  </div></section>
}

function Engineering() {
  return <section className="section-block engineering"><div className="wrap grid split-section">
    <div className="split-title"><Eyebrow>FROM THE RÉSUMÉ</Eyebrow><h2>Engineering <em>projects.</em></h2></div>
    <div className="split-body">{engineering.map((item) => <article className="engineering-item" key={item.title}><div><p className="project-meta">{item.stack}</p><h3>{item.title}</h3><p>{item.summary}</p></div>{item.url && <a className="icon-btn" aria-label={item.title + ' on GitHub'} href={item.url}><Icon /></a>}</article>)}</div>
  </div></section>
}

function Faq() {
  return <section className="section-block faq"><div className="wrap grid split-section">
    <div className="split-title"><Eyebrow>BEFORE WE START</Eyebrow><h2>Common <em>questions.</em></h2></div>
    <div className="split-body line-list">{faq.map(([question, answer]) => <details name="faq" key={question}><summary><span>{question}</span><Icon name="plus" /></summary><div className="details-body"><p>{answer}</p></div></details>)}</div>
  </div></section>
}

function Inquiry({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [priority, setPriority] = useState<string[]>([])
  const [dragging, setDragging] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const positions = useRef(new Map<string, DOMRect>())
  const list = useRef<HTMLUListElement>(null)
  const { toasts, dismiss, notify } = useToasts()

  function capture() {
    for (const node of list.current?.querySelectorAll<HTMLElement>('li') ?? []) positions.current.set(node.dataset.service!, node.getBoundingClientRect())
  }

  useLayoutEffect(() => {
    for (const node of list.current?.querySelectorAll<HTMLElement>('li') ?? []) {
      const previous = positions.current.get(node.dataset.service!)
      if (!previous || prefersReduced()) continue
      node.getAnimations().forEach((animation) => animation.cancel())
      const distance = previous.top - node.getBoundingClientRect().top
      if (distance) node.animate([{ translate: `0 ${distance}px` }, { translate: '0 0' }], { duration: 240, easing: 'cubic-bezier(.2,.75,.25,1)' })
    }
    positions.current.clear()
  }, [priority])

  function update(next: string[]) {
    capture()
    setPriority(next)
  }

  function toggle(service: string) {
    if (!priority.includes(service)) {
      update([...priority, service])
      return
    }
    const index = priority.indexOf(service)
    update(priority.filter((item) => item !== service))
    notify('Service removed.', () => {
      capture()
      setPriority((current) => current.includes(service) ? current : [...current.slice(0, index), service, ...current.slice(index)])
    })
  }

  function move(service: string, target: string) {
    if (service === target) return
    const index = priority.indexOf(target)
    const next = priority.filter((item) => item !== service)
    next.splice(index, 0, service)
    update(next)
  }

  function compose(event: FormEvent) {
    event.preventDefault()
    const body = ['Hi Ishan,', '', message.trim(), '', ...priority.map((service, index) => `${index + 1}. ${service}`)].join('\n')
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Website project inquiry')}&body=${encodeURIComponent(body)}`
    notify('Draft prepared for your email app.')
  }

  return <Drawer title="Plan a project" open={open} onClose={onClose}>
    <form className="inquiry-form" onSubmit={compose}>
      <p>Choose the services you need and add a few details. You can review the draft in your email app before sending.</p>
      <fieldset><legend>Services</legend><div className="choice-list">{services.map(([title]) => <label key={title}><input type="checkbox" checked={priority.includes(title)} onChange={() => toggle(title)} />{title}</label>)}</div></fieldset>
      {priority.length > 1 && <p className="form-note">Drag to prioritize, or use the up and down buttons.</p>}
      <ul className="priority-list" ref={list} aria-label="Selected services in priority order">{priority.map((service, index) => <li className={dragging === service ? 'is-dragging' : ''} key={service} data-service={service} draggable onDragStart={(event) => { setDragging(service); event.dataTransfer.setData('text/plain', service); event.dataTransfer.effectAllowed = 'move' }} onDragEnd={() => setDragging(null)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (dragging) move(dragging, service); setDragging(null) }}>
        <Icon name="grip" size={16} /><span>{service}</span>
        <button type="button" className="icon-btn up" disabled={index === 0} aria-label={`Move ${service} up`} onClick={() => move(service, priority[index - 1])}><Icon name="down" size={16} /></button>
        <button type="button" className="icon-btn" disabled={index === priority.length - 1} aria-label={`Move ${service} down`} onClick={() => move(service, priority[index + 1])}><Icon name="down" size={16} /></button>
      </li>)}</ul>
      <label className="field">About your project<textarea value={message} maxLength={1500} onChange={(event) => setMessage(event.target.value)} rows={4} required /></label>
      <button className="button gold" type="submit">Open email draft <Icon /></button>
    </form>
    <ToastStack toasts={toasts} dismiss={dismiss} />
  </Drawer>
}

function Contact() {
  const [open, setOpen] = useState(false)
  return <section className="contact section-block" id="contact"><div className="wrap grid">
    <div className="contact-title"><Eyebrow>GET IN TOUCH</Eyebrow><h2>Have a project <em>in mind?</em></h2></div>
    <div className="contact-actions"><p>Tell me about your business, what you need and when you’d like to launch.</p><button className="button gold" onClick={() => setOpen(true)}>Start a project <Icon /></button><a className="underlink" href={'mailto:' + profile.email}>{profile.email} <Icon size={17} /></a></div>
  </div><Inquiry open={open} onClose={() => setOpen(false)} /></section>
}

export function Home() {
  useEffect(() => {
    if (prefersReduced() || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('revealed')
        observer.unobserve(entry.target)
      }
    }, { threshold: .12 })
    document.querySelectorAll('[data-reveal]').forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])
  return <><Hero /><Projects /><Services /><Process /><About /><Engineering /><Faq /><Contact /></>
}

export function CaseStudy({ project }: { project: Project }) {
  const [selected, setSelected] = useState(0)
  const [direction, setDirection] = useState(1)
  const tabs = useRef<HTMLDivElement>(null)
  const next = projects.find(({ id }) => id !== project.id)!
  const names = ['Website screenshot', 'Concept imagery']
  const select = (index: number, moveFocus = false) => {
    if (index === selected) return
    setDirection(index > selected ? 1 : -1)
    setSelected(index)
    if (moveFocus) tabs.current?.querySelectorAll('button')[index]?.focus()
  }
  return <>
    <section className={'case-hero section-block case-' + project.id}><div className="wrap grid">
      <div className="case-main">
        <a className="back-link" href={route('#work')}><Icon name="left" /> Selected work</a>
        <Eyebrow>{project.category.toUpperCase() + ' / SAMPLE PROJECT'}</Eyebrow>
        <h1>{project.name}<em>.</em></h1><p>{project.description}</p>
        <LinkButton className="gold" href={route(`demo/${project.id}/`)}>Open interactive demo <Icon /></LinkButton>
      </div>
      <Photo file={project.image} alt={project.alt} priority />
    </div></section>
    <section className="wrap section-block project-gallery" aria-label="Project gallery">
      <div className="tabs" role="tablist" ref={tabs} aria-label="Project imagery" style={{ '--active-tab': selected } as React.CSSProperties}>
        {names.map((name, index) => <button key={name} id={`image-tab-${index}`} role="tab" aria-selected={index === selected} aria-controls={`case-image-${index}`} tabIndex={index === selected ? 0 : -1} onKeyDown={(event) => {
          if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) { event.preventDefault(); select(event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - selected, true) }
        }} onClick={() => select(index)}>{name}</button>)}
      </div>
      <SwipeSurface onSwipe={() => select(1 - selected)}>
        {names.map((name, index) => <div key={name} role="tabpanel" id={`case-image-${index}`} aria-labelledby={`image-tab-${index}`} hidden={index !== selected}>
          {index === selected && <div className={`case-image slide ${direction < 0 ? 'slide-back' : ''}`}>
            <Photo file={index === 0 ? project.id + '-capture' : project.image} alt={index === 0 ? project.name + ' demo page screenshot' : project.alt} raw={index === 0} priority />
          </div>}
        </div>)}
      </SwipeSurface>
    </section>
    <section className="wrap section-block grid split-section case-details">
      <div className="split-title"><Eyebrow>DESIGN & DEVELOPMENT</Eyebrow><h2>{project.headline}</h2></div>
      <div className="split-body"><p className="body-lead">{project.challenge}</p>
        {project.decisions.map(([title, detail]) => <article key={title}><h3>{title}</h3><p>{detail}</p></article>)}
        <p className="form-note">{project.tech}</p>
      </div>
    </section>
    <section className="case-next"><div className="wrap">
      <div className="fan-links" aria-label="Project imagery">
        <a href={route('work/form/')} aria-label="FORM Footwear"><Photo file="shoe" alt="" /></a>
        <a href={route('work/aurel/')} aria-label="Aurel House"><Photo file="hotel" alt="" /></a>
        <a href={route('demo/aurel/#rooms')} aria-label="Explore Aurel House rooms"><Photo file="room" alt="" /></a>
      </div>
      <a className="next-work" href={route(`work/${next.id}/`)}><span><small>NEXT PROJECT</small>{next.name}</span><Icon size={35} /></a>
    </div></section>
  </>
}

export function Legal({ privacy }: { privacy: boolean }) {
  return <section className="wrap section-block legal">
    <a className="back-link" href={route()}><Icon name="left" /> Portfolio</a>
    <h1>{privacy ? 'Privacy Policy' : 'Terms of Use'}</h1>
    {privacy ? <>
      <h2>Portfolio and demos</h2><p>This portfolio uses static pages and self-hosted fonts. It contains no analytics scripts, advertising trackers or account features. The demo cart and reservation selections stay in memory and are cleared when the page reloads.</p>
      <h2>Contact</h2><p>The project brief opens your email app. This site does not send your draft. If you choose to send an email, your email provider handles it and I use the information you share to respond to the inquiry.</p>
      <h2>Hosting and external links</h2><p>The hosting provider may log ordinary request information. GitHub and LinkedIn have their own privacy policies.</p>
    </> : <>
      <h2>Project demonstrations</h2><p>FORM Footwear and Aurel House are independent sample projects. Product listings, prices, rooms and availability are illustrative. Demo interactions do not place orders, reserve rooms or process payments.</p>
      <h2>Freelance services</h2><p>The site describes available services. A project starts when we agree separately on scope, schedule, deliverables and terms.</p>
      <h2>Availability</h2><p>The portfolio and demos are provided as available. External sites are governed by their own terms.</p>
    </>}
    <a className="underlink" href={'mailto:' + profile.email}>Contact Ishan <Icon /></a>
  </section>
}
