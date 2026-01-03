'use client';

import { useState } from 'react';
import { ReviewRatings } from '@/lib/types';

interface ReviewFormProps {
  propertyId: string;
  tenantId: string;
  hasAgent: boolean;
  onSubmit: (data: {
    ratings: ReviewRatings;
    powerSupplyComment: string;
    waterAvailabilityComment: string;
    floodingComment: string;
    securityComment: string;
    landlordBehaviorComment: string;
    agentBehaviorComment?: string;
    overallComment: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export default function ReviewForm({
  hasAgent,
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  const [ratings, setRatings] = useState<ReviewRatings>({
    powerSupply: 0,
    waterAvailability: 0,
    floodingIssues: 0,
    security: 0,
    landlordBehavior: 0,
    agentBehavior: hasAgent ? 0 : undefined,
  });

  const [comments, setComments] = useState({
    powerSupplyComment: '',
    waterAvailabilityComment: '',
    floodingComment: '',
    securityComment: '',
    landlordBehaviorComment: '',
    agentBehaviorComment: '',
    overallComment: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleRatingChange = (category: keyof ReviewRatings, value: number) => {
    setRatings((prev) => ({ ...prev, [category]: value }));
  };

  const handleCommentChange = (field: string, value: string) => {
    setComments((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate all ratings are set
    if (
      ratings.powerSupply === 0 ||
      ratings.waterAvailability === 0 ||
      ratings.floodingIssues === 0 ||
      ratings.security === 0 ||
      ratings.landlordBehavior === 0 ||
      (hasAgent && ratings.agentBehavior === 0)
    ) {
      setError('Please provide all ratings.');
      return;
    }

    // Validate all comments
    if (
      comments.powerSupplyComment.trim().length < 10 ||
      comments.waterAvailabilityComment.trim().length < 10 ||
      comments.floodingComment.trim().length < 10 ||
      comments.securityComment.trim().length < 10 ||
      comments.landlordBehaviorComment.trim().length < 10 ||
      comments.overallComment.trim().length < 10 ||
      (hasAgent && comments.agentBehaviorComment.trim().length < 10)
    ) {
      setError('All comments must be at least 10 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        ratings,
        ...comments,
        agentBehaviorComment: hasAgent ? comments.agentBehaviorComment : undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  const RatingInput = ({
    label,
    category,
    description,
  }: {
    label: string;
    category: keyof ReviewRatings;
    description: string;
  }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-900">{label}</label>
      <p className="text-xs text-gray-500">{description}</p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleRatingChange(category, star)}
            className="focus:outline-none"
          >
            <svg
              className={`w-8 h-8 transition-colors ${
                star <= (ratings[category] || 0)
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300 hover:text-yellow-200'
              }`}
              viewBox="0 0 20 20"
            >
              <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg border border-gray-200">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Write Your Review</h2>
        <p className="text-sm text-gray-600">
          Share your honest experience to help other tenants make informed decisions.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Power Supply */}
      <div className="space-y-3">
        <RatingInput
          label="Power Supply"
          category="powerSupply"
          description="How accurate were the power supply claims?"
        />
        <textarea
          value={comments.powerSupplyComment}
          onChange={(e) => handleCommentChange('powerSupplyComment', e.target.value)}
          placeholder="Describe the power supply situation (hours per day, generator backup, etc.)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          rows={2}
          required
        />
      </div>

      {/* Water Availability */}
      <div className="space-y-3">
        <RatingInput
          label="Water Availability"
          category="waterAvailability"
          description="How reliable is the water supply?"
        />
        <textarea
          value={comments.waterAvailabilityComment}
          onChange={(e) => handleCommentChange('waterAvailabilityComment', e.target.value)}
          placeholder="Describe water availability (borehole, tap water, frequency, etc.)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          rows={2}
          required
        />
      </div>

      {/* Flooding Issues */}
      <div className="space-y-3">
        <RatingInput
          label="Flooding Issues"
          category="floodingIssues"
          description="1 = Severe flooding, 5 = No flooding at all"
        />
        <textarea
          value={comments.floodingComment}
          onChange={(e) => handleCommentChange('floodingComment', e.target.value)}
          placeholder="Describe any flooding issues during rainy season"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          rows={2}
          required
        />
      </div>

      {/* Security */}
      <div className="space-y-3">
        <RatingInput
          label="Security"
          category="security"
          description="How secure is the property and neighborhood?"
        />
        <textarea
          value={comments.securityComment}
          onChange={(e) => handleCommentChange('securityComment', e.target.value)}
          placeholder="Describe security measures (guards, gates, lighting, neighborhood safety, etc.)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          rows={2}
          required
        />
      </div>

      {/* Landlord Behavior */}
      <div className="space-y-3">
        <RatingInput
          label="Landlord Behavior"
          category="landlordBehavior"
          description="How professional and responsive is the landlord?"
        />
        <textarea
          value={comments.landlordBehaviorComment}
          onChange={(e) => handleCommentChange('landlordBehaviorComment', e.target.value)}
          placeholder="Describe your experience with the landlord (responsiveness, professionalism, maintenance, etc.)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          rows={2}
          required
        />
      </div>

      {/* Agent Behavior (if applicable) */}
      {hasAgent && (
        <div className="space-y-3">
          <RatingInput
            label="Agent Behavior"
            category="agentBehavior"
            description="How professional was the agent?"
          />
          <textarea
            value={comments.agentBehaviorComment}
            onChange={(e) => handleCommentChange('agentBehaviorComment', e.target.value)}
            placeholder="Describe your experience with the agent"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            rows={2}
            required
          />
        </div>
      )}

      {/* Overall Comment */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-900">Overall Experience</label>
        <textarea
          value={comments.overallComment}
          onChange={(e) => handleCommentChange('overallComment', e.target.value)}
          placeholder="Summarize your overall experience and any additional details"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          rows={4}
          required
        />
      </div>

      {/* Important Notice */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>Important:</strong> Reviews cannot be edited or deleted after submission. Please
          ensure your review is accurate and honest.
        </p>
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Review'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}


