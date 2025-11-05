# FoundIt - Technical Documentation

## 🎯 System Architecture

### Overview
FoundIt is a full-stack Lost & Found management system built with:
- **Frontend:** React.js with modern UI components (Shadcn UI)
- **Backend:** FastAPI (Python) with async MongoDB operations
- **Database:** MongoDB with GridFS for file storage
- **Authentication:** JWT-based security for admin routes

---

## 📊 Database Design

### Collections

#### 1. admins
Stores admin user credentials and information.

```javascript
{
  _id: ObjectId,
  admin_id: String (UUID),
  name: String,
  email: String (unique, indexed),
  password: String (bcrypt hashed, 10 rounds),
  organization: String (optional)
}
```

**Indexes:** 
- `email` (unique)

#### 2. reports
Main collection for all lost and found item reports.

```javascript
{
  _id: ObjectId,
  report_id: String (UUID),
  report_type: "Lost" | "Found",
  item_category: String,
  item_description: String,
  location: String,
  date_reported: String (ISO date YYYY-MM-DD),
  status: "Active" | "Claimed" | "Removed",
  user_email: String,
  ticket_number: String (format: FIT-YYYYMMDD-XXXXXXXX),
  image_ref: String (GridFS ObjectId, optional),
  created_at: String (ISO timestamp)
}
```

**Indexes:**
- `report_id` (unique)
- `ticket_number` (unique)
- `status`
- `report_type`
- `created_at` (descending)

#### 3. claimed_items
Archive of claimed items for tracking and audit purposes.

```javascript
{
  _id: ObjectId,
  archive_id: String (UUID),
  report_id: String (references reports.report_id),
  claim_date: String (ISO timestamp),
  claimed_by: String,
  proof_id_number: String (optional),
  proof_photo_ref: String (GridFS ObjectId, optional)
}
```

**Indexes:**
- `archive_id` (unique)
- `report_id`
- `claim_date` (descending)

#### 4. fs.files & fs.chunks (GridFS)
MongoDB GridFS collections for storing images.

```javascript
// fs.files
{
  _id: ObjectId,
  filename: String,
  contentType: String,
  length: Number,
  uploadDate: Date
}

// fs.chunks
{
  _id: ObjectId,
  files_id: ObjectId (reference to fs.files._id),
  n: Number (chunk sequence),
  data: BinData
}
```

---

## 🔌 API Endpoints

### Public Endpoints

#### POST /api/reports
Submit a new lost or found item report.

**Request:** multipart/form-data
```
report_type: "Lost" | "Found"
item_category: String
item_description: String
location: String
date_reported: String (YYYY-MM-DD)
user_email: String
image: File (optional, max 200MB, JPG/PNG only)
```

**Response:**
```json
{
  "message": "Report created successfully",
  "ticket_number": "FIT-20251029-6901E384",
  "report_id": "6901e384293608e9bab7db8b"
}
```

#### GET /api/reports
Get all reports, optionally filtered by status.

**Query Parameters:**
- `status` (optional): "Active" | "Claimed" | "Removed"

**Response:** Array of Report objects

#### POST /api/reports/search
Search reports with filters.

**Request Body:**
```json
{
  "category": "Electronics",
  "location": "Library",
  "date_from": "2025-01-01",
  "date_to": "2025-01-31",
  "search_text": "iPhone",
  "report_type": "Lost"
}
```

**Response:** Array of matching Report objects

#### GET /api/reports/{report_id}
Get a specific report by ID.

#### GET /api/images/{image_id}
Retrieve an image from GridFS.

**Response:** Binary image data with appropriate content-type

#### GET /api/categories
Get list of available item categories.

**Response:**
```json
{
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
```

#### GET /api/locations
Get list of available campus locations.

**Response:**
```json
{
  "locations": [
    "Library",
    "Cafeteria",
    "Main Building",
    "Sports Complex",
    "Parking Lot",
    "Lecture Hall A",
    "Lecture Hall B",
    "Student Center",
    "Auditorium",
    "Lab Building",
    "Other"
  ]
}
```

### Admin Endpoints (Require JWT Token)

#### POST /api/auth/login
Admin login to get JWT token.

**Request Body:**
```json
{
  "email": "admin@campus.edu",
  "password": "admin123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "admin": {
    "name": "Campus Admin",
    "email": "admin@campus.edu",
    "organization": "Campus IT"
  }
}
```

#### POST /api/admin/reports/{report_id}/claim
Mark an item as claimed and move to archive.

**Headers:**
```
Authorization: Bearer {token}
```

**Request:** multipart/form-data
```
claimed_by: String (claimant name)
proof_id_number: String (optional)
proof_photo: File (optional, max 200MB)
```

**Response:**
```json
{
  "message": "Item marked as claimed and archived"
}
```

