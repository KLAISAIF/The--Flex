export interface Database {
  public: {
    Tables: {
      reviews: {
        Row: {
          id: string;
          hostaway_id: number;
          type: string;
          status: string;
          rating: number | null;
          public_review: string | null;
          review_categories: ReviewCategory[];
          submitted_at: string;
          guest_name: string;
          listing_name: string;
          channel: string;
          is_approved: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          hostaway_id: number;
          type: string;
          status: string;
          rating?: number | null;
          public_review?: string | null;
          review_categories?: ReviewCategory[];
          submitted_at: string;
          guest_name: string;
          listing_name: string;
          channel?: string;
          is_approved?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          hostaway_id?: number;
          type?: string;
          status?: string;
          rating?: number | null;
          public_review?: string | null;
          review_categories?: ReviewCategory[];
          submitted_at?: string;
          guest_name?: string;
          listing_name?: string;
          channel?: string;
          is_approved?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export interface ReviewCategory {
  category: string;
  rating: number;
}

export type Review = Database['public']['Tables']['reviews']['Row'];
