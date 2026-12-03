# HumanDB Startup Detail Page — Flask Prototype

Standalone Python Flask clone/prototype for confirming the redesigned **HumanDB** Startup Detail Page before applying changes to the live **80 Startups** codebase.

## Run Locally

```powershell
.\.venv\Scripts\python.exe app.py
```

Then open `http://127.0.0.1:5000` (or `http://127.0.0.1:5000/startups/humandb`) in your browser.

## Project Structure

- `app.py` — Flask server routes (`/`, `/startups/humandb`) and form validation API endpoints.
- `templates/humandb_detail.html` — HumanDB Startup Detail Page template.
- `static/css/humandb.css` — Red & white design system, responsive layouts, Level 1/2/3 animations.
- `static/js/humandb-3d.js` — Zero-dependency interactive 3D talent-network canvas.
- `static/js/humandb.js` — Sticky subnav, scrollspy, tabs, loading/empty state demo, modal, and validated form submissions.

## Where Backend Integration Is Required

The following Flask endpoints currently perform **server-side validation only** and do not store records or send emails:

1. `POST /api/enquiries/investment` — Connect to your investor CRM/database and email notification service.
2. `POST /api/enquiries/mentor` — Connect to your mentor directory/database and onboarding notifications.
3. `POST /api/enquiries/collaborate` — Connect to your partnerships/organization enquiry pipeline.
4. **Live Telemetry Counters** — Currently displays an honest empty/loading state until connected to verified analytics data.
