const BASE = '/api/crm' // http:localhost:3000

export async function getLandings(params = {}) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE}/landings${query ? '?' + query : ''}`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getLeads(params = {}) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE}/leads${query ? '?' + query : ''}`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getLeadsSummary() {
  const res = await fetch(`${BASE}/landings/summary`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getLandingLeads(id, params = {}) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE}/landings/${id}/leads${query ? '?' + query : ''}`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

export async function getDiscountCodesSummary(params = {}) {
  const query = new URLSearchParams(params).toString()
  const res = await fetch(`${BASE}/coupons/summary${query ? '?' + query : ''}`)
  if (!res.ok) throw new Error(`Landing CRM: ${res.status}`)
  return res.json()
}

