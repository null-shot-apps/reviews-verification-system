'use client';

import React, { use, useEffect, useState } from 'react';
import { db } from '@/lib/db';
import { Property, Review, User, ReviewReply, TenantVerification } from '@/lib/types';
import ReviewCard from '@/components/ReviewCard';
import ReviewForm from '@/components/ReviewForm';
import VerificationStatus from '@/components/VerificationStatus';
import {
  getPropertyReviews,
  getTenantVerificationStatus,
  hasReviewed,
  submitReview,
  replyToReview,
} from '@/lib/actions';

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

export default function PropertyPage({ params }: PropertyPageProps) {
  const { id } = use(params);
  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<
    Array<Review & { tenant?: User; replies: Array<ReviewReply & { user?: User }> }>
  >([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [verification, setVerification] = useState<TenantVerification | null>(null);
  const [hasReviewedProperty, setHasReviewedProperty] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadPropertyData = React.useCallback(async () => {
    setLoading(true);

    // Get property
    const prop = db.properties.get(id);
    setProperty(prop || null);

    // Get reviews
    const reviewsData = await getPropertyReviews(id);
    setReviews(reviewsData);

    // Simulate current user (in production, get from auth context)
    // For demo, we'll use tenant-1
    const user = db.users.get('tenant-1');
    setCurrentUser(user || null);

    if (user && user.role === 'tenant') {
      // Get verification status
      const verificationStatus = await getTenantVerificationStatus(user.id, id);
      setVerification(verificationStatus || null);

      // Check if already reviewed
      const reviewed = await hasReviewed(user.id, id);
      setHasReviewedProperty(reviewed);
    }

    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadPropertyData();
  }, [loadPropertyData]);

  const handleSubmitReview = async (reviewData: any) => {
    if (!currentUser) return;

    const result = await submitReview(currentUser.id, id, reviewData);

    if (result.success) {
      setShowReviewForm(false);
      await loadPropertyData();
    } else {
      throw new Error(result.error || 'Failed to submit review');
    }
  };

  const handleReplyToReview = async (reviewId: string, content: string) => {
    if (!currentUser) return;

    const result = await replyToReview(currentUser.id, reviewId, content);

    if (result.success) {
      await loadPropertyData();
    } else {
      throw new Error(result.error || 'Failed to submit reply');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading property...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Property Not Found</h1>
          <p className="mt-2 text-gray-600">The property you&apos;re looking for doesn&apos;t exist.</p>
        </div>
      </div>
    );
  }

  const landlord = db.users.get(property.landlordId);
  const agent = property.agentId ? db.users.get(property.agentId) : undefined;

  const canReview =
    currentUser?.role === 'tenant' &&
    verification?.isVerified === true &&
    !hasReviewedProperty;

  // Calculate average ratings
  const averageRatings = reviews.length > 0
    ? {
        overall: reviews.reduce((sum, r) => {
          const avg =
            (r.ratings.powerSupply +
              r.ratings.waterAvailability +
              r.ratings.floodingIssues +
              r.ratings.security +
              r.ratings.landlordBehavior +
              (r.ratings.agentBehavior || 0)) /
            (r.ratings.agentBehavior ? 6 : 5);
          return sum + avg;
        }, 0) / reviews.length,
        powerSupply: reviews.reduce((sum, r) => sum + r.ratings.powerSupply, 0) / reviews.length,
        waterAvailability: reviews.reduce((sum, r) => sum + r.ratings.waterAvailability, 0) / reviews.length,
        floodingIssues: reviews.reduce((sum, r) => sum + r.ratings.floodingIssues, 0) / reviews.length,
        security: reviews.reduce((sum, r) => sum + r.ratings.security, 0) / reviews.length,
        landlordBehavior: reviews.reduce((sum, r) => sum + r.ratings.landlordBehavior, 0) / reviews.length,
      }
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">ShowRoom</h1>
          <p className="text-sm text-gray-600">Nigeria&apos;s Trusted Rental Platform</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Property Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
          <p className="text-gray-600 mb-4">{property.address}</p>
          
          <div className="flex flex-wrap gap-4 text-sm">
            <div>
              <span className="text-gray-500">Landlord:</span>{' '}
              <span className="font-medium text-gray-900">{landlord?.name}</span>
            </div>
            {agent && (
              <div>
                <span className="text-gray-500">Agent:</span>{' '}
                <span className="font-medium text-gray-900">{agent?.name || 'N/A'}</span>
              </div>
            )}
          </div>

          {/* Average Ratings Summary */}
          {averageRatings && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Average Ratings ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Overall</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {averageRatings.overall.toFixed(1)}
                    <span className="text-base text-gray-500">/5</span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Power Supply</div>
                  <div className="text-xl font-semibold text-gray-900">
                    {averageRatings.powerSupply.toFixed(1)}/5
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Water</div>
                  <div className="text-xl font-semibold text-gray-900">
                    {averageRatings.waterAvailability.toFixed(1)}/5
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Flooding</div>
                  <div className="text-xl font-semibold text-gray-900">
                    {averageRatings.floodingIssues.toFixed(1)}/5
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Security</div>
                  <div className="text-xl font-semibold text-gray-900">
                    {averageRatings.security.toFixed(1)}/5
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Landlord</div>
                  <div className="text-xl font-semibold text-gray-900">
                    {averageRatings.landlordBehavior.toFixed(1)}/5
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tenant Actions */}
        {currentUser?.role === 'tenant' && (
          <div className="mb-6">
            <VerificationStatus verification={verification} canReview={canReview} />

            {canReview && !showReviewForm && (
              <button
                onClick={() => setShowReviewForm(true)}
                className="mt-4 w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Write a Review
              </button>
            )}

            {hasReviewedProperty && (
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  You have already submitted a review for this property.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Review Form */}
        {showReviewForm && (
          <div className="mb-6">
            <ReviewForm
              propertyId={id}
              tenantId={currentUser!.id}
              hasAgent={!!property.agentId}
              onSubmit={handleSubmitReview}
              onCancel={() => setShowReviewForm(false)}
            />
          </div>
        )}

        {/* Reviews List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
              <svg
                className="w-12 h-12 text-gray-400 mx-auto mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
              <p className="text-gray-600">
                Be the first to share your experience with this property.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  tenant={review.tenant}
                  replies={review.replies}
                  currentUserId={currentUser?.id}
                  currentUserRole={currentUser?.role}
                  onReply={handleReplyToReview}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}





