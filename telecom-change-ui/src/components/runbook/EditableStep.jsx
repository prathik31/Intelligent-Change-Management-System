import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react'

/**
 * EditableStep - Component for editing a single runbook step
 * Supports different step types: precheck, execution, validation, rollback, monitoring, escalation
 */
const EditableStep = ({
  step,
  index,
  stepType,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}) => {
  const handleFieldChange = (field, value) => {
    onUpdate(index, {
      ...step,
      [field]: value,
    })
  }

  // Different step types have different fields to display
  const renderFields = () => {
    switch (stepType) {
      case 'precheck':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Action
              </label>
              <textarea
                value={step.action || ''}
                onChange={(e) => handleFieldChange('action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Expected Output
              </label>
              <textarea
                value={step.expected_output || ''}
                onChange={(e) => handleFieldChange('expected_output', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Validation Checkpoint
              </label>
              <textarea
                value={step.validation_checkpoint || ''}
                onChange={(e) => handleFieldChange('validation_checkpoint', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>
          </>
        )

      case 'execution':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Action
              </label>
              <textarea
                value={step.action || ''}
                onChange={(e) => handleFieldChange('action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Expected Output
              </label>
              <textarea
                value={step.expected_output || ''}
                onChange={(e) => handleFieldChange('expected_output', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Rollback Action
              </label>
              <textarea
                value={step.rollback_action || ''}
                onChange={(e) => handleFieldChange('rollback_action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Timeout (seconds)
              </label>
              <input
                type="number"
                value={step.timeout_seconds || 0}
                onChange={(e) => handleFieldChange('timeout_seconds', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </>
        )

      case 'validation':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Action
              </label>
              <textarea
                value={step.action || ''}
                onChange={(e) => handleFieldChange('action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Expected Output
              </label>
              <textarea
                value={step.expected_output || ''}
                onChange={(e) => handleFieldChange('expected_output', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Validation Checkpoint
              </label>
              <textarea
                value={step.validation_checkpoint || ''}
                onChange={(e) => handleFieldChange('validation_checkpoint', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>
          </>
        )

      case 'rollback':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Action
              </label>
              <textarea
                value={step.action || ''}
                onChange={(e) => handleFieldChange('action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Expected Output
              </label>
              <textarea
                value={step.expected_output || ''}
                onChange={(e) => handleFieldChange('expected_output', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Validation Checkpoint
              </label>
              <textarea
                value={step.validation_checkpoint || ''}
                onChange={(e) => handleFieldChange('validation_checkpoint', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>
          </>
        )

      case 'monitoring':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Monitoring Action
              </label>
              <textarea
                value={step.monitoring_action || step.action || ''}
                onChange={(e) => handleFieldChange('monitoring_action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Monitoring Command
              </label>
              <textarea
                value={step.monitoring_command || step.command || ''}
                onChange={(e) => handleFieldChange('monitoring_command', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>
          </>
        )

      case 'escalation':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Condition
              </label>
              <textarea
                value={step.condition || ''}
                onChange={(e) => handleFieldChange('condition', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Action
              </label>
              <textarea
                value={step.action || ''}
                onChange={(e) => handleFieldChange('action', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
              />
            </div>
          </>
        )

      default:
        return null
    }
  }

  return (
    <div className="border border-slate-300 rounded-lg p-4 bg-slate-50 mb-4">
      <div className="flex items-start justify-between mb-4">
        <h4 className="font-semibold text-slate-900">
          {stepType === 'precheck' && `Pre-Check ${index + 1}`}
          {stepType === 'execution' && `Execution Step ${index + 1}`}
          {stepType === 'validation' && `Validation Step ${index + 1}`}
          {stepType === 'rollback' && `Rollback Step ${index + 1}`}
          {stepType === 'monitoring' && `Monitoring ${index + 1}`}
          {stepType === 'escalation' && `Escalation Condition ${index + 1}`}
        </h4>

        <div className="flex items-center gap-2">
          {!isFirst && (
            <button
              onClick={() => onMoveUp(index)}
              className="p-2 hover:bg-slate-200 rounded-md text-slate-600 hover:text-slate-900 transition-colors"
              title="Move up"
            >
              <ChevronUp size={16} />
            </button>
          )}

          {!isLast && (
            <button
              onClick={() => onMoveDown(index)}
              className="p-2 hover:bg-slate-200 rounded-md text-slate-600 hover:text-slate-900 transition-colors"
              title="Move down"
            >
              <ChevronDown size={16} />
            </button>
          )}

          <button
            onClick={() => onDelete(index)}
            className="flex items-center gap-2 px-3 py-2 hover:bg-red-100 rounded-md text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
            title="Delete step"
          >
            <Trash2 size={16} />
            Delete Step
          </button>
        </div>
      </div>

      <div>{renderFields()}</div>
    </div>
  )
}

export default EditableStep
