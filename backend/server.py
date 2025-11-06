from fastapi import FastAPI, APIRouter, HTTPException, Depends, File, UploadFile, Form, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import motor.motor_asyncio
import gridfs
from bson import ObjectId
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import jwt, JWTError
import io
from PIL import Image

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# GridFS for file storage
fs = gridfs.GridFS(client[os.environ['DB_NAME']].delegate)

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
SECRET_KEY = os.environ.get("JWT_SECRET", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

security = HTTPBearer()

# Create the main app
app = FastAPI(title="FoundIt API")
api_router = APIRouter(prefix="/api")

# ============== MODELS ==============

class Admin(BaseModel):
    model_config = ConfigDict(extra="ignore")
    admin_id: str
    name: str
    email: EmailStr
    organization: Optional[str] = None
    password: str  # hashed

class AdminCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    organization: Optional[str] = None

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class Report(BaseModel):
    model_config = ConfigDict(extra="ignore")
    report_id: str
    report_type: Literal["Lost", "Found"]
    item_category: str
    item_description: str
    location: str
    date_reported: str  # ISO format date string
    status: Literal["Active", "Claimed", "Removed"] = "Active"
    user_email: EmailStr
    ticket_number: str
    image_ref: Optional[str] = None
    created_at: str

class ReportCreate(BaseModel):
    report_type: Literal["Lost", "Found"]
    item_category: str
    item_description: str
    location: str
    date_reported: str
    user_email: EmailStr

class ClaimedItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    archive_id: str
    report_id: str
    claim_date: str
    claimed_by: str
    proof_id_number: Optional[str] = None
    proof_photo_ref: Optional[str] = None

class ClaimRequest(BaseModel):
    claimed_by: str
    proof_id_number: Optional[str] = None

class SearchParams(BaseModel):
    category: Optional[str] = None
    location: Optional[str] = None
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    search_text: Optional[str] = None
    report_type: Optional[Literal["Lost", "Found"]] = None

# ============== AUTH UTILITIES ==============

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    admin = await db.admins.find_one({"email": email}, {"_id": 0})
    if admin is None:
        raise HTTPException(status_code=401, detail="Admin not found")
    return admin

# ============== EMAIL SERVICE (MOCKED) ==============

def send_ticket_email(email: str, ticket_number: str, report_type: str):
    """Mock email service - logs to console"""
    logger.info(f"""\n{'='*60}
📧 EMAIL SENT TO: {email}
Subject: Your FoundIt Ticket - {ticket_number}

Dear User,

Your {report_type} item report has been submitted successfully!

Ticket Number: {ticket_number}

Please save this ticket number for your records.
You can search for updates using this ticket number.

Thank you for using FoundIt!
{'='*60}\n""")

# ============== ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "FoundIt API - Lost & Found Platform"}

# ============== AUTH ROUTES ==============

@api_router.post("/auth/login")
async def admin_login(login_data: AdminLogin):
    admin = await db.admins.find_one({"email": login_data.email}, {"_id": 0})
    if not admin or not verify_password(login_data.password, admin["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": admin["email"]})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "admin": {
            "name": admin["name"],
            "email": admin["email"],
            "organization": admin.get("organization")
        }
    }

# ============== REPORT ROUTES ==============

