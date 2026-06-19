# Create CR Form - Complete Replica Guide

This guide provides the exact code and step-by-step instructions to replicate the Create Change Request (CR) Form with dropdown menus in your updated project.

---

## 📋 Prerequisites & Dependencies

### NPM Packages Required (Already in package.json):
```json
{
  "dependencies": {
    "axios": "^1.16.1",
    "lucide-react": "^0.527.0",
    "papaparse": "^5.5.3",
    "react": "^19.2.6",
    "react-dom": "^19.2.6",
    "react-hot-toast": "^2.6.0",
    "react-router-dom": "^7.15.1"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.1",
    "autoprefixer": "^10.5.0",
    "eslint": "^10.3.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "globals": "^17.6.0",
    "postcss": "^8.5.14",
    "tailwindcss": "^3.4.4",
    "vite": "^8.0.12"
  }
}
```

**No additional npm install needed!** All dependencies are already present.

---

## 📁 File Structure & Placement

Create the following directory structure in your project (if not already present):

```
src/
├── api/
│   ├── axiosClient.js
│   ├── crApi.js
│   └── authApi.js
├── config/
│   └── api.js
├── context/
│   └── AuthContext.jsx
├── data/
│   └── networkInventory.json  ← PLACE JSON FILE HERE
├── pages/
│   └── CRCreate.jsx          ← PLACE THIS FILE HERE
├── services/
│   ├── crService.js
│   └── authService.js
└── components/
    ├── AlertMessage.jsx
    └── Loader.jsx
```

---

## 🔧 Step-by-Step Implementation

### **Step 1: Create Data File - Network Inventory JSON**

**Location:** `src/data/networkInventory.json`