#### DELETE /api/admin/reports/{report_id}
Mark a report as removed (spam/fake).

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "message": "Report removed"
}
```

#### GET /api/admin/archive
Get all claimed items from the last year.

**Headers:**
```
Authorization: Bearer {token}
```

**Response:** Array of ClaimedItem objects

#### GET /api/admin/stats
Get dashboard statistics.

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "total_reports": 150,
  "active_reports": 75,
  "claimed_reports": 70,
  "lost_items": 40,
  "found_items": 35
}
```

---

## 🔐 Authentication & Security

### JWT Implementation
- **Algorithm:** HS256
- **Token Expiry:** 24 hours
- **Secret Key:** Stored in environment variable `JWT_SECRET`
- **Token Format:** Bearer token in Authorization header

### Password Security
- **Hashing:** bcrypt with 10 rounds
- **Storage:** Only hashed passwords stored in database
- **Verification:** Uses passlib's CryptContext

### Input Validation
- All inputs validated using Pydantic models
- Email validation with `EmailStr` type
- File type and size validation for images
- XSS prevention through proper sanitization

### CORS Configuration
- Configurable origins via `CORS_ORIGINS` environment variable
- Default: Allow all origins (for development)
- Production: Should be restricted to specific domains

---

## 📁 File Storage

### GridFS Configuration
- **Max File Size:** 200 MB
- **Allowed Types:** JPG, PNG, JPEG
- **Validation:** Pillow library verifies image integrity
- **Retrieval:** Streaming response for efficient memory usage

### Image Handling Flow
1. Upload → Validate size and type
2. Verify image integrity with Pillow
3. Store in GridFS → Get ObjectId
4. Store ObjectId reference in report/claim document
5. Retrieve via `/api/images/{image_id}` endpoint

---

## 🎨 Frontend Architecture

### Component Structure

```
src/
├── pages/
│   ├── Home.js                 # Landing page with stats
│   ├── ReportPage.js          # Submit lost/found reports
│   ├── SearchResults.js       # Browse and filter items
│   ├── AdminLogin.js          # Admin authentication
│   ├── AdminDashboard.js      # Manage active reports
│   └── AdminArchive.js        # View claimed items
│
├── components/
│   ├── Navbar.js              # Navigation with auth state
│   ├── ItemCard.js            # Display item details
│   ├── ClaimModal.js          # Admin claim dialog
│   └── ui/                    # Shadcn UI components
│
├── App.js                     # Main app with routing
└── App.css                    # Global styles
```

### State Management
- **Local State:** React useState for component-level state
- **Auth State:** localStorage for JWT token persistence
- **API Client:** Axios with interceptors for auth headers

### Styling
- **Framework:** TailwindCSS with custom configuration
- **Components:** Shadcn UI for consistent design
- **Theme:** Modern playful campus vibe with warm gradients
- **Fonts:** Space Grotesk (headings), Inter (body)
- **Colors:** Pink/Coral primary, Emerald secondary, warm cream background

---

## 🔄 Workflow & Business Logic

### User Report Submission Flow
1. User fills report form (no login required)
2. Optional image upload (validated on client and server)
3. Backend validates all inputs
4. Generates unique ticket number (FIT-YYYYMMDD-XXXXXXXX)
5. Stores report in MongoDB
6. Stores image in GridFS (if provided)
7. Sends email with ticket number (mocked - logs to console)
8. Returns ticket number to user

### Admin Claim Processing Flow
1. Admin views active reports on dashboard
2. Clicks "Mark as Claimed" on an item
3. Modal opens for claim details
4. Admin enters:
   - Claimant name (required)
   - ID number (optional)
   - Proof photo (optional)
5. Backend validates admin token
6. Creates ClaimedItem record with timestamp
7. Updates Report status to "Claimed"
8. Item moved to archive
9. Dashboard refreshes

### Archive Retention Policy
- Claimed items retained for **1 year** from claim date
- Query filters items with `claim_date >= one_year_ago`
- After 1 year, items can be manually deleted
- Automatic cleanup can be implemented via cron job

---

## 🛠 Development Setup

### Environment Variables

**Backend (.env)**
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=foundit_db
CORS_ORIGINS=*
JWT_SECRET=your-secret-key-here
```

**Frontend (.env)**
```env
REACT_APP_BACKEND_URL=https://your-domain.com
WDS_SOCKET_PORT=443
REACT_APP_ENABLE_VISUAL_EDITS=false
ENABLE_HEALTH_CHECK=false
```

### Creating Admin Users

**Method 1: Using Python Script**
```bash
cd /app/backend
python create_admin.py
```

**Method 2: Direct MongoDB Insert**
```javascript
use foundit_db

db.admins.insertOne({
  admin_id: new ObjectID().toString(),
  name: "Campus Admin",
  email: "admin@campus.edu",
  password: "$2b$10$...", // bcrypt hash
  organization: "Campus IT"
})
```

**Method 3: Python One-liner**
```bash
cd /app/backend
python -c "
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from bson import ObjectId

async def create():
    client = AsyncIOMotorClient('mongodb://localhost:27017')
    db = client['foundit_db']
    pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')
    
    await db.admins.insert_one({
        'admin_id': str(ObjectId()),
        'name': 'Your Name',
        'email': 'your@email.com',
        'password': pwd_context.hash('yourpassword'),
        'organization': 'Your Org'
    })
    print('Admin created!')
    client.close()

