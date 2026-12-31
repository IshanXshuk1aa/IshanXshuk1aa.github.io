import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import { projects } from './content'
import { Header, Footer } from './ui'
import { Home, CaseStudy, Legal } from './portfolio'
import './style.css'

const FormDemo = lazy(() => import('./demos').then((module) => ({ default: module.FormDemo })))
const AurelDemo = lazy(() => import('./demos').then((module) => ({ default: module.AurelDemo })))

const page = document.body.dataset.page
const isDemo = page?.startsWith('demo-')
const project = projects.find(({ id }) => page === 'case-' + id)

createRoot(document.getElementById('root')!).render(<>
  <a className="skip-link" href="#main">Skip to content</a>
  {!isDemo && <Header />}
  <main id="main" tabIndex={-1}>
    {isDemo ? <Suspense fallback={<div className="loading-stage" role="status">Loading the demo…</div>}>{page === 'demo-form' ? <FormDemo /> : <AurelDemo />}</Suspense>
      : project ? <CaseStudy project={project} />
      : page === 'privacy' || page === 'terms' ? <Legal privacy={page === 'privacy'} />
      : <Home />}
  </main>
  {!isDemo && <Footer />}
</>)