```json
[
  {
    "asset_id": "RTR-CORE-MUM-001",
    "asset_type": "RTR",
    "domain": "NETWORK",
    "tier": "CORE",
    "hostname": "rtr-mum-core-001.infra.telecom.in",
    "region": "Mumbai",
    "datacenter": "Mumbai-DC1",
    "vendor": "Cisco",
    "model": "ASR 9904",
    "os_version": "IOS XR 7.9.1",
    "criticality_level": "CRITICAL",
    "is_core_infrastructure": true,
    "is_internet_facing": false,
    "redundancy_available": true,
    "redundancy_peer_id": "RTR-CORE-MUM-002",
    "connected_asset_count": 83,
    "region_hub_weight": 5,
    "supports_rollback": true,
    "last_maintenance_date": "2023-08-17",
    "current_os_version": "IOS XR 7.9.1",
    "uptime_sla_pct": 99.999,
    "max_capacity_pct": 90,
    "commissioned_date": "2019-05-17",
    "is_active": true
  },
  {
    "asset_id": "RTR-CORE-MUM-002",
    "asset_type": "RTR",
    "domain": "NETWORK",
    "tier": "CORE",
    "hostname": "rtr-mum-core-002.infra.telecom.in",
    "region": "Mumbai",
    "datacenter": "Mumbai-DC1",
    "vendor": "Cisco",
    "model": "ASR 9001",
    "os_version": "IOS XR 7.7.2",
    "criticality_level": "CRITICAL",
    "is_core_infrastructure": true,
    "is_internet_facing": false,
    "redundancy_available": true,
    "redundancy_peer_id": "RTR-CORE-MUM-001",
    "connected_asset_count": 93,
    "region_hub_weight": 5,
    "supports_rollback": true,
    "last_maintenance_date": "2024-08-27",
    "current_os_version": "IOS XR 7.7.2",
    "uptime_sla_pct": 99.999,
    "max_capacity_pct": 100,
    "commissioned_date": "2018-06-28",
    "is_active": true
  },
  {
    "asset_id": "RTR-CORE-DEL-001",
    "asset_type": "RTR",
    "domain": "NETWORK",
    "tier": "CORE",
    "hostname": "rtr-del-core-001.infra.telecom.in",
    "region": "Delhi",
    "datacenter": "Delhi-DC1",
    "vendor": "Nokia",
    "model": "7750 SR-12",
    "os_version": "SR OS 22.10.R1",
    "criticality_level": "CRITICAL",
    "is_core_infrastructure": true,
    "is_internet_facing": false,
    "redundancy_available": true,
    "redundancy_peer_id": "RTR-CORE-DEL-002",
    "connected_asset_count": 84,
    "region_hub_weight": 5,
    "supports_rollback": true,
    "last_maintenance_date": "2023-08-12",
    "current_os_version": "SR OS 22.10.R1",
    "uptime_sla_pct": 99.999,
    "max_capacity_pct": 80,
    "commissioned_date": "2018-07-11",
    "is_active": true
  },
  {
    "asset_id": "RTR-CORE-DEL-002",
    "asset_type": "RTR",
    "domain": "NETWORK",
    "tier": "CORE",
    "hostname": "rtr-del-core-002.infra.telecom.in",
    "region": "Delhi",
    "datacenter": "Delhi-DC1",
    "vendor": "Cisco",
    "model": "ASR 9001",
    "os_version": "IOS XR 7.7.2",
    "criticality_level": "CRITICAL",
    "is_core_infrastructure": true,
    "is_internet_facing": false,
    "redundancy_available": true,
    "redundancy_peer_id": "RTR-CORE-DEL-001",
    "connected_asset_count": 144,
    "region_hub_weight": 5,
    "supports_rollback": true,
    "last_maintenance_date": "2024-07-28",
    "current_os_version": "IOS XR 7.7.2",
    "uptime_sla_pct": 99.999,
    "max_capacity_pct": 85,
    "commissioned_date": "2018-01-16",
    "is_active": true
  },
  {
    "asset_id": "SW-ACC-MUM-001",
    "asset_type": "SW",
    "domain": "NETWORK",
    "tier": "ACCESS",
    "hostname": "sw-mum-acc-001.infra.telecom.in",
    "region": "Mumbai",
    "datacenter": "Mumbai-DC1",
    "vendor": "Cisco",
    "model": "Catalyst 9300",
    "os_version": "IOS XE 17.9.4",
    "criticality_level": "HIGH",
    "is_core_infrastructure": false,
    "is_internet_facing": false,
    "redundancy_available": false,
    "redundancy_peer_id": null,
    "connected_asset_count": 12,
    "region_hub_weight": 2,
    "supports_rollback": true,
    "last_maintenance_date": "2024-06-15",
    "current_os_version": "IOS XE 17.9.4",
    "uptime_sla_pct": 99.9,
    "max_capacity_pct": 70,
    "commissioned_date": "2021-03-10",
    "is_active": true
  },
  {
    "asset_id": "FW-DMZ-DEL-001",
    "asset_type": "FW",
    "domain": "SECURITY",
    "tier": "EDGE",
    "hostname": "fw-del-dmz-001.infra.telecom.in",
    "region": "Delhi",
    "datacenter": "Delhi-DC1",
    "vendor": "Palo Alto Networks",
    "model": "PA-5220",
    "os_version": "PAN-OS 10.2.3",
    "criticality_level": "CRITICAL",
    "is_core_infrastructure": true,
    "is_internet_facing": true,
    "redundancy_available": true,
    "redundancy_peer_id": "FW-DMZ-DEL-002",
    "connected_asset_count": 45,
    "region_hub_weight": 4,
    "supports_rollback": true,
    "last_maintenance_date": "2024-08-01",
    "current_os_version": "PAN-OS 10.2.3",
    "uptime_sla_pct": 99.99,
    "max_capacity_pct": 65,
    "commissioned_date": "2020-02-14",
    "is_active": true
  }
]
```

---

### **Step 2: Ensure API Configuration Exists**

**Location:** `src/config/api.js`

