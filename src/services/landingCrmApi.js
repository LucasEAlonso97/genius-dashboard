const BASE = '/api/crm' // http:localhost:3000

export async function getLandings(params = {}) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE}/landings${query ? '?' + query : ''}`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getLeadsSummary() {
  const res = await fetch(`${BASE}/landings/summary`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getLandingLeads(id) {
  const res = await fetch(`${BASE}/landings/${id}/leads`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getDiscountCodesSummary(params = {}) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE}/coupons/summary${query ? '?' + query : ''}`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getNotifications(params = {}){
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE}/notifications${query ? '?' + query : ''}`);
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`);
  return res.json();
}

export async function markNotificationAsRead(id){
  const res = await fetch(`${BASE}/notifications/${id}/read`,{
    method:'PATCH',
    headers: {
      'Content-Type': 'application/json'
    }
  })
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`);
  return res.json();
}


