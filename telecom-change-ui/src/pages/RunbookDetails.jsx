import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchRunbookDetails, updateRunbook } from '../api/runbookApi'
import { useAuth } from '../context/AuthContext'
import Loader from '../components/Loader'
import Toast from '../components/Toast'
import EditableRunbookForm from '../components/runbook/EditableRunbookForm'

const parseField = (field) => {
  if (!field) return []

  try {
    let parsed = field

    while (typeof parsed === 'string') {
      parsed = JSON.parse(parsed)
    }

    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('parseField error', error)
    return []
  }
}

const parseSection = (source, camelKey, snakeKey) =>
  parseField(source?.[camelKey] ?? source?.[snakeKey])

const toStepPayload = (step, index) => {
  const payload = {
    ...step,
    step_number: index + 1,
    stepNumber: undefined,
  }

  if (payload.action || payload.monitoring_action || payload.condition) {
    payload.title = undefined
  }

  if (payload.action || payload.monitoring_command || payload.command) {
    payload.description = undefined
  }

  return payload
}

const toStepPayloadList = (steps) =>
  Array.isArray(steps) ? steps.map((step, index) => toStepPayload(step, index)) : []

const toSectionPayload = (editedSteps, currentSteps, isDirty) =>
  toStepPayloadList(isDirty && Array.isArray(editedSteps) ? editedSteps : currentSteps)

const getStepNumber = (step, index) => step.stepNumber ?? step.step_number ?? index + 1
const getExpectedText = (step) => step.expectedOutput || step.expected_output || step.expected || ''
const getRollbackText = (step) => step.rollbackAction || step.rollback_action || step.rollback || ''
const getTimeoutText = (step) => step.timeoutSeconds ?? step.timeout_seconds ?? step.timeout ?? null
const getConditionText = (step) => step.condition || step.title || ''
const getActionText = (step) => step.action || step.description || ''
const getDistinctDescription = (step, primaryText) => {
  const description = step.description || ''
  return description && description !== primaryText ? description : ''
}

