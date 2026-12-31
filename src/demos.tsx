import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { projects, route } from './content'
import { Counter, Drawer, Icon, LinkButton, Odometer, Photo, SwipeSurface, ToastStack, prefersReduced, useToasts } from './ui'

const Scene = lazy(() => import('./scene'))
const products = [
  { name: 'FORM Runner / 01', color: 'Chalk', price: 165 },
  { name: 'FORM Runner / 02', color: 'Dune', price: 175 },
  { name: 'FORM Runner / 03', color: 'Carbon', price: 185 },
]
const rooms = ['The Terrace Suite', 'The Courtyard Room']
const currency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
type CartItem = { id: string; product: number; size: string; quantity: number }

function DemoHeader({ hotel = false, count, open }: { hotel?: boolean; count?: number; open?: () => void }) {
  return <header className={hotel ? 'demo-header hotel-header' : 'demo-header form-header'}><div className="wrap">
    <a className="demo-return" href={route(`work/${hotel ? 'aurel' : 'form'}/`)}><Icon name="left" size={16} /><span>Case study</span></a>
    <a className="demo-brand" href="#demo-top">{hotel ? 'Aurel House' : 'FORM.'}</a>
    {hotel ? <a className="button demo-nav-button" href="#reserve">Reservations <Icon size={16} /></a> : <button className="button demo-nav-button" onClick={open} aria-label={`Open bag, ${count} items`}><Icon name="bag" /> Bag <Odometer count={count ?? 0} /></button>}
  </div></header>
}

function Studio({ hotel = false, color = 'Chalk' }: { hotel?: boolean; color?: string }) {
  const [three, setThree] = useState(false)
  const buttons = useRef<HTMLDivElement>(null)
  const label = hotel ? 'Room view' : 'Product view'
  const photo = <Photo file={hotel ? 'room' : 'shoe'} alt={hotel ? 'Limestone hotel suite overlooking the sea' : `${color} FORM Runner concept image`} />
  const select = (index: number) => { setThree(index === 1); buttons.current?.querySelectorAll('button')[index]?.focus() }
  return <div className="studio">
    <div className="tabs" role="tablist" aria-label={label} ref={buttons} style={{ '--active-tab': Number(three) } as React.CSSProperties}>
      {['Photo', '3D view'].map((tab, index) => <button key={tab} type="button" role="tab" id={`studio-tab-${index}`} aria-controls={`studio-view-${index}`} aria-selected={Number(three) === index} tabIndex={Number(three) === index ? 0 : -1} onClick={() => setThree(index === 1)} onKeyDown={(event) => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) { event.preventDefault(); select(event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index) }
      }}>{tab}</button>)}
    </div>
    <div className={`studio-panel variant-${color.toLowerCase()}`} id="studio-view-0" role="tabpanel" aria-labelledby="studio-tab-0" hidden={three}>{photo}</div>
    <div className="studio-panel" id="studio-view-1" role="tabpanel" aria-labelledby="studio-tab-1" hidden={!three}>
      {three && <Suspense fallback={<div className="loading-stage" role="status">Loading the 3D view…</div>}><Scene type={hotel ? 'room' : 'shoe'} color={color} fallback={<div className={`variant-${color.toLowerCase()}`}>{photo}</div>} /></Suspense>}
    </div>
  </div>
}

function useSimulation(onFinish: () => void) {
  const [pending, setPending] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  function run() {
    if (timer.current !== undefined) return
    setPending(true)
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      setPending(false)
      onFinish()
    }, 550)
  }
  return { pending, run }
}

