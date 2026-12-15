# Tender and Quotation Assessment System

## Abstract

The Tender and Quotation Assessment System is developed using Python and FastAPI to simplify and automate the tendering and quotation management process. The system provides a centralized platform for admin to create, publish, and manage tenders, while registered vendors can view available tenders and submit their quotations within the specified deadlines.

It maintains structured records of users, vendors, tenders, quotations, and evaluations using PostgreSQL and SQLAlchemy ORM. The system incorporates JWT-based authentication and role-based authorization to ensure secure access to functionalities. Alembic is used for database schema migration, while logging and middleware provide request monitoring and error tracking.


The application also includes automated testing using Pytest to validate business logic, database operations, and API endpoints.

## Main Features 

- User registration and login.
- JWT-based authentication with access and refresh tokens.
- Role-based access for administrators and vendors.
- Vendor registration as user with company profile details.
- Tender creation and management.
- Tender search, filtering and pagination.
- Quotation submission by registered vendors.
- PDF document upload with file validation.
- Quotation evaluation based on eligibility and vendor details.
- Evaluation decisions: approve, reject and pending.
- Tender sanction management.
- Sanctioned quotation and tender details retrieval.
- Report generation for tender and quotation information.
- Email notification send to admin on quotation submission and to winning mail send to vendor on successful sanction.
- Custom exception handling.
- Request logging and monitoring.
- Request ID and processing-time tracking.
- Database health check.
- Unit, integration and API testing using Pytest.


## Folder Structure

```text
 Tender and Quotation Assessment System
├
│   
|    
├───alembic
│   ├───versions
|   ├── env.py
│   └── script.py.mako
|
|
├───app
│   ├───api
│   │   ├───dependencies/
|   |   |   ├───auth_dependency.py
│   │   │   ├───database.py
│   │   │   ├───service_dependencies.py
│   │   │  
│   │   └───routers/
|   |       ├─── auth_router.py
│   │       ├─── evaluation_router.py
│   │       ├─── health_router.py
│   │       ├─── quotation_router.py
│   │       ├─── report_router.py
│   │       ├─── sanction_router.py
│   │       ├─── tender_router.py
│   │     
│   ├───core/
│   |   ├─── config.py
│   │   ├─── logging_config.py
│   │   ├─── security.py  
│   │   ├───exceptions
│   │       ├─── exception.py
│   │       ├─── exception_handler.py
│   │    
│   │   
│   ├───database/
│   │   ├─── base.py
│   │   ├─── database.py
│   │ 
│   ├───middleware/
|   |   ├─── observability.py
│   │   
│   ├───models/
│   │   ├── evaluation_model.py
│   │   ├── quotation_model.py
│   │   ├── refresh_token_model.py
│   │   ├── sanction_model.py
│   │   ├── tender_model.py
│   │   ├── user_model.py
│   │   ├── vendor_model.py
│   │   
│   ├───repositories
│   │   ├───implementations/
|   |   |   evaluation_repository.py
│   │   │   ├─── quotation_repository.py
│   │   │   ├─── report_repository.py
│   │   │   ├─── sanction_repository.py
│   │   │   ├─── tender_repository.py
│   │   │   ├─── user_repository.py
│   │   │  
│   │   └───interfaces/
│   │       ├─── evaluation_repository_interface.py
│   │       ├─── quotation_repository_interface.py
│   │       ├─── report_repository_interface.py
│   │       ├─── sanction_repository_interface.py
│   │       ├─── tender_repository_interface.py
│   │       ├─── user_interface.py
│   │       
│   ├───schemas/
│   │   ├─── evaluation_schema.py
│   │   ├─── quotation_schema.py
│   │   ├─── sanction_schema.py
│   │   ├─── tender_schema.py
│   │   ├─── user_schema.py
│   │   ├─── vendor_schema.py
│   │  
│   ├───scripts/
|   |   ├─── create_admin.py
|   |   
│   ├───services/
│   │   ├─── auth_service.py
│   │   ├─── evaluation_service.py
│   │   ├─── quotation_service.py
│   │   ├─── report_service.py
│   │   ├─── sanction_service.py
│   │   ├─── tender_service.py
|   | 
│   ├───utilities/
│   │   ├─── email_service.py
│   │   ├─── file_storage.py
|   |
|   └─ main.py
|
├───logs
|   ├───application.log
|   
├───tests
│   ├───api/
|   |
│   ├───integration/
|   |
│   ├───unit/
|   
├── uploads
|   └───quotations/
├── .env.example
├── .gitignore
├── alembic.ini
├── pyproject.toml
├── requirements.txt
└── README.md
```

