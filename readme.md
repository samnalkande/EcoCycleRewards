# EcoReward - E-Waste Collection Platform

A comprehensive e-waste collection platform that incentivizes users to recycle electronic waste through a tokenized reward system.

## Overview

EcoReward connects users who want to responsibly dispose of their electronic waste with a door-to-door collection service. Users earn tokens based on the weight of e-waste collected, which can be redeemed for rewards.

## Core Features

### Public Landing Page
- Hero section with environmental impact messaging
- Impact statistics bar showing platform metrics
- "How It Works" section with 3-step process
- Tokenized rewards explanation with tier-based earning rates
- Environmental education cards highlighting e-waste impact
- Call-to-action sections for user onboarding

### User Authentication
- Implemented using Replit Auth (supports Google, GitHub, X, Apple, email/password)
- Secure session management with PostgreSQL-backed sessions
- Automatic user profile creation and management

### User Dashboard
- **E-Waste Submission Form**:
  - Photo upload (up to 5 images per submission)
  - Item type selection (Mobile, Laptop, Desktop, etc.)
  - Estimated weight input with real-time token calculation
  - Description field for additional details
  
- **Token Tracking**:
  - Total tokens earned display
  - Real-time calculation based on weight tiers:
    - 1-5 kg: 10 tokens/kg
    - 5-20 kg: 15 tokens/kg
    - 20+ kg: 25 tokens/kg
  
- **Submissions Grid**:
  - Card-based layout of all user submissions
  - Status badges (pending, approved, rejected)
  - Weight and token details
  - Submission dates

- **Pickup Tracker Widget**:
  - Shows active pickup status
  - Driver details when assigned
  - Link to full tracking page

### Pickup Tracking Simulation
- Interactive map with animated collection van route
- Progress stepper showing pickup stages:
  1. Submitted
  2. Scheduled
  3. In Transit
  4. Completed
- Real-time van animation when status is "in_transit"
- Driver contact information
- Estimated arrival time display

### Admin Panel
- **Dashboard Statistics**:
  - Total users count
  - Pending pickups
  - Total tokens distributed
  - Total e-waste collected (kg)

- **E-Waste Submissions Management**:
  - View all submissions across all users
  - Approve submissions with actual weight entry
  - Automatic token calculation and distribution
  - Reject submissions with automatic pickup cancellation
  - Audit trail via token records

- **Pickup Scheduling**:
  - View all pickups
  - Update pickup status
  - Assign driver details (name, phone)
  - Set scheduled dates and times
  - Mark pickups as in_transit or completed

- **User Management**:
  - View all registered users
  - See user token balances
  - Identify admin vs regular users

## Technology Stack

### Frontend
- React with TypeScript
- Tailwind CSS for styling
- Shadcn UI component library
- Wouter for client-side routing
- TanStack Query for data fetching
- React Hook Form with Zod validation

### Backend
- Express.js
- PostgreSQL database (via Neon)
- Drizzle ORM for database operations
- Replit Auth (OpenID Connect)
- Multer for file uploads
- Express sessions with PostgreSQL storage

### Design System
- **Colors**:
  - Primary: #2ECC71 (eco green)
  - Secondary: #27AE60 (forest green)
  - Accent: #F39C12 (reward gold)
  - Success: #1ABC9C (mint)
  - Warning: #E67E22 (orange)
  
- **Typography**:
  - Display: Poppins
  - Body: Inter
  
- **Spacing**: Consistent 20px (5) base unit

## Database Schema

### Tables

1. **users**
   - id (UUID, primary key)
   - email, firstName, lastName, profileImageUrl
   - isAdmin (0 = user, 1 = admin)
   - totalTokens
   - createdAt, updatedAt

2. **sessions**
   - Managed by express-session
   - Used for authentication state

3. **ewaste_submissions**
   - id (UUID, primary key)
   - userId (foreign key)
   - itemType, description
   - estimatedWeight, actualWeight
   - photoUrls (array)
   - tokensEarned
   - status (pending, approved, rejected)
   - createdAt, updatedAt

4. **pickups**
   - id (UUID, primary key)
   - submissionId, userId (foreign keys)
   - status (pending, scheduled, in_transit, completed, cancelled)
   - scheduledDate, completedDate, estimatedArrival
   - driverName, driverPhone
   - address, notes
   - createdAt, updatedAt

5. **token_records**
   - id (UUID, primary key)
   - userId, submissionId (foreign keys)
   - amount, reason
   - createdAt

## API Endpoints

### Authentication
- `GET /api/login` - Initiate OAuth login
- `GET /api/callback` - OAuth callback
- `GET /api/logout` - Logout user
- `GET /api/auth/user` - Get current user

### User Endpoints
- `GET /api/submissions` - Get user's submissions
- `POST /api/submissions` - Submit e-waste (with photo upload)
- `GET /api/pickups` - Get user's pickups
- `GET /api/pickups/:id` - Get specific pickup details

### Admin Endpoints
- `GET /api/admin/users` - Get all users
- `GET /api/admin/submissions` - Get all submissions
- `POST /api/admin/submissions/:id/approve` - Approve and award tokens
- `POST /api/admin/submissions/:id/reject` - Reject submission
- `GET /api/admin/pickups` - Get all pickups
- `PATCH /api/admin/pickups/:id` - Update pickup details

## User Journeys

### Regular User Flow
1. Visit landing page
2. Click "Start Recycling Now" → Login with Google/other providers
3. Redirected to dashboard
4. Upload e-waste photos and details
5. Submit for review
6. Wait for admin approval
7. Track pickup status on tracking page
8. Earn tokens when pickup is completed

### Admin Flow
1. Login as admin user
2. Navigate to /admin panel
3. Review pending submissions
4. Approve submission with actual weight
5. Tokens automatically distributed
6. Schedule pickup with driver details
7. Update pickup status through completion
8. Monitor platform statistics

## Environment Variables

Required:
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- `REPLIT_DOMAINS` - Comma-separated domains for auth
- `REPL_ID` - Replit project ID
- `ISSUER_URL` - OIDC issuer (defaults to Replit)

## Recent Changes

- 2025-01-XX: Initial implementation with complete MVP features
- Integrated Replit Auth for multi-provider authentication
- Implemented token-based reward system
- Created interactive pickup tracking simulation
- Built comprehensive admin panel

## User Preferences

- Clean, modern design with environmental theme
- Eco-friendly green color palette
- Gamified reward system for user engagement
- Real-time tracking for transparency
- Simple 3-step process for ease of use

## Project Architecture

### Frontend Structure
- `/client/src/pages/` - Page components (landing, dashboard, tracking, admin)
- `/client/src/components/ui/` - Shadcn UI components
- `/client/src/hooks/` - Custom React hooks (useAuth)
- `/client/src/lib/` - Utility functions and configurations

### Backend Structure
- `/server/routes.ts` - API route definitions
- `/server/storage.ts` - Database operations layer
- `/server/db.ts` - Database connection
- `/server/replitAuth.ts` - Authentication middleware

### Shared
- `/shared/schema.ts` - Database schema and TypeScript types

## Notes

- File uploads currently stored locally in `/uploads/` directory
- In production, should migrate to cloud storage (S3, Cloudinary, etc.)
- Admin users identified by `isAdmin` field in users table
- Token calculation is deterministic based on weight tiers
- Pickup simulation uses animated SVG for visual route tracking
