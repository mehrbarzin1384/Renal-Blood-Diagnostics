"""
Database Initialization Script for Kidney Exchange & Blood Bank Management System
Mehrbarzin Rostami | 402405013
Shahid Bahonar University of Kerman
"""
import os
import psycopg
from pathlib import Path

DB_HOST = os.getenv("PGHOST", "localhost")
DB_PORT = int(os.getenv("PGPORT", 5432))
DB_USER = os.getenv("PGUSER", "app")
DB_PASSWORD = os.getenv("PGPASSWORD", "app_secret")
TARGET_DB = os.getenv("PGDATABASE", "kidney_blood")

BASE_DIR = Path(__file__).resolve().parent
SQL_DIR = BASE_DIR / "sql"

def ensure_database_exists():
    print(f"Connecting to postgres maintenance db at {DB_HOST}:{DB_PORT} as {DB_USER}...")
    conn = psycopg.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        dbname="postgres",
        autocommit=True
    )
    with conn.cursor() as cur:
        cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (TARGET_DB,))
        if not cur.fetchone():
            cur.execute(f'CREATE DATABASE "{TARGET_DB}" OWNER "{DB_USER}"')
            print(f"Database '{TARGET_DB}' created successfully.")
        else:
            print(f"Database '{TARGET_DB}' already exists.")
    conn.close()

def run_sql_file(conn, file_path: Path):
    print(f"Executing {file_path.name}...")
    content = file_path.read_text(encoding="utf-8")
    with conn.cursor() as cur:
        cur.execute(content)
    conn.commit()
    print(f"Successfully applied {file_path.name}.")

def init_all(phase: int = 1):
    ensure_database_exists()
    
    conn = psycopg.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        dbname=TARGET_DB,
        autocommit=False
    )

    try:
        if phase >= 1:
            run_sql_file(conn, SQL_DIR / "01_schema.sql")
            run_sql_file(conn, SQL_DIR / "02_triggers.sql")
            run_sql_file(conn, SQL_DIR / "06_seed_reference.sql")
        
        if phase >= 2:
            for sql_file in ["03_procedures.sql", "04_views.sql", "05_rls.sql", "07_seed_data.sql", "08_users.sql"]:
                p = SQL_DIR / sql_file
                if p.exists():
                    run_sql_file(conn, p)
        
        print(f"Initialization for Phase {phase} finished successfully!")
    finally:
        conn.close()

if __name__ == "__main__":
    init_all(phase=1)
