import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { createChangeRequest } from '../services/crService'
import AlertMessage from '../components/AlertMessage'
import Loader from '../components/Loader'
import inventoryData from '../data/networkInventory.json'

const initialAsset = { assetType: '', assetId: '', hostname: '' }

// Change types dropdown options
const CHANGE_TYPES = [
  'STANDARD',
  'MAINTENANCE',
  'SOFTWARE_UPDATE',
  'EMERGENCY',
  'ROLLBACK',
]

const CRCreate = () => {
  const { userId } = useAuth()

  // Extract unique regions and domains from inventory data
  const regions = [...new Set(inventoryData.map(i => i.region))]
  const domains = [...new Set(inventoryData.map(i => i.domain))]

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

  const handleAddAsset = () => {
    setForm((current) => ({ ...current, assets: [...current.assets, initialAsset] }))
  }

  const handleRemoveAsset = (index) => {
    setForm((current) => ({
      ...current,
      assets: current.assets.filter((_, idx) => idx !== index),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    let toastId = null
    setMessage(null)
    setLoading(true)
    try {
      toastId = toast.loading('Creating change request...')
      const payload = {
        ...form,
        requestedByUserId: userId,
      }
      const response = await createChangeRequest(payload)
      void response
      toast.custom(
        (t) => (
          <div className="pointer-events-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-lg text-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Change request created</p>
                <p className="mt-1 text-sm text-slate-600">Draft saved successfully and ready for review.</p>
              </div>
              <button
                type="button"
                onClick={() => toast.dismiss(t.id)}
                className="rounded-full px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        ),
        { id: toastId, duration: 4500 },
      )
      navigate('/cr/list')
    } catch (err) {
      // Axios returns either a string or an object from axiosClient interceptor
      console.error('Create CR error', err)
      const friendly =
        err?.message || err?.error || (typeof err === 'string' ? err : null) || JSON.stringify(err)
      toast.error(friendly || 'Failed to create change request.', { id: toastId })
      setMessage(friendly || 'Failed to create change request.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Create change request</h1>
      <p className="mt-2 text-sm text-slate-600">Submit a new telecom change request for review and risk assessment.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {message && <AlertMessage type="error" message={message} />}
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

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Business justification</span>
          <textarea
            name="businessJustification"
            value={form.businessJustification}
            required
            rows={4}
            onChange={handleChange}
            className="mt-2 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900"
          />
        </label>
        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
          <input
            name="rollbackAvailable"
            type="checkbox"
            checked={form.rollbackAvailable}
            onChange={handleChange}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
          Rollback available
        </label>
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Assets</h2>
            <button type="button" onClick={handleAddAsset} className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
              Add asset
            </button>
          </div>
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
