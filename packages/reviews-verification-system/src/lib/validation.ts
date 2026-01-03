import { db, calculateRentalDuration } from './db';
import { Review, ReviewRatings } from './types';

const MINIMUM_RENTAL_DURATION_MONTHS = 3;
const REVIEW_COOLDOWN_HOURS = 24; // Prevent spam submissions

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// Check if tenant can submit a review for a property
export function canTenantReview(tenantId: string, propertyId: string): ValidationResult {
  // 1. Check if rental exists
  const rental = Array.from(db.rentals.values()).find(
    (r) => r.tenantId === tenantId && r.propertyId === propertyId
  );

  if (!rental) {
    return {
      isValid: false,
      error: 'You must have rented this property to leave a review.',
    };
  }

  // 2. Check if verification exists and is verified
  const verification = Array.from(db.verifications.values()).find(
    (v) => v.rentalId === rental.id
  );

  if (!verification) {
    return {
      isValid: false,
      error: 'Your tenancy needs to be verified before you can review.',
    };
  }

  if (!verification.isVerified) {
    return {
      isValid: false,
      error: 'Your tenancy verification is pending. You can review once verified.',
    };
  }

  // 3. Check for duplicate review
  const existingReview = Array.from(db.reviews.values()).find(
    (r) => r.tenantId === tenantId && r.propertyId === propertyId
  );

  if (existingReview) {
    return {
      isValid: false,
      error: 'You have already submitted a review for this property.',
    };
  }

  // 4. Check submission cooldown (spam prevention)
  const recentSubmission = Array.from(db.submissionLogs.values()).find(
    (log) => {
      if (log.tenantId !== tenantId || log.propertyId !== propertyId) return false;
      const hoursSince = (Date.now() - log.submittedAt.getTime()) / (1000 * 60 * 60);
      return hoursSince < REVIEW_COOLDOWN_HOURS;
    }
  );

  if (recentSubmission) {
    return {
      isValid: false,
      error: 'Please wait 24 hours before attempting to submit another review.',
    };
  }

  return { isValid: true };
}

// Validate review ratings
export function validateRatings(ratings: ReviewRatings): ValidationResult {
  const requiredFields: (keyof ReviewRatings)[] = [
    'powerSupply',
    'waterAvailability',
    'floodingIssues',
    'security',
    'landlordBehavior',
  ];

  for (const field of requiredFields) {
    const value = ratings[field];
    if (value === undefined || value === null) {
      return {
        isValid: false,
        error: `Rating for ${field} is required.`,
      };
    }
    if (value < 1 || value > 5) {
      return {
        isValid: false,
        error: `Rating for ${field} must be between 1 and 5.`,
      };
    }
  }

  // Agent behavior is optional
  if (ratings.agentBehavior !== undefined) {
    if (ratings.agentBehavior < 1 || ratings.agentBehavior > 5) {
      return {
        isValid: false,
        error: 'Rating for agentBehavior must be between 1 and 5.',
      };
    }
  }

  return { isValid: true };
}

// Validate review comments
export function validateComments(review: Partial<Review>): ValidationResult {
  const requiredComments = [
    'powerSupplyComment',
    'waterAvailabilityComment',
    'floodingComment',
    'securityComment',
    'landlordBehaviorComment',
    'overallComment',
  ];

  for (const field of requiredComments) {
    const value = review[field as keyof Review];
    if (!value || (typeof value === 'string' && value.trim().length < 10)) {
      return {
        isValid: false,
        error: `${field} must be at least 10 characters.`,
      };
    }
  }

  return { isValid: true };
}

// Check if user can reply to a review
export function canReplyToReview(userId: string, reviewId: string): ValidationResult {
  const review = db.reviews.get(reviewId);
  if (!review) {
    return { isValid: false, error: 'Review not found.' };
  }

  const user = db.users.get(userId);
  if (!user) {
    return { isValid: false, error: 'User not found.' };
  }

  // Only landlords and agents can reply
  if (user.role !== 'landlord' && user.role !== 'agent') {
    return {
      isValid: false,
      error: 'Only landlords and agents can reply to reviews.',
    };
  }

  // Check if user is associated with the property
  const property = db.properties.get(review.propertyId);
  if (!property) {
    return { isValid: false, error: 'Property not found.' };
  }

  if (user.role === 'landlord' && property.landlordId !== userId) {
    return {
      isValid: false,
      error: 'You can only reply to reviews for your properties.',
    };
  }

  if (user.role === 'agent' && property.agentId !== userId) {
    return {
      isValid: false,
      error: 'You can only reply to reviews for properties you manage.',
    };
  }

  // Check if user already replied
  const existingReply = Array.from(db.reviewReplies.values()).find(
    (r) => r.reviewId === reviewId && r.userId === userId
  );

  if (existingReply) {
    return {
      isValid: false,
      error: 'You have already replied to this review.',
    };
  }

  return { isValid: true };
}

// Update verification status based on rental duration
export function updateVerificationStatus(verificationId: string): void {
  const verification = db.verifications.get(verificationId);
  if (!verification) return;

  const rental = db.rentals.get(verification.rentalId);
  if (!rental) return;

  const durationMonths = calculateRentalDuration(rental.startDate, rental.endDate);
  
  if (durationMonths >= MINIMUM_RENTAL_DURATION_MONTHS) {
    verification.rentalDurationMet = true;
  }

  // Update isVerified if any method is satisfied
  verification.isVerified =
    verification.landlordConfirmed ||
    verification.rentalDurationMet ||
    verification.adminApproved;

  verification.updatedAt = new Date();
  db.verifications.set(verificationId, verification);
}

