"""
API Smoke & Integration Tests
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
import pytest
from starlette.testclient import TestClient
from app.main import app

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

@pytest.fixture(scope="module")
def auth_headers(client):
    res = client.post("/api/v1/auth/login", json={"username": "admin", "password": "admin123"})
    assert res.status_code == 200, f"Login failed: {res.text}"
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_health_check(client):
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["student_id"] == "402405013"

def test_auth_login_me(client, auth_headers):
    res = client.get("/api/v1/auth/me", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert data["username"] == "admin"
    assert data["role"] == "admin"

def test_hospitals_endpoint(client, auth_headers):
    res = client.get("/api/v1/hospitals", headers=auth_headers)
    assert res.status_code == 200
    hospitals = res.json()
    assert len(hospitals) >= 10

def test_donors_endpoint(client, auth_headers):
    res = client.get("/api/v1/donors?limit=10", headers=auth_headers)
    assert res.status_code == 200
    donors = res.json()
    assert len(donors) > 0

def test_patients_endpoint(client, auth_headers):
    res = client.get("/api/v1/patients?limit=10", headers=auth_headers)
    assert res.status_code == 200
    patients = res.json()
    assert len(patients) > 0

def test_inventory_endpoint(client, auth_headers):
    res = client.get("/api/v1/inventory", headers=auth_headers)
    assert res.status_code == 200

def test_cycle_detection_api(client, auth_headers):
    res = client.post("/api/v1/cycles/detect?max_size=4", headers=auth_headers)
    assert res.status_code == 200
    cycles = res.json()
    assert isinstance(cycles, list)
    assert len(cycles) > 0

def test_reports_dashboard_api(client, auth_headers):
    res = client.get("/api/v1/reports/dashboard", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()
    assert "total_donors" in data
    assert "total_patients_waiting" in data
    assert "available_blood_units" in data
