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

## 🔐 Authentication Setup

1. Create the `app_users`, `complaints`, and `restaurant_directory` tables in the Supabase project.
2. Keep the server-side `SUPABASE_KEY` only in `backend/.env`; do not expose it in frontend code.
3. Import the restaurant CSV into `restaurant_directory`.
4. Start the backend and frontend. Use `/signup` to create an account, then `/signin` to enter the workspace.

The API stores a PBKDF2 password hash in `app_users.password_hash`, never the plaintext password. Admin is intentionally excluded from signup. In production, restrict privileged account creation to an administrator or invitation workflow.

Authentication endpoints:

* `POST /api/auth/signup` — `{ "username", "password", "role" }`
* `POST /api/auth/signin` — `{ "username", "password" }`; the account role is loaded from the unique username.

### Civilian Complaints

1. In Supabase **Table Editor**, ensure `restaurant_directory` has the original CSV columns plus `category` (text) and `complaints` (integer, default `0`).
2. Run `python import_restaurants.py` from `backend/` to upload the CSV, randomly assign the six categories, and initialize complaint counts.
3. Civilian users can search the imported restaurant table and review all directory fields.
4. The complaint context and up to five image files are saved with the restaurant snapshot, authenticated user ID, username, and generated `CMP-XXXXXXXX` complaint ID.
5. `/my-complaints` loads only records belonging to the signed-in user.

Complaint endpoints:

* `POST /api/complaints` — Create a civilian complaint.
* `GET /api/complaints?user_id=CIV-XXXXXXXX` — Load the signed-in user complaint history.

Restaurant directory endpoint:

* `GET /api/restaurants?search=Le%20pe` — Search restaurant names stored in Supabase.
* `GET /api/restaurants?category=hotels&page=1&limit=20` — Load a category page.

Complaint submission increments the selected restaurant's `complaints` column.

### Manager Inspections

Create an `inspections` table in Supabase **Table Editor** with these columns:

* `inspection_id` text, unique
* `restaurant_data` jsonb
* `complaint_id` text, nullable
* `checklist` jsonb
* `inspector_ids` jsonb
* `scheduled_date` date or text
* `scheduled_time` time or text
* `status` text, default `scheduled`
* `created_at` timestamptz, default `now()`

The manager **Inspections** tab combines creation and running inspections. Complaint **Take inspection** opens the create form with the restaurant and complaint prefilled.

If the table already exists but is missing columns, run this once in Supabase SQL Editor:

```sql
alter table public.inspections add column if not exists restaurant_data jsonb;
alter table public.inspections add column if not exists complaint_id text;
alter table public.inspections add column if not exists checklist jsonb not null default '[]'::jsonb;
alter table public.inspections add column if not exists inspector_ids jsonb not null default '[]'::jsonb;
alter table public.inspections add column if not exists scheduled_time text;
alter table public.inspections add column if not exists status text not null default 'scheduled';
alter table public.inspections add column if not exists created_at timestamptz not null default now();
```