export function FormDemo() {
  const [selected, setSelected] = useState(0)
  const [size, setSize] = useState('EU 42')
  const [bag, setBag] = useState<CartItem[]>([])
  const [removing, setRemoving] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [success, setSuccess] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const timers = useRef<number[]>([])
  const { toasts, dismiss, notify } = useToasts()
  const product = products[selected]
  const count = bag.reduce((quantity, item) => quantity + item.quantity, 0)
  const total = bag.reduce((sum, item) => sum + item.quantity * products[item.product].price, 0)
  const simulation = useSimulation(() => {
    setBag([])
    setSuccess(true)
    setCheckout(false)
  })
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  function add() {
    const id = selected + '-' + size
    setBag((current) => current.some((item) => item.id === id)
      ? current.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...current, { id, product: selected, size, quantity: 1 }])
    setSuccess(false)
    setCheckout(false)
    notify(product.color + ' runner added to bag.')
  }

  function remove(item: CartItem) {
    if (removing.includes(item.id)) return
    setRemoving((current) => [...current, item.id])
    const finish = () => {
      setBag((current) => current.filter(({ id }) => id !== item.id))
      setRemoving((current) => current.filter((id) => id !== item.id))
      notify('Item removed from bag.', () => setBag((current) => current.some(({ id }) => id === item.id)
        ? current.map((existing) => existing.id === item.id ? { ...existing, quantity: existing.quantity + item.quantity } : existing)
        : [...current, item]))
    }
    if (prefersReduced()) finish()
    else timers.current.push(window.setTimeout(finish, 200))
  }

  function quantity(item: CartItem, change: number) {
    if (item.quantity + change < 1) return remove(item)
    setBag((current) => current.map((entry) => entry.id === item.id ? { ...entry, quantity: entry.quantity + change } : entry))
  }

  return <div className="form-demo" id="demo-top">
    <DemoHeader count={count} open={() => setOpen(true)} />
    <section className="demo-hero form-hero"><div className="wrap">
      <Photo file="shoe" alt={projects[0].alt} priority />
      <div className="demo-hero-copy"><p className="eyebrow"><span />THE RUNNER SERIES / 01</p><h1>Made for<br />motion.</h1><p>A sculpted everyday runner. Explore the construction from every angle.</p><LinkButton className="gold" href="#studio">Explore the studio <Icon name="down" /></LinkButton></div>
      <p className="demo-annotation">FORM RUNNER / CHALK</p>
    </div></section>
    <div className="demo-disclaimer"><div className="wrap"><span>Independent e-commerce concept</span><span>Simulated checkout</span></div></div>
    <section className="wrap demo-section" id="studio">
      <div className="grid demo-content">
        <Studio color={product.color} />
        <div className="demo-buy"><p className="eyebrow"><span />PRODUCT STUDIO</p><h2>{product.name}</h2><p>{product.color} <span>·</span> {currency(product.price)}</p>
          <fieldset><legend>Colour</legend><div className="variant-options">{products.map(({ color }, index) => <button type="button" aria-pressed={index === selected} onClick={() => setSelected(index)} key={color}>{color}</button>)}</div></fieldset>
          <div className="field"><label htmlFor="shoe-size">Size</label><select id="shoe-size" value={size} onChange={(event) => setSize(event.target.value)}>{['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45', 'EU 46'].map((option) => <option key={option}>{option}</option>)}</select></div>
          <button className="button gold" onClick={add} disabled={simulation.pending}>Add to bag <Icon name="bag" /></button>
        </div>
      </div>
    </section>
    <section className="wrap demo-catalogue" aria-label="Footwear catalogue"><h2>The collection.</h2><div>
      {products.map(({ name, color, price }, index) => <a key={name} href="#studio" onClick={() => setSelected(index)} className={`variant-${color.toLowerCase()}`}><Photo file="shoe" alt="" /><h3>{color} <Icon /></h3><p>{currency(price)}</p></a>)}
    </div></section>
    <DemoFooter />
    <Drawer title={checkout ? 'Demo checkout' : 'Your bag'} open={open} onClose={() => setOpen(false)}>
      {success ? <div className="demo-result" role="status"><h3>Demo complete.</h3><p>Your simulated order is complete. No payment was collected.</p><button className="button gold" onClick={() => { setOpen(false); setSuccess(false) }}>Back to the studio <Icon /></button></div> : checkout ? <div className="demo-result">
        <h3>Review your demo order.</h3><p>{count} {count === 1 ? 'item' : 'items'} · {currency(total)}</p><p>This concept does not collect payment or shipping information.</p>
        <button className="button gold" disabled={simulation.pending} aria-busy={simulation.pending} onClick={simulation.run}>{simulation.pending ? 'Simulating…' : 'Simulate order'}<Icon /></button>
        <button className="text-button" disabled={simulation.pending} onClick={() => setCheckout(false)}>Back to bag</button>
      </div> : <>
        <div className="bag-list">{bag.length ? bag.map((item) => <SwipeSurface key={item.id} className={removing.includes(item.id) ? 'collapse-row is-removing' : 'collapse-row'} onSwipe={(direction) => { if (direction === 1) remove(item) }}>
          <div className="bag-row"><div><h3>{products[item.product].color} Runner</h3><p>{item.size} · {currency(products[item.product].price)}</p><button className="text-button" disabled={removing.includes(item.id)} onClick={() => remove(item)}>Remove</button></div>
            <div className="stepper"><button type="button" aria-label={`Decrease ${products[item.product].color} quantity`} disabled={removing.includes(item.id)} onClick={() => quantity(item,-1)}>−</button><Odometer count={item.quantity} /><button type="button" aria-label={`Increase ${products[item.product].color} quantity`} disabled={removing.includes(item.id)} onClick={() => quantity(item,1)}>+</button></div></div>
        </SwipeSurface>) : <p>Your bag is empty.</p>}</div>
        {!!bag.length && <><p className="cart-total">Subtotal <strong>$<Counter value={total} /></strong></p><button className="button gold" disabled={removing.length > 0} onClick={() => setCheckout(true)}>Try checkout <Icon /></button></>}
      </>}
      <ToastStack toasts={toasts} dismiss={dismiss} />
    </Drawer>
    {!open && <ToastStack toasts={toasts} dismiss={dismiss} />}
  </div>
}

