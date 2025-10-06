1. Overview

The Flex Living Reviews Dashboard is a web-based system that allows property managers to collect, analyze, and approve guest reviews from booking platforms like Hostaway before displaying them publicly on the Flex Living website.

The project demonstrates full-stack development skills — React (frontend), Supabase (backend + database), and API integration with Hostaway and Google Places (exploration).

2. Tech Stack

Frontend: React 18, TypeScript, Vite, Tailwind CSS, Lucide React

Backend: Supabase (PostgreSQL + Edge Functions)

APIs: Hostaway Reviews API (mocked), Google Places API (researched)

3. Key Features
 Manager Dashboard

Displays property statistics: total reviews, approval rate, average ratings.

Advanced filters by property, channel, rating, and approval status.

One-click review approval/unapproval system.

Manual sync button to fetch latest reviews from Hostaway.

Fully responsive UI (works across desktop, tablet, and mobile).

 Public Property Reviews Page

Shows approved reviews only.

Displays average rating, category breakdowns, and review cards with guest info.

Reviews styled in modern, clean card layout consistent with Flex Living’s site.

Responsive grid: 1 column on mobile, 2+ columns on desktop.

4. Backend Logic
  Edge Functions

1. hostaway-reviews

Fetches reviews from Hostaway API (or mock data if empty).

Normalizes and upserts reviews into Supabase database.

Default is_approved = false until manager review.

2. reviews-api

Provides endpoints for fetching, filtering, and approving reviews.

Supports query parameters (e.g., listing, channel, minRating, approved).

Returns aggregated statistics for dashboard visualization.

5. Database Schema (Simplified)
Column	Type	Description
id	UUID	Primary key
hostaway_id	Integer	Unique review ID
type	Text	host-to-guest / guest-to-host
rating	Integer	Review score
review_categories	JSONB	Category ratings
listing_name	Text	Property name
channel	Text	Booking source
is_approved	Boolean	Manager approval flag

Indexes: Optimized for filtering by property, approval, and date.
RLS:

Public: only approved reviews.

Managers: full access with update rights.

6. Google Reviews Research (Summary)

  Feasibility: Possible using the Google Places API (New).

Fetches public ratings and reviews per Google Maps listing using Place ID.

Requires a Google Cloud project + API key.

Complies with attribution policies (must show reviewer name, profile, and Google logo).

Only 5 most recent reviews can be retrieved.

  Recommended Approach:

Store each property’s google_place_id in database.

Create google-reviews Edge Function to fetch reviews from Google.

Merge Google reviews with Hostaway reviews in the dashboard (separate badges).

  Complexity: Medium — mostly setup and compliance.
  Value: High — increases social proof and trust.

7. Testing

  Manual tests for database sync, review filters, and RLS security.

  Responsive design validated on multiple screen sizes.

  Recommended: unit tests for normalization, E2E for approval workflow.

8. Future Enhancements

  Add Supabase Auth for secure manager access.

  Implement trend analytics and sentiment detection.

  Add webhooks for real-time review updates.

  Export reviews as PDF/CSV.

  Integrate verified Google Reviews via Places API.

9. Outcome

Result: Functional MVP with full CRUD review management, approval workflow, and modern responsive UI.
Status: Production-ready base for future multi-source review integration.
Developer: Klai Saif
Framework: React + Supabase
Year: 2025