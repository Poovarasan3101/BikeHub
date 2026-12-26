# BikeHub

Full-stack motorcycle & scooter showroom web application built with **React + Vite + Tailwind CSS** and **Django REST Framework**.

## Features
- **36 Bikes & Scooters** across 7 categories (`Superbike`, `Sport`, `Street`, `Cruiser`, `Adventure`, `Scooter`, `Electric`) with search, category filter, and price/rating sorting
- **Cinematic Bike Overview (`/shop/:id`)** with wireframe intro reveal, interactive 3D tilt & specular glare viewer, animated SVG radial gauges (Top Speed & Power), floating spec callouts, and scroll-triggered performance showcase
- **Authentication:** Smooth sliding equal-split Sign In / Sign Up cards, persistent sessions, profile menu & logout
- **Saved Bikes & Cart:** Wishlist heart toggles, shopping cart with quantity stepper, INR totals, and order history
- **6-Digit OTP Checkout Verification:** Secure SHA-256 hashed OTP verification (5-minute expiry, 5-attempt limit) required before booking
- **Contact Form:** Showroom details and direct inquiry submission
- **Offline Fallback:** Works seamlessly with Django REST API when running, or falls back to `localStorage` automatically

## Tech Stack
- **Frontend:** React 19, Vite 8, Tailwind CSS 4, React Router 7, Google Fonts (`Rajdhani` + `Plus Jakarta Sans`)
- **Backend:** Python, Django 6, Django REST Framework, `django-cors-headers`, Token Auth, SQLite

## Getting Started

### Backend (Django API)
```bash
cd backend
python -m venv env
env\Scripts\activate
pip install -r requirements.txt
cd Backend
python manage.py migrate
python manage.py seed_bikes
python manage.py runserver 127.0.0.1:8000
```

### Frontend (React + Vite)
```bash
cd frontend/new_project
npm install
npm run dev
```
Open http://localhost:5173
