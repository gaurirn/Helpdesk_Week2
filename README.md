# 🎫 Helpdesk Ticket Management System

A modern, enterprise-grade support ticket management platform with a full ETL analytics pipeline — built with **FastAPI**, **React + Vite**, **Tailwind CSS**, and **SQLite**.

---

## ✨ Features

### Ticket Management
- Create, view, edit, and delete support tickets
- Auto-generated ticket numbers (`TKT-YYYYMMDD-XXXXX`)
- Rich ticket fields: employee, department, category, priority, status, resolution notes
- One-click inline status updates
- Timestamps with automatic `resolved_at` tracking

### Search & Filters
- Full-text search across employee name, description, ticket number, department
- Filter by status, priority, category, department
- Sortable, paginated results

### Analytics Dashboard
- KPI cards: total, open, resolved, critical tickets
- Daily ticket trend (area chart)
- Status distribution (donut chart)
- Issues by category (bar chart)
- Priority breakdown (horizontal progress bars)
- Department-wise ticket counts (horizontal bar chart)
- Average resolution time by category (bar chart)

### ETL Pipeline
- Generates 250 realistic sample tickets
- Extract → Transform → Load with logging
- Data cleaning: dedup, whitespace trim, category normalisation, missing-value handling
- Outputs: cleaned CSV + 5 analytics report CSVs + KPI summary JSON
- Optional SQLite database seeding

---

## 🛠 Tech Stack

| Layer       | Technology                                      |
|-------------|------------------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, Framer Motion    |
| Charts      | Recharts                                        |
| Forms       | React Hook Form                                 |
| Routing     | React Router DOM v6                             |
| HTTP client | Axios                                           |
| Icons       | Lucide React                                    |
| Backend     | Python FastAPI                                  |
| ORM         | SQLAlchemy 2                                    |
| Validation  | Pydantic v2                                     |
| Database    | SQLite (zero-config) / PostgreSQL-ready         |
| ETL         | Python + Pandas + NumPy                         |
| Data gen    | Faker                                           |

---

## 📁 Project Structure

```
helpdesk/
├── frontend/                   # React + Vite application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/             # Badge, Modal, Skeleton, EmptyState
│   │   │   └── tickets/        # TicketTable, TicketForm, FilterBar
│   │   ├── pages/              # Dashboard, TicketList, Detail, Analytics, Search
│   │   ├── layouts/            # MainLayout (Sidebar + Navbar + Outlet)
│   │   ├── services/           # api.js — all Axios calls in one place
│   │   ├── hooks/              # useTickets, useAnalytics
│   │   ├── utils/              # helpers.js (formatters, constants, colours)
│   │   └── App.jsx             # Route definitions
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── database/           # SQLAlchemy engine + get_db dependency
│   │   ├── models/             # Ticket ORM model
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── services/           # ticket_service.py, analytics_service.py
│   │   ├── routers/            # tickets.py, analytics.py
│   │   ├── utils/              # ticket_utils.py (ticket number generator)
│   │   └── main.py             # FastAPI app + CORS + startup
│   │
│   ├── etl/
│   │   ├── datasets/           # tickets_raw.csv  (generated)
│   │   ├── cleaned/            # tickets_clean.csv (after ETL)
│   │   ├── reports/            # category/priority/dept/trend/resolution CSVs + summary.json
│   │   ├── logs/               # timestamped ETL run logs
│   │   ├── generate_data.py    # Generates 250 realistic sample tickets
│   │   ├── extract.py          # Step 1: Load CSV → DataFrame
│   │   ├── transform.py        # Step 2: Clean, normalise, enrich
│   │   ├── load.py             # Step 3: Save reports + optional DB seed
│   │   └── pipeline.py         # Orchestrator: runs all 3 steps
│   │
│   └── requirements.txt
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **npm** or **yarn**

---

### 1. Backend Setup

```bash
cd helpdesk/backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the API server (auto-creates helpdesk.db on first run)
uvicorn app.main:app --reload --port 8000
```

✅ API docs: http://localhost:8000/docs  
✅ Health check: http://localhost:8000/health

---

### 2. Frontend Setup

```bash
cd helpdesk/frontend

# Install dependencies
npm install

# Start the Vite dev server
npm run dev
```

✅ App: http://localhost:5173

---

### 3. ETL Pipeline (Optional — seed sample data)

Run this after the backend is set up to populate the database with 250 realistic tickets:

```bash
cd helpdesk/backend

# Step A: Generate raw sample dataset (if not already present)
python etl/generate_data.py

