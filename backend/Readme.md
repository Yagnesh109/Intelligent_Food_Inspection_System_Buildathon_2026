# Intelligent Food Inspection System — Backend Architecture

A robust, production-ready FastAPI backend designed to power a multi-LLM hybrid food safety inspection platform, featuring Supabase PostgreSQL persistence and Google GenAI integration.

## 🚀 Core Tech Stack
* **Framework**: FastAPI (Asynchronous Python Web Framework)
* **Data Validation**: Pydantic v2
* **Database & Persistence**: Supabase (PostgreSQL with `JSONB` support)
* **AI / LLM Integration**: Google GenAI SDK (`google-genai` with `gemini-1.5-flash` / `gemini-3.5-flash`)
* **Server**: Uvicorn (ASGI Server with live reloading)

---

## 📂 Directory Structure
backend/
├── main.py                  # FastAPI application entry point & CORS configuration
├── requirements.txt         # Project dependencies
├── .env                     # Local environment variables (ignored in Git)
├── .env.example             # Template for required environment variables
└── routers/
└── inspector/           # Inspector Module Package
├── init.py
├── router.py        # API route handlers for inspector workflow
├── schemas.py       # Pydantic data models & request/response validation
└── services.py      # Business logic, database queries, and GenAI integration

---

## 🗄️ Database Schema (Supabase PostgreSQL)

The system utilizes three primary tables to manage live operational data:

1. **`inspectors`**: Stores official credentials, region assignments, and duty statuses.
   * `inspector_id` (PRIMARY KEY, TEXT)
   * `name`, `email`, `phone`, `assigned_region`, `total_inspections_completed`, `current_status`

2. **`tasks`**: Tracks assigned hygiene audits and site inspections.
   * `task_id` (PRIMARY KEY, TEXT)
   * `restaurant`, `location`, `zone`, `objective`
   * `status` (ENUM: `'Pending'`, `'In Progress'`, `'Completed'`)
   * `assigned_date`, `inspector_id` (FOREIGN KEY references `inspectors`)

3. **`past_reports`**: Archives submitted inspection reports complete with AI flags and visual evidence.
   * `report_id` (PRIMARY KEY, TEXT)
   * `task_id`, `restaurant`, `location`, `date_completed`, `observations`, `ai_flagged_issues` (TEXT[])
   * `evidence` (JSONB: Stores array of base64 images and inspector captions)

---

## 🔌 API Endpoints (Inspector Module)

### 1. Fetch Assigned Tasks
* **URL**: `/api/inspector/assigned-tasks`
* **Method**: `GET`
* **Query Parameters**: 
  * `inspector_id` (str, required)
  * `status` (TaskStatus, optional)
* **Description**: Retrieves live inspection tasks assigned to a specific inspector filtered by optional status.

### 2. Fetch Inspector Profile
* **URL**: `/api/inspector/profile`
* **Method**: `GET`
* **Query Parameters**: `inspector_id` (str, required)
* **Description**: Returns official credentials, regional assignment, and historical completion counts.

### 3. Fetch Past Inspection Reports
* **URL**: `/api/inspector/past-inspections`
* **Method**: `GET`
* **Query Parameters**: `inspector_id` (str, required)
* **Description**: Retrieves historical audit records and visual evidence payloads from Supabase.

### 4. AI Text Refinement
* **URL**: `/api/inspector/ai-refine`
* **Method**: `POST`
* **Body**: JSON containing raw field observation notes.
* **Description**: Uses Gemini to transform messy notes into professional regulatory prose.

### 5. Submit Inspection Report
* **URL**: `/api/inspector/submit-report`
* **Method**: `POST`
* **Body**: `SubmitReportRequest` schema (task ID, final observations, AI flags, evidence images).
* **Description**: Atomically updates task status to `'Completed'`, records metadata, and persists historical report data to Supabase.

---

## ⚙️ Setup and Installation Guide

### 1. Clone and Navigate
```bash
git clone [https://github.com/OM2304/IntelligentFoodInspectionSystem.git](https://github.com/OM2304/IntelligentFoodInspectionSystem.git)
cd IntelligentFoodInspectionSystem/backend

2. Create Virtual Environment & Install Dependencies

python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt


3. Configure Environment Variables
Create a .env file in the backend/ directory based on .env.example:
GEMINI_API_KEY=your_gemini_api_key_here
SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
SUPABASE_KEY=your_supabase_secret_key_here


4. Run the Development Server
uvicorn main:app --reload
The API will be live at http://127.0.0.1:8000, with interactive documentation available at http://127.0.0.1:8000/docs.