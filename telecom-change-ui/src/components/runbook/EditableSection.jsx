import { Plus, Trash2 } from 'lucide-react'
import EditableStep from './EditableStep'

/**
 * EditableSection - Component for editing a section of runbook steps
 * Handles adding, deleting, and reordering steps within a section
 */
const EditableSection = ({
  title,
  steps,
  stepType,
  onStepsChange,
  addButtonLabel = 'Add Step',
}) => {
  const handleStepUpdate = (index, updatedStep) => {
    const newSteps = [...steps]
    newSteps[index] = updatedStep
    onStepsChange(newSteps)
  }

  const handleStepDelete = (index) => {
    const newSteps = steps.filter((_, i) => i !== index)
    onStepsChange(newSteps)
  }

  const handleSectionDelete = () => {
    const confirmed = window.confirm(`Delete all steps from ${title}?`)
    if (confirmed) {
      onStepsChange([])
    }
  }

  const handleMoveUp = (index) => {
    if (index === 0) return
    const newSteps = [...steps]
    ;[newSteps[index - 1], newSteps[index]] = [newSteps[index], newSteps[index - 1]]
    onStepsChange(newSteps)
  }

  const handleMoveDown = (index) => {
    if (index === steps.length - 1) return
    const newSteps = [...steps]
    ;[newSteps[index], newSteps[index + 1]] = [newSteps[index + 1], newSteps[index]]
    onStepsChange(newSteps)
  }

  const handleAddStep = () => {
    let newStep = {}

    // Create a new step with appropriate default fields based on type
    switch (stepType) {
      case 'precheck':
        newStep = {
          step_number: steps.length + 1,
          action: '',
          expected_output: '',
          validation_checkpoint: '',
        }
        break
      case 'execution':
        newStep = {
          step_number: steps.length + 1,
          action: '',
          expected_output: '',
          rollback_action: '',
          timeout_seconds: 0,
        }
        break
      case 'validation':
        newStep = {
          step_number: steps.length + 1,
          action: '',
          expected_output: '',
          validation_checkpoint: '',
        }
        break
      case 'rollback':
        newStep = {
          step_number: steps.length + 1,
          action: '',
          expected_output: '',
          validation_checkpoint: '',
        }
        break
      case 'monitoring':
        newStep = {
          monitoring_action: '',
          monitoring_command: '',
        }
        break
      case 'escalation':
        newStep = {
          condition: '',
          action: '',
        }
        break
      default:
        newStep = {}
    }

    onStepsChange([...steps, newStep])
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow mb-6">
      <div className="flex flex-col gap-3 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleSectionDelete}
            disabled={steps.length === 0}
            className="flex items-center gap-2 px-4 py-2 border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-white rounded-lg text-sm font-medium transition-colors"
          >
            <Trash2 size={16} />
            Delete Entire Section
          </button>
          <button
            onClick={handleAddStep}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            {addButtonLabel}
          </button>
        </div>
      </div>

      {steps.length === 0 ? (
        <p className="text-slate-500 text-center py-8">
          No {title.toLowerCase()} yet. Click "{addButtonLabel}" to add one.
        </p>
      ) : (
        <div>
          {steps.map((step, index) => (
            <EditableStep
              key={`${stepType}-${index}`}
              step={step}
              index={index}
              stepType={stepType}
              onUpdate={handleStepUpdate}
              onDelete={handleStepDelete}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              isFirst={index === 0}
              isLast={index === steps.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default EditableSection
