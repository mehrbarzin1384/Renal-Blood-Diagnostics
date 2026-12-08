"""
Pytest configuration and fixtures for Kidney Exchange & Blood Bank system.
Mehrbarzin Rostami | 402405013
Shahid Bahonar University of Kerman
"""
import os
import pytest
import psycopg

DB_HOST = os.getenv("PGHOST", "localhost")
DB_PORT = int(os.getenv("PGPORT", 5432))
DB_USER = os.getenv("PGUSER", "app")
DB_PASSWORD = os.getenv("PGPASSWORD", "app_secret")
TARGET_DB = os.getenv("PGDATABASE", "kidney_blood")

@pytest.fixture(scope="session")
def db_conn():
    conn = psycopg.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        dbname=TARGET_DB,
        autocommit=True
    )
    yield conn
    conn.close()

@pytest.fixture
def cursor(db_conn):
    with db_conn.cursor() as cur:
        yield cur