```javascript
export const AUTH_API = import.meta.env.VITE_AUTH_API || 'http://localhost:9003'
export const CR_API = import.meta.env.VITE_CR_API || 'http://localhost:9004'
export const APPROVAL_API = import.meta.env.VITE_APPROVAL_API || 'http://localhost:9005'
```

---

### **Step 3: Ensure API Integration Files Exist**

**Location:** `src/api/crApi.js`

```javascript
import axiosClient from './axiosClient'
import { CR_API } from '../config/api'

export const fetchChangeRequests = async () => {
  const response = await axiosClient.get(`${CR_API}/v1/change-requests`)
  return response.data
}

export const fetchChangeRequest = async (id) => {
  const response = await axiosClient.get(`${CR_API}/v1/change-requests/${id}`)
  return response.data
}

export const fetchAssessment = async (crId) => {
  const url = `${CR_API}/v1/change-requests/${crId}/assessment`
  try {
    const resp = await axiosClient.get(url)
    const payload = resp?.data ?? null
    if (!payload) return null
    if (payload.assessment) return payload.assessment
    if (payload.data) return payload.data
    return payload
  } catch (err) {
    console.warn('[crApi] fetchAssessment failed', url, err)
    return null
  }
}

export const createChangeRequest = async (payload) => {
  const response = await axiosClient.post(`${CR_API}/v1/change-requests`, payload)
  return response.data
}

export const submitChangeRequest = async (id) => {
  const response = await axiosClient.post(`${CR_API}/v1/change-requests/${id}/submit`)
  return response.data
}

export const confirmRisk = async (id) => {
  const response = await axiosClient.post(`${CR_API}/v1/change-requests/${id}/confirm-risk`)
  return response.data
}

export const markAnalyzed = async (id) => {
  const response = await axiosClient.post(`${CR_API}/v1/change-requests/${id}/mark-analyzed`)
  return response.data
}
```

---

### **Step 4: Ensure Service Layer Exists**

**Location:** `src/services/crService.js`