# Step B: Run full ETL pipeline (cleans data, generates reports)
python etl/pipeline.py

# Step C: Run ETL + seed the SQLite database
python etl/pipeline.py --seed-db
```

After `--seed-db`, refresh the frontend — charts and tables will populate immediately.

---

## 🔌 API Reference

Base URL: `http://localhost:8000`

### Tickets

| Method   | Endpoint           | Description                    |
|----------|--------------------|--------------------------------|
| `GET`    | `/tickets`         | Paginated list with filters    |
| `GET`    | `/tickets/{id}`    | Single ticket by ID            |
| `POST`   | `/tickets`         | Create a new ticket            |
| `PUT`    | `/tickets/{id}`    | Update ticket (partial)        |
| `DELETE` | `/tickets/{id}`    | Delete ticket                  |

**Query parameters for `GET /tickets`:**

| Param        | Type   | Description                        |
|--------------|--------|------------------------------------|
| `page`       | int    | Page number (default: 1)           |
| `page_size`  | int    | Items per page (default: 20)       |
| `status`     | string | Filter by status                   |
| `priority`   | string | Filter by priority                 |
| `category`   | string | Filter by issue category           |
| `department` | string | Filter by department               |
| `search`     | string | Full-text search                   |
| `sort_by`    | string | Column to sort (default: created_at)|
| `sort_order` | string | `asc` or `desc`                    |

### Analytics

| Method | Endpoint                  | Description                     |
|--------|---------------------------|---------------------------------|
| `GET`  | `/analytics/summary`      | Full dashboard payload (1 call) |
| `GET`  | `/analytics/categories`   | Category distribution           |
| `GET`  | `/analytics/priorities`   | Priority distribution           |
| `GET`  | `/analytics/departments`  | Department-wise counts          |
| `GET`  | `/analytics/trends`       | Daily ticket trend (30 days)    |

---

## 🗄 Database Schema

### `tickets` table

| Column           | Type      | Notes                          |
|------------------|-----------|--------------------------------|
| `id`             | INTEGER   | Primary key, auto-increment    |
| `ticket_number`  | VARCHAR   | Unique, indexed (TKT-…)        |
| `employee_name`  | VARCHAR   | Required                       |
| `department`     | VARCHAR   | Required                       |
| `issue_category` | VARCHAR   | One of 7 categories            |
| `description`    | TEXT      | Required, min 10 chars         |
| `priority`       | VARCHAR   | Low / Medium / High / Critical |
| `status`         | VARCHAR   | Open / In Progress / Resolved / Closed |
| `resolution_notes`| TEXT     | Optional                       |
| `resolved_at`    | DATETIME  | Auto-set when resolved/closed  |
| `created_at`     | DATETIME  | Server default                 |
| `updated_at`     | DATETIME  | Auto-updated on changes        |

---

## ⚙️ ETL Workflow

```
generate_data.py
      │
      ▼
datasets/tickets_raw.csv  (250 rows)
      │
      ▼  extract.py
   DataFrame (raw)
      │
      ▼  transform.py
   - Drop duplicates
   - Strip whitespace
   - Normalise priority / status / category
   - Fill missing resolution_notes → "N/A"
   - Derive resolution_hours
   - Derive is_resolved flag
   - Add day_of_week, week_number, month
   - Flag INCOMPLETE rows
      │
      ▼  load.py
   ├── cleaned/tickets_clean.csv
   ├── reports/category_stats.csv
   ├── reports/priority_stats.csv
   ├── reports/department_stats.csv
   ├── reports/daily_trend.csv
   ├── reports/resolution_time.csv
   ├── reports/summary.json
   └── (optional) → helpdesk.db
```

---

## 🎨 UI Highlights

- Glassmorphism sidebar with active-state animations
- Animated skeleton loaders on every data-fetching screen
- Framer Motion page transitions and row stagger effects
- React Hot Toast notifications (success / error)
- Responsive layout — works on mobile, tablet, and desktop
- Custom Tailwind component classes (`card`, `btn-primary`, `input-field`, etc.)
- Professional Recharts dashboards: area, bar, pie, donut, horizontal bar

---

## 🔮 Future Enhancements

- JWT authentication with role-based access (agent / manager / admin)
- File attachments per ticket
- Email notifications on status change
- PostgreSQL migration for production scale
- Alembic database migrations
- Dark mode toggle
- SLA breach alerts
- Agent assignment and workload dashboard
- Export tickets to PDF / Excel

---

## 📝 License

MIT — free for personal and commercial use.
