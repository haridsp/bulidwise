const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const FRIENDLY_STATUS_MESSAGES = {
  400: 'Invalid message request. Please enter a non-empty prompt under 4,000 characters.',
  401: 'AI authentication failed (401). Please check GROQ_API_KEY in backend/.env and restart FastAPI.',
  429: 'AI rate limit reached (429). Please wait a few seconds and send your message again.',
  502: 'Upstream Groq AI gateway error (502). Check internet connectivity or retry shortly.',
  503: 'Groq AI service is not configured yet (503). Add GROQ_API_KEY in backend/.env to enable AI replies.',
};

async function parseErrorResponse(response) {
  let detail = '';
  try {
    const data = await response.json();
    if (data?.detail) {
      detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    }
  } catch {
    // Ignore JSON parse failures on non-JSON error responses
  }

  const friendly = FRIENDLY_STATUS_MESSAGES[response.status];
  if (friendly) {
    return detail ? `${friendly} (${detail})` : friendly;
  }

  if (detail) return detail;
  return `Request failed with status ${response.status}. Ensure the Python backend is running on port 8000.`;
}

export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    if (!response.ok) {
      return {
        reachable: false,
        groq_configured: false,
        database_ready: false,
        model: null,
      };
    }
    const data = await response.json();
    return {
      reachable: true,
      groq_configured: Boolean(data.groq_configured),
      database_ready: Boolean(data.database_ready),
      model: data.model || null,
    };
  } catch {
    return {
      reachable: false,
      groq_configured: false,
      database_ready: false,
      model: null,
    };
  }
}

export async function sendChatMessage({ message, history, projectContext }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history,
        project_context: projectContext || null,
      }),
    });
  } catch {
    throw new Error(
      'Unable to reach the BuildWise Python backend. Start FastAPI with uvicorn on port 8000 and try again.'
    );
  }

  if (!response.ok) {
    const errorMessage = await parseErrorResponse(response);
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return response.json();
}