## Folder and File Descriptions

| Folder / File | Description |
|---|---|
| `app/` | Contains the application source code. |
| `app/main.py` | Creates the FastAPI application, registers middleware, exception handling and routers, and manages application startup and shutdown. |
| `app/api/routers/` | Contains API endpoints for authentication, vendors, tenders, quotations, evaluations, sanctions, reports and health checks. |
| `app/api/dependencies/` | Contains database and authentication dependencies. |
| `app/core/` | Contains application configuration, security, custom exceptions and logging configuration. |
| `app/database/` | Handles database connections and SQLAlchemy model metadata. |
| `app/middleware/` | Contains request logging and observability middleware. |
| `app/models/` | Defines database tables and relationships using SQLAlchemy ORM. |
| `app/repositories/interfaces/` | Defines repository interfaces. |
| `app/repositories/implementations/` | Contains database operation implementations. |
| `app/schemas/` | Defines request and response schemas using Pydantic. |
| `app/services/` | Contains application business logic. |
| `alembic/` | Contains database migration files. |
| `tests/unit/` | Contains unit tests for business logic. |
| `tests/integration/` | Contains integration tests for application components and database operations. |
| `tests/api/` | Contains API endpoint tests. |
| `tests/conftest.py` | Contains shared Pytest fixtures. |
| `logs/` | Stores application and error logs. |
| `.env` | Contains environment-specific configuration values. |
| `alembic.ini` | Contains Alembic configuration. |
| `requirements.txt` | Lists project dependencies. |
| `README.md` | Contains project documentation. |


## Application Architecture

The application follows a layered architecture.

- **Router Layer:** Handles incoming API requests and responses.
- **Schema Layer:** Validates request data and structures response data using Pydantic.
- **Service Layer:** Handles application business logic and validations.
- **Repository Layer:** Handles database operations through repository interfaces and implementations.
- **Model Layer:** Defines database tables, columns, constraints and relationships using SQLAlchemy.
- **Database Layer:** Manages database connections and sessions.

## Database Tables

The application uses PostgreSQL with SQLAlchemy ORM.

| Table Name | Primary Key | Description |
|---|---|---|
| `users` | `id` | Stores user login details, email, password hash and role. |
| `vendors` | `id` | Stores registered vendor and company information. |
| `tenders` | `id` | Stores tender details, eligibility criteria, estimated cost, deadlines and status. |
| `quotations` | `id` | Stores vendor quotations, quoted amounts, proposals and uploaded document information. |
| `evaluations` | `id` | Stores quotation evaluation scores, decisions and evaluation dates. |
| `sanctions` | `id` | Stores sanctioned quotation details, tender references, sanctioned amounts and dates. |
| `refresh_tokens` | `id` | Stores refresh token information for authentication. |


### Stored Procedure and Trigger
 
- **Stored Procedure:** `close_expired_tenders` is used to close the tender after the end date.
- **Trigger:** ` trg_reject_other_quotations` used to trigger the other quotation to reject status after the sanction.

## Application Workflow

1. Administartor logs in and creates the tenders.
2. Vendor register and provides the company details.
3. Vendors log in and view available tenders.
4. Vendors submit quotations with their proposed amount, proposal and supporting PDF document.
5. The administrator reviews and evaluates submitted quotations.
6. Evaluation scores and decisions are recorded.
7. The administrator sanctions an eligible quotation.
8. Sanction details are stored in the database.
9. The email is sent to the sanctioned company mail id.
10. Administrators can retrieve tender, quotation, evaluation and sanction reports.


## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Programming language |
| FastAPI | REST API development |
| PostgreSQL | Relational database |
| SQLAlchemy | ORM and database operations |
| Alembic | Database migrations |
| Pydantic | Request and response validation |
| JWT | Authentication and token management |
| Pytest | Unit and integration testing |
| HTTPX | API testing |
| Uvicorn | ASGI application server |
| Ruff | Code linting and formatting |



## Prerequisites

Install the following before running the application:

- Python 3.14 or a compatible supported version.
- PostgreSQL.
- Git.


## Setup and Installation

### 1. Clone the repository

```powershell
git clone <https://github.com/Devasree-k/Tender_and_Quotation_Assessment_System.git>

cd Tender_and_Quotation_Assessment_System
```

### 2. Create and activate a virtual environment

```powershell
python -m venv .venv

.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```powershell
python -m pip install --upgrade pip

pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the project root and configure the required database and authentication settings.

Update the values according to your local PostgreSQL configuration.

### 5. Prepare the PostgreSQL database

Create a PostgreSQL database and configure its connection details in `.env`.

Run the Alembic migrations:

```powershell
alembic upgrade head
```

### 6. Start the application

```powershell
uvicorn app.main:app --reload
```

The application will run at:

`http://127.0.0.1:8000`


## Database Migration with Alembic

Alembic is used to manage database schema changes.

### Create a new migration

After changing the SQLAlchemy models:

```powershell
alembic revision --autogenerate -m "description_of_change"
```

### Apply all migrations

```powershell
alembic upgrade head
```

### Check the current migration

```powershell
alembic current
```

### View migration history

```powershell
alembic history
```

### Roll back the latest migration

```powershell
alembic downgrade -1
```

### Roll back to a specific revision

```powershell
alembic downgrade <revision_id>
```



## Running Tests

Pytest is used to test application functionality.

Run all tests from the project root:

```powershell
python -m pytest -v
```

Run unit tests:

```powershell
python -m pytest tests/unit -v
```

Run integration tests:

```powershell
python -m pytest tests/integration -v
```

Run API tests:

```powershell
python -m pytest tests/api -v
```

The tests cover business logic, database operations, authentication, authorization and API endpoints.

## Code Quality

Ruff is used for code linting and formatting.

Check code using Ruff:

```powershell
ruff check .
```

Format the project:

```powershell
ruff format .
```


## API documentation

FastAPI provides Swagger UI for testing and exploring the API endpoints.

Swagger UI:
`http://127.0.0.1:8000/docs`


## Authorization

Protected endpoints require a valid JWT access token.

1. Register or log in using the authentication API.
2. Copy the returned `access_token`.
3. Open Swagger UI.
4. Click **Authorize**.
5. Enter the access token.
6. Click Authorize.

### User Roles

- **Admin:** Can manage tenders, review quotations, evaluate submissions, manage sanctions and access reports.
- **Vendor:** Can manage vendor-related information, view available tenders and submit quotations.

## 1. Authentication APIs

Base URL: `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Registers a new vendor. |
| POST | `/login` | Authenticates a user and generates tokens. |
| POST | `/refresh` | Generates a new access token using a refresh token. |
| POST | `/logout` | Logs out the authenticated user. |
| GET | `/get my profile` | Retrieves the logged-in user's information. |

## 2. Tender APIs

Base URL: `/api/tenders`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/Create Tender` | Creates a new tender. |
| GET | `/List Tender` | Retrieves tenders with search, filters and pagination. |
| GET | `/List open Tender` | Retrives only the opened tender with pagination. |
| GET | `/{tender_id}` | Retrieves a tender by ID. |
| PUT | `/{tender_id}` | To update by tender ID. |
| PATCH | `/{tender_id}` | Updates tender information. |
| DELETE | `/{tender_id}` | Deletes a tender. |

Tender management operations are available to administrators, while vendors can retrieve available tenders.

