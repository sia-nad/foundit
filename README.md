# FoundIt - Campus Lost & Found Platform

A modern, full-stack web application for managing lost and found items on campus.

## 🚀 Tech Stack

- **Frontend:** React.js + TailwindCSS + Shadcn UI
- **Backend:** FastAPI (Python) + MongoDB
- **Storage:** MongoDB GridFS (for images up to 200MB)
- **Auth:** JWT-based admin authentication

## 📋 Features

### Public Users
- ✅ Submit lost/found item reports (no login required)
- ✅ Upload images (JPG/PNG, max 200MB)
- ✅ Receive unique ticket numbers via email (mocked)
- ✅ Search items by category, location, date, and keywords
- ✅ View all active reports

### Admin Users
- ✅ JWT-based secure authentication
- ✅ Dashboard with statistics
- ✅ Mark items as claimed (with proof photo & ID)
- ✅ Remove spam/fake reports
- ✅ View claimed items archive (1-year retention)

## 🛠 Quick Start

### Default Admin Credentials

```
Email: admin@campus.edu
Password: admin123
```

### Access Points
- **Frontend:** https://itemfinder-13.preview.emergentagent.com
- **Backend API:** https://itemfinder-13.preview.emergentagent.com/api
- **Admin Panel:** /admin/login

## 📁 Key Files

```
/app/
├── backend/
│   ├── server.py           # FastAPI application
│   ├── create_admin.py     # Admin creation script
│   └── .env               # Environment config
│
└── frontend/
    ├── src/
    │   ├── pages/          # React pages (Home, Report, Search, Admin)
    │   └── components/     # Reusable components
```

## 🎯 Categories & Locations

**Categories:** Electronics, Books, Clothing, ID Cards, Keys, Sports Equipment, Bags, Jewelry, Other

**Locations:** Library, Cafeteria, Main Building, Sports Complex, Parking Lot, Lecture Halls, Student Center, Auditorium, Lab Building, Other

## 📧 Email Service

Email notifications are **mocked** - ticket numbers are logged to console. Check backend logs: `tail -f /var/log/supervisor/backend.*.log`

---

**Made with ❤️ for students**
