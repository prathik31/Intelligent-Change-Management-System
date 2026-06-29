import axios from './axios'

const RUNBOOK_API = import.meta.env.VITE_RUNBOOK_API || 'http://localhost:9096'
const RUNBOOK_BASE = `${RUNBOOK_API}/v1/runbooks`

export const fetchEligibleCRs = async () => {
  const response = await axios.get(`${RUNBOOK_BASE}/eligible-crs`)
  return response.data
}

export const generateRunbook = async (crId) => {
  const response = await axios.post(`${RUNBOOK_BASE}/generate/${crId}`)
  return response.data
}

export const fetchRunbooks = async () => {
  const response = await axios.get(RUNBOOK_BASE)
  return response.data
}

export const fetchRunbookDetails = async (crId) => {
  const response = await axios.get(`${RUNBOOK_BASE}/${crId}`)
  return response.data
}

export const updateRunbook = async (runbookId, payload) => {
  console.log(
    "SAVE PAYLOAD",
    JSON.stringify(payload, null, 2)
  )
  const response = await axios.put(`${RUNBOOK_BASE}/${runbookId}`, payload)
  return response.data
}
