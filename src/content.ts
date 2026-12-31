export const root = document.body.dataset.base ?? './'
export const route = (path = '') => root + path
export const media = (file: string) => route('media/' + file)

export const profile = {
  name: 'Ishan Shukla',
  email: 'ishanshukla8718@gmail.com',
  github: 'https://github.com/IshanXshuk1aa',
  linkedin: 'https://linkedin.com/in/ishanshuk1a',
  location: 'Agra, India',
}

export const projects = [
  {
    id: 'form',
    name: 'FORM Footwear',
    category: 'E-commerce',
    image: 'shoe',
    alt: 'Ivory and graphite running shoe against a sapphire backdrop',
    description: 'A footwear storefront built around a 3D product studio, a hands-on catalogue and a simulated checkout.',
    headline: 'A storefront with a point of view.',
    challenge: 'Footwear shoppers need to understand the silhouette, material and fit before committing. The concept makes product exploration part of shopping and keeps the cart close.',
    decisions: [
      ['Product first', 'The opening photograph makes texture and construction visible. Oversized typography and a limited palette support the shoe as the focus.'],
      ['An approachable studio', 'The Three.js model is built from layered geometry with a separate sole, upper and laces. Visitors can drag to turn it or use the rotation buttons. The product photograph remains available on every device.'],
      ['A complete purchase flow', 'Catalogue items include size selection, a cart with quantity controls and reversible removal, and a simulated checkout. Everything runs in browser memory.'],
    ],
    tech: 'React, TypeScript, Three.js, Vite and compressed WebP artwork',
  },
  {
    id: 'aurel',
    name: 'Aurel House',
    category: 'Hospitality',
    image: 'hotel',
    alt: 'Limestone coastal hotel with sculptural arches and a reflecting pool',
    description: 'A coastal hotel concept with cinematic room galleries, a 3D suite and a simulated reservation flow.',
    headline: 'A stay that begins on the screen.',
    challenge: 'A hotel site needs to help visitors picture the stay and make it easy to act when they are ready. This concept brings those two moments close together.',
    decisions: [
      ['A sense of place', 'Wide architectural images convey the setting and light. The gallery can be navigated with buttons, the keyboard or a touch swipe.'],
      ['Room orientation', 'A custom Three.js model uses a cutaway room, furniture and directional lighting to make the layout readable at a glance. A photograph is available as a fallback.'],
      ['A clear reservation flow', 'Visitors choose a room and dates, then review the number of nights before simulating a reservation. The browser validates dates, and nothing is submitted.'],
    ],
    tech: 'React, TypeScript, Three.js, Vite and native date inputs',
  },
] as const

export const services = [
  ['Premium business websites', 'Custom layouts, responsive pages, search-friendly metadata and a handover guide.'],
  ['Custom e-commerce storefronts', 'Product discovery, catalogue and cart experiences. Payment setup and commerce integrations are scoped separately.'],
  ['Luxury hospitality and booking websites', 'Property presentation, room galleries and reservation flows. Live availability and booking system integrations are scoped separately.'],
  ['Landing pages and personal portfolios', 'Focused pages with a clear action, project storytelling and a responsive build.'],
  ['Website redesigns and frontend animation', 'A visual refresh, more usable layouts and purposeful motion with reduced-motion alternatives.'],
  ['Custom web applications', 'Interactive interfaces, dashboards and workflows. Backend development and deployment are available as separately scoped services.'],
] as const

export const steps = [
  ['Discovery', 'We confirm your goals, audience, content and scope.'],
  ['Design', 'I share the layout and visual direction for feedback.'],
  ['Development', 'I build the pages and agreed interactions.'],
  ['Testing', 'I check responsive layouts, accessibility and key flows.'],
  ['Handover', 'You get the agreed files and a guide for running and hosting them.'],
] as const

export const faq = [
  ['How long does a website take?', 'The estimate depends on page count, content readiness and integrations. I’ll agree on a schedule with you before work begins.'],
  ['How do revisions work?', 'The proposal sets the review stages and revision rounds. I’ll scope new pages or features with you before adding them.'],
  ['Will I receive the source code?', 'Source files and setup instructions are included when they’re part of the agreed deliverables. Any third-party licenses are documented at handover.'],
  ['Can you help with hosting and deployment?', 'Yes. I can recommend hosting and help with deployment as a separately scoped service. You retain ownership of your domain and hosting accounts.'],
  ['Can you connect a payment provider or booking system?', 'Yes, as a separate integration scope. We’ll agree on the provider, account access and requirements before work starts.'],
] as const

export const engineering = [
  { title: 'Delhi Metro Live-Tracking Simulator', summary: 'Simulates train movement across three lines using DMRC station data and streams updates over WebSockets.', stack: 'FastAPI · PostgreSQL · Redis', url: 'https://github.com/IshanXshuk1aa/Metro-Tracker' },
  { title: 'Dhaara', summary: 'Detects vehicles by lane in video and applies configurable rules to allocate simulated green-light time.', stack: 'Python · YOLOv8 · OpenCV', url: 'https://github.com/IshanXshuk1aa/Smart-Traffic-Management-system-for-urban-congestion' },
  { title: 'PS10M', summary: 'A modular language model training framework built from scratch and validated with unit and integration tests.', stack: 'Python · PyTorch', url: null },
] as const
