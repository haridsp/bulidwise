import { useState } from 'react';
import { BUILDING_TYPES, INDIAN_LOCATION_SUGGESTIONS } from '../data/indianRates';
import {
  estimateProjectMetrics,
  formatCurrency,
  formatNumber,
} from '../utils/calculations';
import { AiSparkIcon, BuildingIcon, CheckCircleIcon } from './Icons';

const INITIAL_FORM = {
  name: '',
  buildingType: BUILDING_TYPES[0],
  location: '',
  area: '',
  floors: '',
  budget: '',
};

const BUDGET_STATUS_STYLES = {
  within: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  exceeded: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
  utilized: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
};

export default function ProjectForm({ onCreateProject, onCancel }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submittedName, setSubmittedName] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasBudgetInput = Number(formData.budget) > 0;
  const previewArea = Number(formData.area) || 2000;
  const previewFloors = Number(formData.floors) || 2;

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
    if (submittedName) {
      setSubmittedName('');
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Project name is required.';
    if (!formData.buildingType) nextErrors.buildingType = 'Select a building type.';
    if (!formData.location.trim()) nextErrors.location = 'Project location is required.';

    const areaVal = Number(formData.area);
    if (!formData.area || Number.isNaN(areaVal) || areaVal < 100) {
      nextErrors.area = 'Enter a valid area of at least 100 sq. ft.';
    }

    const floorsVal = Number(formData.floors);
    if (!formData.floors || Number.isNaN(floorsVal) || floorsVal < 1 || floorsVal > 160) {
      nextErrors.floors = 'Enter between 1 and 160 floors.';
    }

    const budgetVal = Number(formData.budget);
    if (!formData.budget || Number.isNaN(budgetVal) || budgetVal < 50000) {
      nextErrors.budget = 'Enter a valid available budget (minimum ₹50,000).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    const createdName = formData.name.trim();
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await onCreateProject({
        name: createdName,
        buildingType: formData.buildingType,
        location: formData.location.trim(),
        area: Number(formData.area),
        floors: Number(formData.floors),
        budget: Number(formData.budget),
      });

      setSubmittedName(createdName);
      setFormData(INITIAL_FORM);
      setErrors({});
    } catch (err) {
      setSubmitError(err?.message || 'Failed to save project to SQLite3.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-2">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1e3b] text-amber-400">
              <BuildingIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0b1e3b]">Project Creation Form</h2>
              <p className="text-xs text-slate-500">
                Enter site specifications and your available financial limit (INR)
              </p>
            </div>
          </div>

          <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0b1e3b]">
            INR • Indian Rate Index
          </span>
        </div>

        {submittedName && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              <strong>{submittedName}</strong> has been saved permanently to SQLite3 and added to your BuildWise workspace.
            </span>
          </div>
        )}

        {submitError && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="project-name" className="mb-1.5 block text-xs font-semibold text-[#0b1e3b]">
                Project Name
              </label>
              <input
                id="project-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Amaravati Courtyard Residence"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  errors.name
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'border-slate-200 bg-slate-50/70 focus:border-[#0b1e3b] focus:bg-white'
                }`}
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="building-type" className="mb-1.5 block text-xs font-semibold text-[#0b1e3b]">
                Building Type
              </label>
              <select
                id="building-type"
                name="buildingType"
                value={formData.buildingType}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0b1e3b] focus:bg-white focus:outline-none"
              >
                {BUILDING_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.buildingType && (
                <p className="mt-1 text-xs text-red-600">{errors.buildingType}</p>
              )}
            </div>

            <div>
              <label htmlFor="location" className="mb-1.5 block text-xs font-semibold text-[#0b1e3b]">
                Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                list="indian-locations"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Vijayawada, Andhra Pradesh"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  errors.location
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'border-slate-200 bg-slate-50/70 focus:border-[#0b1e3b] focus:bg-white'
                }`}
              />
              <datalist id="indian-locations">
                {INDIAN_LOCATION_SUGGESTIONS.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
              {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
            </div>

            <div>
              <label htmlFor="construction-area" className="mb-1.5 block text-xs font-semibold text-[#0b1e3b]">
                Construction Area (sq. ft.)
              </label>
              <input
                id="construction-area"
                name="area"
                type="number"
                min="100"
                step="100"
                value={formData.area}
                onChange={handleChange}
                placeholder="e.g., 2000"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  errors.area
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'border-slate-200 bg-slate-50/70 focus:border-[#0b1e3b] focus:bg-white'
                }`}
              />
              {errors.area && <p className="mt-1 text-xs text-red-600">{errors.area}</p>}
            </div>

            <div>
              <label htmlFor="num-floors" className="mb-1.5 block text-xs font-semibold text-[#0b1e3b]">
                Number of Floors
              </label>
              <input
                id="num-floors"
                name="floors"
                type="number"
                min="1"
                max="160"
                value={formData.floors}
                onChange={handleChange}
                placeholder="e.g., 2"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  errors.floors
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'border-slate-200 bg-slate-50/70 focus:border-[#0b1e3b] focus:bg-white'
                }`}
              />
              {errors.floors && <p className="mt-1 text-xs text-red-600">{errors.floors}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="budget" className="mb-1.5 block text-xs font-semibold text-[#0b1e3b]">
                Available Budget (INR)
              </label>
              <input
                id="budget"
                name="budget"
                type="number"
                min="50000"
                step="50000"
                value={formData.budget}
                onChange={handleChange}
                placeholder="e.g., 5000000"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                  errors.budget
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                    : 'border-slate-200 bg-slate-50/70 focus:border-[#0b1e3b] focus:bg-white'
                }`}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Your financial spending limit in INR. It is compared against—and does not determine—construction cost.
              </p>
              {errors.budget && <p className="mt-1 text-xs text-red-600">{errors.budget}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Back to Overview
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#0b1e3b] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1a3b6e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Saving to SQLite3...' : 'Create Project Plan'}
            </button>
          </div>
        </form>
      </div>

      {/* Live Feasibility Preview */}
      <aside className="blueprint-grid flex flex-col justify-between rounded-2xl bg-[#0b1e3b] p-6 text-white shadow-md">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
            <AiSparkIcon className="h-3.5 w-3.5" />
            Live Feasibility Preview
          </span>

          <h3 className="mt-4 text-lg font-bold text-white">
            {formData.name.trim() || 'New Structural Concept'}
          </h3>
          <p className="mt-1 text-xs text-sky-200/80">
            {!formData.area && !formData.floors
              ? 'Previewing 2,000 sq. ft., 2 floors until inputs are entered'
              : `${formatNumber(previewArea)} sq. ft. • ${previewFloors} Floor(s)`}
          </p>

          <dl className="mt-5 space-y-3 border-t border-white/15 pt-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-sky-200/80">Project Type</dt>
              <dd className="text-right font-semibold text-white">{formData.buildingType}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-sky-200/80">Location</dt>
              <dd className="text-right font-semibold text-white">
                {formData.location.trim() || 'Vijayawada, Andhra Pradesh (Sample)'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
              <dt className="text-sky-200/80">Original / Base Cost</dt>
              <dd className="font-bold text-white">
                {formatCurrency(previewMetrics.baseConstructionCost)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-sky-200/80">Est. Rate / sq. ft.</dt>
              <dd className="font-semibold text-white">
                {formatCurrency(previewMetrics.applicableBaseRatePerSqFt)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-sky-200/80">Est. Total Cost</dt>
              <dd className="font-bold text-amber-300">
                {formatCurrency(previewMetrics.estimatedTotalCost)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
              <dt className="text-sky-200/80">Projected Duration</dt>
              <dd className="font-semibold text-white">
                {previewMetrics.estimatedMonths} Months
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-sky-200/80">Peak Site Crew</dt>
              <dd className="font-semibold text-white">
                {formatNumber(previewMetrics.peakWorkforce)} Personnel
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
              <p className="mt-1 opacity-90">
                {previewMetrics.budgetComparison.differenceLabel} vs.{' '}
                {formatCurrency(previewMetrics.availableBudget)} limit
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 rounded-xl border border-white/15 bg-white/10 p-3.5 text-[11px] leading-relaxed text-sky-100/90">
          Illustrative Indian baseline rates only (not an exact market quotation). Rates adjust by
          building type, floor count, and location index.
        </div>
      </aside>
    </div>
  );
}
