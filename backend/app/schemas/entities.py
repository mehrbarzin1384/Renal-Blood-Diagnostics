from typing import Optional, List, Any
from datetime import date, datetime
from pydantic import BaseModel, Field, field_validator

# ------------------------------------------------------------------------------
# Hospital
# ------------------------------------------------------------------------------
class HospitalCreate(BaseModel):
    name: str = Field(..., max_length=150)
    city: str = Field(..., max_length=80)
    address: Optional[str] = None
    license_code: str = Field(..., max_length=50)
    has_transplant_unit: bool = False

class HospitalResponse(HospitalCreate):
    hospital_id: int
    created_at: datetime

# ------------------------------------------------------------------------------
# Medical Staff
# ------------------------------------------------------------------------------
class MedicalStaffCreate(BaseModel):
    national_code: str = Field(..., pattern=r"^\d{10}$")
    full_name: str = Field(..., max_length=120)
    role: str = Field(..., pattern=r"^(doctor|nurse|technician|coordinator)$")
    license_code: Optional[str] = None
    hospital_id: int
    hire_date: Optional[date] = None
    phone: Optional[str] = None

class MedicalStaffResponse(MedicalStaffCreate):
    staff_id: int

# ------------------------------------------------------------------------------
# Donor
# ------------------------------------------------------------------------------
class DonorCreate(BaseModel):
    national_code: str = Field(..., pattern=r"^\d{10}$")
    full_name: str = Field(..., max_length=120)
    birth_date: date
    gender: Optional[str] = Field(None, pattern=r"^(M|F)$")
    blood_type: str = Field(..., pattern=r"^(A\+|A-|B\+|B-|AB\+|AB-|O\+|O-)$")
    hla_profile: Optional[str] = None
    is_organ_donor: bool = False
    contact_phone: Optional[str] = None

class DonorUpdate(BaseModel):
    full_name: Optional[str] = None
    is_organ_donor: Optional[bool] = None
    contact_phone: Optional[str] = None

class DonorResponse(DonorCreate):
    donor_id: int
    last_donation_date: Optional[date] = None
    created_at: datetime

# ------------------------------------------------------------------------------
# Patient
# ------------------------------------------------------------------------------
class PatientCreate(BaseModel):
    national_code: str = Field(..., pattern=r"^\d{10}$")
    full_name: str = Field(..., max_length=120)
    birth_date: date
    gender: Optional[str] = Field(None, pattern=r"^(M|F)$")
    blood_type: str = Field(..., pattern=r"^(A\+|A-|B\+|B-|AB\+|AB-|O\+|O-)$")
    hla_profile: Optional[str] = None
    urgency_level: int = Field(default=1, ge=1, le=3)
    hospital_id: int
    requires_kidney: bool = False
    requires_blood: bool = True

class PatientResponse(PatientCreate):
    patient_id: int
    waiting_since: date
    created_at: datetime
    hospital_name: Optional[str] = None

class PatientUpdate(BaseModel):
    urgency_level: Optional[int] = Field(None, ge=1, le=3)
    requires_kidney: Optional[bool] = None
    requires_blood: Optional[bool] = None
    hospital_id: Optional[int] = None
    hla_profile: Optional[str] = None
    case_stage: Optional[int] = Field(None, ge=1, le=7)

# ------------------------------------------------------------------------------
# Donation
# ------------------------------------------------------------------------------
class DonationCreate(BaseModel):
    donor_id: int
    hospital_id: int
    staff_id: int
    donation_date: Optional[datetime] = None
    donation_type: str = Field(..., pattern=r"^(whole_blood|plasmapheresis|plateletpheresis)$")
    screening_status: str = Field(default="pending", pattern=r"^(pending|passed|rejected)$")
    notes: Optional[str] = None

class DonationResponse(DonationCreate):
    donation_id: int
    donor_name: Optional[str] = None
    hospital_name: Optional[str] = None

# ------------------------------------------------------------------------------
# Blood Unit
# ------------------------------------------------------------------------------
class BloodUnitResponse(BaseModel):
    donation_id: int
    fraction_no: int
    blood_type: str
    volume_ml: int
    collection_date: datetime
    expiry_date: datetime
    status: str
    hospital_name: Optional[str] = None

# ------------------------------------------------------------------------------
# Transfusion
# ------------------------------------------------------------------------------
class TransfusionBookRequest(BaseModel):
    patient_id: int
    staff_id: int

class TransfusionResponse(BaseModel):
    transfusion_id: int
    blood_unit_donation_id: int
    blood_unit_fraction_no: int
    patient_id: int
    staff_id: int
    transfusion_time: datetime
    volume_transfused: int
    reaction: bool
    reaction_notes: Optional[str] = None
    patient_name: Optional[str] = None
    blood_type: Optional[str] = None

# ------------------------------------------------------------------------------
# Paired Donation & Organ
# ------------------------------------------------------------------------------
class PairedDonationCreate(BaseModel):
    donor_id: int
    patient_id: int
    compatibility_status: str = Field(..., pattern=r"^(incompatible_blood|incompatible_hla|both|compatible)$")

class PairedDonationResponse(PairedDonationCreate):
    pair_id: int
    registered_at: datetime
    is_active: bool
    donor_name: Optional[str] = None
    patient_name: Optional[str] = None
    donor_blood_type: Optional[str] = None
    patient_blood_type: Optional[str] = None

# ------------------------------------------------------------------------------
# Exchange Cycle & Allocation
# ------------------------------------------------------------------------------
class CycleDetectedItem(BaseModel):
    cycle_path: List[int]
    cycle_length: int
    total_urgency: int

class CandidateCycleResponse(BaseModel):
    cycle_id: int
    cycle_size: int
    total_survival_score: float
    status: str
    pair_ids: List[int]
    patient_names: List[str]
    donor_names: List[str]
    patient_blood_types: Optional[List[str]] = None
    donor_blood_types: Optional[List[str]] = None

class AllocationResponse(BaseModel):
    allocation_id: int
    cycle_id: int
    organ_pair_id: int
    organ_no: int
    recipient_patient_id: int
    allocated_at: datetime
    transplant_date: Optional[date] = None
    surgery_status: str
    donor_name: Optional[str] = None
    recipient_name: Optional[str] = None

class AllocationUpdate(BaseModel):
    transplant_date: Optional[date] = None
    surgery_status: str = Field(..., pattern=r"^(scheduled|completed|cancelled)$")

# ------------------------------------------------------------------------------
# Dashboard & Reports
# ------------------------------------------------------------------------------
class DashboardStats(BaseModel):
    total_donors: int
    total_patients_waiting: int
    available_blood_units: int
    active_exchange_cycles: int
    total_transfusions_completed: int
    top_urgent_patients: List[Any]
    blood_stock_by_type: List[Any]
    recent_activity: List[Any]