```javascript
import * as crApi from '../api/crApi'

const normalizeAssessment = (assessment) => {
  if (!assessment) return null
  return {
    riskLevel: assessment.riskLevel || assessment.risk_level || assessment.riskRating || assessment.risk_rating || 'UNKNOWN',
    riskScore: assessment.riskScore ?? assessment.risk_score ?? 0,
    confidence:
      assessment.confidence != null
        ? assessment.confidence
        : assessment.confidenceScore != null
        ? assessment.confidenceScore
        : null,
    blastRadius: assessment.blastRadius || assessment.blast_radius || 'N/A',
    executiveSummary:
      assessment.executiveSummary || assessment.executive_summary || assessment.summary || 'No executive summary available.',
    technicalAnalysis:
      assessment.technicalAnalysis || assessment.technical_analysis || assessment.reasoning || 'No technical analysis available.',
    cabGuidance: assessment.cabGuidance || assessment.cab_guidance || 'No CAB guidance available.',
    recommendations: Array.isArray(assessment.recommendations)
      ? assessment.recommendations
      : assessment.recommendation
      ? [assessment.recommendation]
      : [],
    riskIndicators: Array.isArray(assessment.riskIndicators)
      ? assessment.riskIndicators
      : Array.isArray(assessment.risk_indicators)
      ? assessment.risk_indicators
      : [],
    reasons: Array.isArray(assessment.reasons)
      ? assessment.reasons
      : assessment.reason
      ? [assessment.reason]
      : [],
  }
}

const normalizeRequest = (request) => {
  if (!request) return null
  const assessmentSource = request.assessment || request.riskAssessment || request.assessment_detail || request.risk || null
  const normalizedAssessment = normalizeAssessment(assessmentSource)
  return {
    ...request,
    id: request.id || request.crId || request.changeRequestId || request.requestId || null,
    status: (request.status || request.approvalStatus || request.requestStatus || 'UNKNOWN').toUpperCase(),
    assessment: normalizedAssessment,
    riskAssessment: normalizedAssessment,
    riskScore:
      normalizedAssessment?.riskScore ?? request.riskScore ?? request.risk_score ?? request.riskScore ?? null,
    blastRadius:
      normalizedAssessment?.blastRadius ?? request.blastRadius ?? request.blast_radius ?? null,
  }
}

const logResponse = (label, data) => {
  console.debug(`[crService] ${label}`, data)
}

export const listChangeRequests = async () => {
  try {
    const response = await crApi.fetchChangeRequests()
    const data = response?.data?.data ?? response?.data ?? response ?? []
    const requests = Array.isArray(data) ? data.map(normalizeRequest) : []
    logResponse('listChangeRequests', requests)
    return requests
  } catch (error) {
    console.error('[crService] listChangeRequests failed', error)
    throw error
  }
}

export const getChangeRequestById = async (id) => {
  try {
    const data = await crApi.fetchChangeRequest(id)
    const request = normalizeRequest(data)
    logResponse('getChangeRequestById', request)
    return request
  } catch (error) {
    console.error('[crService] getChangeRequestById failed', error)
    throw error
  }
}

export const getAssessment = async (id) => {
  try {
    const data = await crApi.fetchAssessment(id)
    const assessment = normalizeAssessment(data)
    logResponse('getAssessment', assessment)
    return assessment
  } catch (error) {
    console.warn('[crService] getAssessment failed', error)
    return null
  }
}

export const createChangeRequest = async (payload) => {
  try {
    const data = await crApi.createChangeRequest(payload)
    logResponse('createChangeRequest', data)
    return data
  } catch (error) {
    console.error('[crService] createChangeRequest failed', error)
    throw error
  }
}

export const submitChangeRequest = async (id) => {
  try {
    const data = await crApi.submitChangeRequest(id)
    logResponse('submitChangeRequest', data)
    return data
  } catch (error) {
    console.error('[crService] submitChangeRequest failed', error)
    throw error
  }
}

export const confirmRisk = async (id) => {
  try {
    const data = await crApi.confirmRisk(id)
    logResponse('confirmRisk', data)
    return data
  } catch (error) {
    console.error('[crService] confirmRisk failed', error)
    throw error
  }
}

export const markAnalyzed = async (id) => {
  try {
    const data = await crApi.markAnalyzed(id)
    logResponse('markAnalyzed', data)
    return data
  } catch (error) {
    console.error('[crService] markAnalyzed failed', error)
    throw error
  }
}
```

---

### **Step 5: Main File - Create CR Form Page**

**Location:** `src/pages/CRCreate.jsx` ⭐ **MAIN FILE**

