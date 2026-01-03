'use client';

import { Review, User, ReviewReply } from '@/lib/types';
import { useState } from 'react';

interface ReviewCardProps {
  review: Review;
  tenant?: User;
  replies: Array<ReviewReply & { user?: User }>;
  currentUserId?: string;
  currentUserRole?: string;
  onReply?: (reviewId: string, content: string) => Promise<void>;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-4 h-4 ${
            star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
          }`}
          viewBox="0 0 20 20"
        >
          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
        </svg>
      ))}
    </div>
  );
}

export default function ReviewCard({
  review,
  tenant,
  replies,
  currentUserId,
  currentUserRole,
  onReply,
}: ReviewCardProps) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canReply =
    currentUserId &&
    (currentUserRole === 'landlord' || currentUserRole === 'agent') &&
    !replies.find((r) => r.userId === currentUserId);

  const handleSubmitReply = async () => {
    if (!onReply || !replyContent.trim()) return;

    setIsSubmitting(true);
    try {
      await onReply(review.id, replyContent);
      setReplyContent('');
      setShowReplyForm(false);
    } catch (error) {
      console.error('Failed to submit reply:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating =
    (review.ratings.powerSupply +
      review.ratings.waterAvailability +
      review.ratings.floodingIssues +
      review.ratings.security +
      review.ratings.landlordBehavior +
      (review.ratings.agentBehavior || 0)) /
    (review.ratings.agentBehavior ? 6 : 5);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900">
              {tenant?.name || 'Anonymous Tenant'}
            </h3>
            {review.isVerified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Verified Tenant
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(review.createdAt).toLocaleDateString('en-NG', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2">
            <StarRating rating={Math.round(averageRating)} />
            <span className="text-sm font-medium text-gray-700">
              {averageRating.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Overall Comment */}
      <div className="mb-4">
        <p className="text-gray-700">{review.overallComment}</p>
      </div>

      {/* Detailed Ratings */}
      <div className="space-y-3 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-700">Power Supply</span>
              <StarRating rating={review.ratings.powerSupply} />
            </div>
            <p className="text-sm text-gray-600">{review.powerSupplyComment}</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-700">Water Availability</span>
              <StarRating rating={review.ratings.waterAvailability} />
            </div>
            <p className="text-sm text-gray-600">{review.waterAvailabilityComment}</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-700">Flooding Issues</span>
              <StarRating rating={review.ratings.floodingIssues} />
            </div>
            <p className="text-sm text-gray-600">{review.floodingComment}</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-700">Security</span>
              <StarRating rating={review.ratings.security} />
            </div>
            <p className="text-sm text-gray-600">{review.securityComment}</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-700">Landlord Behavior</span>
              <StarRating rating={review.ratings.landlordBehavior} />
            </div>
            <p className="text-sm text-gray-600">{review.landlordBehaviorComment}</p>
          </div>

          {review.ratings.agentBehavior && review.agentBehaviorComment && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">Agent Behavior</span>
                <StarRating rating={review.ratings.agentBehavior} />
              </div>
              <p className="text-sm text-gray-600">{review.agentBehaviorComment}</p>
            </div>
          )}
        </div>
      </div>

      {/* Replies */}
      {replies.length > 0 && (
        <div className="mt-4 space-y-3 border-t pt-4">
          {replies.map((reply) => (
            <div key={reply.id} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium text-gray-900">{reply.user?.name}</span>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                  {reply.userRole === 'landlord' ? 'Landlord' : 'Agent'}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(reply.createdAt).toLocaleDateString('en-NG')}
                </span>
              </div>
              <p className="text-gray-700 text-sm">{reply.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* Reply Button/Form */}
      {canReply && (
        <div className="mt-4 border-t pt-4">
          {!showReplyForm ? (
            <button
              onClick={() => setShowReplyForm(true)}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Reply to this review
            </button>
          ) : (
            <div className="space-y-2">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write your reply..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                rows={3}
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSubmitReply}
                  disabled={isSubmitting || replyContent.trim().length < 10}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Reply'}
                </button>
                <button
                  onClick={() => {
                    setShowReplyForm(false);
                    setReplyContent('');
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

