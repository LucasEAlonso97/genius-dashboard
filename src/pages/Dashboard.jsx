import { useEffect, useMemo, useState } from 'react'
import { getCampaigns } from '../services/budgetManagerApi'
import { getLandings, getLandingLeads, getDiscountCodesSummary,getNotifications,markNotificationAsRead} from '../services/landingCrmApi'
import ClientFilter from '../components/ClientFilter'
import Notification from '../components/Notification'

const sum = (items, key) => items.reduce((total, item) => total + (Number(item[key]) || 0), 0)
const formatMoney = value => `$${value.toLocaleString('es-AR')}`
const formatPercent = value => `${(value)}%`
const emptySummary = {total:0,redeemed:0,redemptionRate:0};

export default function Dashboard() {

  const [campaigns, setCampaigns] = useState([])
  const [landings, setLandings]   = useState([])
  const [client, setClient]       = useState('')
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [discountCodesSummary,setDiscountCodesSummary] = useState(emptySummary)
  const [loadingDiscounts, setLoadingDiscounts] = useState(true)
  const [notification,setNotification] = useState([])
  
    useEffect(()=>{
        async function loadNotifications(){
          try {
            const resp = await getNotifications({unreadOnly:true,client:client})
            setNotification(resp);
          } catch (error) {
            console.log(error);
          }
        }
        loadNotifications();
    },[client])
    
    async function markNotifications(){
        try {
          const markNotificationList = await Promise.allSettled(notification.map(n=>markNotificationAsRead(n.id)))
          setNotification([])
          return {totalRead:markNotificationList.length}
        } catch (error) {
          console.log(error)
        }
    }
  
  useEffect(() => {
    async function load() {
      try {
        const [campaignList, landingList] = await Promise.all([getCampaigns(), getLandings()])

        // leadCount de la API siempre vale 0: se cuentan los leads reales de cada landing
        const leadsPerLanding = await Promise.all(landingList.map(l => getLandingLeads(l.id)))
  
        setCampaigns(campaignList)
        setLandings(landingList.map((landing, i) => ({
          ...landing,
          leadCount: leadsPerLanding[i].length
        })))
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Empresas = clientes presentes en campañas y landings, sin repetir
  const clients = useMemo(() => {
  const names = [...campaigns, ...landings].map(item => item.client).filter(Boolean)
    return [...new Set(names)].sort()
  }, [campaigns, landings])

  useEffect(() => {
  if (loading) return

  let active = true

  async function loadDiscountSummary() {
    if (!client && clients.length === 0) { // Si no se cargan aun los clientes
      if (active) {
        setDiscountCodesSummary(emptySummary)
        setLoadingDiscounts(false)
      }
      return
    }

    setLoadingDiscounts(true)
    try {
      if (client !== '') {
        const data = await getDiscountCodesSummary({ client: client })
        if (!active) return

        setDiscountCodesSummary({
          totalEmitidos: Number(data?.total) || 0,
          totalCanjeados: Number(data?.redeemed) || 0,
          tasaCanje: Number(data?.redemptionRate) || 0
        })

      } else {
        const results = await Promise.all(
          clients.map(c => getDiscountCodesSummary({ client: c }))
        )
        if (!active) return

        const totalEmitidos   = sum(results, 'total')
        const totalCanjeados = sum(results, 'redeemed')
        const tasaCanje     = totalEmitidos > 0 ? Number((totalCanjeados / totalEmitidos)*100).toFixed(2) : 0

        setDiscountCodesSummary({ totalEmitidos, totalCanjeados, tasaCanje })
      }
    } catch (err) {
      if (active) setError(err)
    } finally {
      if (active) setLoadingDiscounts(false)
    }
  }

  loadDiscountSummary()
  return () => { 
    active = false 
  }
}, [client, clients, loading])

  const filteredCampaigns = client ? campaigns.filter(c => c.client === client) : campaigns
  const filteredLandings  = client ? landings.filter(l => l.client === client) : landings

  const totalCampaigns  = filteredCampaigns.length
  const activeCampaigns = filteredCampaigns.filter(c => String(c.status).toLowerCase() === 'active').length
  const totalBudget     = sum(filteredCampaigns, 'budget')
  const totalSpent      = sum(filteredCampaigns, 'spent')
  const totalLeads      = sum(filteredLandings, 'leadCount')

  if (loading) return <p className="state-msg">Cargando...</p>
  if (error)   return <p className="state-msg error">Error al conectar con las APIs: {error.message}</p>

  return (
    <main className="page">
      <h1>Dashboard</h1>

      <ClientFilter clients={clients} value={client} onChange={setClient} />
      <Notification notification={notification} onClick={markNotifications}/>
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

      <section>
        <h2>Codigos de Descuento</h2>
        {loadingDiscounts ? (
        <p className="state-msg">Cargando codigos...</p>
        ) : (
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total de Codigos Emitidos</div>
            <div className="kpi-value">{discountCodesSummary.totalEmitidos}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total de Codigos Canjeados</div>
            <div className="kpi-value">{discountCodesSummary.totalCanjeados}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Tasa de Canje</div>
            <div className="kpi-value">{formatPercent(discountCodesSummary.tasaCanje)}</div>
          </div>
        </div>
      )}
      </section>
    </main>
  )
}