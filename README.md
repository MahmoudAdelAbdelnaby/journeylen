# Journey Intelligence (JourneyLens)

Journey Intelligence is an enterprise-grade platform for mapping, evaluating, and analyzing customer and operational journeys. It specializes in detractor VOC analysis, friction-point identification, and operational calibration reviews.

---

## 🏗️ Project Architecture

The project is structured as a lightweight monorepo:

```
JourneyLens/
├── apps/
│   ├── api/                          # Python FastAPI backend
│   │   ├── main.py                   # FastAPI app, authentication, SQLite schemas
│   │   ├── requirements.txt          # Python dependencies
│   │   └── journey.db                # Auto-created SQLite database
│   │
│   └── web/                          # Vite + React frontend (Vanilla JavaScript)
│       ├── src/
│       │   ├── components/
│       │   │   ├── admin/            # Platform global logs
│       │   │   ├── auth/             # Authentication forms
│       │   │   ├── campaigns/        # Dashboard, campaign lists, details, and wizard
│       │   │   ├── layout/           # HubLayout and floating AI Copilot panel
│       │   │   └── ui/               # Badge, Card, Modal, and 12-state Stepper
│       │   ├── store/                # Zustand client state store
│       │   ├── lib/                  # Fetch client wrapper
│       │   ├── index.css             # Design tokens & custom layout system
│       │   └── App.jsx               # Client routes definition
│       ├── index.html
│       └── vite.config.js
│
├── start_servers.bat                 # Windows launcher script
├── test_api.py                       # Backend integration test script
└── README.md                         # This file
```

---

## ⚡ Setup & Launch Instructions

To run this workspace on your other workstation:

### 1. Backend Setup (FastAPI)
1. Navigate to `apps/api`.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### 2. Frontend Setup (Vite + React)
1. Navigate to the root directory `JourneyLens/` or `apps/web`.
2. Install Node dependencies:
   ```bash
   npm install
   ```
   *(Note: If you run into Group Policy restrictions or binary locks on any local machine, install dependencies using `npm install --ignore-scripts` to bypass native validation).*

### 3. Start the Servers
- **Automatic Launcher**: Double-click `start_servers.bat` at the root. It automatically searches for local Anaconda Python environments and starts both backend (Port 8000) and frontend (Port 3000) dev servers in separate windows.
- **Manual Launch**:
  - **Backend**: In `apps/api`, run `python -m uvicorn main:app --port 8000 --reload`
  - **Frontend**: In `apps/web`, run `npm run dev`

---

## 🔑 Default Credentials

On startup, the SQLite database is automatically created and seeded with a default tenant and administrator user:

- **Seeded Admin Email**: `admin@journeylens.com`
- **Seeded Admin Password**: `admin123`
- **Platform Role**: `platform_admin`

---

## 🗺️ Upcoming Product Phases & Roadmap

The development of Journey Intelligence is structured into the following sequential modules:

### Phase 1: Foundation (Current - Completed)
- **Boilerplate & Infrastructure**: Set up workspace, database model tables, and state constants.
- **Auth & Tenant Scoping**: JWT authentication, registration, login, and tenant scopes.
- **Campaign CRUD & Lifecycle**: Scope campaign records, assign campaign memberships (SME, Owner, Reviewer), and validate state transitions.
- **Auditing**: Record immutable audit log entries for all campaign modifications.

### Phase 2: Data Ingestion & Sampler (Next Phase)
- **CSV Ingestion**: Drag-and-drop CSV study data uploads.
- **Field Schema Mapping**: Interface to bind imported columns to data types (dates, numbers, IDs).
- **Target Case Sampler**: Filter cases by specific properties (e.g. detractor scores, regions) to extract cohorts for review.

### Phase 3: Excel Workbook Import (RTE study tab parser)
- **Workbook Parser**: Parse multi-tab detractor study maps (e.g. VOC detractor scores, step durations).
- **Auto-archetype Selection**: Auto-determine study settings from column names.
- **Seeded Review Feed**: Populate the review queue directly from spreadsheet rows.

### Phase 4: Form Design & Visual Flow Builder (The Design Module)
- **Visual Canvas Editor**: Visual drag-and-drop workflow designer to map linear and branching steps of the customer journey.
- **Form Builder**: Interactive questionnaire designer (text fields, selects, radio buttons, conditional logic rules) for evaluating cases.

### Phase 5: Calibration & Review Queue (Run Module)
- **Evaluation Queue**: Reviewers retrieve assigned cases, read transaction details, and complete evaluation forms.
- **SME Calibration**: SMEs/managers review evaluation submissions to resolve inconsistencies.
- **Funnel Analytics**: Consolidate answers to render drop-off charts and cycle times per journey step.

### Phase 6: AI Insights & Copilot Chat (Intelligence Module)
- **Root Cause Engine**: LLMs profile detractor text and case results to highlight root causes.
- **Actions Recommender**: Auto-recommend operational changes and link them to realized benefits trackers.
- **Interactive Copilot**: Sidebar chatbot that guides team members through configuring studies, analyzing graphs, and exporting presentations.
