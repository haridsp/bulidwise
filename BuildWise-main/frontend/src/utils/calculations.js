import {
  ADDITIONAL_EXPENSE_COMPONENTS,
  BUILDING_RATE_CONFIG,
  CONTINGENCY_RATE_OF_BASE,
  LOCATION_RATE_FACTORS,
} from '../data/indianRates.js';

/**
 * Format an amount in Indian Rupees (INR) using the en-IN locale
 * (e.g., ₹50,00,000, ₹1,25,00,000).
 */
export function formatCurrency(amount) {
  const num = Math.round(Number(amount) || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Format plain numbers using Indian numbering grouping (en-IN).
 */
export function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value) || 0);
}

/**
 * Resolve location-specific cost multiplier from configured Indian cities.
 * Falls back cleanly to a 1.00 baseline multiplier when an unconfigured
 * Indian city is entered.
 */
export function resolveLocationRate(location) {
  const normalized = (location || '').trim().toLowerCase();
  if (!normalized) {
    return {
      matchedLocation: 'Standard Indian Baseline',
      multiplier: 1.0,
      tier: 'Baseline Index',
      isConfigured: false,
    };
  }

  for (const [city, config] of Object.entries(LOCATION_RATE_FACTORS)) {
    const cityPrefix = city.split(',')[0].trim().toLowerCase();
    if (normalized === city.toLowerCase() || normalized.includes(cityPrefix)) {
      return {
        matchedLocation: city,
        multiplier: config.multiplier,
        tier: config.tier,
        isConfigured: true,
      };
    }
  }

  return {
    matchedLocation: location.trim(),
    multiplier: 1.0,
    tier: 'Custom Location (Baseline Index 1.00x)',
    isConfigured: false,
  };
}

/**
 * Compare Estimated Total Construction Cost against User's Available Budget.
 * Note: Budget never modifies construction cost; it is evaluated purely as
 * the financial limit.
 */
export function compareBudget(estimatedTotalCost, availableBudget) {
  const total = Math.round(Number(estimatedTotalCost) || 0);
  const budget = Math.round(Number(availableBudget) || 0);
  const difference = budget - total;

  if (difference > 0) {
    return {
      status: 'within',
      label: 'Within Budget',
      difference,
      differenceLabel: 'Remaining Budget',
    };
  }
  if (difference < 0) {
    return {
      status: 'exceeded',
      label: 'Budget Exceeded',
      difference: Math.abs(difference),
      differenceLabel: 'Additional Amount Required',
    };
  }
  return {
    status: 'utilized',
    label: 'Budget Fully Utilized',
    difference: 0,
    differenceLabel: 'Remaining Budget',
  };
}

/**
 * Core Construction Cost Estimation Engine (Backend-Ready Pure Function)
 *
 * A. Original / Base Construction Cost:
 *    Base Cost = Construction Area × Applicable Base Rate per sq. ft.
 *    (Applicable Base Rate derives from configurable Material + Labour rates,
 *     Location factor, and Number of Floors complexity adjustment.)
 *
 * B. Estimated Total Construction Cost:
 *    Estimated Total Cost = Base Cost + Additional Expenses + Contingency Allowance
 *    (Zero double-counting across components.)
 */
export function calculateCostEstimate({
  area,
  floors,
  buildingType,
  location,
  budget,
}) {
  const safeArea = Math.max(Number(area) || 0, 0);
  const safeFloors = Math.max(Number(floors) || 1, 1);
  const availableBudget = Math.max(Number(budget) || 0, 0);

  const typeConfig =
    BUILDING_RATE_CONFIG[buildingType] || BUILDING_RATE_CONFIG['Residential Building'];
  const locationInfo = resolveLocationRate(location);

  // Structural/vertical complexity factor: +3% per additional floor above ground level
  const floorMultiplier = 1 + Math.max(safeFloors - 1, 0) * 0.03;

  const baseMaterialRatePerSqFt =
    typeConfig.materialRatePerSqFt * locationInfo.multiplier * floorMultiplier;
  const baseLabourRatePerSqFt =
    typeConfig.labourRatePerSqFt * locationInfo.multiplier * floorMultiplier;

  const applicableBaseRatePerSqFt = Math.round(
    baseMaterialRatePerSqFt + baseLabourRatePerSqFt
  );

  // Formula A: Base Cost = Construction Area × Applicable Base Rate per sq. ft.
  const baseConstructionCost = Math.round(safeArea * applicableBaseRatePerSqFt);

  // Split base cost proportionally into Material & Labour for transparency (sums to baseConstructionCost)
  const totalUnadjustedRate = typeConfig.materialRatePerSqFt + typeConfig.labourRatePerSqFt;
  const materialShareOfBase = typeConfig.materialRatePerSqFt / totalUnadjustedRate;
  const baseMaterialCost = Math.round(baseConstructionCost * materialShareOfBase);
  const baseLabourCost = baseConstructionCost - baseMaterialCost;

  // Additional non-base expenses (mutually exclusive percentages of Base Cost)
  const additionalExpenseItems = ADDITIONAL_EXPENSE_COMPONENTS.map((item) => ({
    ...item,
    amount: Math.round(baseConstructionCost * item.rateOfBase),
  }));

  const additionalExpensesTotal = additionalExpenseItems.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const contingencyAllowance = Math.round(
    baseConstructionCost * CONTINGENCY_RATE_OF_BASE
  );

  // Formula B: Estimated Total Cost = Base Cost + Additional Expenses + Contingency Allowance
  const estimatedTotalCost =
    baseConstructionCost + additionalExpensesTotal + contingencyAllowance;

  const totalRatePerSqFt =
    safeArea > 0 ? Math.round(estimatedTotalCost / safeArea) : applicableBaseRatePerSqFt;

  const budgetComparison = compareBudget(estimatedTotalCost, availableBudget);

  return {
    area: safeArea,
    floors: safeFloors,
    buildingType: buildingType || 'Residential Building',
    locationInfo,
    floorMultiplier,
    configuredMaterialRate: typeConfig.materialRatePerSqFt,
    configuredLabourRate: typeConfig.labourRatePerSqFt,
    applicableBaseRatePerSqFt,
    totalRatePerSqFt,
    baseConstructionCost,
    baseMaterialCost,
    baseLabourCost,
    additionalExpenseItems,
    additionalExpensesTotal,
    contingencyAllowance,
    contingencyPercentage: Math.round(CONTINGENCY_RATE_OF_BASE * 100),
    estimatedTotalCost,
    availableBudget,
    budgetComparison,
  };
}