```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { createChangeRequest } from '../services/crService'
import AlertMessage from '../components/AlertMessage'
import Loader from '../components/Loader'
import inventoryData from '../data/networkInventory.json'

const initialAsset = { assetType: '', assetId: '', hostname: '' }

const CRCreate = () => {
  const { userId } = useAuth()

  console.log('Inventory Records:', inventoryData.length)
  console.log('First Record:', inventoryData[0])

  // Extract unique regions and domains from inventory data
  const regions = [...new Set(inventoryData.map(i => i.region))]
  const domains = [...new Set(inventoryData.map(i => i.domain))]

  console.log('Regions:', regions)
  console.log('Domains:', domains)

  // Change types dropdown options
  const CHANGE_TYPES = [
    'STANDARD',
    'MAINTENANCE',
    'SOFTWARE_UPDATE',
    'EMERGENCY',
    'ROLLBACK',
  ]

  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    domain: '',
    changeType: '',
    region: '',
    scheduledStart: '',
    scheduledEnd: '',
    rollbackAvailable: false,
    businessJustification: '',
    assets: [initialAsset],
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  // Dynamically get asset types based on selected domain and region
  const assetTypes = [
    ...new Set(
      inventoryData
        .filter(
          item =>
            item.domain === form.domain &&
            item.region === form.region
        )
        .map(item => item.asset_type)
    ),
  ]

  // Get asset IDs based on selected asset type, domain, and region
  const getAssetIds = (assetType) => {
    return inventoryData
      .filter(
        item =>
          item.domain === form.domain &&
          item.region === form.region &&
          item.asset_type === assetType
      )
      .map(item => item.asset_id)
  }

  // Handle general form input changes
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // Handle domain change - reset dependent fields
  const handleDomainChange = (e) => {
    setForm((current) => ({
      ...current,
      domain: e.target.value,
      region: '',
      assets: [initialAsset],
    }))
  }

  // Handle asset field changes (asset type, asset ID, hostname)
  const handleAssetChange = (index, event) => {
    const { name, value } = event.target

    setForm((current) => {
      const updatedAssets = [...current.assets]

      updatedAssets[index] = {
        ...updatedAssets[index],
        [name]: value,
      }

      // Auto-populate hostname when asset ID is selected
      if (name === 'assetId') {
        const selectedAsset = inventoryData.find(
          item => item.asset_id === value
        )

        if (selectedAsset) {
          updatedAssets[index].hostname =
            selectedAsset.hostname
        }
      }

      return {
        ...current,
        assets: updatedAssets,
      }
    })
  }

  // Add a new asset row
  const handleAddAsset = () => {
    setForm((current) => ({ ...current, assets: [...current.assets, initialAsset] }))
  }

  // Remove an asset row
  const handleRemoveAsset = (index) => {
    setForm((current) => ({
      ...current,
      assets: current.assets.filter((_, idx) => idx !== index),
    }))
  }

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage(null)
    setLoading(true)
    try {
      const payload = {
        ...form,
        requestedByUserId: userId,
      }
      const response = await createChangeRequest(payload)
      void response
      toast.success(
        `CR ${response?.id?.slice(0, 8) || 'Draft'} created successfully`
      )
      navigate('/cr/list')
      window.location.reload()
    } catch (err) {
      // Axios returns either a string or an object from axiosClient interceptor
      console.error('Create CR error', err)
      const friendly =
        err?.message || err?.error || (typeof err === 'string' ? err : null) || JSON.stringify(err)
      toast.error(friendly || 'Failed to create change request.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="mx-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Create change request</h1>
      <p className="mt-2 text-sm text-slate-600">Submit a new telecom change request for review and risk assessment.</p>
      
      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {message && <AlertMessage type="error" message={message} />}
        
        {/* Main Form Fields - 2 Column Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          
          {/* Title Input */}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Title</span>
            <input
              name="title"
              value={form.title}
              required
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
              placeholder="E.g., Core Router Firmware Update"
            />
          </label>

          {/* Domain Dropdown - MAIN DROPDOWN #1 */}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Domain</span>
            <select
              name="domain"
              value={form.domain}
              required
              onChange={handleDomainChange}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900 cursor-pointer"
            >
              <option value="">Select Domain</option>
              {domains.map(domain => (
                <option key={domain} value={domain}>
                  {domain}
                </option>
              ))}
            </select>
          </label>

          {/* Change Type Dropdown - MAIN DROPDOWN #2 */}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Change Type</span>
            <select
              name="changeType"
              value={form.changeType}
              required
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900 cursor-pointer"
            >
              <option value="">Select Change Type</option>
              {CHANGE_TYPES.map(type => (
                <option key={type} value={type}>
                  {type.replaceAll('_', ' ')}
                </option>
              ))}
            </select>
          </label>

          {/* Region Dropdown - MAIN DROPDOWN #3 */}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Region</span>
            <select
              name="region"
              value={form.region}
              required
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900 cursor-pointer"
            >
              <option value="">Select a region</option>
              {regions.map(region => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </label>

          {/* Scheduled Start DateTime */}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Scheduled start</span>
            <input
              name="scheduledStart"
              type="datetime-local"
              value={form.scheduledStart}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
            />
          </label>

          {/* Scheduled End DateTime */}
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Scheduled end</span>
            <input
              name="scheduledEnd"
              type="datetime-local"
              value={form.scheduledEnd}
              onChange={handleChange}
              className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
            />
          </label>
        </div>

        {/* Description TextArea */}
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Description</span>
          <textarea
            name="description"
            value={form.description}
            required
            rows={3}
            onChange={handleChange}
            placeholder="Brief description of the change"
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
          />
        </label>

        {/* Business Justification TextArea */}
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Business justification</span>
          <textarea
            name="businessJustification"
            value={form.businessJustification}
            required
            rows={4}
            onChange={handleChange}
            placeholder="Explain the business need for this change"
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
          />
        </label>

        {/* Rollback Available Checkbox */}
        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
          <input
            name="rollbackAvailable"
            type="checkbox"
            checked={form.rollbackAvailable}
            onChange={handleChange}
            className="h-4 w-4 rounded border-slate-300 text-slate-900 cursor-pointer"
          />
          Rollback available
        </label>

        {/* Assets Section - Dynamic Asset Management */}
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Assets</h2>
            <button 
              type="button" 
              onClick={handleAddAsset} 
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              Add asset
            </button>
          </div>

          {/* Asset Items */}
          <div className="space-y-4">
            {form.assets.map((asset, index) => (
              <div key={index} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
                
                {/* Asset Type Dropdown - NESTED DROPDOWN #1 */}
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Asset type</span>
                  <select
                    name="assetType"
                    value={asset.assetType}
                    onChange={(event) => handleAssetChange(index, event)}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900 cursor-pointer"
                  >
                    <option value="">Select Asset Type</option>
                    {assetTypes.map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </label>

                {/* Asset ID Dropdown - NESTED DROPDOWN #2 */}
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Asset ID</span>
                  <select
                    name="assetId"
                    value={asset.assetId}
                    onChange={(event) => handleAssetChange(index, event)}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900 cursor-pointer"
                  >
                    <option value="">Select Asset ID</option>
                    {getAssetIds(asset.assetType).map(assetId => (
                      <option key={assetId} value={assetId}>
                        {assetId}
                      </option>
                    ))}
                  </select>
                </label>

                {/* Hostname Display (Auto-populated) */}
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Hostname</span>
                  <input
                    name="hostname"
                    value={asset.hostname}
                    onChange={(event) => handleAssetChange(index, event)}
                    readOnly
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-100 px-4 py-3 text-sm outline-none"
                    placeholder="Auto-populated from inventory"
                  />
                </label>

                {/* Remove Asset Button */}
                <button
                  type="button"
                  onClick={() => handleRemoveAsset(index)}
                  className="col-span-full justify-self-end rounded-2xl bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-900 hover:bg-rose-200 transition"
                >
                  Remove asset
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400 shadow-md active:scale-95"
          >
            {loading ? 'Creating...' : 'Create change request'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CRCreate
```

