# AutoMarket 🚗

AutoMarket is a production-ready, full-stack online marketplace for buying and selling cars. It features a Django REST Framework backend, a MySQL database, and a React + Vite + TypeScript frontend styled with Tailwind CSS.

---

## 🚀 Key Features

*   **Secure JWT Authentication**: User registration, login, logout, and password resets.
*   **Car Listings**: Comprehensive CRUD operations, vehicle specification tags, and multi-image uploads.
*   **Intelligent Inventory Search**: Full-text keyword search and advanced sidebar filters (Make, Model, Year, Price, Mileage, Location, etc.).
*   **Personalized Favorites Dashboard**: Save and compare cars instantly.
*   **Admin Moderation Queue**: Approve or reject newly listed vehicles before public visibility.
*   **Interactive API Documentation**: OpenAPI/Swagger UI endpoints explorer built-in.

---

## 📁 Repository Structure

```text
automarket/ (Root)
├── backend/                  # Django 5 API application
│   ├── automarket/           # Core config settings, routing, WSGI/ASGI
│   ├── users/                # Auth context, Profiles, registration
│   ├── listings/             # Vehicle CRUD, Favorites, filters
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                 # React Vite TypeScript UI
│   ├── src/
│   │   ├── components/       # Sleek navbar, card, hero UI controls
│   │   ├── pages/            # Inventory, details, moderator dashboards
│   │   ├── context/          # JWT tokens persistence state
│   │   └── services/         # Axios interceptors configuration
│   ├── index.html
│   ├── tailwind.config.js
│   └── Dockerfile
└── docker-compose.yml        # Multi-container local orchestration
```

---

## 🛠️ Installation & Setup (Two Options)

### Option 1: Quick Local Start (No Docker Required, SQLite Fallback)

This project is pre-configured to fallback to SQLite if MySQL environment variables are not active, enabling instant local development.

#### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Generate database migrations and migrate:
   ```bash
   python manage.py makemigrations users listings
   python manage.py migrate
   ```
5. Create an admin/moderator user:
   ```bash
   python manage.py createsuperuser
   ```
6. Run the server:
   ```bash
   python manage.py runserver
   ```
   *The backend will boot up at `http://127.0.0.1:8000/`.*

#### 2. Frontend Setup
1. In a new terminal window, navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The client app will launch at `http://localhost:5173/`.*

---

### Option 2: Docker Compose Setup (Complete Stack with MySQL)

If you have Docker installed, you can spin up the entire production-like stack (MySQL + Django API + Nginx serving React) with a single command.

1. Ensure Docker is running.
2. In the root project directory, execute:
   ```bash
   docker-compose up --build
   ```
3. Docker Compose will automatically build the images, spin up the MySQL container, perform database migrations, and launch both servers.
4. **Access Links**:
   *   **Web App**: `http://localhost/`
   *   **Django REST API**: `http://localhost:8000/api/`
   *   **Swagger API Docs**: `http://localhost:8000/api/docs/`

---

## 🧪 Running Unit & Integration Tests

We have written comprehensive integration and unit tests for both authentication flows and listings CRUD.

To run the backend test suite:
1. Make sure you are inside the `backend/` directory with your virtual environment activated.
2. Run:
   ```bash
   python manage.py test
   ```

---

## 🏛️ Architectural Decisions

1.  **Custom User Model**: Built on `AbstractUser` using `email` as the primary username field to reflect modern SaaS authentication practices.
2.  **PyMySQL Fallback**: Configured at project startup to bypass native compiling hurdles for the MySQL driver on Windows environments without build tools.
3.  **Vite API Proxying**: Out of the box `/api/` and `/media/` proxying defined in Vite server configs to avoid complex relative paths during local development.
4.  **JWT Authentication**: Stateless token authorization via SimpleJWT. Access tokens have a 60-minute expiry; refresh tokens last 7 days and rotate upon request to prevent session leaks.
5.  **Multi-stage Docker Builds**: The frontend image builds assets inside Node-alpine and copies static production bundles to Nginx-alpine to ensure small, lightweight runtime sizes.