/**
 * Estimate duration, workforce, and cost metrics for project summaries and
 * the New Project Live Feasibility Preview.
 */
export function estimateProjectMetrics({ area, floors, buildingType, location, budget }) {
  const safeArea = Math.max(Number(area) || 0, 0);
  const safeFloors = Math.max(Number(floors) || 1, 1);
  const typeConfig =
    BUILDING_RATE_CONFIG[buildingType] || BUILDING_RATE_CONFIG['Residential Building'];

  const costEstimate = calculateCostEstimate({
    area: safeArea,
    floors: safeFloors,
    buildingType,
    location,
    budget,
  });

  const estimatedMonths = Math.max(
    4,
    Math.round((safeArea / 1800 + safeFloors * 1.1) * typeConfig.durationFactor)
  );
  const peakWorkforce = Math.max(
    10,
    Math.round((safeArea / 220 + safeFloors * 3) * typeConfig.crewDensity)
  );

  return {
    ...costEstimate,
    estimatedMonths,
    peakWorkforce,
  };
}

/**
 * Return all mutually exclusive cost breakdown items summing to Estimated Total Cost.
 */
export function computeCostBreakdown(project) {
  const estimate = calculateCostEstimate(project || {});
  const total = Math.max(estimate.estimatedTotalCost, 1);

  const items = [
    {
      key: 'baseMaterial',
      label: 'Base Core Material Cost',
      description: `Illustrative ₹${formatNumber(estimate.configuredMaterialRate)}/sq.ft. base civil material index`,
      amount: estimate.baseMaterialCost,
      group: 'Base Cost',
      color: 'bg-[#0b1e3b]',
    },
    {
      key: 'baseLabour',
      label: 'Base Civil Labour Cost',
      description: `Illustrative ₹${formatNumber(estimate.configuredLabourRate)}/sq.ft. base site masonry & bar-bending labour`,
      amount: estimate.baseLabourCost,
      group: 'Base Cost',
      color: 'bg-[#1a3b6e]',
    },
    ...estimate.additionalExpenseItems.map((item) => ({
      ...item,
      group: 'Additional Expenses',
    })),
    {
      key: 'contingency',
      label: 'Contingency Allowance',
      description: `${estimate.contingencyPercentage}% reserve on base cost for unforeseen site variations`,
      amount: estimate.contingencyAllowance,
      group: 'Contingency',
      color: 'bg-amber-500',
    },
  ];

  return items.map((item) => ({
    ...item,
    percentage: Number(((item.amount / total) * 100).toFixed(1)),
  }));
}

/**
 * Dynamic Resource Planning driven by Construction Area, Building Type, and Number of Floors.
 * Quantities represent preliminary thumb-rule assumptions, not certified BOQ calculations.
 */
