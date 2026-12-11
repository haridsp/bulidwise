import { calculateCostEstimate } from './calculations';

export function buildProjectContextPayload(project) {
  if (!project) return null;
  const estimate = calculateCostEstimate(project);
  return {
    id: project.id,
    name: project.name,
    buildingType: project.buildingType,
    location: project.location,
    area: project.area,
    floors: project.floors,
    budget: project.budget,
    applicableBaseRatePerSqFt: estimate.applicableBaseRatePerSqFt,
    baseConstructionCost: estimate.baseConstructionCost,
    additionalExpensesTotal: estimate.additionalExpensesTotal,
    contingencyAllowance: estimate.contingencyAllowance,
    estimatedTotalCost: estimate.estimatedTotalCost,
    budgetStatus: estimate.budgetComparison.label,
    budgetDifference: estimate.budgetComparison.difference,
    budgetDifferenceLabel: estimate.budgetComparison.differenceLabel,
    progress: project.progress,
    status: project.status,
  };
}
