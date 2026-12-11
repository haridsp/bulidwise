import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Sparkles, X } from 'lucide-react';
import {
  BUILDING_TYPES,
  INDIAN_LOCATION_SUGGESTIONS,
  PROJECT_STATUSES,
} from '../data/indianRates';
import {
  estimateProjectMetrics,
  formatCurrency,
  formatNumber,
} from '../utils/calculations';

const BUDGET_STATUS_STYLES = {
  within: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  exceeded: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  utilized: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
};

function buildInitialState(project) {
  if (project) {
    return {
      name: project.name || '',
      buildingType: project.buildingType || BUILDING_TYPES[0],
      location: project.location || '',
      area: String(project.area ?? ''),
      floors: String(project.floors ?? ''),
      budget: String(project.budget ?? ''),
      status: project.status || 'Active',
      progress: String(project.progress ?? 15),
    };
  }
  return {
    name: '',
    buildingType: BUILDING_TYPES[0],
    location: '',
    area: '',
    floors: '',
    budget: '',
    status: 'Active',
    progress: '10',
  };
}

export default function ProjectModalDrawer({
  isOpen,
  editingProject,
  onClose,
  onSaveProject,
}) {
  const isEditing = Boolean(editingProject);
  const [formData, setFormData] = useState(() => buildInitialState(editingProject));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const hasBudgetInput = formData.budget !== '' && Number(formData.budget) >= 0;
  const previewArea = Number(formData.area) || 2000;
  const previewFloors = Math.min(200, Math.max(1, Number(formData.floors) || 2));

  const previewMetrics = estimateProjectMetrics({
    area: previewArea,
    floors: previewFloors,
    buildingType: formData.buildingType,
    location: formData.location || 'Vijayawada, Andhra Pradesh',
    budget: Number(formData.budget) || 0,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedLocation = formData.location.trim();

    if (!trimmedName || trimmedName.length > 160) {
      nextErrors.name = 'Project name is required (1–160 characters).';
    }
    if (!formData.buildingType) {
      nextErrors.buildingType = 'Select a building type.';
    }
    if (!trimmedLocation || trimmedLocation.length > 160) {
      nextErrors.location = 'Location is required (1–160 characters).';
    }

    const areaVal = Number(formData.area);
    if (!formData.area || Number.isNaN(areaVal) || areaVal <= 0) {
      nextErrors.area = 'Enter a valid construction area greater than 0 sq. ft.';
    }

    const floorsVal = Number(formData.floors);
    if (
      !formData.floors ||
      Number.isNaN(floorsVal) ||
      !Number.isInteger(floorsVal) ||
      floorsVal < 1 ||
      floorsVal > 200
    ) {
      nextErrors.floors = 'Enter a whole number between 1 and 200 floors.';
    }

    const budgetVal = Number(formData.budget);
    if (formData.budget === '' || Number.isNaN(budgetVal) || budgetVal < 0) {
      nextErrors.budget = 'Enter a valid available budget (₹0 or greater).';
    }

    if (isEditing) {
      const progressVal = Number(formData.progress);
      if (
        formData.progress === '' ||
        Number.isNaN(progressVal) ||
        progressVal < 0 ||
        progressVal > 100
      ) {
        nextErrors.progress = 'Progress must be between 0 and 100%.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        name: formData.name.trim(),
        buildingType: formData.buildingType,
        location: formData.location.trim(),
        area: Number(formData.area),
        floors: Number(formData.floors),
        budget: Number(formData.budget),
        status: isEditing ? formData.status : 'Active',
        progress: isEditing ? Math.round(Number(formData.progress)) : 10,
      };
      await onSaveProject(payload, editingProject?.id ?? null);
      onClose();
    } catch (err) {
      setSubmitError(err?.message || 'Failed to save project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    'w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none dark:text-white';
  const inputNormal =
    'border-slate-200 bg-slate-50/80 text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/5 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:bg-slate-900';
  const inputError =
    'border-rose-400 bg-rose-50/50 text-slate-900 focus:border-rose-500 dark:border-rose-500/60 dark:bg-rose-950/30';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isSubmitting && onClose()}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
          />

          {/* Slide-over Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-3xl flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#081020]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500 dark:text-amber-400">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="project-drawer-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-white"
                  >
                    {isEditing ? `Edit Project #${editingProject.id}` : 'Create Construction Project'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Validated Indian rate schema with live INR cost feasibility preview
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                aria-label="Close project form"
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {submitError && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                {/* Form Inputs */}
                <form
                  id="project-modal-form"
                  onSubmit={handleSubmit}
                  className="space-y-4 lg:col-span-3"
                  noValidate
                >
                  <div>
                    <label
                      htmlFor="modal-project-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Project Name *
                    </label>
                    <input
                      id="modal-project-name"
                      name="name"
                      type="text"
                      maxLength={160}
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g., Amaravati Courtyard Residence"
                      className={`${inputBase} ${errors.name ? inputError : inputNormal}`}
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="modal-building-type"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Building Type *
                    </label>
                    <select
                      id="modal-building-type"
                      name="buildingType"
                      value={formData.buildingType}
                      onChange={handleChange}
                      className={`${inputBase} ${inputNormal}`}
                    >
                      {BUILDING_TYPES.map((type) => (
                        <option key={type} value={type} className="dark:bg-slate-900">
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.buildingType && (
                      <p className="mt-1 text-xs text-rose-500">{errors.buildingType}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="modal-location"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Location (Indian City / State) *
                    </label>
                    <input
                      id="modal-location"
                      name="location"
                      type="text"
                      list="modal-indian-locations"
                      maxLength={160}
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="e.g., Hyderabad, Telangana"
                      className={`${inputBase} ${errors.location ? inputError : inputNormal}`}
                    />
                    <datalist id="modal-indian-locations">
                      {INDIAN_LOCATION_SUGGESTIONS.map((city) => (
                        <option key={city} value={city} />
                      ))}
                    </datalist>
                    {errors.location && (
                      <p className="mt-1 text-xs text-rose-500">{errors.location}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="modal-area"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Area (sq. ft.) *
                      </label>
                      <input
                        id="modal-area"
                        name="area"
                        type="number"
                        min="1"
                        step="100"
                        value={formData.area}
                        onChange={handleChange}
                        placeholder="e.g., 2500"
                        className={`${inputBase} ${errors.area ? inputError : inputNormal}`}
                      />
                      {errors.area && <p className="mt-1 text-xs text-rose-500">{errors.area}</p>}
                    </div>

                    <div>
                      <label
                        htmlFor="modal-floors"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Floors (1–200) *
                      </label>
                      <input
                        id="modal-floors"
                        name="floors"
                        type="number"
                        min="1"
                        max="200"
                        value={formData.floors}
                        onChange={handleChange}
                        placeholder="e.g., 4"
                        className={`${inputBase} ${errors.floors ? inputError : inputNormal}`}
                      />
                      {errors.floors && (
                        <p className="mt-1 text-xs text-rose-500">{errors.floors}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="modal-budget"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Available Budget (INR ₹) *
                    </label>
                    <input
                      id="modal-budget"
                      name="budget"
                      type="number"
                      min="0"
                      step="50000"
                      value={formData.budget}
                      onChange={handleChange}
                      placeholder="e.g., 5000000"
                      className={`${inputBase} ${errors.budget ? inputError : inputNormal}`}
                    />
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Formatted: {formatCurrency(Number(formData.budget) || 0)}
                    </p>
                    {errors.budget && <p className="mt-1 text-xs text-rose-500">{errors.budget}</p>}
                  </div>

                  {isEditing && (
                    <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="modal-status"
                          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Project Status
                        </label>
                        <select
                          id="modal-status"
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                          className={`${inputBase} ${inputNormal}`}
                        >
                          {PROJECT_STATUSES.map((st) => (
                            <option key={st} value={st} className="dark:bg-slate-900">
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="modal-progress"
                          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Progress ({formData.progress || 0}%)
                        </label>
                        <input
                          id="modal-progress"
                          name="progress"
                          type="number"
                          min="0"
                          max="100"
                          value={formData.progress}
                          onChange={handleChange}
                          className={`${inputBase} ${errors.progress ? inputError : inputNormal}`}
                        />
                        {errors.progress && (
                          <p className="mt-1 text-xs text-rose-500">{errors.progress}</p>
                        )}
                      </div>
                    </div>
                  )}
                </form>

                {/* Live Cost Feasibility Preview */}
                <aside className="flex flex-col justify-between rounded-2xl border border-[#e4e1d8] bg-[#f6f5f0] p-5 text-[#141923] dark:border-white/10 dark:bg-slate-900 dark:text-white lg:col-span-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-700 uppercase dark:border-white/10 dark:bg-white/10 dark:text-amber-300">
                      <Sparkles className="h-3 w-3" />
                      Live Cost Preview
                    </span>

                    <h3 className="font-display mt-3 truncate text-base font-bold text-[#141923] dark:text-white">
                      {formData.name.trim() || 'Untitled Concept'}
                    </h3>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-slate-400">
                      {formatNumber(previewArea)} sq. ft. • {previewFloors} Floor(s)
                    </p>

                    <dl className="mt-4 space-y-2.5 border-t border-stone-200 pt-3 text-xs dark:border-white/10">
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-500 dark:text-slate-400">Location Index</dt>
                        <dd className="font-semibold text-teal-700 dark:text-teal-300">
                          {previewMetrics.locationInfo.multiplier.toFixed(2)}x
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-500 dark:text-slate-400">Base Rate / sq. ft.</dt>
                        <dd className="font-semibold text-[#141923] dark:text-white">
                          {formatCurrency(previewMetrics.applicableBaseRatePerSqFt)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-500 dark:text-slate-400">Base Cost</dt>
                        <dd className="font-semibold text-[#141923] dark:text-white">
                          {formatCurrency(previewMetrics.baseConstructionCost)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-500 dark:text-slate-400">Addl. + Contingency</dt>
                        <dd className="font-semibold text-stone-700 dark:text-slate-200">
                          {formatCurrency(
                            previewMetrics.additionalExpensesTotal +
                              previewMetrics.contingencyAllowance
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-stone-200 pt-2.5 dark:border-white/10">
                        <dt className="font-semibold text-[#141923] dark:text-slate-200">
                          Est. Total Cost
                        </dt>
                        <dd className="font-display text-sm font-bold text-amber-700 dark:text-amber-300">
                          {formatCurrency(previewMetrics.estimatedTotalCost)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-stone-500 dark:text-slate-400">Est. Timeline</dt>
                        <dd className="font-semibold text-[#141923] dark:text-white">
                          {previewMetrics.estimatedMonths} Months
                        </dd>
                      </div>
                    </dl>

                    {hasBudgetInput && (
                      <div
                        className={`mt-4 rounded-xl border p-3 text-xs ${
                          BUDGET_STATUS_STYLES[previewMetrics.budgetComparison.status]
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{previewMetrics.budgetComparison.label}</span>
                          <span>{formatCurrency(previewMetrics.budgetComparison.difference)}</span>
                        </div>
                        <p className="mt-1 text-[11px] opacity-85">
                          {previewMetrics.budgetComparison.differenceLabel}
                        </p>
                      </div>
                    )}
                  </div>

                  <p className="mt-5 rounded-xl border border-stone-200 bg-white p-3 text-[11px] leading-relaxed text-stone-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                    Synced with FastAPI Indian rate calculations upon save.
                  </p>
                </aside>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-white/10">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 sm:text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="project-modal-form"
                disabled={isSubmitting}
                className="rounded-xl bg-[#141923] px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 sm:text-sm"
              >
                {isSubmitting
                  ? 'Saving...'
                  : isEditing
                  ? 'Save Changes'
                  : 'Create Project'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