---

## 🎨 Key Dropdown Implementation Details

### **Main Dropdowns (3 Dropdowns):**

1. **Domain Dropdown** - Extracts unique domains from `networkInventory.json`
   ```jsx
   const domains = [...new Set(inventoryData.map(i => i.domain))]
   ```

2. **Change Type Dropdown** - Fixed array of change types
   ```jsx
   const CHANGE_TYPES = ['STANDARD', 'MAINTENANCE', 'SOFTWARE_UPDATE', 'EMERGENCY', 'ROLLBACK']
   ```

3. **Region Dropdown** - Extracts unique regions from `networkInventory.json`
   ```jsx
   const regions = [...new Set(inventoryData.map(i => i.region))]
   ```

### **Asset Section Dropdowns (2 Cascading Dropdowns):**

1. **Asset Type Dropdown** - Filtered based on selected Domain & Region
   ```jsx
   const assetTypes = [
     ...new Set(
       inventoryData
         .filter(item => item.domain === form.domain && item.region === form.region)
         .map(item => item.asset_type)
     )
   ]
   ```

2. **Asset ID Dropdown** - Filtered based on Domain, Region & Asset Type
   ```jsx
   const getAssetIds = (assetType) => {
     return inventoryData
       .filter(item => 
         item.domain === form.domain && 
         item.region === form.region && 
         item.asset_type === assetType
       )
       .map(item => item.asset_id)
   }
   ```

