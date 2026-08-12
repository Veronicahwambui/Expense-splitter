# Expense Splitter

A full-stack expense splitting app built with React and Django. Create groups, track shared bills, auto-calculate who owes who, and view settlements on a live dashboard.

## Features
- Create groups and add members
- Log shared expenses and split them equally
- Auto-calculate balances — see who owes who
- Settlement suggestions to settle up in fewest transactions
- Live dashboard with stats, recent expenses, and pending settlements
- Quick Split calculator (no group needed)
- Delete groups, expenses, and members

## Tech Stack
**Frontend:** React, Vite, React Router, Axios  
**Backend:** Django, Django REST Framework, SQLite

## Running Locally

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install django djangorestframework django-cors-headers
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`
