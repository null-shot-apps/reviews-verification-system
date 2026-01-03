// User roles
export type UserRole = 'tenant' | 'landlord' | 'agent' | 'admin';

// User type
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phoneNumber?: string;
  createdAt: Date;
}

// Property type
export interface Property {
  id: string;
  title: string;
  address: string;
  landlordId: string;
  agentId?: string;
  createdAt: Date;
}

// Rental record - tracks tenant-property relationships
export interface Rental {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  agentId?: string;
  startDate: Date;
  endDate?: Date;
  status: 'active' | 'completed' | 'terminated';
  createdAt: Date;
}

// Verification methods
export type VerificationMethod = 'landlord_confirmation' | 'rental_duration' | 'admin_approval';

export interface TenantVerification {
  id: string;
  rentalId: string;
  tenantId: string;
  propertyId: string;
  verificationMethods: VerificationMethod[];
  landlordConfirmed: boolean;
  landlordConfirmedAt?: Date;
  rentalDurationMet: boolean; // 3+ months
  adminApproved: boolean;
  adminApprovedAt?: Date;
  adminApprovedBy?: string;
  isVerified: boolean; // true if ANY method is satisfied
  createdAt: Date;
  updatedAt: Date;
}

// Review categories with ratings
export interface ReviewRatings {
  powerSupply: number; // 1-5: accuracy of power supply claims
  waterAvailability: number; // 1-5: water availability rating
  floodingIssues: number; // 1-5: 1 = severe flooding, 5 = no flooding
  security: number; // 1-5: security rating
  landlordBehavior: number; // 1-5: landlord professionalism
  agentBehavior?: number; // 1-5: agent professionalism (optional)
}

export interface Review {
  id: string;
  propertyId: string;
  tenantId: string;
  rentalId: string;
  verificationId: string;
  ratings: ReviewRatings;
  powerSupplyComment: string;
  waterAvailabilityComment: string;
  floodingComment: string;
  securityComment: string;
  landlordBehaviorComment: string;
  agentBehaviorComment?: string;
  overallComment: string;
  isVerified: boolean; // copied from verification at time of submission
  createdAt: Date;
  // Immutable - no updatedAt or deletedAt
}

// Reply to review (from landlord or agent)
export interface ReviewReply {
  id: string;
  reviewId: string;
  userId: string; // landlord or agent
  userRole: 'landlord' | 'agent';
  content: string;
  createdAt: Date;
  // Immutable - no updatedAt or deletedAt
}

// Spam prevention tracking
export interface ReviewSubmissionLog {
  id: string;
  tenantId: string;
  propertyId: string;
  ipAddress?: string;
  userAgent?: string;
  submittedAt: Date;
}