## 3. Quotation APIs

Base URL: `/api/quotations`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Submits a quotation. |
| GET | `/` | Retrieves quotations. |
| GET | `/get my quotation` | Get the current user Quotation. |
| GET | `/{quotation_id}` | Retrieves a quotation by ID. |
| PATCH | `/{quotation_id}` | Withdraw Quotation. |

Vendors submit quotations against available tenders with the quoted amount, proposal and supporting PDF document.

## 4. Evaluation APIs

Base URL: `/api/evaluations`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/{quotation_id}` | Creates an evaluation for a quotation. |
| GET | `/` | Retrieves all evaluations. |
| GET | `/{quotation_id}` | Get by quotation ID. |
| GET | `/{evaluation_id}` | Retrieves an evaluation by ID. |
| GET | `/{tender_id}` | Get approved quotations by tender ID.|


Evaluations contain scores, decisions and evaluation dates. Administrators review quotation details and vendor eligibility before making evaluation decisions.

## 5. Sanction APIs

Base URL: `/api/sanctions`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Creates a sanction for an approved quotation. |
| GET | `/` | Retrieves sanction records. |
| GET | `/` | To get sanction detail based on tender ID. |
| GET | `/{sanction_id}` | Retrieves sanction information by ID. |

Sanction records contain the selected quotation, associated tender, sanctioned amount and sanction date.

## 6. Report APIs

Base URL: `/api/reports`

Provides report information related to tender assessment operations.

Reports include information about tenders, quotations, evaluations and sanctions.

These reports help administrators review tender and quotation assessment activities.

## 7. Health Check API

Base URL: `/api/health`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Checks application and database health. |

The health check endpoint verifies whether the application and PostgreSQL database are functioning correctly.

## 8. Home API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Checks whether the API application is running. |

## Logging and Monitoring

The application uses Python logging to record application activities and errors.

Observability middleware is implemented to monitor incoming API requests.

The middleware tracks:

- HTTP request method.
- Request URL.
- Response status code.
- Request ID.
- Request processing time.

The response includes:

- `X-Request-ID`
- `X-Process-Time-ms`

Application startup and shutdown operations are managed using FastAPI lifespan.

## Exception Handling

Custom exceptions are implemented to handle application-specific errors.

The application handles situations such as:

- Resource not found.
- Duplicate records.
- Invalid input.
- Unauthorized access.
- Forbidden operations.
- Invalid or expired tokens.
- Database-related errors.
- Invalid uploaded PDF documents.



## Frontend

The frontend of the Tender and Quotation Assessment System is developed using HTML, CSS, Bootstrap 5, JavaScript and jQuery. It provides a user-friendly interface for administrators and vendors to manage tenders and quotations.

The frontend communicates with the FastAPI backend through REST APIs.

### Frontend Features

- User registration and login.
- Separate admin and vendor dashboards.
- Tender creation and management.
- Tender listing and filtering.
- Quotation submission with PDF upload.
- Quotation and evaluation management.
- Sanction management.
- Dashboard reports.
- Form validation and user notifications.
- Role-based dashboard navigation.

### Frontend Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Page styling |
| Bootstrap 5 | Responsive UI components |
| JavaScript | Frontend functionality |
| jQuery | DOM manipulation and event handling |
| Fetch API | Backend API communication |
| SweetAlert2 | Alerts and confirmation messages |
| Bootstrap Icons | UI icons |

### Frontend Folder Structure

```text
frontend/
│
├── index.html
├── readme.md
│
├── pages/
│   ├── admin_dashboard.html
│   ├── login.html
│   ├── register.html
│   └── vendor_dashboard.html
│
├── scripts/
│   ├── admin_dashboard.js
│   ├── common.js
│   ├── login.js
│   ├── register.js
│   ├── vendor_dashboard.js
│   │
│   └── api/
│       ├── admin_api.js
│       ├── api.js
│       ├── auth_api.js
│       └── vendor_api.js
│
└── styles/
    ├── admin_dashboard.css
    ├── index.css
    ├── login.css
    ├── register.css
    └── vendor_dashboard.css
