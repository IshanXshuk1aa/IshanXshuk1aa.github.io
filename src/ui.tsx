import { useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { media, profile, route } from './content'

export function Icon({ name = 'diagonal', size = 19 }: { name?: 'diagonal' | 'right' | 'left' | 'down' | 'plus' | 'close' | 'menu' | 'bag' | 'grip'; size?: number }) {
  const paths = {
    diagonal: 'M5 15 15 5M6 5h9v9',
    right: 'M3 10h14m-5-5 5 5-5 5',
    left: 'M17 10H3m5-5-5 5 5 5',
    down: 'M10 3v14m-5-5 5 5 5-5',
    plus: 'M10 4v12M4 10h12',
    close: 'm5 5 10 10M15 5 5 15',
    menu: 'M3 6h14M3 14h14',
    bag: 'M4 7h12l1 10H3L4 7Zm3 0V6a3 3 0 0 1 6 0v1',
    grip: 'M5 6h10M5 10h10M5 14h10',
  }
  return <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d={paths[name]} stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

export function Mark() {
  return <span aria-hidden="true" className="brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 6h6M7 6v12m-3 0h6m9-12h-3.5a2.5 2.5 0 0 0 0 5H17a3.5 3.5 0 0 1 0 7h-4" stroke="currentColor" strokeWidth="1.3"/></svg></span>
}

export function Header() {
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <header className="header">
    <div className="wrap header-inner">
      <a className="wordmark" href={route()}><Mark /><span>{profile.name}</span></a>
      <div className="nav-wrap" ref={nav}>
        <button ref={button} className="icon-btn nav-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} /></button>
        <nav className={open ? 'site-nav is-open' : 'site-nav'} id="site-nav" aria-label="Main navigation">
          {['Work', 'Services', 'About'].map((label) => <a key={label} href={route('#' + label.toLowerCase())} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
      </div>
      <a className="button header-hire" href={route('#contact')}>Hire me <Icon /></a>
    </div>
  </header>
}

export function Footer() {
  return <footer className="footer">
    <div className="wrap footer-inner">
      <a className="wordmark" href={route()}><Mark />{profile.name}</a>
      <div className="footer-links"><a href={profile.github}>GitHub <Icon size={15} /></a><a href={profile.linkedin}>LinkedIn <Icon size={15} /></a><a href={route('privacy/')}>Privacy</a><a href={route('terms/')}>Terms</a></div>
    </div>
  </footer>
}

export function Photo({ file, alt, priority = false, className = '', raw = false }: { file: string; alt: string; priority?: boolean; className?: string; raw?: boolean }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const image = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    if (image.current?.complete && image.current.naturalWidth) setLoaded(true)
  }, [])

  return <div className={`photo ${className} ${loaded || failed ? '' : 'is-loading'}`}>
    <img ref={image} src={media(file + '.webp')} srcSet={raw ? undefined : `${media(file + '-small.webp')} 700w, ${media(file + '.webp')} 1500w`} sizes={raw ? undefined : '(max-width: 680px) 100vw, (max-width: 1100px) 60vw, 850px'} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding={priority ? 'sync' : 'async'} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
  </div>
}

export function LinkButton({ children, className = '', ...props }: ComponentPropsWithoutRef<'a'>) {
  const target = useRef<HTMLAnchorElement>(null)
  return <a {...props} ref={target} className={`button ${className}`} onPointerMove={(event) => {
    if (event.pointerType !== 'mouse' || prefersReduced()) return
    const box = event.currentTarget.getBoundingClientRect()
    target.current?.style.setProperty('--magnet', ((event.clientX - box.left - box.width / 2) * .10) + 'px')
  }} onPointerLeave={() => target.current?.style.removeProperty('--magnet')}>{children}</a>
}

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Drawer({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = panel.current
    if (open && dialog && !dialog.open) dialog.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])
  return <dialog ref={panel} className="drawer" aria-label={title} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="drawer-content">
      <div className="drawer-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close panel"><Icon name="close" /></button></div>
      {children}
    </div>
  </dialog>
}

export type Toast = { id: number; message: string; undo?: () => void }
export function ToastStack({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return <div className="toast-stack" aria-live="polite">
    {toasts.map(({ id, message, undo }) => <div className="toast" key={id}>
      <span>{message}</span>
      {undo && <button type="button" className="text-button" onClick={() => { undo(); dismiss(id) }}>Undo</button>}
      <button type="button" className="icon-btn" aria-label="Dismiss notification" onClick={() => dismiss(id)}><Icon name="close" size={15} /></button>
    </div>)}
  </div>
}

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const dismiss = (id: number) => setToasts((current) => current.filter((toast) => toast.id !== id))
  const notify = (message: string, undo?: () => void) => {
    const toast = { id: nextId.current++, message, undo }
    setToasts((current) => [...current.slice(-2), toast])
  }
  return { toasts, dismiss, notify }
}

export function SwipeSurface({ children, onSwipe, className = '' }: { children: ReactNode; onSwipe: (direction: number) => void; className?: string }) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return <div className={'swipe ' + className}
    onTouchStart={(event) => { const { clientX: x, clientY: y } = event.touches[0]; start.current = { x, y } }}
    onTouchCancel={() => { start.current = null }}
    onTouchEnd={(event) => {
      const origin = start.current
      if (!origin) return
      const { clientX: x, clientY: y } = event.changedTouches[0]
      const dx = x - origin.x
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(y - origin.y) * 1.5) onSwipe(dx < 0 ? 1 : -1)
      start.current = null
    }}>{children}</div>
}

export function Odometer({ count }: { count: number }) {
  return <span className="odometer"><span key={count}>{count}</span></span>
}

export function Counter({ value }: { value: number }) {
  const [display, setDisplay] = useState(value)
  const current = useRef(value)
  useEffect(() => {
    if (prefersReduced() || value === current.current) {
      current.current = value
      setDisplay(value)
      return
    }
    const from = current.current
    const start = performance.now()
    let frame: number
    const update = (time: number) => {
      const progress = Math.min((time - start) / 250, 1)
      current.current = Math.round(from + (value - from) * (1 - (1 - progress) ** 3))
      setDisplay(current.current)
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <><span className="sr-only">{value}</span><span aria-hidden="true">{display}</span></>
}