3. **Auto-populate Hostname** - When Asset ID is selected
   ```jsx
   if (name === 'assetId') {
     const selectedAsset = inventoryData.find(item => item.asset_id === value)
     if (selectedAsset) {
       updatedAssets[index].hostname = selectedAsset.hostname
     }
   }
   ```

---

## 📦 Complete Dependencies Summary

```bash
npm install  # No need to run if all dependencies already exist
```

**Already Included:**
- ✅ React & React DOM (19.2.6)
- ✅ React Router DOM (7.15.1)
- ✅ Axios (1.16.1)
- ✅ React Hot Toast (2.6.0)
- ✅ Tailwind CSS (3.4.4)
- ✅ Vite (8.0.12)

---

## ⚙️ Environment Variables

Create or update `.env.local` in the root directory:

```env
VITE_AUTH_API=http://localhost:9003
VITE_CR_API=http://localhost:9004
VITE_APPROVAL_API=http://localhost:9005
```

---

## 🚀 Quick Start - Implementation Checklist

- [ ] **Step 1:** Copy the `networkInventory.json` data to `src/data/networkInventory.json`
- [ ] **Step 2:** Verify `src/config/api.js` exists with API endpoints
- [ ] **Step 3:** Verify `src/api/crApi.js` exists with API functions
- [ ] **Step 4:** Verify `src/services/crService.js` exists with service layer
- [ ] **Step 5:** Copy the complete `CRCreate.jsx` code to `src/pages/CRCreate.jsx`
- [ ] **Step 6:** Ensure `AlertMessage.jsx` and `Loader.jsx` exist in `src/components/`
- [ ] **Step 7:** Ensure `AuthContext.jsx` exists in `src/context/`
- [ ] **Step 8:** Update `.env.local` with API endpoints
- [ ] **Step 9:** Run `npm run dev` to test

---

## 🎯 Features Included

✅ **5 Main Dropdowns** (Domain, Change Type, Region, Asset Type, Asset ID)
✅ **Cascading Dropdowns** (Asset filters based on domain & region)
✅ **Auto-populate Fields** (Hostname auto-fills from inventory)
✅ **Dynamic Asset Management** (Add/Remove multiple assets)
✅ **Form Validation** (Required fields)
✅ **Error Handling** (Toast notifications)
✅ **Loading States** (Loader component)
✅ **Tailwind Styling** (Consistent design)
✅ **Responsive Design** (Mobile & Desktop)
✅ **API Integration** (Real backend support)

---

## 🔍 Troubleshooting

**Issue:** Dropdowns showing empty?
- Verify `networkInventory.json` exists at `src/data/networkInventory.json`
- Check browser console for import errors
- Ensure JSON syntax is valid

**Issue:** Forms not submitting?
- Check if `AuthContext` is available (user must be logged in)
- Verify API endpoints in `.env.local`
- Check network tab for API errors

**Issue:** Styling looks off?
- Ensure Tailwind CSS is configured in project
- Check `tailwind.config.js` includes correct paths
- Run `npm install` to ensure all dev dependencies exist

---

## 📝 Notes

- This form uses **React Hooks** (useState) for state management
- **Tailwind CSS** for styling with custom rounded corners (rounded-2xl, rounded-3xl)
- **Cascading dropdowns** filter data dynamically as selections change
- **Auto-population** of hostname field based on Asset ID selection
- **Multi-asset support** with add/remove functionality
- **Form reset logic** when domain changes to prevent invalid selections

---

**Created:** 2026-06-04
**Project:** Telecom Change UI - Create CR Form
