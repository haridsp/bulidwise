# 🏗️ BuildWise – Generative AI-Powered Construction Planning Platform

**BuildWise** is an AI-powered construction planning platform that helps engineers, builders, and project planners make smarter construction decisions.

The application uses Generative AI to assist with construction planning, cost estimation, resource planning, and project management. Users can create and manage construction projects, obtain AI-powered assistance, and generate project-related reports.

## 🌟 Key Features

- **AI-Powered Assistant:** Interact with a Groq-powered AI assistant for construction-related queries and general questions.
- **Construction Cost Estimation:** Estimate construction costs based on project parameters and available budgets.
- **Project Management:** Create, view, update, and delete construction projects.
- **Permanent Project Storage:** Store project information using an SQLite3 database.
- **Resource Planning:** Assist with construction resource planning.
- **Project Reports:** Generate project-specific reports containing relevant project information.
- **Budget Analysis:** Compare estimated project costs with the available budget.
- **Web-Based Application:** Access the platform through a deployed web interface.

## 🎯 Problem Statement

Traditional construction planning involves multiple manual processes, including cost estimation, resource allocation, and project management. These processes can be time-consuming and may lead to inefficient planning and budgeting.

BuildWise addresses these challenges by integrating Generative AI with a web-based construction planning platform to support faster, smarter, and more organized decision-making.

## 💡 Project Objectives

1. Develop an AI-powered construction planning platform.
2. Automate construction cost estimation.
3. Assist in construction resource planning.
4. Provide an interactive AI assistant using Groq Cloud.
5. Store and manage project information using SQLite3.
6. Generate project-specific reports.
7. Deploy the application for online access.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| Database | SQLite3 |
| AI Integration | Groq Cloud API |
| AI Model | openai/gpt-oss-120b |
| API Communication | REST API |
| Frontend Deployment | Vercel |
| Backend Deployment | Render, Gunicorn |
| Version Control | Git and GitHub |
| Development Environment | Google Antigravity |

## 🏛️ System Architecture

BuildWise follows a frontend-backend architecture.

1. **Frontend:** React provides the user interface and accepts construction project details and user queries.
2. **Backend:** FastAPI processes requests and handles application logic.
3. **AI Integration:** The Groq API connects the application to the configured large language model.
4. **Database:** SQLite3 stores construction project information.
5. **Response:** The backend returns processed results to the frontend through REST APIs.

## 📂 Project Structure

```text
BuildWise/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── config.py
│   │   └── ...
│   ├── tests/
│   └── ...
│
├── .gitignore
├── package.json
├── package-lock.json
├── render.yaml
└── README.md
```

*Note: The structure above highlights the main project directories. Additional files may exist within them.*

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the application:

- Python 3.11+
- Node.js and npm
- Git
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/bablusanthosh77/BuildWise.git
```

```bash
cd BuildWise
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend `.env` file:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
```

Start the FastAPI backend using the project's configured application entry point:

```bash
uvicorn app.main:app --reload
```

The backend will normally be available at:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in your terminal, normally:

`http://localhost:5173`

## 🗄️ Database

BuildWise uses **SQLite3** for project data management.

The database stores information such as:

- Project ID
- Project name
- Building type
- Location
- Construction area
- Number of floors
- Available budget
- Base cost
- Estimated total cost
- Budget status
- Created and updated timestamps

The database file is named `buildwise.db`.

## 🤖 Generative AI Integration

BuildWise integrates Groq Cloud API to provide AI-powered responses.

The configured model is:

`openai/gpt-oss-120b`

The AI assistant supports user queries and provides intelligent responses through the backend.

## 🔗 API Endpoints

The backend provides REST API endpoints for project management and AI communication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend health |
| POST | `/api/chat` | Communicate with AI assistant |
| GET | `/api/projects` | Retrieve all projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/{project_id}` | Retrieve a specific project |
| PUT | `/api/projects/{project_id}` | Update a project |
| DELETE | `/api/projects/{project_id}` | Delete a project |

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

## 🚀 Deployment

BuildWise is deployed using the following platforms:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Source Code | GitHub |

### Live Application

**Frontend:** https://build-wise-liart-two.vercel.app/

**Backend:** https://buildwise-ni9w.onrender.com

*The backend may take some time to respond when a free hosting instance wakes up.*

## 🔮 Future Enhancements

- Advanced construction cost prediction.
- Improved resource optimization.
- AI-assisted construction scheduling.
- Interactive project dashboards.
- Advanced analytics and visualizations.
- Integration with additional construction planning tools.

## 🎓 Academic Project

**Project Name:** BuildWise – Generative AI-Powered Construction Planning Platform

**Category:** Generative Artificial Intelligence

**Development Tool:** Google Antigravity

**Purpose:** College Academic Project

## 👨‍💻 Author

**GitHub:** [@bablusanthosh77](https://github.com/bablusanthosh77)

---

⭐ If you find this project interesting, consider giving the repository a star!

**BuildWise – Plan Smarter. Build Better.** 🏗️