@api_router.post("/reports")
async def create_report(
    report_type: str = Form(...),
    item_category: str = Form(...),
    item_description: str = Form(...),
    location: str = Form(...),
    date_reported: str = Form(...),
    user_email: str = Form(...),
    image: Optional[UploadFile] = File(None)
):
    # Validate image if provided
    image_ref = None
    if image:
        # Check file size (200MB max)
        contents = await image.read()
        if len(contents) > 200 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Image file too large. Max 200MB.")
        
        # Check file type
        if not image.content_type in ["image/jpeg", "image/png", "image/jpg"]:
            raise HTTPException(status_code=400, detail="Only JPG and PNG images are allowed")
        
        # Store in GridFS
        try:
            img = Image.open(io.BytesIO(contents))
            img.verify()
            file_id = fs.put(contents, filename=image.filename, content_type=image.content_type)
            image_ref = str(file_id)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid image file: {str(e)}")
    
    # Generate unique ticket number
    ticket_number = f"FIT-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{str(ObjectId())[:8].upper()}"
    
    report_dict = {
        "report_id": str(ObjectId()),
        "report_type": report_type,
        "item_category": item_category,
        "item_description": item_description,
        "location": location,
        "date_reported": date_reported,
        "status": "Active",
        "user_email": user_email,
        "ticket_number": ticket_number,
        "image_ref": image_ref,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.reports.insert_one(report_dict)
    
    # Send email (mocked)
    send_ticket_email(user_email, ticket_number, report_type)
    
    return {"message": "Report created successfully", "ticket_number": ticket_number, "report_id": report_dict["report_id"]}

@api_router.get("/reports", response_model=List[Report])
async def get_reports(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    
    reports = await db.reports.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return reports

@api_router.post("/reports/search", response_model=List[Report])
async def search_reports(params: SearchParams):
    query = {"status": "Active"}  # Only show active reports
    
    if params.category:
        query["item_category"] = params.category
    
    if params.location:
        query["location"] = params.location
    
    if params.report_type:
        query["report_type"] = params.report_type
    
    if params.date_from or params.date_to:
        query["date_reported"] = {}
        if params.date_from:
            query["date_reported"]["$gte"] = params.date_from
        if params.date_to:
            query["date_reported"]["$lte"] = params.date_to
    
    if params.search_text:
        query["$or"] = [
            {"item_description": {"$regex": params.search_text, "$options": "i"}},
            {"item_category": {"$regex": params.search_text, "$options": "i"}},
            {"ticket_number": {"$regex": params.search_text, "$options": "i"}}
        ]
    
    reports = await db.reports.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return reports

@api_router.get("/reports/{report_id}")
async def get_report(report_id: str):
    report = await db.reports.find_one({"report_id": report_id}, {"_id": 0})
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report

@api_router.get("/images/{image_id}")
async def get_image(image_id: str):
    from fastapi.responses import StreamingResponse
    try:
        file = fs.get(ObjectId(image_id))
        return StreamingResponse(io.BytesIO(file.read()), media_type=file.content_type)
    except Exception:
        raise HTTPException(status_code=404, detail="Image not found")

# ============== ADMIN ROUTES ==============

@api_router.post("/admin/reports/{report_id}/claim")
async def claim_report(
    report_id: str,
    claimed_by: str = Form(...),
    proof_id_number: Optional[str] = Form(None),
    proof_photo: Optional[UploadFile] = File(None),
    admin: dict = Depends(get_current_admin)
):
    report = await db.reports.find_one({"report_id": report_id}, {"_id": 0})
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    if report["status"] != "Active":
        raise HTTPException(status_code=400, detail="Report is not active")
    
    # Handle proof photo
    proof_photo_ref = None
    if proof_photo:
        contents = await proof_photo.read()
        if len(contents) > 200 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Proof photo too large. Max 200MB.")
        
        file_id = fs.put(contents, filename=proof_photo.filename, content_type=proof_photo.content_type)
        proof_photo_ref = str(file_id)
    
    # Create claimed item record
    claimed_item = {
        "archive_id": str(ObjectId()),
        "report_id": report_id,
        "claim_date": datetime.now(timezone.utc).isoformat(),
        "claimed_by": claimed_by,
        "proof_id_number": proof_id_number,
        "proof_photo_ref": proof_photo_ref
    }
    
    await db.claimed_items.insert_one(claimed_item)
    
    # Update report status
    await db.reports.update_one(
        {"report_id": report_id},
        {"$set": {"status": "Claimed"}}
    )
    
    return {"message": "Item marked as claimed and archived"}

@api_router.delete("/admin/reports/{report_id}")
async def delete_report(report_id: str, admin: dict = Depends(get_current_admin)):
    result = await db.reports.update_one(
        {"report_id": report_id},
        {"$set": {"status": "Removed"}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Report not found")
    
    return {"message": "Report removed"}

@api_router.get("/admin/archive", response_model=List[ClaimedItem])
async def get_archive(admin: dict = Depends(get_current_admin)):
    # Get claimed items from last year
    one_year_ago = (datetime.now(timezone.utc) - timedelta(days=365)).isoformat()
    
    claimed_items = await db.claimed_items.find(
        {"claim_date": {"$gte": one_year_ago}},
        {"_id": 0}
    ).sort("claim_date", -1).to_list(1000)
    
    return claimed_items

@api_router.get("/admin/stats")
async def get_stats(admin: dict = Depends(get_current_admin)):
    total_reports = await db.reports.count_documents({})
    active_reports = await db.reports.count_documents({"status": "Active"})
    claimed_reports = await db.reports.count_documents({"status": "Claimed"})
    lost_items = await db.reports.count_documents({"report_type": "Lost", "status": "Active"})
    found_items = await db.reports.count_documents({"report_type": "Found", "status": "Active"})
    
    return {
        "total_reports": total_reports,
        "active_reports": active_reports,
        "claimed_reports": claimed_reports,
        "lost_items": lost_items,
        "found_items": found_items
    }

@api_router.get("/categories")
async def get_categories():
    return {
        "categories": [
            "Electronics",
            "Books & Stationery",
            "Clothing & Accessories",
            "ID Cards & Documents",
            "Keys & Wallets",
            "Sports Equipment",
            "Bags & Luggage",
            "Jewelry & Watches",
            "Other"
        ]
    }

@api_router.get("/locations")
async def get_locations():
    return {
        "locations": [
            "Library",
            "Cafeteria",
            "Academic Block 1",
            "Academic Block 2",
            "Academic Block 3",
            "Academic Block 4",
            "Academic Block 5",
            "Student Plaza",
            "Hostel Block",
            "Techshila",
            "Auditorium",
            "Other"
        ]
    }

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,
    allow_origins=os.environ.get('CORS_ORIGINS', 'http://localhost:3000,https://localhost:3000,http://localhost:3001,https://localhost:3001,http://localhost:3002,https://localhost:3002,http://127.0.0.1:3000,http://127.0.0.1:3001,http://127.0.0.1:3002').split(','),
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()