# TLA 4 – Full CRUD Web Application

**Course:** CC013.23 – Web Applications Development 2  
**Project:** Full CRUD using Laravel, React, and MySQL  
**Repository:** [webdev2_tla4](https://github.com/kcaban250000002895-lgtm/webdev2_tla4)

---

## 1. Project Overview

This project implements a three-tier web application using:

- **Frontend:** React 19 and Vite
- **Backend:** Laravel 13 and PHP
- **Database:** MySQL 8 through Laragon
- **HTTP Client:** Axios

The application demonstrates the Create, Read, Update, and Delete (CRUD) operations for products.

### Application Architecture

```text
React Frontend (Port 5173)
        |
        | HTTP Requests / JSON
        v
Laravel REST API (Port 8000)
        |
        | Eloquent ORM / SQL
        v
MySQL Database (Port 3306)
        |
        v
webdev2_app
```

React communicates with Laravel through HTTP requests. Laravel handles validation, database operations, and JSON responses. React does not connect directly to MySQL.

---

## 2. Requirements

Install the following software before running the project:

| Software | Requirement |
|---|---|
| Git | For cloning the repository |
| Laragon | MySQL database server |
| PHP | 8.3 or higher, compatible with Composer dependencies |
| Composer | PHP dependency manager |
| Node.js and npm | For React and Vite |
| MySQL Workbench (optional) | For viewing database records |
| VS Code (recommended) | Code editor |

Verify your installations:

```powershell
git --version
php -v
composer --version
node -v
npm -v
```

Make sure PHP has the `pdo_mysql` extension enabled.

---

## 3. Clone the Repository

Open PowerShell or the VS Code terminal.

Navigate to the folder where you want to store the project:

```powershell
cd G:\Projects
```

Clone the repository:

```powershell
git clone https://github.com/kcaban250000002895-lgtm/webdev2_tla4.git
```

Enter the project folder:

```powershell
cd webdev2_tla4
```

The project structure is:

```text
webdev2_tla4/
│
├── backend/
│   ├── app/
│   ├── database/
│   ├── routes/
│   ├── tests/
│   ├── composer.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── TLA_4_Group_Full_CRUD.md
```

---

## 4. Start Laragon and MySQL

1. Open Laragon.
2. Click **Start All**.
3. Confirm that MySQL is running.
4. Open MySQL Workbench or another MySQL management tool.

Create a database named:

```sql
CREATE DATABASE webdev2_app;
```

Use the following local database configuration:

| Setting | Value |
|---|---|
| Host | 127.0.0.1 |
| Port | 3306 |
| Database | webdev2_app |
| Username | root |
| Password | Leave blank if using the default Laragon configuration |

**Important:** Use your own local MySQL credentials if they are different. Do not modify or delete unrelated databases.

---

## 5. Configure the Laravel Backend

Open a new terminal in the project root.

Enter the backend folder:

```powershell
cd backend
```

### Install PHP dependencies

```powershell
composer install
```

### Create the environment file

```powershell
Copy-Item .env.example .env
```

Open `backend/.env` and verify the following settings:

```env
APP_NAME="WebDev2 API"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=webdev2_app
DB_USERNAME=root
DB_PASSWORD=
```

If your MySQL password is different, update `DB_PASSWORD`.

### Generate the application key

```powershell
php artisan key:generate
```

### Run database migrations and seeders

For a **new, empty `webdev2_app` database**:

```powershell
php artisan migrate --seed
```

This creates the required database tables and inserts the initial categories and sample products.

**Important:** Only run this initial setup against a fresh local database. If you already have project data, do not reset or recreate the database. Never run `migrate:fresh`, `migrate:refresh`, or commands that drop existing tables just to get the project running.

### Verify the API routes

```powershell
php artisan route:list --path=api
```

### Run backend tests

```powershell
php artisan test
```

### Start the Laravel API server

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

Keep this terminal open.

The backend should be available at:

**http://127.0.0.1:8000**

---

## 6. Configure and Run the React Frontend

Open a **second terminal** in VS Code.

From the project root, enter:

```powershell
cd frontend
```

Install the frontend dependencies:

```powershell
npm install
```

If installation fails because of a missing machine-specific `google-antigravity` local file dependency in `package.json`, remove that unused dependency from the frontend package manifest and regenerate the lockfile before installing. Do not commit a dependency that points to a file on only one developer's computer.

Start the React development server:

```powershell
npm run dev
```

The frontend should be available at:

**http://127.0.0.1:5173**

Keep this terminal open too.

---

## 7. Open and Test the Application

Once both servers are running, open:

**http://127.0.0.1:5173**

The application includes:

- Live Product Vault
- Product creation form
- Product listing
- LifecycleTracer for HTTP request and response monitoring
- Architecture Simulator

The React frontend communicates with the Laravel API at:

```text
http://127.0.0.1:8000/api
```

The API base URL can be overridden using `VITE_API_BASE_URL`.

### CRUD API Endpoints

| Method | Endpoint | Description | Expected Response |
|---|---|---|---|
| GET | `/api/products` | Retrieve all products | 200 OK |
| POST | `/api/products` | Create a product | 201 Created |
| PUT | `/api/products/{id}` | Update a product | 200 OK / 422 |
| DELETE | `/api/products/{id}` | Delete a product | 200 OK |
| GET | `/api/categories` | Retrieve categories | 200 OK |

### Product Validation Rules

| Field | Validation |
|---|---|
| category_id | Required and must exist in categories |
| name | Required, string, 3–120 characters |
| price | Required, numeric, minimum 0 |
| stock | Required, integer, minimum 0 |

Invalid input should return:

```text
422 Unprocessable Entity
```

---

## 8. Verify Database Changes

Open MySQL Workbench and connect to your local MySQL server.

Select the database:

```sql
USE webdev2_app;
```

View the categories:

```sql
SELECT * FROM categories;
```

View the products:

```sql
SELECT * FROM products;
```

View products together with their category names:

```sql
SELECT
    products.id,
    products.name,
    products.price,
    products.stock,
    categories.name AS category
FROM products
LEFT JOIN categories
    ON products.category_id = categories.id;
```

After creating, updating, or deleting a product, execute the query again to verify that the changes were saved in MySQL.

---

## 9. Git Workflow for Group Members

Before modifying files, synchronize your local repository:

```powershell
git pull origin main
```

Create a separate branch for your assigned task:

```powershell
git checkout -b feature/your-task
```

After making changes:

```powershell
git status
git add .
git commit -m "Describe your changes"
git push -u origin feature/your-task
```

Coordinate with the group before merging changes into `main`.

### Git Hygiene

Never commit the following:

- `.env`
- `vendor/`
- `node_modules/`
- Database passwords
- API secrets
- Personal information

Check that sensitive and generated files are not tracked:

```powershell
git ls-files backend/.env backend/vendor frontend/node_modules
```

The command should return no tracked files.

---

## 10. Common Problems and Solutions

### A. MySQL Connection Error

Check that:

- Laragon is running.
- MySQL is started.
- The database `webdev2_app` exists.
- The credentials in `backend/.env` are correct.
- PHP's `pdo_mysql` extension is enabled.

After changing `.env`, run:

```powershell
php artisan config:clear
```

### B. Frontend Cannot Connect to Laravel

Confirm that the backend server is running at:

```text
http://127.0.0.1:8000
```

Also check that the frontend uses:

```text
http://127.0.0.1:8000/api
```

### C. Composer Dependencies Are Missing

Run inside `backend`:

```powershell
composer install
```

### D. Frontend Dependencies Are Missing

Run inside `frontend`:

```powershell
npm install
```

If the machine-specific dependency issue described in Section 6 appears, correct the package manifest first.

### E. Configuration Changes Are Not Applied

Run inside `backend`:

```powershell
php artisan optimize:clear
```

---

## 11. Important Notes

- Each group member should use their own local `.env` file.
- Do not upload database passwords or other private credentials.
- Do not run destructive migration commands against databases containing existing work.
- Verify Create, Update, and Delete operations after refreshing the page.
- Confirm that database changes persist in MySQL.
- Retain the original author's attribution and follow the educational, non-commercial use notice included in the starter application.

---

## 12. Credits and Attribution

This project is based on the CC013.23 Full-Stack Template Repository created by **Sir Joshua M. Cister**.

Original repository:  
https://github.com/jcister/cc013-23-fullstack-template

The template and accompanying learning materials are independent supplemental learning resources for classroom instruction. Please retain the original author's attribution and respect the original educational-use notice.

---

**TLA 4 – Full CRUD Web Application**  
CC013.23 – Web Applications Development 2
