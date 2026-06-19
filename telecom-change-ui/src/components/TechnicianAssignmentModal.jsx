import { useMemo } from 'react'

const TechnicianAssignmentModal = ({
  isOpen,
  technicians,
  selectedTechnicianId,
  onSelect,
  onAssign,
  onCancel,
  loading,
  error,
  crRegion,
  crSpecialization,
  recommendations,
  recommendationsLoading,
  recommendationsError,
}) => {
  const sortedTechnicians = useMemo(() => {
    const regionMatch = (tech) =>
      crRegion && tech.region && crRegion.toLowerCase() === tech.region.toLowerCase() ? 1 : 0
    const specializationMatch = (tech) =>
      crSpecialization && tech.specialization && crSpecialization.toLowerCase() === tech.specialization.toLowerCase() ? 1 : 0

    return [...technicians].sort((a, b) => {
      const regionDiff = regionMatch(b) - regionMatch(a)
      if (regionDiff !== 0) return regionDiff

      const specializationDiff = specializationMatch(b) - specializationMatch(a)
      if (specializationDiff !== 0) return specializationDiff

      return (b.experienceYears || 0) - (a.experienceYears || 0)
    })
  }, [technicians, crRegion, crSpecialization])

  const topRecommendations = useMemo(() => {
    const items =
      recommendations?.recommendations ||
      recommendations?.data?.recommendations ||
      recommendations?.data ||
      recommendations ||
      []

    return Array.isArray(items) ? items.slice(0, 3) : []
  }, [recommendations])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6 overflow-hidden">
      <div className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-white shadow-2xl flex flex-col">
        {/* Modal Header - Fixed */}
        <div className="flex-shrink-0 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Assign Technician</h2>
            <button type="button" onClick={onCancel} className="text-slate-500 transition hover:text-slate-900">Close</button>
          </div>
          <p className="mt-3 text-sm text-slate-600">Select an available technician to assign this approved change request.</p>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <section className="mb-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900">⭐ AI Recommended Technicians</h3>

            {recommendationsLoading && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Loading recommendations...
              </div>
            )}

            {!recommendationsLoading && recommendationsError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                {recommendationsError}
              </div>
            )}

            {!recommendationsLoading && !recommendationsError && topRecommendations.length > 0 && (
              <div className="space-y-3">
                {topRecommendations.map((recommendation, index) => {
                  const technicianId = recommendation.technicianId
                  const technicianName =
                    recommendation.technicianName ||
                    recommendation.name ||
                    recommendation.fullName ||
                    recommendation.technician?.name ||
                    technicianId ||
                    'Unnamed Technician'
                  const score = recommendation.score ?? recommendation.recommendationScore ?? recommendation.matchScore ?? 'N/A'
                  const reason =
                    recommendation.reason ||
                    recommendation.recommendationReason ||
                    recommendation.explanation ||
                    'No recommendation reason provided.'

                  return (
                    <div key={technicianId || index} className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-2">
                          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">#{index + 1}</p>
                          <p className="text-base font-semibold text-slate-900">{technicianName}</p>
                          <p className="text-sm font-semibold text-slate-700">Score: {score}</p>
                        </div>
                        <button
                          type="button"
                          disabled={!technicianId}
                          onClick={() => onSelect(technicianId)}
                          className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-400"
                        >
                          Select Technician
                        </button>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-600">{reason}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <div className="space-y-3">
            {sortedTechnicians.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No technicians are available.</div>
            ) : (
              sortedTechnicians.map((tech) => {
                const isRecommended =
                  crRegion && tech.region && crRegion.toLowerCase() === tech.region.toLowerCase()

                return (
                  <label
                    key={tech.id}
                    className="flex cursor-pointer flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 transition hover:bg-slate-100"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="technician"
                          value={tech.id}
                          checked={selectedTechnicianId === tech.id}
                          onChange={() => onSelect(tech.id)}
                          className="mt-1 h-4 w-4 text-blue-600"
                        />
                        <div>
                          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-900">
                            {tech.code || tech.id || '—'}
                          </p>
                          <p className="text-base font-semibold text-slate-900">{tech.name}</p>
                          <p className="text-sm text-slate-500">{tech.email || '—'}</p>
                        </div>
                      </div>
                      {isRecommended && (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                          Recommended
                        </span>
                      )}
                    </div>

                    <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                      {tech.region && (
                        <p className="flex items-center gap-2">📍 <span>{tech.region}</span></p>
                      )}
                      {tech.specialization && (
                        <p className="flex items-center gap-2">🔧 <span>{tech.specialization}</span></p>
                      )}
                      {typeof tech.experienceYears === 'number' && (
                        <p className="flex items-center gap-2">⭐ <span>{tech.experienceYears} Years Experience</span></p>
                      )}
                      {tech.certifications && (
                        <p className="flex items-center gap-2">🎓 <span>{tech.certifications}</span></p>
                      )}
                    </div>

                    <div>
                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                        {tech.status || tech.availabilityStatus || 'UNKNOWN'}
                      </span>
                    </div>
                  </label>
                )
              })
            )}
          </div>

          {error && <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
        </div>

        {/* Modal Footer - Fixed */}
        <div className="flex-shrink-0 border-t border-slate-200 px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedTechnicianId || loading}
              onClick={onAssign}
              className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {loading ? 'Assigning…' : 'Assign'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TechnicianAssignmentModal