function HotelGallery({ onChoose }: { onChoose: (index: number) => void }) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const move = (step: number) => { setDirection(step); setIndex((current) => (current + step + rooms.length) % rooms.length) }
  return <section className="demo-section rooms" id="rooms">
    <div className="wrap grid demo-content">
      <SwipeSurface className="room-carousel" onSwipe={move}><div key={index} className={`slide ${direction < 0 ? 'slide-back' : ''}`}><Photo file={index === 0 ? 'room' : 'courtyard'} alt={index === 0 ? 'Terrace Suite with a view of the sea' : 'Limestone room facing an olive tree in the courtyard'} /></div></SwipeSurface>
      <div className="demo-buy" aria-live="polite"><p className="eyebrow"><span />THE ROOMS</p><h2>{rooms[index]}</h2><p>{index === 0 ? 'Sea views, a limestone alcove and warm afternoon light.' : 'A quiet room overlooking the property’s stone courtyard.'}</p>
        <div className="gallery-controls"><button className="icon-btn" onClick={() => move(-1)} aria-label="Previous room"><Icon name="left" /></button><span>0{index + 1} / 0{rooms.length}</span><button className="icon-btn" onClick={() => move(1)} aria-label="Next room"><Icon name="right" /></button></div>
        <a href="#reserve" className="underlink" onClick={() => onChoose(index)}>Choose this room <Icon /></a>
      </div>
    </div>
  </section>
}

function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function nextDay(date: string) {
  const next = new Date(date + 'T12:00:00')
  next.setDate(next.getDate() + 1)
  return localDate(next)
}

export function AurelDemo() {
  const [room, setRoom] = useState(0)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [result, setResult] = useState('')
  const [open, setOpen] = useState(false)
  const today = localDate(new Date())
  const nights = start && end ? Math.max(0, Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000)) : 0
  const simulation = useSimulation(() => setResult(`${rooms[room]} · ${start} to ${end}`))

  function review(event: FormEvent) {
    event.preventDefault()
    if (!nights || start < today || simulation.pending) return
    setResult('')
    setOpen(true)
  }

  return <div className="hotel-demo" id="demo-top">
    <DemoHeader hotel />
    <section className="demo-hero hotel-hero">
      <Photo file="hotel" alt={projects[1].alt} priority />
      <div className="wrap"><div className="demo-hero-copy"><p className="eyebrow"><span />A MEDITERRANEAN RETREAT</p><h1>Stay a little <em>longer.</em></h1><p>A quiet coastal house shaped by stone, sea and sunlight.</p><LinkButton className="gold" href="#rooms">Discover the rooms <Icon name="down" /></LinkButton></div></div>
    </section>
    <div className="demo-disclaimer"><div className="wrap"><span>Independent hospitality concept</span><span>Simulated reservations</span></div></div>
    <HotelGallery onChoose={setRoom} />
    <section className="wrap demo-section grid demo-content tour"><Studio hotel /><div className="demo-buy"><p className="eyebrow"><span />ROOM TOUR</p><h2>Inside the Terrace Suite.</h2><p>See how the bed, seating and sea-facing window fit together. The 3D view can be rotated using drag or the on-screen controls.</p></div></section>
    <section className="reserve section-block" id="reserve"><div className="wrap grid split-section">
      <div className="split-title"><p className="eyebrow"><span />RESERVATIONS</p><h2>Plan your <em>stay.</em></h2><p>Try the reservation flow with a room and dates.</p></div>
      <form className="split-body reserve-form" onSubmit={review}>
        <div className="field"><label htmlFor="reservation-room">Room</label><select id="reservation-room" value={room} onChange={(event) => setRoom(Number(event.target.value))}>{rooms.map((item, index) => <option key={item} value={index}>{item}</option>)}</select></div>
        <div className="date-fields"><label className="field">Check-in<input type="date" required min={today} value={start} onChange={(event) => { const date = event.target.value; setStart(date); if (end && end <= date) setEnd('') }} /></label>
        <label className="field">Check-out<input type="date" required min={start ? nextDay(start) : nextDay(today)} value={end} onChange={(event) => setEnd(event.target.value)} /></label></div>
        <button className="button gold" type="submit" disabled={simulation.pending}>Review dates <Icon /></button>
      </form>
    </div></section>
    <Drawer title="Your stay" open={open} onClose={() => setOpen(false)}>
      <div className="demo-result">{result ? <div role="status"><h3>Reservation demo complete.</h3><p>{result}</p><p>No room was booked.</p></div> : <><h3>{rooms[room]}</h3><p>{start} to {end} · <Counter value={nights} /> {nights === 1 ? 'night' : 'nights'}</p><p>No personal data or payment is required for this simulation.</p>
        <button type="button" className="button gold" disabled={simulation.pending} aria-busy={simulation.pending} onClick={simulation.run}>{simulation.pending ? 'Simulating…' : 'Simulate reservation'} <Icon /></button></>}</div>
    </Drawer>
    <DemoFooter hotel />
  </div>
}

function DemoFooter({ hotel = false }: { hotel?: boolean }) {
  return <footer className="demo-footer"><div className="wrap"><p>{hotel ? 'Aurel House' : 'FORM Footwear'} / Sample project</p><a className="underlink" href={route()}>Ishan Shukla’s portfolio <Icon /></a></div></footer>
}
