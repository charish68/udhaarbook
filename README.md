\# UdhaarBook



\### Smart Credit Ledger for Small Businesses



UdhaarBook is a web-based credit ledger application designed to help small shop owners manage customer credit (udhaar), track outstanding balances, record payments, and generate polite payment reminders in multiple languages.



\*\*Live Application:\*\* https://udhaarbook.vercel.app



\*\*GitHub Repository:\*\* https://github.com/charish68/udhaarbook



\---



\## Features



\- \*\*Dashboard:\*\* View total outstanding credit, overdue amounts, customer count, and credit summaries.

\- \*\*Customer Management:\*\* Maintain customer records, phone numbers, outstanding balances, and advances.

\- \*\*Natural Language Credit Entry:\*\* Describe purchases in everyday language and review extracted transaction details before saving.

\- \*\*Payment Management:\*\* Record customer payments with automatic allocation to the oldest unpaid credit entries.

\- \*\*Advance Balance Tracking:\*\* Automatically record excess payments as customer advances.

\- \*\*Payment Reminders:\*\* Generate polite payment reminder messages.

\- \*\*Multilingual Reminders:\*\* Generate reminders in English, Hindi, and Telugu.

\- \*\*Overdue Tracking:\*\* Identify customers with overdue credit entries.

---



\## Technology Stack



\### Frontend

\- React

\- Vite

\- Tailwind CSS

\- React Router

\- Lucide React



\### Backend

\- Python

\- FastAPI

\- SQLAlchemy

\- Pydantic



\### Database

\- PostgreSQL (Production)

\- SQLite (Local Development)



\### Deployment

\- Vercel – Frontend Hosting

\- Render – Backend API and PostgreSQL Database



\---



\## Application Architecture



```text

&#x20;                 UdhaarBook

&#x20;                      |

&#x20;            React + Vite Frontend

&#x20;                   (Vercel)

&#x20;                      |

&#x20;                 REST API

&#x20;                      |

&#x20;               FastAPI Backend

&#x20;                   (Render)

&#x20;                      |

&#x20;               PostgreSQL DB

&#x20;                   (Render)

```
---



\## Project Structure



```text

udhaarbook/

│

├── backend/

│   ├── main.py

│   ├── database.py

│   ├── requirements.txt

│   ├── routers/

│   ├── models/

│   ├── schemas/

│   ├── services/

│   └── tests/

│

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   ├── pages/

│   │   └── services/

│   ├── package.json

│   └── vite.config.js

│

├── render.yaml

├── .gitignore

└── README.md

```



\## Production Links



| Component | URL |

|---|---|

| Live Application | https://udhaarbook.vercel.app |

| Backend API | https://udhaarbook-api.onrender.com |

| API Documentation | https://udhaarbook-api.onrender.com/docs |

| Health Check | https://udhaarbook-api.onrender.com/api/health |

| GitHub Repository | https://github.com/charish68/udhaarbook |

---



\## Local Installation and Setup



\### Prerequisites



\- Python 3.10 or above

\- Node.js and npm

\- Git



\### 1. Clone the Repository



```bash

git clone https://github.com/charish68/udhaarbook.git

cd udhaarbook

```



\### 2. Backend Setup



Navigate to the backend directory:



```bash

cd backend

```



Create a Python virtual environment:



```bash

python -m venv .venv

```



Activate the environment on Windows PowerShell:



```powershell

.\\.venv\\Scripts\\Activate.ps1

```



Install dependencies:



```bash

pip install -r requirements.txt

```



Start the backend server:



```bash

uvicorn main:app --reload --port 8001

```



Backend URL:



`http://127.0.0.1:8001`



API Documentation:



`http://127.0.0.1:8001/docs`



\### 3. Frontend Setup



Open another terminal and navigate to the frontend directory:



```bash

cd frontend

```



Install dependencies:



```bash

npm install

```



Create a `.env` file inside the frontend directory:



```env

VITE\_API\_BASE\_URL=http://127.0.0.1:8001/api

```



Start the frontend:



```bash

npm run dev

```



Open the local URL displayed by Vite in your browser.

---



\## Production Deployment



UdhaarBook is deployed using the following services:



| Component | Platform |

|---|---|

| Frontend | Vercel |

| Backend API | Render |

| Database | Render PostgreSQL |



The frontend communicates with the FastAPI backend through REST APIs. PostgreSQL stores the hosted application data.



\## Demo Information



The deployed application includes sample customer records for demonstration.



The demo shop uses a shared demo identifier. Do not enter real customer information or sensitive financial data.



\## Future Enhancements



\- Secure shop-owner authentication and shop-specific access.

\- WhatsApp payment reminder integration.

\- Transaction history and downloadable reports.

\- Improved natural-language transaction understanding.

\- Enhanced analytics and business insights.

\- Production-grade security and audit logging.



\## Disclaimer



UdhaarBook is a demonstration project. It is not a banking or payment-processing application. Payment entries represent records maintained by the shop owner and do not independently verify actual money transfers.



\---



\## Hackathon



\*\*Built for the TechArenaX Vibe Coding Challenge – Season 01.\*\*

