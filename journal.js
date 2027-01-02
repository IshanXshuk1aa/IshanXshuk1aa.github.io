const find = selector => document.querySelector(selector)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.documentElement
const menu = find('.menu')
const nav = find('nav')
menu.hidden = false
root.classList.add('menu-ready')
function menuState(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('shown', open)
}
menu.onclick = () => {
  menuState(!nav.classList.contains('shown'))
  if (nav.classList.contains('shown')) nav.querySelector('a').focus()
}
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menuState(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('shown')) {
    menuState(false)
    menu.focus()
  }
})
find('header').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) menuState(false)
})
const links = [...nav.querySelectorAll('a')]
const sections = links.map(a => find(a.hash))
let pending = false
function progress() {
  pending = false
  const active = sections.reduce((last,el,i) => el.getBoundingClientRect().top <= innerHeight * .36 ? i : last,-1)
  links.forEach((a,i) => {
    if (i === active) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
  find('header').classList.toggle('stuck',scrollY>20)
  followPen()
}
function schedule() {
  if (!pending) requestAnimationFrame(progress)
  pending = true
}
for (const type of ['scroll','resize','pageshow']) addEventListener(type,schedule,{passive:true})
motion.addEventListener('change',schedule)
schedule()

// Reuse each case study in the enhanced gallery and the no-script version.
const studyDialog = find('#case')
const dialog = find('#zoom')
if (studyDialog.showModal) {
  find('.work').hidden = true
  find('.gallery').hidden = false
  for (const card of document.querySelectorAll('.gallery a')) {
    card.setAttribute('aria-haspopup','dialog')
    card.onclick = event => {
      event.preventDefault()
      const item = find(card.hash)
      find('#project-name').textContent = item.querySelector('summary').textContent
      find('.case-content').replaceChildren(item.querySelector('.study'))
      studyDialog.showModal()
      studyDialog.scrollTop = 0
      studyDialog.onclose = () => item.append(find('.case-content .study'))
    }
  }
  studyDialog.onclick = event=>{
    if (event.target === studyDialog || event.target === studyDialog.firstElementChild) studyDialog.close()
  }
}
if (dialog.showModal) {
  for (const image of document.querySelectorAll('figure img')) {
    const trigger = document.createElement('button')
    trigger.setAttribute('aria-label','Enlarge image. ' + image.alt)
    image.before(trigger)
    trigger.append(image)
    trigger.onclick = () => {
      const enlarged = dialog.querySelector('img')
      enlarged.src = image.src
      enlarged.alt = image.alt
      find('#caption').textContent = image.closest('figure').querySelector('figcaption').textContent
      dialog.showModal()
    }
    trigger.onpointermove = e => {
      if (e.pointerType === 'mouse' && !motion.matches) {
        const box = trigger.getBoundingClientRect()
        image.style.transformOrigin = (e.clientX-box.left)+'px '+(e.clientY-box.top)+'px'
      }
    }
  }
  dialog.onclick = e => {
    if (e.target === dialog || e.target.closest('button')) dialog.close()
  }
}

const writing = find('.writing')
const pen = find('.pen')
const print = find('.signature')
let finished = false
let frame, artwork, canvas, draw
function finish() {
  finished = true
  cancelAnimationFrame(frame)
  root.classList.remove('prepare','signing')
  print.hidden = false
  print.style.display = ''
  artwork?.remove()
  pen.removeAttribute('style')
  schedule()
  canvas?.remove()
  pen.querySelector('img').style.visibility = ''
  draw = null
  canvas = null
}
async function loadPen() {
  // Start with the exact static render. Only animate the curved surfaces on capable devices.
  if (innerWidth < 700 || navigator.connection?.saveData || navigator.hardwareConcurrency < 4) return
  try {
    const {penModel} = await import('./pen.js')
    if (finished) return
    canvas = document.createElement('canvas')
    canvas.width = 1120
    canvas.height = 96
    draw = penModel(canvas)
    if (!draw || finished) return
    canvas.addEventListener('webglcontextlost',finish,{once:true})
    draw()
    pen.append(canvas)
    pen.querySelector('img').style.visibility = 'hidden'
  } catch {
    draw = null
  }
}

// Both edges of each path are sampled at the same distance along its centerline.
// Use the midpoint of the newest edge pair for the nib, even at self-intersections.
function stroke(path) {
  const coordinates = path.getAttribute('d').slice(1,-1).split(' ')
  const left = coordinates.slice(0,coordinates.length/2)
  const right = coordinates.slice(left.length).reverse()
  const point = i => {
    const a = left[i].split(','), b = right[i].split(',')
    return [(+a[0]+ +b[0])/2,(+a[1]+ +b[1])/2]
  }
  path.setAttribute('d','')
  return {left,right,point,path}
}
async function writeName() {
  const data = await fetch(print.src)
  if (!data.ok || finished || !root.classList.contains('prepare')) return finish()
  const xml = new DOMParser().parseFromString(await data.text(),'image/svg+xml')
  artwork = document.importNode(xml.documentElement,true)
  const strokes = [...artwork.querySelectorAll('path')].map(stroke)
  if (!strokes.length || finished) return finish()
  let total = 0
  strokes.forEach((s,i)=>{
    s.from = total
    s.duration = s.left.length * (i===strokes.length-1 ? .55 : 1)
    s.end = total += s.duration
    s.gap = i===strokes.length-1 ? 0 : i===strokes.length-2 ? 115 : 34
    total += s.gap
  })
  const angle = innerWidth<=600 ? -69 : -56
  print.style.display = 'none'
  writing.prepend(artwork)
  root.classList.remove('prepare','signing')
  root.classList.add('signing')
  let start
  function tick(now) {
    start ??= now
    const t = (now-start)/2450
    if (t>=1 || motion.matches || finished) return finish()
    let x,y,lift=0
    for (const [i,s] of strokes.entries()) {
      if (s.complete) continue
      const u = (t*total-s.from)/s.duration
      if (u<0) break
      const n = Math.round(Math.min(u,1)*(s.left.length-1))
      s.path.setAttribute('d','M'+s.left.slice(0,n+1).concat(s.right.slice(0,n+1).reverse()).join(' ')+'Z')
      ;[x,y] = s.point(n)
      if (u>=1 && s.gap) {
        const k = Math.min(1,(t*total-s.end)/s.gap)
        const [nextX,nextY] = strokes[i+1].point(0)
        lift = Math.sin(k*Math.PI)
        x += (nextX-x)*k
        y += (nextY-y)*k - 10*lift
        if (k>=1) s.complete=true
      }
    }
    const roll = Math.sin(t*26)*(1-t)
    pen.style.left = x/8+'%'
    pen.style.top = y/2+'%'
    pen.style.transform = 'translateY(-50%) rotate('+(angle+roll*2-3*lift)+'deg)'
    draw?.(-.11+roll*.08,.22+.06*lift)

    frame = requestAnimationFrame(tick)
  }
  tick(performance.now())
}
if (root.classList.contains('prepare')) {
  for (const event of ['pointerdown','keydown','wheel','touchstart','pagehide'])
    addEventListener(event,finish,{once:true,passive:true})
  motion.addEventListener('change',finish,{once:true})
  writeName().catch(finish)
  loadPen()
  addEventListener("scroll",finish,{once:true,passive:true})
}

// A drawing stays in hero-relative coordinates, so resizing keeps it on the paper.
const paper = find('#paper')
const hero = find('.hero')
const brush = paper.getContext('2d')
const startSketch = find('#start-sketch')
const controls = find('.sketch-controls')
const sketches = []
let drawing = false
function setDrawing(active,explicit=false) {
  hero.classList.toggle('drawing',active && explicit)
  controls.hidden = !active
  if (!active) drawing = false
}
startSketch.hidden = false
startSketch.onclick = () => {
  setDrawing(true,true)
  find('#done').focus()
}
find('#done').onclick = () => {setDrawing(false);startSketch.focus()}
find('#clear').onclick = () => {sketches.length=0; redraw()}
addEventListener('keydown',e=>{
  if (e.key==='Escape' && !controls.hidden) find('#done').click()
})
function drawStroke(points) {
  brush.beginPath()
  for (const [x,y] of points) brush.lineTo(x*paper.clientWidth,y*paper.clientHeight)
  brush.stroke()
}
function redraw(){
  const scale = Math.min(devicePixelRatio,2)
  paper.width = paper.clientWidth*scale
  paper.height = paper.clientHeight*scale
  brush.scale(scale,scale)
  brush.lineWidth=2
  brush.strokeStyle='#143e89'
  brush.lineCap=brush.lineJoin='round'
  sketches.forEach(drawStroke)
}
function mark(e){
  const stroke = sketches.at(-1)
  stroke.push([e.offsetX/paper.clientWidth,e.offsetY/paper.clientHeight])
  drawStroke(stroke.slice(-2))
}
paper.onpointerdown=e=>{
  if(e.button!==0 || !e.isPrimary || (e.pointerType==='touch' && controls.hidden)) return
  if(!paper.width || !sketches.length) redraw()
  if(controls.hidden) setDrawing(true)
  drawing=true
  paper.setPointerCapture(e.pointerId)
  sketches.push([])
  mark(e)
}
paper.onpointermove=e=>{if(drawing && e.isPrimary) mark(e)}
paper.onlostpointercapture=()=>{drawing=false}
addEventListener('resize',()=>{if(sketches.length) redraw()})

// Each transition has its own scroll range. Dashed curves, pen and heading
// masks all use the same distance, including while scrolling in reverse.
const paths = find('#ink-flow svg')
const follower = find('#ink-flow img')
const chapters = [...document.querySelectorAll('h2')]
const pieces = []
let origin
function measureFlow() {
  paths.replaceChildren()
  pieces.length=0
  const box = el=>{
    const b = el.getBoundingClientRect()
    return {x:b.left,y:b.top+scrollY,w:b.width,h:b.height}
  }
  const w = document.body.clientWidth
  const start = box(writing)
  origin = [start.x+start.w*.99,start.y+start.h*.87]
  let [x,y] = origin
  function segment(d,endX,endY,weight=1,show=true,heading=null){
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    path.setAttribute('d','M'+x+' '+y+' '+d)
    if (show) paths.append(path)
    const length=path.getTotalLength()
    path.style.strokeDasharray=length
    const span=heading ? Math.min(155,heading.offsetWidth*.48) : Math.max(24,(endY-y)*weight)
    const offset=pieces.at(-1)?.end || 0
    pieces.push({path,offset,length,end:offset+span,show,heading})
    x=endX
    y=endY
  }
  const line=(x,y,weight,show)=>segment('L'+x+' '+y,x,y,weight,show)
  const curve=(a,b,c,d,x,y,show=true)=>segment('C'+[a,b,c,d,x,y].join(' '),x,y,1,show)
  const edge=box(find('.journal')).x*.5
  const base = box(hero).y+hero.clientHeight
  curve(w*.99,y+19,w*.85,base-50,w*.71,base-12)
  curve(w*.61,base+48,edge,base-35,edge,base+54)
  for (const heading of chapters) {
    const b=box(heading)
    const begin=b.y+b.h*.7
    const end=b.x+b.w
    const loop=Math.min(30,edge*.68)
    if (begin-y > 180) {
      const mid=(begin+y)/2
      curve(edge*2,y+60,edge-loop,mid+35,edge,mid)
      curve(edge+loop,mid-66,edge*1.2,mid+22,edge,mid+48)
    }
    curve(edge,begin-25,edge*.48,begin+7,b.x-6,begin)
    // Follow the baseline while the lettering appears.
    segment('L'+end+' '+(begin-9),end,begin-9,1,false,heading)
    if(heading.closest('footer')) break
    const under=begin+b.h*.46
    curve(end+45,under,b.x+60,under,b.x,under,false)
    if (heading.closest('#process')) {
      for (const [i,step] of [...document.querySelectorAll('.steps li')].entries()) {
        const card=box(step), icon=box(step.querySelector('svg'))
        const cx=card.x+(w>600?27:20), cy=card.y+13
        const r=w>600 ? 29:21
        if(i===0) curve(edge,y,edge,cy,cx-r,cy)
        else {
          const mx=(x+cx)/2,my=(y+cy)/2
          curve(x+26,y+30,mx+25,my-28,mx,my)
          curve(mx-27,my+25,mx-12,my-32,mx+3,my+4)
          curve(mx+10,my+18,cx-r-14,cy-17,cx-r,cy)
        }
        segment('a'+r+' '+r+' 0 1 1 0 1',cx-r,cy+1,.8)
        line(icon.x+icon.w*.5,icon.y+icon.h,1,false)
      }
      curve(x,y+80,edge,y+50,edge,y+115)
    } else {
      curve(edge,y,edge,y+24,edge,y+48,false)
    }
  }
  const heart=box(find('.heart'))
  curve(x+60,y+20,heart.x+120,heart.y,heart.x+18,heart.y+30,false)
  schedule()
}
function followPen(){
  if (!origin) return
  const max=Math.max(1,document.body.scrollHeight-innerHeight)
  const active=scrollY>1 && !motion.matches
  paths.style.visibility = active?'visible':'hidden'
  const t=active?Math.min(1,scrollY/max)*pieces.at(-1).end:0
  let current
  for (const seg of pieces){
    const local=Math.min(1,Math.max(0,(t-seg.offset)/(seg.end-seg.offset)))
    if (seg.show) seg.path.style.strokeDashoffset=seg.length*(1-local)
    if (seg.heading) seg.heading.style.clipPath=motion.matches || local===1 ? '' : 'inset(-15% '+(100-local*105)+'% -40% -5%)'
    if (t>=seg.offset && t<=seg.end) current=seg
  }
  pen.style.visibility = active ? 'hidden' : ''
  follower.style.visibility = active ? 'visible' : 'hidden'
  if(!active || !current) return
  const dist = (t-current.offset)/(current.end-current.offset)*current.length
  const p = current.path.getPointAtLength(dist)
  const height = current.heading ? Math.sin(dist*.19)*9-6 : 0
  const nearEdge=p.x < innerWidth*.115
  const parked = scrollY>=max-1
  const angle = nearEdge ? -82 : innerWidth<=600 ? -69 : -56
  follower.classList.toggle('glide', !nearEdge && !parked)
  follower.style.width = p.y > innerHeight*.8 ? 'clamp(90px,13vw,220px)' : ''
  follower.style.transform='translate3d('+p.x+'px,'+(p.y+height)+'px,0) translateY(-50%) rotate('+(angle+Math.sin(dist*.032)*2)+'deg)'
}
let releasePen
addEventListener('scroll',()=>{
  follower.classList.remove('rest')
  clearTimeout(releasePen)
  releasePen=setTimeout(()=>follower.classList.add('rest'),270)
},{passive:true})
if('ResizeObserver' in window) new ResizeObserver(measureFlow).observe(document.body)
else addEventListener('resize',measureFlow)
document.fonts.ready.then(measureFlow)