asyncio.run(create())
"
```

---

## 🧪 Testing

### Backend API Testing with cURL

```bash
# Set backend URL
API="https://itemfinder-13.preview.emergentagent.com/api"

# Test 1: Get categories
curl $API/categories

# Test 2: Submit lost item (without image)
curl -X POST $API/reports \
  -F "report_type=Lost" \
  -F "item_category=Electronics" \
  -F "item_description=iPhone 15" \
  -F "location=Library" \
  -F "date_reported=2025-01-29" \
  -F "user_email=student@campus.edu"

# Test 3: Search reports
curl -X POST $API/reports/search \
  -H "Content-Type: application/json" \
  -d '{"category":"Electronics"}'

# Test 4: Admin login
TOKEN=$(curl -s -X POST $API/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@campus.edu","password":"admin123"}' \
  | python3 -c "import sys,json;print(json.load(sys.stdin)['access_token'])")

# Test 5: Get admin stats
curl $API/admin/stats \
  -H "Authorization: Bearer $TOKEN"
```

### Frontend Testing Checklist

**User Flows:**
- [ ] Homepage loads with stats
- [ ] Search functionality works
- [ ] Report form validation
- [ ] Image upload preview
- [ ] Filter dropdown works
- [ ] Responsive on mobile

**Admin Flows:**
- [ ] Admin login/logout
- [ ] Dashboard shows correct stats
- [ ] Mark as claimed works
- [ ] Remove report works
- [ ] Archive view shows claimed items
- [ ] Protected routes redirect to login

---

## 🚀 Deployment

### Service Management

```bash
# Check status
sudo supervisorctl status

# Restart services
sudo supervisorctl restart backend
sudo supervisorctl restart frontend

# View logs
tail -f /var/log/supervisor/backend.*.log
tail -f /var/log/supervisor/frontend.*.log
```

### MongoDB Management

```bash
# Check MongoDB status
systemctl status mongod

# Access MongoDB shell
mongosh

# Use database
use foundit_db

# View collections
show collections

# Count reports
db.reports.countDocuments()

# Find active reports
db.reports.find({status: "Active"})

# Create indexes
db.reports.createIndex({status: 1})
db.reports.createIndex({created_at: -1})
db.admins.createIndex({email: 1}, {unique: true})
```

---

## 📊 Performance Considerations

### Database Optimization
- Indexes on frequently queried fields (status, created_at, email)
- GridFS for efficient large file handling
- Async operations for non-blocking I/O
- Limited result sets (max 1000 documents)

### Frontend Optimization
- Lazy loading for images
- Debounced search inputs
- Optimistic UI updates
- Toast notifications for feedback
- Code splitting by route

### Caching Strategy
- Static assets cached by browser
- API responses can be cached with Redis (future)
- GridFS images cached at CDN level (future)

---

## 🔮 Future Enhancements

### Phase 2 Features
1. **Real-time Notifications**
   - WebSocket integration
   - Push notifications for matches
   - Email alerts for admin actions

2. **Advanced Search**
   - Fuzzy text matching
   - AI-powered similarity matching
   - Geolocation-based search

3. **Analytics Dashboard**
   - Report trends over time
   - Category breakdown charts
   - Claim success rate metrics

4. **Multi-campus Support**
   - Campus/organization filtering
   - Separate admin roles per campus
   - Cross-campus search

5. **User Accounts**
   - Optional user registration
   - Report history tracking
   - Saved searches

6. **Mobile Apps**
   - React Native iOS/Android apps
   - Camera integration
   - Push notifications

---

## 🐛 Troubleshooting

### Common Issues

**Issue:** Backend won't start
```bash
# Check logs
tail -f /var/log/supervisor/backend.err.log

# Verify MongoDB is running
systemctl status mongod

# Check environment variables
cat /app/backend/.env
```

**Issue:** Image upload fails
```bash
# Check file size (max 200MB)
# Verify file type (JPG/PNG only)
# Check GridFS connection
mongosh
use foundit_db
db.fs.files.find().limit(5)
```

**Issue:** Admin login fails
```bash
# Verify admin exists
mongosh
use foundit_db
db.admins.find({email: "admin@campus.edu"})

# Create new admin if needed
cd /app/backend
python create_admin.py
```

**Issue:** CORS errors
```bash
# Check CORS_ORIGINS in backend/.env
# Should be "*" for development
# Update and restart backend
sudo supervisorctl restart backend
```

---

## 📞 Support

For issues or questions:
1. Check logs: `tail -f /var/log/supervisor/*.log`
2. Verify services: `sudo supervisorctl status`
3. Check MongoDB: `systemctl status mongod`
4. Review this documentation
5. Contact system administrator

---

**Last Updated:** January 29, 2025
**Version:** 1.0.0
**Maintained by:** Emergent AI Team
