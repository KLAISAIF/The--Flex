/*
  # Reviews Management System for Flex Living

  1. New Tables
    - `reviews`
      - `id` (uuid, primary key) - Unique identifier
      - `hostaway_id` (integer, unique) - Original Hostaway review ID
      - `type` (text) - Review type (host-to-guest, guest-to-host)
      - `status` (text) - Review status from Hostaway
      - `rating` (integer) - Overall rating if available
      - `public_review` (text) - Review content
      - `review_categories` (jsonb) - Array of category ratings
      - `submitted_at` (timestamptz) - When review was submitted
      - `guest_name` (text) - Name of the guest
      - `listing_name` (text) - Property listing name
      - `channel` (text) - Booking channel (Airbnb, Booking.com, etc.)
      - `is_approved` (boolean) - Whether approved for public display
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record update timestamp

  2. Security
    - Enable RLS on `reviews` table
    - Add policy for public to read approved reviews
    - Add policy for authenticated users (managers) to read all reviews
    - Add policy for authenticated users to update approval status

  3. Indexes
    - Index on `listing_name` for filtering by property
    - Index on `is_approved` for public queries
    - Index on `submitted_at` for date sorting
*/

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hostaway_id integer UNIQUE,
  type text NOT NULL,
  status text NOT NULL,
  rating integer,
  public_review text,
  review_categories jsonb DEFAULT '[]'::jsonb,
  submitted_at timestamptz NOT NULL,
  guest_name text NOT NULL,
  listing_name text NOT NULL,
  channel text DEFAULT 'Unknown',
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved reviews"
  ON reviews FOR SELECT
  USING (is_approved = true);

CREATE POLICY "Authenticated users can view all reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update review approval"
  ON reviews FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can insert reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_reviews_listing_name ON reviews(listing_name);
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON reviews(is_approved);
CREATE INDEX IF NOT EXISTS idx_reviews_submitted_at ON reviews(submitted_at DESC);
