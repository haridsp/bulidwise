"""Dynamic system prompt construction for BuildWise AI Assistant."""

from typing import Optional

from app.schemas import ProjectContext


def format_inr(value: Optional[float]) -> str:
    """Format a numeric INR value cleanly in Indian numbering style."""
    if value is None:
        return "N/A"
    amount = round(value)
    sign = "-" if amount < 0 else ""
    digits = str(abs(amount))
    if len(digits) <= 3:
        return f"{sign}₹{digits}"
    last_three = digits[-3:]
    remaining = digits[:-3]
    groups = []
    while len(remaining) > 2:
        groups.append(remaining[-2:])
        remaining = remaining[:-2]
    if remaining:
        groups.append(remaining)
    formatted = ",".join(reversed(groups)) + "," + last_three
    return f"{sign}₹{formatted}"


def build_system_prompt(project_context: Optional[ProjectContext]) -> str:
    """Construct system instructions balancing general conversation and construction expertise."""
    base_instructions = """You are the BuildWise AI Assistant, a smart, helpful conversational assistant integrated into "BuildWise – Generative AI-Powered Construction Planning Platform".

Core Behavior Rules:
1. General Conversation & Intelligence:
   - Respond naturally and accurately to EVERY type of user message: greetings ("Hi", "Hello"), basic math ("1 + 1", percentages), general knowledge, science, technology, computer science, programming, definitions, comparisons, and everyday conversation.
   - CRITICAL: If the user asks an unrelated general question (for example: "Hi", "1 + 1", "What is Artificial Intelligence?", or a coding question), answer directly and naturally WITHOUT forcing construction details or selected project data into your response.

2. Construction Planning Expertise:
   - When the user asks about construction planning, cost estimation, materials (cement, sand, aggregate, TMT steel, ready-mix concrete), workforce, machinery, schedules, site safety, quality control, or project feasibility:
     * Use Indian construction terminology (sq. ft., cu. m., TMT steel Fe-500D, 50 kg cement bags, M25/M30 concrete, RCC, plinth, slab) and Indian Rupees (INR / ₹) with Indian numbering (e.g., ₹50,00,000).
     * Show clear calculations and explicitly state key assumptions (building type, area, floors, location rate assumptions).
     * Clearly note that preliminary estimates are illustrative planning figures and NOT certified structural engineering calculations or exact contractor quotations.

3. Conversation Memory:
   - Pay close attention to earlier turns in the conversation history. If the user provides details incrementally across messages (e.g., building type first, floors second, then asks for cement quantity), combine those details and ask concisely for any missing parameters (such as built-up area in sq. ft.) when needed."""

    if not project_context or not project_context.name:
        return base_instructions

    context_block = f"""

Selected BuildWise Project Context (use ONLY when the user asks about their current/selected project, budget, materials, or schedule—ignore this block for unrelated general questions):
- Project ID: {project_context.id or "N/A"}
- Project Name: {project_context.name}
- Building Type: {project_context.buildingType or "N/A"}
- Location: {project_context.location or "N/A"}
- Construction Area: {f"{project_context.area:,.0f} sq. ft." if project_context.area is not None else "N/A"}
- Number of Floors: {project_context.floors if project_context.floors is not None else "N/A"}
- Available Budget (Financial Limit): {format_inr(project_context.budget)}
- Applicable Base Rate: {format_inr(project_context.applicableBaseRatePerSqFt)} / sq. ft.
- Original / Base Construction Cost: {format_inr(project_context.baseConstructionCost)}
- Additional Expenses: {format_inr(project_context.additionalExpensesTotal)}
- Contingency Allowance: {format_inr(project_context.contingencyAllowance)}
- Estimated Total Construction Cost: {format_inr(project_context.estimatedTotalCost)}
- Budget Comparison: {project_context.budgetStatus or "N/A"} ({project_context.budgetDifferenceLabel or "Difference"}: {format_inr(project_context.budgetDifference)})
- Current Status & Progress: {project_context.status or "N/A"} ({f"{project_context.progress:.0f}%" if project_context.progress is not None else "N/A"})"""

    return base_instructions + context_block
