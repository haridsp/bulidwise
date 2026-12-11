const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function parseApiError(response, fallbackMessage) {
  try {
    const data = await response.json();
    if (data?.detail) {
      if (Array.isArray(data.detail)) {
        return data.detail
          .map((item) => item?.msg || JSON.stringify(item))
          .join('; ');
      }
      return typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    }
  } catch {
    // Ignore JSON parse errors on non-JSON responses
  }
  return fallbackMessage || `Request failed with status ${response.status}.`;
}

export function normalizeProject(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.project_name,
    project_name: row.project_name,
    buildingType: row.building_type,
    location: row.location,
    area: Number(row.construction_area),
    floors: Number(row.number_of_floors),
    budget: Number(row.available_budget),
    baseCost: Number(row.base_cost),
    estimatedTotalCost: Number(row.estimated_total_cost),
    budgetStatus: row.budget_status,
    status: row.status || 'Active',
    progress: Number(row.progress ?? 15),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toApiPayload(values) {
  const payload = {};
  if (values.name !== undefined || values.project_name !== undefined) {
    payload.project_name = (values.project_name ?? values.name).trim();
  }
  if (values.buildingType !== undefined || values.building_type !== undefined) {
    payload.building_type = values.building_type ?? values.buildingType;
  }
  if (values.location !== undefined) {
    payload.location = values.location.trim();
  }
  if (values.area !== undefined || values.construction_area !== undefined) {
    payload.construction_area = Number(values.construction_area ?? values.area);
  }
  if (values.floors !== undefined || values.number_of_floors !== undefined) {
    payload.number_of_floors = Number(values.number_of_floors ?? values.floors);
  }
  if (values.budget !== undefined || values.available_budget !== undefined) {
    payload.available_budget = Number(values.available_budget ?? values.budget);
  }
  if (values.status !== undefined) {
    payload.status = values.status;
  }
  if (values.progress !== undefined) {
    payload.progress = Number(values.progress);
  }
  return payload;
}

export async function fetchProjects() {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/projects`);
  } catch {
    throw new Error(
      'Unable to connect to the BuildWise Python backend. Start FastAPI on port 8000 to load saved SQLite3 projects.'
    );
  }

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, 'Failed to load projects from SQLite3.')
    );
  }

  const rows = await response.json();
  return Array.isArray(rows) ? rows.map(normalizeProject) : [];
}

export async function fetchProjectById(projectId) {
  const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`);
  if (!response.ok) {
    throw new Error(
      await parseApiError(response, `Failed to load project #${projectId}.`)
    );
  }
  const row = await response.json();
  return normalizeProject(row);
}

export async function createProject(values) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toApiPayload(values)),
    });
  } catch {
    throw new Error(
      'Unable to reach the Python backend while saving the project to SQLite3.'
    );
  }

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, 'Failed to save new project to SQLite3.')
    );
  }

  const row = await response.json();
  return normalizeProject(row);
}

export async function updateProject(projectId, values) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toApiPayload(values)),
    });
  } catch {
    throw new Error(
      'Unable to reach the Python backend while updating the project in SQLite3.'
    );
  }

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, `Failed to update project #${projectId}.`)
    );
  }

  const row = await response.json();
  return normalizeProject(row);
}

export async function deleteProject(projectId) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
      method: 'DELETE',
    });
  } catch {
    throw new Error(
      'Unable to reach the Python backend while deleting the project from SQLite3.'
    );
  }

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, `Failed to delete project #${projectId}.`)
    );
  }

  return response.json();
}
