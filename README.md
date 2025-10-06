<<<<<<< HEAD
# Flex Living - Reviews Dashboard

A comprehensive review management system for Flex Living properties with Hostaway integration.

## Features

### Manager Dashboard
- Sync reviews from Hostaway API
- View property-level statistics (average ratings, review counts, channel distribution)
- Advanced filtering by property, channel, rating, and approval status
- One-click review approval/disapproval
- Detailed category ratings for each review
- Real-time statistics updates

### Public Property Pages
- Display only manager-approved reviews
- Overall rating summary with category breakdowns
- Guest review cards with verified channel badges
- Responsive design matching modern property sites
- Clean, professional layout

### Technical Highlights
- Supabase PostgreSQL database with Row Level Security
- Serverless Edge Functions for API integration
- React + TypeScript frontend
- Tailwind CSS for beautiful, responsive design
- Real-time data synchronization

## Setup Instructions

### Prerequisites
- Node.js 18 or higher
- Supabase account (database already configured)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables**
   The `.env` file is already configured with Supabase credentials.

3. **Database setup**
   Database tables and Edge Functions are already deployed.

4. **Run development server**
   ```bash
   npm run dev
   ```
   Open http://localhost:5173

5. **Build for production**
   ```bash
   npm run build
   ```

## Usage

### First Time Setup
1. Open the application
2. You'll see the Manager Dashboard by default
3. Click "Sync from Hostaway" to load reviews
4. The system uses mock data since the Hostaway sandbox is empty

### Managing Reviews
1. **View Statistics**: See property performance cards at the top
2. **Filter Reviews**: Use the filter panel to narrow down reviews
3. **Approve Reviews**: Click the approval button on each review
4. **View Public Page**: Switch to "Property View" to see approved reviews

### Navigation
- **Manager Dashboard**: Internal tool for review management
- **Property View**: Public-facing property page with reviews section

## API Integration

### Hostaway API
- **Base URL**: `https://api.hostaway.com/v1`
- **Account ID**: 61148
- **Authentication**: Bearer token (configured in Edge Function)
- **Current Status**: Using mock data due to sandbox limitations

### Edge Functions

#### 1. hostaway-reviews
```
POST /functions/v1/hostaway-reviews
```
Syncs reviews from Hostaway to local database.

#### 2. reviews-api
```
GET /functions/v1/reviews-api?listing=X&channel=Y&minRating=Z&approved=true
```
Fetches reviews with optional filters.

```
PATCH /functions/v1/reviews-api/:id
```
Updates review approval status.

```
GET /functions/v1/reviews-api/stats
```
Returns aggregated statistics by property.

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **Runtime**: Deno (Edge Functions)

## Project Structure

```
src/
├── components/
│   ├── ManagerDashboard.tsx    # Internal management interface
│   ├── PropertyReviews.tsx     # Public reviews display
│   └── PropertyPage.tsx        # Property detail page layout
├── lib/
│   ├── supabase.ts            # Supabase client
│   └── database.types.ts      # TypeScript types
├── App.tsx                    # Main app with navigation
└── main.tsx                   # Entry point

supabase/
└── functions/
    ├── hostaway-reviews/      # Hostaway sync function
    └── reviews-api/           # Review CRUD operations
```

## Google Reviews Integration

See `DOCUMENTATION.md` for detailed research findings on Google Places API integration. Summary:

- **Feasibility**: HIGH - Technically possible with Places API (New)
- **Cost**: ~$0.017 per Place Details request
- **Requirements**: Google Cloud project, API key, Place IDs
- **Value**: Adds review quantity and third-party credibility
- **Status**: Researched but not implemented (ready for future enhancement)

## Documentation

For detailed technical documentation, see `DOCUMENTATION.md`, which includes:
- Complete architecture overview
- Database schema details
- API behavior documentation
- Design decisions and rationale
- Google Reviews integration research
- Future enhancement recommendations

## Testing

The application has been manually tested for:
- Database operations and RLS policies
- Edge Function deployments
- Review synchronization
- Filter and approval workflows
- Responsive design
- Public/private view separation

## Support

For questions or issues, refer to the comprehensive `DOCUMENTATION.md` file.
=======
# The--Flex
>>>>>>> 8c2f4fb1aa359aaf8122f1e32c3e01b9e4d31d31
