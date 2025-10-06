import { useState, useEffect } from 'react';
import { Star, User, Calendar, Award } from 'lucide-react';
import type { Review } from '../lib/database.types';

interface PropertyReviewsProps {
  propertyName: string;
}

export default function PropertyReviews({ propertyName }: PropertyReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  useEffect(() => {
    fetchApprovedReviews();
  }, [propertyName]);

  const fetchApprovedReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        listing: propertyName,
        approved: 'true',
      });

      const response = await fetch(`${supabaseUrl}/functions/v1/reviews-api?${params}`, {
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
        },
      });
      const data = await response.json();
      const approvedReviews = data.data || [];
      setReviews(approvedReviews);

      // Calculate average rating
      if (approvedReviews.length > 0) {
        const validRatings = approvedReviews.filter((r: Review) => r.rating !== null);
        if (validRatings.length > 0) {
          const sum = validRatings.reduce((acc: number, r: Review) => acc + (r.rating || 0), 0);
          setAverageRating(sum / validRatings.length);
        }
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
    });
  };

  const renderStars = (rating: number) => {
    const stars = Math.round(rating / 2);
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-5 h-5 ${
              i < stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const getCategoryAverage = (categoryName: string) => {
    const categoryRatings = reviews.flatMap(r =>
      r.review_categories.filter(c => c.category === categoryName)
    );
    if (categoryRatings.length === 0) return 0;
    const sum = categoryRatings.reduce((acc, c) => acc + c.rating, 0);
    return sum / categoryRatings.length;
  };

  const allCategories = Array.from(
    new Set(
      reviews.flatMap(r => r.review_categories.map(c => c.category))
    )
  );

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600">Loading reviews...</p>
          </div>
        </div>
      </section>
    );
  }

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <Award className="w-6 h-6 sm:w-8 sm:h-8 text-green-800" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">Guest Reviews</h2>
          </div>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 px-4">
            What our guests are saying about {propertyName}
          </p>
        </div>

        {/* Overall Rating Summary */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-8 sm:mb-12">
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
            <div className="flex flex-col items-center justify-center md:border-r border-gray-200 pb-6 md:pb-0">
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-2">
                {averageRating.toFixed(1)}
              </div>
              <div className="mb-3">{renderStars(averageRating)}</div>
              <p className="text-sm sm:text-base text-gray-600">
                Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </p>
            </div>
            <div className="space-y-3">
              {allCategories.slice(0, 4).map((category) => {
                const avg = getCategoryAverage(category);
                return (
                  <div key={category} className="flex items-center justify-between gap-3">
                    <span className="text-sm sm:text-base text-gray-700 capitalize font-medium flex-shrink-0">
                      {category.replace(/_/g, ' ')}
                    </span>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-20 sm:w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-800 h-2 rounded-full transition-all"
                          style={{ width: `${(avg / 10) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-900 w-8">
                        {avg.toFixed(1)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6"
            >
              {/* Review Header */}
              <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 mb-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 sm:w-6 sm:h-6 text-green-800" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900">{review.guest_name}</h3>
                    <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(review.submitted_at)}
                    </div>
                  </div>
                </div>
                {review.rating && (
                  <div className="flex flex-col items-end">
                    {renderStars(review.rating)}
                    <span className="text-sm font-semibold text-gray-700 mt-1">
                      {review.rating}/10
                    </span>
                  </div>
                )}
              </div>

              {/* Review Content */}
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">{review.public_review}</p>

              {/* Channel Badge */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Verified on</span>
                <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                  {review.channel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
