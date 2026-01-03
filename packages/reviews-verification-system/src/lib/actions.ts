'use server';

import { db, generateId } from './db';
import {
  Review,
  ReviewReply,
  ReviewSubmissionLog,
} from './types';
import {
  canTenantReview,
  validateRatings,
  validateComments,
  canReplyToReview,
  updateVerificationStatus,
} from './validation';

// Submit a review
export async function submitReview(
  tenantId: string,
  propertyId: string,
  reviewData: Omit<Review, 'id' | 'propertyId' | 'tenantId' | 'rentalId' | 'verificationId' | 'isVerified' | 'createdAt'>
): Promise<{ success: boolean; error?: string; reviewId?: string }> {
  // Validate tenant can review
  const canReview = canTenantReview(tenantId, propertyId);
  if (!canReview.isValid) {
    return { success: false, error: canReview.error };
  }

  // Validate ratings
  const ratingsValid = validateRatings(reviewData.ratings);
  if (!ratingsValid.isValid) {
    return { success: false, error: ratingsValid.error };
  }

  // Validate comments
  const commentsValid = validateComments(reviewData as Partial<Review>);
  if (!commentsValid.isValid) {
    return { success: false, error: commentsValid.error };
  }

  // Get rental and verification
  const rental = Array.from(db.rentals.values()).find(
    (r) => r.tenantId === tenantId && r.propertyId === propertyId
  );

  if (!rental) {
    return { success: false, error: 'Rental not found.' };
  }

  const verification = Array.from(db.verifications.values()).find(
    (v) => v.rentalId === rental.id
  );

  if (!verification) {
    return { success: false, error: 'Verification not found.' };
  }

  // Create review
  const reviewId = generateId();
  const review: Review = {
    id: reviewId,
    propertyId,
    tenantId,
    rentalId: rental.id,
    verificationId: verification.id,
    ...reviewData,
    isVerified: verification.isVerified,
    createdAt: new Date(),
  };

  db.reviews.set(reviewId, review);

  // Log submission for spam prevention
  const logId = generateId();
  const log: ReviewSubmissionLog = {
    id: logId,
    tenantId,
    propertyId,
    submittedAt: new Date(),
  };
  db.submissionLogs.set(logId, log);

  return { success: true, reviewId };
}

// Reply to a review
export async function replyToReview(
  userId: string,
  reviewId: string,
  content: string
): Promise<{ success: boolean; error?: string; replyId?: string }> {
  // Validate user can reply
  const canReply = canReplyToReview(userId, reviewId);
  if (!canReply.isValid) {
    return { success: false, error: canReply.error };
  }

  // Validate content
  if (!content || content.trim().length < 10) {
    return { success: false, error: 'Reply must be at least 10 characters.' };
  }

  const user = db.users.get(userId);
  if (!user) {
    return { success: false, error: 'User not found.' };
  }

  // Create reply
  const replyId = generateId();
  const reply: ReviewReply = {
    id: replyId,
    reviewId,
    userId,
    userRole: user.role as 'landlord' | 'agent',
    content: content.trim(),
    createdAt: new Date(),
  };

  db.reviewReplies.set(replyId, reply);

  return { success: true, replyId };
}

// Landlord confirms tenant verification
export async function confirmTenantVerification(
  landlordId: string,
  verificationId: string
): Promise<{ success: boolean; error?: string }> {
  const verification = db.verifications.get(verificationId);
  if (!verification) {
    return { success: false, error: 'Verification not found.' };
  }

  const rental = db.rentals.get(verification.rentalId);
  if (!rental) {
    return { success: false, error: 'Rental not found.' };
  }

  if (rental.landlordId !== landlordId) {
    return { success: false, error: 'You can only confirm your own tenants.' };
  }

  verification.landlordConfirmed = true;
  verification.landlordConfirmedAt = new Date();
  verification.isVerified = true;
  verification.updatedAt = new Date();

  db.verifications.set(verificationId, verification);

  return { success: true };
}

// Admin approves tenant verification
export async function adminApproveVerification(
  adminId: string,
  verificationId: string
): Promise<{ success: boolean; error?: string }> {
  const admin = db.users.get(adminId);
  if (!admin || admin.role !== 'admin') {
    return { success: false, error: 'Only admins can approve verifications.' };
  }

  const verification = db.verifications.get(verificationId);
  if (!verification) {
    return { success: false, error: 'Verification not found.' };
  }

  verification.adminApproved = true;
  verification.adminApprovedAt = new Date();
  verification.adminApprovedBy = adminId;
  verification.isVerified = true;
  verification.updatedAt = new Date();

  db.verifications.set(verificationId, verification);

  return { success: true };
}

// Get reviews for a property
export async function getPropertyReviews(propertyId: string) {
  const reviews = Array.from(db.reviews.values())
    .filter((r) => r.propertyId === propertyId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const reviewsWithDetails = reviews.map((review) => {
    const tenant = db.users.get(review.tenantId);
    const replies = Array.from(db.reviewReplies.values())
      .filter((r) => r.reviewId === review.id)
      .map((reply) => ({
        ...reply,
        user: db.users.get(reply.userId),
      }));

    return {
      ...review,
      tenant,
      replies,
    };
  });

  return reviewsWithDetails;
}

// Get tenant's verification status for a property
export async function getTenantVerificationStatus(tenantId: string, propertyId: string) {
  const rental = Array.from(db.rentals.values()).find(
    (r) => r.tenantId === tenantId && r.propertyId === propertyId
  );

  if (!rental) {
    return null;
  }

  const verification = Array.from(db.verifications.values()).find(
    (v) => v.rentalId === rental.id
  );

  if (!verification) {
    return null;
  }

  // Update verification status based on rental duration
  updateVerificationStatus(verification.id);

  return db.verifications.get(verification.id);
}

// Check if tenant has already reviewed a property
export async function hasReviewed(tenantId: string, propertyId: string): Promise<boolean> {
  const review = Array.from(db.reviews.values()).find(
    (r) => r.tenantId === tenantId && r.propertyId === propertyId
  );
  return !!review;
}