```

### Frontend Folder and File Descriptions

| Folder / File | Description |
|---|---|
| `index.html` | Main landing page of the application. |
| `pages/` | Contains the HTML pages. |
| `admin_dashboard.html` | Admin dashboard interface. |
| `login.html` | User login page. |
| `register.html` | Vendor registration page. |
| `vendor_dashboard.html` | Vendor dashboard interface. |
| `scripts/` | Contains frontend JavaScript files. |
| `admin_dashboard.js` | Handles admin dashboard operations. |
| `vendor_dashboard.js` | Handles vendor dashboard operations. |
| `login.js` | Handles login and authentication. |
| `register.js` | Handles vendor registration and form validation. |
| `common.js` | Contains shared frontend functionality. |
| `scripts/api/` | Contains API communication modules. |
| `api.js` | Defines the backend API base URL. |
| `auth_api.js` | Handles authentication API requests. |
| `admin_api.js` | Handles administrator-related API requests. |
| `vendor_api.js` | Handles vendor-related API requests. |
| `styles/` | Contains CSS files for styling frontend pages. |
| `index.css` | Styles the landing page. |
| `login.css` | Styles the login page. |
| `register.css` | Styles the registration page. |
| `admin_dashboard.css` | Styles the admin dashboard. |
| `vendor_dashboard.css` | Styles the vendor dashboard. |

### Frontend and Backend Integration

- The frontend communicates with FastAPI using the Fetch API.
- The backend API URL is configured in `scripts/api/api.js`.
- Separate API modules handle authentication, admin and vendor operations.
- JWT access tokens are stored in browser local storage.
- Protected requests include the access token in the Authorization header.
- CORS middleware allows communication between the frontend and backend.
- Users are redirected to their respective dashboards based on their roles.

### Running the Frontend

**1. Start the Backend**

Navigate to the backend directory, activate the virtual environment and run:

```powershell
uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

**2. Configure the API URL**

Open `frontend/scripts/api/api.js` and configure:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000";
```

**3. Start the Frontend**

- Open the frontend folder in Visual Studio Code.
- Open `index.html`.
- Right-click and select **Open with Live Server**.

The frontend will open at an address similar to:

`http://127.0.0.1:5501/index.html`

**4. Access the Application**

- Register as a vendor or log in using an existing account.
- Administrators are redirected to the admin dashboard.
- Vendors are redirected to the vendor dashboard.

Both the frontend and backend must be running to use the application.


# Vendor Registration Module – Tender Manager

## 1. Overview

The Vendor Registration module allows new vendors to create an account in the Tender & Quotation Assessment System.

It collects account information and company details, validates the entered data, and sends the registration request to the FastAPI backend.

The module provides individual field validation and live validation to help users identify and correct errors before submitting the registration form.

## 2. Technologies Used

- HTML5 – Registration form structure.
- CSS3 – Styling and responsive layout.
- Bootstrap 5 – Form components and responsive design.
- JavaScript – Registration logic and validation.
- jQuery – DOM manipulation and event handling.
- Fetch API – Communication with the backend.
- SweetAlert2 – Success and error notifications.
- FastAPI – Backend registration endpoint.
- PostgreSQL – Database for storing vendor and user information.

## 3. Registration Form Fields

### Account Details

| Field | Description |
|---|---|
| Username | Vendor login username |
| Email Address | Vendor email address |
| Password | Account password |
| Confirm Password | Confirms the entered password |

### Company Details

| Field | Description |
|---|---|
| Company Name | Registered company name |
| Owner Name | Company owner's name |
| Company Phone | 10-digit company contact number |
| Registration ID | Company registration identification |
| Company Experience | Number of years of experience |
| Company Category | Startup, Medium-sized (SME), or Large Corporation |
| PRO Name | Public Relations Officer's name |
| PRO Phone | 10-digit PRO contact number |
| Company Address | Registered company address |

## 4. Validation Features

