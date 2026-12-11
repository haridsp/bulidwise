/**
 * Illustrative Indian Construction Rate Configuration (INR)
 *
 * NOTE: These rates are configurable, illustrative baseline values intended
 * for academic planning and preliminary feasibility estimation only.
 * They are NOT exact market quotations and vary across Indian cities,
 * soil conditions, material brands, and contractor specifications.
 *
 * Structured as pure JSON-serializable data for straightforward migration
 * to a Python + SQLite3 backend.
 */

export const BUILDING_TYPES = [
  'Residential Building',
  'Commercial Complex',
  'Residential Tower',
  'Industrial Warehouse',
  'Educational Campus',
  'Healthcare Facility',
  'Mixed-Use Development',
];

export const PROJECT_STATUSES = ['Active', 'Planning', 'Completed'];

/**
 * Configurable base material & labour rates (INR per sq. ft.)
 * along with preliminary structural/resource factors per building type.
 */
export const BUILDING_RATE_CONFIG = {
  'Residential Building': {
    materialRatePerSqFt: 1200,
    labourRatePerSqFt: 600,
    durationFactor: 0.95,
    crewDensity: 1.0,
    concreteFactor: 0.042, // cu. m. per sq. ft. (preliminary thumb rule)
    steelKgPerSqFt: 3.8, // kg TMT steel per sq. ft.
    cementBagsPerSqFt: 0.4, // 50 kg bags per sq. ft.
  },
  'Residential Tower': {
    materialRatePerSqFt: 1350,
    labourRatePerSqFt: 700,
    durationFactor: 1.15,
    crewDensity: 1.15,
    concreteFactor: 0.048,
    steelKgPerSqFt: 4.5,
    cementBagsPerSqFt: 0.44,
  },
  'Commercial Complex': {
    materialRatePerSqFt: 1500,
    labourRatePerSqFt: 750,
    durationFactor: 1.18,
    crewDensity: 1.2,
    concreteFactor: 0.052,
    steelKgPerSqFt: 4.9,
    cementBagsPerSqFt: 0.46,
  },
  'Industrial Warehouse': {
    materialRatePerSqFt: 900,
    labourRatePerSqFt: 420,
    durationFactor: 0.85,
    crewDensity: 0.8,
    concreteFactor: 0.036,
    steelKgPerSqFt: 3.2,
    cementBagsPerSqFt: 0.32,
  },
  'Educational Campus': {
    materialRatePerSqFt: 1320,
    labourRatePerSqFt: 660,
    durationFactor: 1.08,
    crewDensity: 1.1,
    concreteFactor: 0.045,
    steelKgPerSqFt: 4.1,
    cementBagsPerSqFt: 0.42,
  },
  'Healthcare Facility': {
    materialRatePerSqFt: 1850,
    labourRatePerSqFt: 950,
    durationFactor: 1.32,
    crewDensity: 1.35,
    concreteFactor: 0.055,
    steelKgPerSqFt: 5.2,
    cementBagsPerSqFt: 0.48,
  },
  'Mixed-Use Development': {
    materialRatePerSqFt: 1580,
    labourRatePerSqFt: 800,
    durationFactor: 1.25,
    crewDensity: 1.25,
    concreteFactor: 0.05,
    steelKgPerSqFt: 4.7,
    cementBagsPerSqFt: 0.45,
  },
};

/**
 * Location-specific cost index multipliers across Indian cities.
 * Baseline 1.00 corresponds to Tier-2 benchmark cities (e.g., Vijayawada).
 */
export const LOCATION_RATE_FACTORS = {
  'Vijayawada, Andhra Pradesh': { multiplier: 1.0, tier: 'Tier-2 Baseline' },
  'Visakhapatnam, Andhra Pradesh': { multiplier: 1.03, tier: 'Tier-2 Coastal' },
  'Hyderabad, Telangana': { multiplier: 1.08, tier: 'Tier-1 Metro' },
  'Bengaluru, Karnataka': { multiplier: 1.15, tier: 'Tier-1 Metro' },
  'Chennai, Tamil Nadu': { multiplier: 1.1, tier: 'Tier-1 Metro' },
  'Pune, Maharashtra': { multiplier: 1.12, tier: 'Tier-1 Metro' },
  'Mumbai, Maharashtra': { multiplier: 1.28, tier: 'Metro High-Cost' },
  'Delhi NCR': { multiplier: 1.16, tier: 'Tier-1 Metro' },
  'Ahmedabad, Gujarat': { multiplier: 1.02, tier: 'Tier-2 Industrial' },
  'Kochi, Kerala': { multiplier: 1.06, tier: 'Tier-2 Coastal' },
};

export const INDIAN_LOCATION_SUGGESTIONS = Object.keys(LOCATION_RATE_FACTORS);

/**
 * Mutually exclusive non-base expense ratios applied to Base Construction Cost.
 * Sum of shares = 0.19 (19%), plus 0.05 (5%) Contingency Allowance.
 * Kept strictly separate from Base Cost to prevent double-counting.
 */
export const ADDITIONAL_EXPENSE_COMPONENTS = [
  {
    key: 'additionalMaterials',
    label: 'Additional Material Expenses',
    description: 'Waterproofing, acoustic/thermal insulation, and finishing hardware',
    rateOfBase: 0.04,
    color: 'bg-sky-600',
  },
  {
    key: 'labourEngineering',
    label: 'Labour and Engineering Expenses',
    description: 'Structural consultancy, site supervision, and specialized MEP technicians',
    rateOfBase: 0.035,
    color: 'bg-indigo-600',
  },
  {
    key: 'equipmentMachinery',
    label: 'Equipment and Machinery Expenses',
    description: 'Concrete mixers, hoists/cranes, vibrators, and shuttering rentals',
    rateOfBase: 0.03,
    color: 'bg-cyan-600',
  },
  {
    key: 'transportationLogistics',
    label: 'Transportation and Logistics',
    description: 'Aggregate, steel, and cement haulage, unloading, and site storage',
    rateOfBase: 0.02,
    color: 'bg-teal-600',
  },
  {
    key: 'sitePreparation',
    label: 'Site Preparation',
    description: 'Soil investigation, clearing, excavation, dewatering, and fencing',
    rateOfBase: 0.025,
    color: 'bg-slate-600',
  },
  {
    key: 'taxesProfessional',
    label: 'Applicable Taxes and Professional Charges',
    description: 'Municipal plan sanctions, architectural drawings, and statutory levies',
    rateOfBase: 0.04,
    color: 'bg-violet-600',
  },
];

export const CONTINGENCY_RATE_OF_BASE = 0.05;