const RunbookDetails = () => {
  const { crId } = useParams()
  const { role, user } = useAuth()
  const [runbook, setRunbook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [expandedSections, setExpandedSections] = useState({
    prechecks: true,
    execution: true,
    validation: false,
    rollback: false,
    monitoring: false,
    escalation: false,
  })

  useEffect(() => {
    const loadRunbook = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchRunbookDetails(crId)

        setRunbook({
          ...data,
          runbookId: data.runbookId,
          preChecks: parseSection(data, 'preChecks', 'pre_checks'),
          executionSteps: parseSection(data, 'executionSteps', 'execution_steps'),
          validationSteps: parseSection(data, 'validationSteps', 'validation_steps'),
          rollbackSteps: parseSection(data, 'rollbackSteps', 'rollback_steps'),
          monitoringGuidance: parseSection(data, 'monitoringGuidance', 'monitoring_guidance'),
          escalationConditions: parseSection(data, 'escalationConditions', 'escalation_conditions'),
          ragSources: parseSection(data, 'ragSources', 'rag_sources'),
        });
      } catch (err) {
        setError(err?.message || 'Unable to load runbook.')
      } finally {
        setLoading(false)
      }
    }

    loadRunbook()
  }, [crId])

  if (loading) {
    return <Loader />
  }

  if (error || !runbook) {
    return (
      <div className="space-y-6">
        <Link to="/runbooks" className="text-blue-600 hover:text-blue-700">
          ← Back to Runbooks
        </Link>
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error || 'Runbook not found.'}
        </div>
      </div>
    )
  }

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const handleEditClick = () => {
    setIsEditMode(true)
  }

  const handleCancelEdit = () => {
    setIsEditMode(false)
  }

  const handleSaveRunbook = async (editedData) => {
    setIsSaving(true)
    try {
      const editedBy = user?.email || user?.userId
      const runbookId = runbook.runbookId

      console.log("CR ID:", crId);
      console.log("Runbook ID:", runbook.runbookId);

      const payload = {
        title: editedData.title,
        riskNotes: editedData.riskNotes,
        editedBy,
        preChecks: toSectionPayload(
          editedData.preChecks,
          runbook.preChecks,
          editedData.dirtySections?.preChecks
        ),
        executionSteps: toSectionPayload(
          editedData.executionSteps,
          runbook.executionSteps,
          editedData.dirtySections?.executionSteps
        ),
        validationSteps: toSectionPayload(
          editedData.validationSteps,
          runbook.validationSteps,
          editedData.dirtySections?.validationSteps
        ),
        rollbackSteps: toSectionPayload(
          editedData.rollbackSteps,
          runbook.rollbackSteps,
          editedData.dirtySections?.rollbackSteps
        ),
        monitoringGuidance: toSectionPayload(
          editedData.monitoringGuidance,
          runbook.monitoringGuidance,
          editedData.dirtySections?.monitoringGuidance
        ),
        escalationConditions: toSectionPayload(
          editedData.escalationConditions,
          runbook.escalationConditions,
          editedData.dirtySections?.escalationConditions
        ),
      }

      // Call the PUT endpoint to update runbook
      const response = await updateRunbook(runbookId, payload)
      const refreshedRunbook = await fetchRunbookDetails(crId)

      // Refresh details so immutable generation metadata remains from the detail endpoint.
      setRunbook({
        ...refreshedRunbook,
        runbookId: refreshedRunbook.runbookId || response.runbookId || runbook.runbookId,
        preChecks: parseSection(refreshedRunbook, 'preChecks', 'pre_checks'),
        executionSteps: parseSection(refreshedRunbook, 'executionSteps', 'execution_steps'),
        validationSteps: parseSection(refreshedRunbook, 'validationSteps', 'validation_steps'),
        rollbackSteps: parseSection(refreshedRunbook, 'rollbackSteps', 'rollback_steps'),
        monitoringGuidance: parseSection(refreshedRunbook, 'monitoringGuidance', 'monitoring_guidance'),
        escalationConditions: parseSection(refreshedRunbook, 'escalationConditions', 'escalation_conditions'),
        ragSources: parseSection(refreshedRunbook, 'ragSources', 'rag_sources'),
      })

      // Show success toast and exit edit mode
      setToast({
        type: 'success',
        message: 'Runbook updated successfully',
      })
      setIsEditMode(false)
    } catch (err) {
      // Show error toast but stay in edit mode - backend message only
      setToast({
        type: 'error',
        message: err?.message || err?.response?.data?.message || '',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const getRiskColor = (level) => {
    switch ((level || '').toUpperCase()) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-700'
      case 'HIGH':
        return 'bg-orange-100 text-orange-700'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-700'
      case 'LOW':
        return 'bg-green-100 text-green-700'
      default:
        return 'bg-slate-100 text-slate-700'
    }
  }

  const preChecks = parseField(runbook?.preChecks)
  const executionSteps = parseField(runbook?.executionSteps)
  const validationSteps = parseField(runbook?.validationSteps)
  const rollbackSteps = parseField(runbook?.rollbackSteps)
  const monitoringGuidance = parseField(runbook?.monitoringGuidance)
  const escalationConditions = parseField(runbook?.escalationConditions)
  const editableRunbook = {
    ...runbook,
    preChecks,
    executionSteps,
    validationSteps,
    rollbackSteps,
    monitoringGuidance,
    escalationConditions,
  }
  const estimatedDurationMins = runbook.estimatedDurationMins ?? runbook.duration ?? null

  console.log("RUNBOOK RESPONSE", runbook);
  console.log("PRECHECKS", runbook?.preChecks);
  console.log("PRECHECKS COUNT", preChecks.length);
  console.log("EXECUTION", runbook?.executionSteps);
  console.log("EXECUTION COUNT", executionSteps.length);
  console.log("VALIDATION", runbook?.validationSteps);
  console.log("VALIDATION COUNT", validationSteps.length);
  console.log("ROLLBACK", runbook?.rollbackSteps);
  console.log("ROLLBACK COUNT", rollbackSteps.length);
  console.log("MONITORING", runbook?.monitoringGuidance);
  console.log("MONITORING COUNT", monitoringGuidance.length);
  console.log("ESCALATION", runbook?.escalationConditions);
  console.log("ESCALATION COUNT", escalationConditions.length);
  console.log("generatedBy", runbook.generatedBy);
  console.log("editedBy", runbook.editedBy);
  console.log("editedAt", runbook.editedAt);

  const hasEditMetadata = Boolean(runbook.editedBy && runbook.editedAt)

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          duration={3000}
          onClose={() => setToast(null)}
        />
      )}

      {/* Show Edit Mode or View Mode */}
      {isEditMode ? (
        <EditableRunbookForm
          runbook={editableRunbook}
          onSave={handleSaveRunbook}
          onCancel={handleCancelEdit}
          isSaving={isSaving}
        />
      ) : (
        <>
          {/* Header */}
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <Link to="/runbooks" className="text-sm text-blue-600 hover:text-blue-700">
              ← Back to Runbooks
            </Link>

            <div className="mt-4 flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">{runbook.title}</h1>
                <p className="mt-2 text-slate-600">{runbook.crId}</p>
              </div>
              <div className="flex items-center gap-4">
                {role === 'APPROVER' && (
                  <button
                    onClick={handleEditClick}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  >
                    Edit Runbook
                  </button>
                )}
                <span className={`rounded-full px-4 py-2 text-sm font-semibold ${getRiskColor(runbook.riskLevel)}`}>
                  {runbook.riskLevel} RISK
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              <div>
                <p className="text-xs uppercase text-slate-500">Blast Radius</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{runbook.blastRadius}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-slate-500">Duration</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {estimatedDurationMins ? `${estimatedDurationMins} mins` : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-slate-500">
                  {hasEditMetadata ? 'Edited By' : 'Generated By'}
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {hasEditMetadata ? runbook.editedBy : runbook.generatedBy}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-slate-500">
                  {hasEditMetadata ? 'Edited At' : 'Generated At'}
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {hasEditMetadata
                    ? new Date(runbook.editedAt).toLocaleString()
                    : runbook.generatedAt
                      ? new Date(runbook.generatedAt).toLocaleString()
                      : '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 mt-6">
            <div className="bg-white rounded-xl p-6 shadow">
              <h2 className="text-xl font-bold mb-4">Pre Checks</h2>

              {preChecks?.map((step, index) => {
                console.log("PRECHECK", step);
                const primaryText = step.title || step.action
                const descriptionText = getDistinctDescription(step, primaryText)
                const expectedText = getExpectedText(step)

                return (
                  <div
                    key={getStepNumber(step, index)}
                    className="border-b border-slate-200 py-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="font-bold text-blue-600">
                        {getStepNumber(step, index)}.
                      </div>

                      <div className="flex-1">
                        <p className="font-medium text-slate-900">
                          {primaryText}
                        </p>

                        {descriptionText && (
                          <p className="text-slate-600 mt-1">
                            {descriptionText}
                          </p>
                        )}

                        {expectedText && (
                          <p className="text-green-600 mt-1">
                            Expected: {expectedText}
                          </p>
                        )}

                        {(step.validationCheckpoint || step.validation_checkpoint) && (
                          <p className="text-slate-500 text-sm mt-1">
                            {step.validationCheckpoint || step.validation_checkpoint}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="bg-white rounded-xl p-6 shadow mt-6">
              <h2 className="text-xl font-bold mb-4">Execution Steps</h2>

              {executionSteps?.length > 0 ? (
                executionSteps.map((step, index) => {
                  const primaryText = step.title || step.action || 'Execution step'
                  const descriptionText = getDistinctDescription(step, primaryText)
                  const expectedText = getExpectedText(step)
                  const rollbackText = getRollbackText(step)
                  const timeoutText = getTimeoutText(step)

                  return (
                    <div
                      key={getStepNumber(step, index)}
                      className="border-b border-slate-200 py-4"
                    >
                      <h4 className="font-semibold">
                        Step {getStepNumber(step, index)}: {primaryText}
                      </h4>

                      {descriptionText && <p>{descriptionText}</p>}

                      {expectedText && (
                        <p className="text-green-600">
                          Expected: {expectedText}
                        </p>
                      )}

                      {rollbackText && (
                        <p className="text-amber-600">
                          Rollback: {rollbackText}
                        </p>
                      )}

                      {timeoutText && (
                        <p className="text-slate-500 text-sm">
                          Timeout: {timeoutText}s
                        </p>
                      )}
                    </div>
                  )
                })
              ) : (
                <p>No execution steps available</p>
              )}
            </div>

            <div className="bg-white rounded-xl p-6 shadow mt-6">
              <h2 className="text-xl font-bold mb-4">Validation Steps</h2>

              {validationSteps?.length > 0 ? (
                validationSteps.map((step, index) => {
                  const primaryText = step.title || step.action || 'Validation step'
                  const descriptionText = getDistinctDescription(step, primaryText)
                  const expectedText = getExpectedText(step)

                  return (
                    <div
                      key={getStepNumber(step, index)}
                      className="border-b border-slate-200 py-4"
                    >
                      <h4 className="font-semibold">
                        Validation {getStepNumber(step, index)}: {primaryText}
                      </h4>

                      {descriptionText && <p>{descriptionText}</p>}

                      {expectedText && (
                        <p className="text-green-600">
                          Expected: {expectedText}
                        </p>
                      )}

                      {(step.validationCheckpoint || step.validation_checkpoint) && (
                        <p className="text-slate-500 text-sm">
                          {step.validationCheckpoint || step.validation_checkpoint}
                        </p>
                      )}
                    </div>
                  )
                })
              ) : (
                <p>No validation steps available</p>
              )}
            </div>

            <div className="bg-white rounded-xl p-6 shadow mt-6">
              <h2 className="text-xl font-bold mb-4">Rollback Steps</h2>

              {rollbackSteps?.map((step, index) => {
                const primaryText = step.title || step.action || 'Rollback step'
                const descriptionText = getDistinctDescription(step, primaryText)
                const expectedText = getExpectedText(step)

                return (
                  <div
                    key={getStepNumber(step, index)}
                    className="border-b border-slate-200 py-4"
                    >
                      <h4 className="font-semibold">
                        Rollback Step {getStepNumber(step, index)}: {primaryText}
                      </h4>

                    {descriptionText && <p>{descriptionText}</p>}

                    {expectedText && (
                      <p className="text-green-600">
                        Expected: {expectedText}
                      </p>
                    )}

                    {(step.validationCheckpoint || step.validation_checkpoint) && (
                      <p className="text-slate-500 text-sm">
                        {step.validationCheckpoint || step.validation_checkpoint}
                      </p>
                    )}

                  </div>
                )
              })}
            </div>

            <div className="bg-white rounded-xl p-6 shadow mt-6">
              <h2 className="text-xl font-bold mb-4">Monitoring Guidance</h2>

              {monitoringGuidance?.length === 0 ? (
                <p className="text-gray-500">
                  No monitoring guidance available
                </p>
              ) : (
                monitoringGuidance?.map((item, index) => {
                  const primaryText = item.title || item.monitoring_action || item.action
                  const descriptionText =
                    getDistinctDescription(item, primaryText) ||
                    item.monitoring_command ||
                    item.command

                  return (
                    <div key={index} className="border-b py-4">

                      <p className="font-semibold">
                        {primaryText}
                      </p>

                      {descriptionText && <p>{descriptionText}</p>}

                    </div>
                  )
                })
              )}
            </div>

            <div className="bg-white rounded-xl p-6 shadow mt-6">
              <h2 className="text-xl font-bold mb-4">Escalation Conditions</h2>

              {escalationConditions?.length === 0 ? (
                <p className="text-gray-500">
                  No escalation conditions
                </p>
              ) : (
                escalationConditions?.map((item, index) => (
                  <div key={index} className="border-b border-slate-200 py-4">

                    <p className="font-semibold text-red-600">
                      Condition:
                    </p>

                    <p className="mb-2">
                      {getConditionText(item)}
                    </p>

                    <p className="font-semibold">
                      Action:
                    </p>

                    <p>{getActionText(item)}</p>

                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default RunbookDetails
