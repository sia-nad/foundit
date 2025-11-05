"""
Script to create admin users in the database
Usage: python create_admin.py
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from dotenv import load_dotenv
import os
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_admin():
    # Connect to MongoDB
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    # Admin details
    admin_email = input("Enter admin email: ")
    admin_name = input("Enter admin name: ")
    admin_password = input("Enter admin password: ")
    admin_org = input("Enter organization (optional): ")
    
    # Check if admin already exists
    existing = await db.admins.find_one({"email": admin_email})
    if existing:
        print(f"Admin with email {admin_email} already exists!")
        client.close()
        return
    
    # Hash password
    hashed_password = pwd_context.hash(admin_password)
    
    # Create admin
    from bson import ObjectId
    admin = {
        "admin_id": str(ObjectId()),
        "name": admin_name,
        "email": admin_email,
        "password": hashed_password,
        "organization": admin_org if admin_org else None
    }
    
    await db.admins.insert_one(admin)
    print(f"\n✅ Admin user created successfully!")
    print(f"Email: {admin_email}")
    print(f"Name: {admin_name}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(create_admin())