The registration form supports the following validation features:

- Required field validation.
- Username minimum length validation.
- Email format validation.
- Password minimum length validation.
- Password and confirm password matching.
- Company phone number validation.
- PRO phone number validation.
- Company experience validation.
- Company category selection validation.
- Company address validation.

### Live Validation

Fields are validated when users enter or modify their values.

- Invalid values display an error message.
- Correcting an invalid value updates its validation status.
- Password confirmation is checked against the password field.
- Users receive feedback without waiting until the entire form is submitted.

### Submit Validation

When the user clicks **Create Account**:

1. All registration fields are checked.
2. Invalid fields display their corresponding error messages.
3. Registration is stopped if validation fails.
4. If all fields are valid, the registration request is sent to the backend.
5. The submit button is temporarily disabled to prevent repeated submissions.

## 5. Registration Workflow

1. The vendor opens the registration page.
2. The vendor enters account details.
3. The vendor enters company details.
4. Each field is validated individually.
5. The vendor submits the registration form.
6. The frontend prepares the registration data as a JSON object.
7. The `AuthApi` class sends a POST request to the backend.
8. FastAPI processes the registration request.
9. If registration succeeds, a success notification is displayed.
10. The vendor is redirected to the login page.

## 6. API Integration

The registration module uses the following backend endpoint:

**Endpoint:** `POST /api/auth/register`

**Request Content-Type:** `application/json`

### Request Body Structure

```json
{
    "user": {
        "username": "vendor123",
        "email": "vendor@example.com",
        "hash_password": "Password123"
    },
    "vendor": {
        "company_name": "ABC Technologies",
        "owner_name": "John",
        "company_phone": "9876543210",
        "pro_name": "David",
        "pro_phone": "9876543211",
        "registration_id": "REG12345",
        "company_experience": 5,
        "company_category": "startup",
        "company_address": "Coimbatore, Tamil Nadu"
    }
}
```

The request is sent using JavaScript's Fetch API and JSON.stringify().

## 7. Project File Structure

```text
frontend/
│
├── pages/
│   ├── register.html
│   └── login.html
│
├── styles/
│   └── register.css
│
└── scripts/
    ├── register.js
    │
    └── api/
        ├── api.js
        └── auth_api.js
```

### File Responsibilities

| File | Responsibility |
|---|---|
| register.html | Registration form structure |
| register.css | Registration page styling |
| register.js | Form submission and field validation |
| api.js | Stores the backend base URL |
| auth_api.js | Handles registration and authentication API requests |

## 8. How to Run

### Prerequisites

- Python and FastAPI backend configured.
- PostgreSQL database running.
- Frontend project available locally.
- A modern web browser.

### Step 1: Start the Backend

Run the FastAPI application:

```bash
uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### Step 2: Configure the API Base URL

In `scripts/api/api.js`, configure:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000";
```

### Step 3: Open the Frontend

Open `register.html` using Live Server or another local development server.

### Step 4: Register a Vendor

- Enter all required account details.
- Enter company information.
- Correct any validation errors.
- Click **Create Account**.
- After successful registration, proceed to the login page.

## 9. Error Handling

The module handles the following situations:

- Password mismatch.
- Invalid input values.
- Missing required fields.
- Backend validation errors.
- Duplicate username, email, or registration ID.
- Registration API failures.
- Network or server errors.

Error notifications are displayed using SweetAlert2.

## 10. Expected Result

After successful registration:

- The vendor account is created in the backend.
- User and vendor information are stored in the database.
- A success notification is displayed.
- The vendor is redirected to the login page.

## 11. Future Improvements

- Email verification during registration.
- Stronger password complexity validation.
- Checking username and email availability before submission.
- More detailed phone number validation.
- Password visibility toggle.
- Improved accessibility and validation feedback.

---

**Project:** Tender & Quotation Assessment System  
**Module:** Vendor Registration  
**Frontend:** HTML, CSS, Bootstrap, JavaScript, jQuery  
**Backend:** FastAPI  
**Database:** PostgreSQL