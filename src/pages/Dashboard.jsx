import { useEffect, useState } from 'react'
import { getCampaigns } from '../services/budgetManagerApi'
import { getLandings, getLeads } from '../services/landingCrmApi'
import ClientFilter from '../components/ClientFilter'

const sum = (items, key) => items.reduce((total, item) => total + (Number(item[key]) || 0), 0)
const formatMoney = value => `$${value.toLocaleString('es-AR')}`

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState([])
  const [leads, setLeads]         = useState([])
  const [clients, setClients]     = useState([])
  const [client, setClient]       = useState('')
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const params = client ? { client } : {}

    Promise.all([getCampaigns().catch(() => []), getLandings(params), getLeads(params)])
      .then(([campaignList, landingList, leadList]) => {
        if (cancelled) return
        setCampaigns(campaignList)
        setLeads(leadList)

        if (!client) {
          const names = [...campaignList, ...landingList].map(item => item.client).filter(Boolean)
          setClients([...new Set(names)].sort())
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

  const filteredCampaigns = client ? campaigns.filter(c => c.client === client) : campaigns

  const totalCampaigns  = filteredCampaigns.length
  const activeCampaigns = filteredCampaigns.filter(c => String(c.status).toLowerCase() === 'active').length
  const totalBudget     = sum(filteredCampaigns, 'budget')
  const totalSpent      = sum(filteredCampaigns, 'spent')
  const totalLeads      = leads.length

  if (loading) return <p className="state-msg">Cargando...</p>
  if (error)   return <p className="state-msg error">Error al conectar con las APIs: {error.message}</p>

  return (
    <main className="page">
      <h1>Dashboard</h1>

      <ClientFilter clients={clients} value={client} onChange={setClient} />

      <section>
        <h2>Campañas</h2>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total de campañas</div>
            <div className="kpi-value">{totalCampaigns}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Campañas activas</div>
            <div className="kpi-value">{activeCampaigns}</div>
          </div>
        </div>
      </section>

      <section>
        <h2>Presupuesto y leads</h2>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total de presupuesto</div>
            <div className="kpi-value">{formatMoney(totalBudget)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total gastado</div>
            <div className="kpi-value">{formatMoney(totalSpent)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total de leads</div>
            <div className="kpi-value">{totalLeads}</div>
          </div>
        </div>
      </section>
    </main>
  )
}