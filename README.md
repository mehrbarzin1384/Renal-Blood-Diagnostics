# Renal & Blood Diagnostics — Kidney Paired Exchange & Blood Bank System

> **Academic Project — Database Systems**  
> **Author:** Mehrbarzin Rostami (Student ID: `402405013`)  
> **Institution:** Shahid Bahonar University of Kerman — Faculty of Engineering, Department of Computer Engineering

**[English Documentation](#english-documentation) | [مستندات فارسی](#مستندات-فارسی)**

---

<a id="english-documentation"></a>
## English Documentation

### 1. Overview & Architectural Principle
This project is a full-stack clinical management platform combining two critical healthcare domains:
1. **Kidney Paired Exchange Network (Roth–Shapley Algorithm):** Discovers 2-way, 3-way, and 4-way compatible kidney exchange cycles among incompatible donor–recipient pairs **natively inside PostgreSQL 16** using Recursive Common Table Expressions (`WITH RECURSIVE`).
2. **FEFO Blood Bank Management:** Manages donors, donations, blood units, and transfusions using **First-Expired, First-Out (FEFO)** allocation with non-blocking row locks (`FOR UPDATE SKIP LOCKED`) and range-partitioned history tables.

**Core Principle — Database-First (Logic in DB):**  
All clinical invariants, compatibility matrices, audit logging, concurrency locking, and graph cycle matching live inside **PostgreSQL 16** (Triggers, Stored Procedures, Materialized Views, Window Functions, and Row-Level Security). The **FastAPI** backend acts as a lightweight async REST layer and JWT/RLS session controller.

---

### 2. Tech Stack
* **Database:** PostgreSQL 16 (`01_schema.sql` through `08_users.sql`)
  * 13+ tables including weak entities (`blood_unit`, `organ`), monthly range-partitioned `transfusion` table, reference compatibility tables (`blood_type_compat`, `hla_compat`), and `JSONB` `audit_log`.
  * 5 clinical & audit triggers (`56-day` donation interval check, expiry/status validation, ABO compatibility, automatic JSONB audit).
  * Stored procedures & functions (`sp_book_transfusion`, `fn_find_exchange_cycles`, `sp_materialize_top_cycles`, `sp_accept_cycle`).
  * Materialized & analytical views (`mv_blood_inventory`, `v_patient_waitlist`, `v_candidate_cycles`, `v_monthly_transfusion_stats`).
  * 4 Row-Level Security (RLS) policies isolating hospital records via `SET LOCAL app.role` and `app.hospital_id`.
* **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy 2.0 Core (Async), `asyncpg`, `psycopg`, Pydantic v2, JWT (`python-jose` + `bcrypt`), Pytest.
* **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS 3.4, Axios, Recharts, Lucide React.
  * **Clinical Light + Liquid Glass** UI with instant **Bilingual Support (`EN` LTR / `فارسی` RTL)**.
  * **Role-Based Access:** Full management workspace for `admin` (including clickable Patient Case Management & Workflow Guide), and strict personal status isolation (`/portal`) for `coordinator` / `patient` National ID logins.

---

### 3. Quick Start (Windows)

#### Option A: One-Click Launcher (`start_all.bat`)
Double-click `start_all.bat` in the project root (or run in CMD) to launch PostgreSQL 16, FastAPI (`:8000`), and Vite (`:5173`) in 3 separate CMD windows:
```cmd
cd /d "f:\data project"
start_all.bat
```

#### Option B: Manual CMD Execution
1. **Database (PostgreSQL 16 on port `5432`, DB: `kidney_blood`, User: `app`, Pass: `app_secret`):**
   ```cmd
   cd /d "f:\data project"
   start_database.bat
   ```
   *(First-time initialization if tables are not created yet:)*
   ```cmd
   cd /d "f:\data project\backend"
   python -c "from init_db import init_all; init_all(phase=2)"
   ```
2. **Backend (FastAPI):**
   ```cmd
   cd /d "f:\data project\backend"
   pip install -r requirements.txt
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
3. **Frontend (React + Vite):**
   ```cmd
   cd /d "f:\data project\frontend"
   npm install
   npm run dev
   ```

#### Option C: Docker Compose
```cmd
docker-compose up --build -d
```

---

### 4. Access URLs & Demo Accounts
* **Frontend UI:** `http://localhost:5173`
* **Backend Swagger Docs:** `http://127.0.0.1:8000/docs`
* **Admin Login:** `admin` / `admin123`
* **National ID Status Portal Demo:** `3000002001`

---

<a id="مستندات-فارسی"></a>
## مستندات فارسی

### ۱. معرفی و اصل معماری پروژه
این پروژه یک سامانه جامع بالینی برای مدیریت دو بخش حیاتی است:
1. **شبکه تبادل متقاطع کلیه (الگوریتم راث و شپلی):** کشف حلقه‌های ۲، ۳ و ۴ نفره تبادل کلیه بین زوج‌های ناسازگار **به‌صورت بومی داخل PostgreSQL 16** با استفاده از کوئری‌های بازگشتی (`WITH RECURSIVE`).
2. **مدیریت بانک خون بر اساس FEFO:** مدیریت اهداکنندگان، واحدهای خون و رزرو اتمیک و غیرمسدودکننده بر اساس اصل **First-Expired, First-Out** با قفل هوشمند `FOR UPDATE SKIP LOCKED` و جدول پارتیشن‌بندی‌شده‌ی ماهانه.

**اصل کلیدی — منطق در قلب پایگاه داده (Database-First):**  
تمامی اعتبارسنجی‌های پزشکی، ماتریس‌های سازگاری ABO و HLA، لاگ ممیزی، قفل‌گذاری هم‌زمان و الگوریتم گراف پیوند درون **PostgreSQL 16** پیاده‌سازی شده‌اند و لایه **FastAPI** نقش کنترلر سبک Async و مدیریت احراز هویت (JWT + RLS) را دارد.

---

### ۲. فناوری‌ها و ساختار لایه‌ها
* **پایگاه داده (`PostgreSQL 16` — `backend/sql/`):**
  * ساختار ۱۳+ جدول شامل موجودیت‌های ضعیف (`blood_unit`, `organ`)، پارتیشن‌بندی بازه‌ای ماهانه روی `transfusion`، جداول مرجع سازگاری و `audit_log` با `JSONB`.
  * ۵ تریگر بالینی و ممیزی (کنترل فاصله ۵۶ روزه اهدا، چک انقضا و موجودی خون، سازگاری گروه خونی و ثبت خودکار تغییرات).
  * رویه‌های ذخیره‌شده (`sp_book_transfusion`, `fn_find_exchange_cycles`, `sp_materialize_top_cycles`, `sp_accept_cycle`).
  * نماهای تحلیلی و متریالایزد ویو (`mv_blood_inventory`, `v_patient_waitlist`, `v_candidate_cycles`, `v_monthly_transfusion_stats`).
  * ۴ پالیسی **Row-Level Security (RLS)** برای جداسازی داده‌های هر بیمارستان.
* **بک‌اند (`Python` + `FastAPI`):** `SQLAlchemy 2.0 Core (Async)`, `asyncpg`, `psycopg`, `Pydantic v2`, `JWT (HS256)`, `bcrypt`, `Pytest`.
* **فرانت‌اند (`React 18` + `TypeScript` + `Vite 5`):** `Tailwind CSS`, `Axios`, `Recharts`, `Lucide React`.
  * طراحی **Clinical Light + Liquid Glass** همراه با سوئیچ آنی دو‌زبانه (**انگلیسی LTR / فارسی RTL**).
  * تفکیک کامل دسترسی: پنل کامل مدیریت و راهنمای مراحل برای `admin` و پورتال محدود وضعیت شخصی با **کد ملی** برای `coordinator` / `patient`.

---

### ۳. نحوه اجرای پروژه در ویندوز

#### روش سریع (فایل `start_all.bat`)
روی فایل `start_all.bat` دابل‌کلیک کنید تا دیتابیس، بک‌اند و فرانت‌اند همزمان در ۳ پنجره CMD اجرا شوند:
```cmd
cd /d "f:\data project"
start_all.bat
```

#### روش دستی در ۳ پنجره CMD
1. **دیتابیس (پورت `5432` | دیتابیس `kidney_blood` | کاربر `app` | رمز `app_secret`):**
   ```cmd
   cd /d "f:\data project"
   start_database.bat
   ```
2. **بک‌اند (پورت `8000`):**
   ```cmd
   cd /d "f:\data project\backend"
   pip install -r requirements.txt
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
3. **فرانت‌اند (پورت `5173`):**
   ```cmd
   cd /d "f:\data project\frontend"
   npm install
   npm run dev
   ```

---

### ۴. آدرس‌ها و حساب‌های ورود
* **رابط کاربری:** `http://localhost:5173`
* **مستندات API (Swagger):** `http://127.0.0.1:8000/docs`
* **ورود ادمین:** نام کاربری `admin` | رمز `admin123`
* **ورود دمو با کد ملی:** `3000002001`
