import { useEffect, useState, useMemo } from 'react'
import { listApprovalHistory } from '../services/approvalService'
import { useDataContext } from '../context/DataContext'
import Loader from '../components/Loader'
import Table from '../components/ui/Table'
import EmptyState from '../components/EmptyState'
import { sortByLatest } from '../utils/sortByLatest'

const ApprovalHistory = () => {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { requests } = useDataContext()

  // Build crId -> title lookup map from available change requests
  const crIdToTitleMap = useMemo(() => {
    const map = {}
    if (Array.isArray(requests)) {
      requests.forEach((req) => {
        const id = req.id || req.crId || req.changeRequestId
        if (id) {
          map[id] = req.title || req.description || ''
        }
      })
    }
    return map
  }, [requests])

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await listApprovalHistory()
        setHistory(sortByLatest(data || [], ['updatedAt', 'updated', 'completedAt', 'steps.0.decisionAt', 'createdAt']))
      } catch (err) {
        setError(err?.message || 'Unable to load approval history.')
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [])

  if (loading) {
    return <Loader />
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Approval history</h1>
        <p className="mt-2 text-sm text-slate-600">Browse completed approval decisions and audit trails for historic requests.</p>
      </div>

      {error && (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>
      )}

      {history.length === 0 ? (
        <EmptyState
          title="No approval history available"
          description="There are no completed approvals in the current timeframe. Check back after approvals are processed."
        />
      ) : (
        <Table
          columns={[
            { key: 'crId', title: 'Change request' },
            { key: 'status', title: 'Status' },
            { key: 'decision', title: 'Decision' },
            { key: 'approver', title: 'Approver' },
            { key: 'updated', title: 'Updated' },
          ]}
          rows={history}
          emptyMessage="No approvals found."
          renderRow={(item) => {
            const approver = item.approver || item.approvedBy || item.steps?.[0]?.approverEmail || item.steps?.[0]?.approver || '—'
            const decision = item.decision || item.decision || item.steps?.[0]?.outcome || item.steps?.[0]?.decision || '—'
            const decisionAt = item.updatedAt || item.updated || item.steps?.[0]?.decisionAt || item.steps?.[0]?.decision_at || null
            const crId = item.crId || item.changeRequestId || '—'
            const title = crIdToTitleMap[crId]
            const shortCrId = crId !== '—' ? crId.substring(0, 8) : crId
            return (
              <tr key={item.id || item.flowId || item.changeRequestId || item.crId} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-900">
                  {title ? (
                    <div>
                      <p className="font-semibold text-slate-900">{title}</p>
                      <p className="text-xs text-slate-500">CR #{shortCrId}</p>
                    </div>
                  ) : (
                    <span>{crId}</span>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-600">{item.status || '—'}</td>
                <td className="px-6 py-4 text-slate-600">{decision}</td>
                <td className="px-6 py-4 text-slate-600">{approver}</td>
                <td className="px-6 py-4 text-slate-600">{decisionAt ? new Date(decisionAt).toLocaleString() : '—'}</td>
              </tr>
            )
          }}
        />
      )}
    </div>
  )
}

export default ApprovalHistory
