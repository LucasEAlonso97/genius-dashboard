import { useEffect, useMemo, useState } from 'react'
import { getLandings, getLeads } from '../services/landingCrmApi'
import ClientFilter from '../components/ClientFilter'

const LANDINGS_BASE_URL = 'http://localhost:5500'

const LANDING_ROUTES = [
  { match: 'black friday',    path: '/techstore/black-friday.html' },
  { match: 'summer tech',     path: '/techstore/summer-tech.html' },
  { match: 'economica',       path: '/suenosimple/economica-pro.html' },
  { match: 'dia de la madre', path: '/suenosimple/dia-de-la-madre.html' },
  { match: 'mundial',         path: '/suenosimple/mundial-2026/' },
  { match: 'cyber monday',    path: '/modalatam/cyber-monday.html' },
  { match: 'nueva coleccion', path: '/modalatam/nueva-coleccion.html' },
]

const CLIENT_FOLDER_MAP = {
  suenosimple: 'suenosimple',
  techstore:   'techstore',
  modalatam:   'modalatam',
}

function toSlug(text = '') {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function buildFullUrl(pathOrUrl) {
  if (!pathOrUrl) return null
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${LANDINGS_BASE_URL}${cleanPath}`
}

function getLandingUrl(landing) {
  const directField =
    landing.url ??
    landing.landingUrl ??
    landing.path ??
    landing.filePath ??
    landing.file
  if (directField) {
    return buildFullUrl(directField)
  }

  const clientKey = toSlug(landing.client ?? '')
  const folder = CLIENT_FOLDER_MAP[clientKey]

  if (landing.slug) {
    if (landing.slug.includes('/') || landing.slug.endsWith('.html')) {
      return buildFullUrl(landing.slug)
    }
    if (folder) {
      const slugClean = landing.slug.endsWith('.html')
        ? landing.slug
        : `${toSlug(landing.slug)}.html`
      return `${LANDINGS_BASE_URL}/${folder}/${slugClean}`
    }
  }

  const rawTitle = landing.name ?? landing.title ?? ''
  const normalizedTitle = toSlug(rawTitle).replace(/-/g, ' ')
  const matched = LANDING_ROUTES.find(item => normalizedTitle.includes(item.match))
  if (matched) {
    return `${LANDINGS_BASE_URL}${matched.path}`
  }

  if (folder) {
    return `${LANDINGS_BASE_URL}/${folder}/index.html`
  }

  return null
}

const STATUS_BADGE = {
  active:   'badge-active',
  activa:   'badge-active',
  closed:   'badge-closed',
  inactiva: 'badge-closed',
  draft:    'badge-draft',
  borrador: 'badge-draft',
}

export default function Landings() {
  const [landings, setLandings] = useState([])
  const [leads, setLeads]       = useState([])
  const [clients, setClients]   = useState([])
  const [client, setClient]     = useState('')
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const params = client ? { client } : {}

    Promise.all([getLandings(params), getLeads(params)])
      .then(([landingList, leadList]) => {
        if (cancelled) return
        setLandings(landingList)
        setLeads(leadList)

        // Mantener el listado completo de clientes en el selector aunque se filtre por uno
        if (!client) {
          const names = [...new Set(landingList.map(item => item.client).filter(Boolean))].sort()
          setClients(names)
        }
      })
      .catch(err => {
        if (!cancelled) setError(err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [client])

  const landingMap = useMemo(() => {
    const map = {}
    for (const l of landings) {
      map[l.id] = l
    }
    return map
  }, [landings])

  if (loading) return <p className="state-msg">Cargando landings y leads...</p>
  if (error)   return <p className="state-msg error">Error: {error.message}</p>

  return (
    <main className="page">
      <h1>Landings</h1>

      <ClientFilter clients={clients} value={client} onChange={setClient} />

      <section>
        <h2>Landings ({landings.length})</h2>
        <div className="item-list">
          {landings.length === 0 && <p className="state-msg">No hay landings registradas.</p>}
          {landings.map(l => {
            const title = l.name ?? l.title
            const url = getLandingUrl(l)
            const leadCount = leads.filter(lead => lead.landingId === l.id).length

            return (
              <div key={l.id} className="item-card">
                <div>
                  <div className="item-name">
                    {url ? (
                      <a href={url} target="_blank" rel="noreferrer" className="landing-link">
                        {title}
                      </a>
                    ) : (
                      title
                    )}
                  </div>
                  <div className="item-meta">
                    {l.client} · Template: {l.template ?? l.templateId} · {leadCount} {leadCount === 1 ? 'lead' : 'leads'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className={`badge ${STATUS_BADGE[l.status] ?? 'badge-draft'}`}>
                    {l.status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <h2>Leads ({leads.length})</h2>
        <div className="item-list">
          {leads.length === 0 && (
            <p className="state-msg">No hay leads registrados{client ? ` para ${client}` : ''}.</p>
          )}
          {leads.map(lead => {
            const landing = landingMap[lead.landingId]
            const landingName = landing ? (landing.name ?? landing.title) : `Landing #${lead.landingId}`

            return (
              <div key={lead.id} className="item-card">
                <div>
                  <div className="item-name">{lead.name}</div>
                  <div className="item-meta">
                    {lead.email} · {landingName}{landing?.client ? ` (${landing.client})` : ''}
                  </div>
                </div>
                {lead.createdAt && (
                  <div className="item-meta">
                    {new Date(lead.createdAt).toLocaleDateString('es-AR')}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </main>
  )
}