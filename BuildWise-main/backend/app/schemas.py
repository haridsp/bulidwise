"""Pydantic request/response schemas for BuildWise projects and chat APIs."""

from typing import Literal, Optional, Union

from pydantic import BaseModel, Field, field_validator


class ProjectBase(BaseModel):
    """Validated project fields shared across create and read schemas."""

    project_name: str = Field(..., min_length=1, max_length=160)
    building_type: str = Field(..., min_length=1, max_length=100)
    location: str = Field(..., min_length=1, max_length=160)
    construction_area: float = Field(..., gt=0)
    number_of_floors: int = Field(..., ge=1, le=200)
    available_budget: float = Field(..., ge=0)
    status: Literal["Active", "Planning", "Completed"] = "Active"
    progress: int = Field(default=15, ge=0, le=100)

    @field_validator("project_name", "building_type", "location")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace only.")
        return cleaned


class ProjectCreate(ProjectBase):
    """Payload for POST /api/projects."""


class ProjectUpdate(BaseModel):
    """Payload for PUT /api/projects/{id} supporting full or partial updates."""

    project_name: Optional[str] = Field(default=None, min_length=1, max_length=160)
    building_type: Optional[str] = Field(default=None, min_length=1, max_length=100)
    location: Optional[str] = Field(default=None, min_length=1, max_length=160)
    construction_area: Optional[float] = Field(default=None, gt=0)
    number_of_floors: Optional[int] = Field(default=None, ge=1, le=200)
    available_budget: Optional[float] = Field(default=None, ge=0)
    status: Optional[Literal["Active", "Planning", "Completed"]] = None
    progress: Optional[int] = Field(default=None, ge=0, le=100)

    @field_validator("project_name", "building_type", "location")
    @classmethod
    def strip_optional_non_empty(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace only.")
        return cleaned


class ProjectResponse(ProjectBase):
    """Persisted project record returned from SQLite3."""

    id: int
    base_cost: float
    estimated_total_cost: float
    budget_status: str
    created_at: str
    updated_at: str


class DeleteProjectResponse(BaseModel):
    """Confirmation payload returned after deleting a project."""

    deleted: bool
    id: int
    message: str


class ChatMessage(BaseModel):
    """Single conversational turn in the chat history."""

    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=8000)


class ProjectContext(BaseModel):
    """Currently selected BuildWise project context sent from the React frontend."""

    id: Optional[Union[int, str]] = None
    name: Optional[str] = None
    buildingType: Optional[str] = None
    location: Optional[str] = None
    area: Optional[float] = None
    floors: Optional[int] = None
    budget: Optional[float] = None
    applicableBaseRatePerSqFt: Optional[float] = None
    baseConstructionCost: Optional[float] = None
    additionalExpensesTotal: Optional[float] = None
    contingencyAllowance: Optional[float] = None
    estimatedTotalCost: Optional[float] = None
    budgetStatus: Optional[str] = None
    budgetDifference: Optional[float] = None
    budgetDifferenceLabel: Optional[str] = None
    progress: Optional[float] = None
    status: Optional[str] = None


class ChatRequest(BaseModel):
    """Incoming user message, session history, and optional project context."""

    message: str = Field(..., max_length=4000)
    history: list[ChatMessage] = Field(default_factory=list, max_length=30)
    project_context: Optional[ProjectContext] = None


class ChatResponse(BaseModel):
    """Generated assistant reply returned to the React frontend."""

    reply: str
    model: str
