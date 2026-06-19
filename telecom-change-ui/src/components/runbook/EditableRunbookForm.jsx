import { useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import EditableSection from './EditableSection'

const parseItems = (items) => {
  let parsed = items

  try {
    while (typeof parsed === 'string') {
      parsed = JSON.parse(parsed)
    }
  } catch {
    return []
  }

  return Array.isArray(parsed) ? parsed : []
}

const cloneItems = (items, stepType) =>
  parseItems(items).map((item, index) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      return { ...item }
    }

    if (stepType === 'monitoring') {
      return { monitoring_action: String(item ?? '') }
    }

    if (stepType === 'escalation') {
      return { condition: String(item ?? ''), action: '' }
    }

    return {
      step_number: index + 1,
      action: String(item ?? ''),
    }
  })

/**
 * EditableRunbookForm - Full edit mode UI for runbook editing
 * Allows editing title, risk notes, and all sections
 */
const EditableRunbookForm = ({
  runbook,
  onSave,
  onCancel,
  isSaving,
}) => {
  const [editedRunbook, setEditedRunbook] = useState({
    title: runbook.title || '',
    riskNotes: runbook.riskNotes || '',
    preChecks: cloneItems(runbook.preChecks, 'precheck'),
    executionSteps: cloneItems(runbook.executionSteps, 'execution'),
    validationSteps: cloneItems(runbook.validationSteps, 'validation'),
    rollbackSteps: cloneItems(runbook.rollbackSteps, 'rollback'),
    monitoringGuidance: cloneItems(runbook.monitoringGuidance, 'monitoring'),
    escalationConditions: cloneItems(runbook.escalationConditions, 'escalation'),
  })
  const [dirtySections, setDirtySections] = useState({})

  const handleTitleChange = (e) => {
    setEditedRunbook({
      ...editedRunbook,
      title: e.target.value,
    })
  }

  const handleRiskNotesChange = (e) => {
    setEditedRunbook({
      ...editedRunbook,
      riskNotes: e.target.value,
    })
  }

  const handleSectionChange = (sectionKey, stepType, newItems) => {
    setEditedRunbook({
      ...editedRunbook,
      [sectionKey]: cloneItems(newItems, stepType),
    })
    setDirtySections((current) => ({ ...current, [sectionKey]: true }))
  }

  const handleSave = async () => {
    console.log("EDITED RUNBOOK", editedRunbook)
    console.log("PRECHECK COUNT", editedRunbook.preChecks?.length)
    console.log("EXECUTION COUNT", editedRunbook.executionSteps?.length)

    await onSave({
      ...editedRunbook,
      dirtySections,
    })
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Edit Mode Header */}
      <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-blue-900">Edit Runbook</h2>
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="p-2 hover:bg-blue-100 rounded-lg text-blue-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-blue-900 mb-2">
              Runbook Title
            </label>
            <input
              type="text"
              value={editedRunbook.title}
              onChange={handleTitleChange}
              disabled={isSaving}
              className="w-full px-4 py-2 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
              placeholder="Enter runbook title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-900 mb-2">
              CR ID
            </label>
            <input
              type="text"
              value={runbook.crId || ''}
              disabled
              className="w-full px-4 py-2 border border-blue-300 rounded-lg text-sm bg-slate-100 cursor-not-allowed text-slate-600"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-blue-900 mb-2">
            Risk Notes (Optional)
          </label>
          <textarea
            value={editedRunbook.riskNotes}
            onChange={handleRiskNotesChange}
            disabled={isSaving}
            className="w-full px-4 py-2 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
            rows="3"
            placeholder="Additional risk notes or considerations..."
          />
        </div>
      </div>

      {/* Editable Sections */}
      <EditableSection
        title="Pre Checks"
        steps={editedRunbook.preChecks}
        stepType="precheck"
        onStepsChange={(steps) => handleSectionChange('preChecks', 'precheck', steps)}
        addButtonLabel="Add Pre-Check"
      />

      <EditableSection
        title="Execution Steps"
        steps={editedRunbook.executionSteps}
        stepType="execution"
        onStepsChange={(steps) => handleSectionChange('executionSteps', 'execution', steps)}
        addButtonLabel="Add Execution Step"
      />

      <EditableSection
        title="Validation Steps"
        steps={editedRunbook.validationSteps}
        stepType="validation"
        onStepsChange={(steps) => handleSectionChange('validationSteps', 'validation', steps)}
        addButtonLabel="Add Validation Step"
      />

      <EditableSection
        title="Rollback Steps"
        steps={editedRunbook.rollbackSteps}
        stepType="rollback"
        onStepsChange={(steps) => handleSectionChange('rollbackSteps', 'rollback', steps)}
        addButtonLabel="Add Rollback Step"
      />

      <EditableSection
        title="Monitoring Guidance"
        steps={editedRunbook.monitoringGuidance}
        stepType="monitoring"
        onStepsChange={(steps) => handleSectionChange('monitoringGuidance', 'monitoring', steps)}
        addButtonLabel="Add Monitoring Item"
      />

      <EditableSection
        title="Escalation Conditions"
        steps={editedRunbook.escalationConditions}
        stepType="escalation"
        onStepsChange={(steps) => handleSectionChange('escalationConditions', 'escalation', steps)}
        addButtonLabel="Add Escalation Condition"
      />

      {/* Action Buttons */}
      <div className="sticky bottom-0 z-40 -mx-2 border-t border-slate-200 bg-white/95 px-2 py-4 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="px-6 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-400 text-white font-medium rounded-lg disabled:cursor-not-allowed transition-colors flex min-w-36 items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditableRunbookForm
