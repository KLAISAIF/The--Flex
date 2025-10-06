import { useState, useEffect } from 'react';
import { Star, Filter, Calendar, TrendingUp, CheckCircle, XCircle, Download, ArrowUpDown, AlertTriangle } from 'lucide-react';
import type { Review } from '../lib/database.types';

interface PropertyStats {
  listing_name: string;
  total_reviews: number;
  approved_reviews: number;
  avg_rating: number;
  channels: Record<string, number>;
}

export default function ManagerDashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<PropertyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [showApprovedOnly, setShowApprovedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'rating'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  useEffect(() => {
    fetchReviews();
    fetchStats();
  }, [selectedProperty, selectedChannel, minRating, showApprovedOnly]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedProperty !== 'all') params.append('listing', selectedProperty);
      if (selectedChannel !== 'all') params.append('channel', selectedChannel);
      if (minRating > 0) params.append('minRating', minRating.toString());
      if (showApprovedOnly) params.append('approved', 'true');

      const response = await fetch(`${supabaseUrl}/functions/v1/reviews-api?${params}`, {
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
        },
      });
      const data = await response.json();
      setReviews(data.data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/reviews-api/stats`, {
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
        },
      });
      const data = await response.json();
      setStats(data.data || []);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const syncReviews = async () => {
    setSyncing(true);
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/hostaway-reviews`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        await fetchReviews();
        await fetchStats();
      }
    } catch (error) {
      console.error('Error syncing reviews:', error);
    } finally {
      setSyncing(false);
    }
  };

  const toggleApproval = async (reviewId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/reviews-api/${reviewId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_approved: !currentStatus }),
      });
      const data = await response.json();
      if (data.success) {
        await fetchReviews();
        await fetchStats();
      }
    } catch (error) {
      console.error('Error updating review:', error);
    }
  };

  const uniqueProperties = Array.from(new Set(reviews.map(r => r.listing_name)));
  const uniqueChannels = Array.from(new Set(reviews.map(r => r.channel)));

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getCategoryColor = (rating: number) => {
    if (rating >= 9) return 'text-green-600';
    if (rating >= 7) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getCategoryInsights = () => {
    const categoryScores: Record<string, number[]> = {};
    reviews.forEach(review => {
      review.review_categories?.forEach(cat => {
        if (!categoryScores[cat.category]) {
          categoryScores[cat.category] = [];
        }
        categoryScores[cat.category].push(cat.rating);
      });
    });

    const insights = Object.entries(categoryScores).map(([category, scores]) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      return { category, avg, count: scores.length };
    }).sort((a, b) => a.avg - b.avg);

    return insights;
  };

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortBy === 'date') {
      const dateA = new Date(a.submitted_at).getTime();
      const dateB = new Date(b.submitted_at).getTime();
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    } else {
      const ratingA = a.rating || 0;
      const ratingB = b.rating || 0;
      return sortOrder === 'desc' ? ratingB - ratingA : ratingA - ratingB;
    }
  });

  const toggleSort = (newSortBy: 'date' | 'rating') => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Reviews Dashboard</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">Manage and monitor property reviews</p>
            </div>
            <button
              onClick={syncReviews}
              disabled={syncing}
              className="bg-green-800 text-white px-4 sm:px-6 py-2.5 rounded-lg hover:bg-green-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base w-full sm:w-auto justify-center"
            >
              <Download className="w-4 h-4" />
              {syncing ? 'Syncing...' : 'Sync from Hostaway'}
            </button>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.listing_name} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="w-8 h-8 text-green-800" />
                <span className="text-2xl font-bold text-gray-900">
                  {stat.avg_rating.toFixed(1)}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 truncate" title={stat.listing_name}>{stat.listing_name}</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p>{stat.total_reviews} total reviews</p>
                <p className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-green-600" />
                  {stat.approved_reviews} approved
                </p>
                <div className="flex gap-2 flex-wrap mt-2">
                  {Object.entries(stat.channels).map(([channel, count]) => (
                    <span key={channel} className="bg-gray-100 px-2 py-1 rounded text-xs">
                      {channel}: {count}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Category Insights */}
        {reviews.length > 0 && getCategoryInsights().length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <h2 className="text-lg font-semibold text-gray-900">Areas for Improvement</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {getCategoryInsights().slice(0, 4).map((insight) => (
                <div key={insight.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {insight.category.replace(/_/g, ' ')}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          insight.avg >= 9 ? 'bg-green-600' : insight.avg >= 7 ? 'bg-yellow-600' : 'bg-red-600'
                        }`}
                        style={{ width: `${(insight.avg / 10) * 100}%` }}
                      />
                    </div>
                    <span className={`text-sm font-bold ${
                      insight.avg >= 9 ? 'text-green-600' : insight.avg >= 7 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {insight.avg.toFixed(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Property</label>
              <select
                value={selectedProperty}
                onChange={(e) => setSelectedProperty(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-700 focus:border-transparent"
              >
                <option value="all">All Properties</option>
                {uniqueProperties.map((property) => (
                  <option key={property} value={property}>{property}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Channel</label>
              <select
                value={selectedChannel}
                onChange={(e) => setSelectedChannel(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-700 focus:border-transparent"
              >
                <option value="all">All Channels</option>
                {uniqueChannels.map((channel) => (
                  <option key={channel} value={channel}>{channel}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Min Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-700 focus:border-transparent"
              >
                <option value="0">All Ratings</option>
                <option value="7">7+ Stars</option>
                <option value="8">8+ Stars</option>
                <option value="9">9+ Stars</option>
                <option value="10">10 Stars</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <button
                onClick={() => setShowApprovedOnly(!showApprovedOnly)}
                className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                  showApprovedOnly
                    ? 'bg-green-800 text-white border-green-800'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {showApprovedOnly ? 'Approved Only' : 'All Reviews'}
              </button>
            </div>
          </div>
        </div>

        {/* Sort Controls */}
        {reviews.length > 0 && (
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600">
              Showing {sortedReviews.length} {sortedReviews.length === 1 ? 'review' : 'reviews'}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => toggleSort('date')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  sortBy === 'date'
                    ? 'bg-green-800 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Calendar className="w-4 h-4" />
                Date
                {sortBy === 'date' && (
                  <ArrowUpDown className="w-3 h-3" />
                )}
              </button>
              <button
                onClick={() => toggleSort('rating')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  sortBy === 'rating'
                    ? 'bg-green-800 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Star className="w-4 h-4" />
                Rating
                {sortBy === 'rating' && (
                  <ArrowUpDown className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-600">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <p className="text-gray-600">No reviews found. Try syncing from Hostaway.</p>
            </div>
          ) : (
            sortedReviews.map((review) => (
              <div key={review.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                    <div className="flex-1 w-full">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{review.guest_name}</h3>
                        <span className="hidden sm:inline text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-600 line-clamp-1">{review.listing_name}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(review.submitted_at)}
                        </div>
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                          {review.channel}
                        </span>
                        {review.rating && (
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-medium">{review.rating}/10</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleApproval(review.id, review.is_approved)}
                      className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors w-full sm:w-auto text-sm ${
                        review.is_approved
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      {review.is_approved ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Approved
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          Not Approved
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-gray-700 mb-4 leading-relaxed">{review.public_review}</p>

                  {review.review_categories && review.review_categories.length > 0 && (
                    <div className="border-t border-gray-200 pt-4">
                      <p className="text-sm font-medium text-gray-700 mb-3">Category Ratings:</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {review.review_categories.map((cat, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                            <span className="text-sm text-gray-600 capitalize">
                              {cat.category.replace(/_/g, ' ')}
                            </span>
                            <span className={`text-sm font-semibold ${getCategoryColor(cat.rating)}`}>
                              {cat.rating}/10
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