export function computeResourcePlan(project) {
  const area = Math.max(Number(project?.area) || 1000, 500);
  const floors = Math.max(Number(project?.floors) || 1, 1);
  const buildingType = project?.buildingType || 'Residential Building';
  const typeConfig =
    BUILDING_RATE_CONFIG[buildingType] || BUILDING_RATE_CONFIG['Residential Building'];

  const floorFactor = 1 + Math.max(floors - 1, 0) * 0.04;
  const crewScale = (area / 2000) * typeConfig.crewDensity;

  const readyMixConcreteCuM = Math.round(area * typeConfig.concreteFactor * floorFactor);
  const tmtSteelTonnes = Number(
    ((area * typeConfig.steelKgPerSqFt * floorFactor) / 1000).toFixed(1)
  );
  const cementBags = Math.round(area * typeConfig.cementBagsPerSqFt * floorFactor);

  return {
    assumptionsNote: `Preliminary planning quantities for ${formatNumber(area)} sq. ft., ${floors} floor(s) (${buildingType}) using illustrative Indian thumb-rule coefficients. Not an engineering-certified structural BOQ.`,
    workforce: [
      {
        role: 'Site & Structural Engineers',
        count: Math.max(1, Math.round(crewScale * 1.1 + floors * 0.3)),
        allocation: Math.min(96, 75 + floors * 2),
        shift: 'Day Shift',
      },
      {
        role: 'Masons & Concrete Crew',
        count: Math.max(6, Math.round(crewScale * 6.5 + floors * 1.5)),
        allocation: 88,
        shift: 'Day Shift',
      },
      {
        role: 'Bar Benders & Steel Fitters',
        count: Math.max(3, Math.round(crewScale * 3.8 + floors * 1.1)),
        allocation: 84,
        shift: 'Day Shift',
      },
      {
        role: 'MEP, Plumbing & Finishing Technicians',
        count: Math.max(3, Math.round(crewScale * 3.4 + floors * 0.9)),
        allocation: 78,
        shift: 'Staggered Phases',
      },
    ],
    materials: [
      {
        name: 'Ready-Mix Concrete (M25/M30)',
        quantity: `${formatNumber(readyMixConcreteCuM)} cu. m.`,
        basis: `${typeConfig.concreteFactor} cu.m./sq.ft. × floor factor`,
      },
      {
        name: 'TMT Reinforcement Steel (Fe-500D)',
        quantity: `${formatNumber(tmtSteelTonnes)} metric tonnes`,
        basis: `${typeConfig.steelKgPerSqFt} kg/sq.ft. × floor factor`,
      },
      {
        name: 'Portland Pozzolana Cement (50 kg)',
        quantity: `${formatNumber(cementBags)} bags`,
        basis: `${typeConfig.cementBagsPerSqFt} bags/sq.ft. × floor factor`,
      },
      {
        name: 'Bricks / AAC Blocks (Wall Masonry)',
        quantity: `${formatNumber(Math.round(area * 8.5 * (1 + (floors - 1) * 0.02)))} units`,
        basis: 'Preliminary perimeter & partition wall ratio',
      },
    ],
    equipment: [
      {
        name: floors >= 5 ? 'Tower Crane / Builder Hoist' : 'Material Lift Hoist',
        units: Math.max(1, Math.ceil(area / 25000)),
        utilization: floors >= 5 ? 90 : 78,
      },
      {
        name: area >= 10000 ? 'Transit Concrete Mixers' : 'Site Drum Concrete Mixer',
        units: Math.max(1, Math.ceil(area / 15000)),
        utilization: 84,
      },
      {
        name: 'Excavator & Compactor Set',
        units: Math.max(1, Math.ceil(area / 30000)),
        utilization: 70,
      },
    ],
  };
}

export function generateSchedulePhases(project) {
  const { estimatedMonths } = estimateProjectMetrics(project || {});
  const progress = Number(project?.progress) || 0;

  const definitions = [
    { id: 1, title: 'Site Survey, Clearing & Excavation', share: 0.14, team: 'Civil & Geotech' },
    { id: 2, title: 'Foundation, Plinth & Substructure', share: 0.2, team: 'Structural Crew' },
    { id: 3, title: 'Superstructure & Slab Framing', share: 0.3, team: 'Steel & Concrete' },
    { id: 4, title: 'MEP Rough-In & Masonry Plastering', share: 0.22, team: 'MEP Specialists' },
    { id: 5, title: 'Flooring, Finishes, QA & Handover', share: 0.14, team: 'Finishing & QA' },
  ];

  let cumulativePercent = 0;
  let startWeek = 1;
  const totalWeeks = estimatedMonths * 4;

  return definitions.map((phase) => {
    const durationWeeks = Math.max(2, Math.round(totalWeeks * phase.share));
    const endWeek = startWeek + durationWeeks - 1;
    const phaseEndPercent = cumulativePercent + phase.share * 100;

    let status = 'Pending';
    if (progress >= phaseEndPercent - 2) {
      status = 'Completed';
    } else if (progress > cumulativePercent) {
      status = 'In Progress';
    }

    const result = {
      ...phase,
      startWeek,
      endWeek,
      durationWeeks,
      leftPct: Math.round(((startWeek - 1) / totalWeeks) * 100),
      widthPct: Math.max(10, Math.round((durationWeeks / totalWeeks) * 100)),
      status,
    };

    cumulativePercent = phaseEndPercent;
    startWeek = endWeek + 1;
    return result;
  });
}
