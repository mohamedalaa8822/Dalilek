# Real Estate Platform

A Flask-based real estate platform featuring an interactive map (Leaflet) and an admin dashboard for property management.

## Features
- Interactive map viewer for properties.
- Property submission with local image uploads.
- Admin dashboard for approval/rejection of listings.
- User authentication (Login/Signup).

## Local Setup

### 1. Prerequisites
- Python 3.8+
- SQLite (included with Python)

### 2. Installation
Clone the repository and install dependencies:
```bash
pip install -r requirements.txt
```

### 3. Configuration
Copy the `.env.example` to `.env` and customize it if needed:
```bash
cp .env.example .env
```
Default configuration uses a local SQLite database and `static/uploads` for media.

### 4. Database Initialization
Run the reset script to create tables and seed initial data:
```bash
python reset_db.py
```
This creates an admin user you can change to what you need on reset_db.py:
- **Email**: `admin@example.com`
- **Password**: `admin123`

### 5. Running the Application
Start the Flask development server:
```bash
python app.py
```
The app will be available at `http://localhost:5000`.

## Directory Structure
- `app.py`: Main application logic and routes.
- `models.py`: Database models (User, Property, PropertyImage).
- `templates/`: Jinja2 templates for the frontend.
- `static/uploads/`: Directory where property images are stored.
- `reset_db.py`: Utility script to reset and seed the database.
