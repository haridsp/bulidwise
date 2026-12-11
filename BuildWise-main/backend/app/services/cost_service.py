"""Server-side Indian construction cost estimation service (INR).

Mirrors the illustrative rate table and formulas used in the BuildWise frontend
so database records always store consistent base_cost, estimated_total_cost,
and budget_status values.
"""

BUILDING_RATE_CONFIG = {
    "Residential Building": {"material": 1200, "labour": 600},
    "Residential Tower": {"material": 1350, "labour": 700},
    "Commercial Complex": {"material": 1500, "labour": 750},
    "Industrial Warehouse": {"material": 900, "labour": 420},
    "Educational Campus": {"material": 1320, "labour": 660},
    "Healthcare Facility": {"material": 1850, "labour": 950},
    "Mixed-Use Development": {"material": 1580, "labour": 800},
}

LOCATION_MULTIPLIERS = {
    "vijayawada": 1.0,
    "visakhapatnam": 1.03,
    "hyderabad": 1.08,
    "bengaluru": 1.15,
    "chennai": 1.1,
    "pune": 1.12,
    "mumbai": 1.28,
    "delhi": 1.16,
    "ahmedabad": 1.02,
    "kochi": 1.06,
}

ADDITIONAL_EXPENSE_RATES = (0.04, 0.035, 0.03, 0.02, 0.025, 0.04)
CONTINGENCY_RATE = 0.05


def resolve_location_multiplier(location: str) -> float:
    """Resolve illustrative Indian city cost index multiplier."""
    normalized = (location or "").strip().lower()
    for city_key, multiplier in LOCATION_MULTIPLIERS.items():
        if city_key in normalized:
            return multiplier
    return 1.0


def compute_project_financials(
    *,
    building_type: str,
    location: str,
    construction_area: float,
    number_of_floors: int,
    available_budget: float,
) -> dict:
    """Compute base_cost, estimated_total_cost, and budget_status independently of budget."""
    rates = BUILDING_RATE_CONFIG.get(
        building_type,
        BUILDING_RATE_CONFIG["Residential Building"],
    )
    location_multiplier = resolve_location_multiplier(location)
    floor_multiplier = 1.0 + max(number_of_floors - 1, 0) * 0.03

    base_material_rate = rates["material"] * location_multiplier * floor_multiplier
    base_labour_rate = rates["labour"] * location_multiplier * floor_multiplier
    applicable_base_rate = round(base_material_rate + base_labour_rate)

    base_cost = float(round(construction_area * applicable_base_rate))
    additional_expenses = sum(round(base_cost * rate) for rate in ADDITIONAL_EXPENSE_RATES)
    contingency = round(base_cost * CONTINGENCY_RATE)
    estimated_total_cost = float(base_cost + additional_expenses + contingency)

    difference = round(available_budget) - round(estimated_total_cost)
    if difference > 0:
        budget_status = "Within Budget"
    elif difference < 0:
        budget_status = "Budget Exceeded"
    else:
        budget_status = "Budget Fully Utilized"

    return {
        "base_cost": base_cost,
        "estimated_total_cost": estimated_total_cost,
        "budget_status": budget_status,
    }
