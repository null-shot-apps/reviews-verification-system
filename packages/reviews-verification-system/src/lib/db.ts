// Mock database - In production, replace with actual database (Cloudflare D1, PostgreSQL, etc.)
import {
  User,
  Property,
  Rental,
  TenantVerification,
  Review,
  ReviewReply,
  ReviewSubmissionLog,
} from './types';

// In-memory storage (replace with actual database)
export const db = {
  users: new Map<string, User>(),
  properties: new Map<string, Property>(),
  rentals: new Map<string, Rental>(),
  verifications: new Map<string, TenantVerification>(),
  reviews: new Map<string, Review>(),
  reviewReplies: new Map<string, ReviewReply>(),
  submissionLogs: new Map<string, ReviewSubmissionLog>(),
};

// Helper functions
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function calculateRentalDuration(startDate: Date, endDate?: Date): number {
  const end = endDate || new Date();
  const diffTime = Math.abs(end.getTime() - startDate.getTime());
  const diffMonths = diffTime / (1000 * 60 * 60 * 24 * 30);
  return diffMonths;
}

// Seed some demo data
export function seedDemoData() {
  // Create users
  const tenant1: User = {
    id: 'tenant-1',
    email: 'john@example.com',
    name: 'John Doe',
    role: 'tenant',
    phoneNumber: '+234-800-000-0001',
    createdAt: new Date('2024-01-15'),
  };

  const landlord1: User = {
    id: 'landlord-1',
    email: 'landlord@example.com',
    name: 'Mrs. Adebayo',
    role: 'landlord',
    phoneNumber: '+234-800-000-0002',
    createdAt: new Date('2023-06-01'),
  };

  const agent1: User = {
    id: 'agent-1',
    email: 'agent@example.com',
    name: 'Chidi Properties',
    role: 'agent',
    phoneNumber: '+234-800-000-0003',
    createdAt: new Date('2023-08-10'),
  };

  const admin1: User = {
    id: 'admin-1',
    email: 'admin@showroom.ng',
    name: 'Admin User',
    role: 'admin',
    createdAt: new Date('2023-01-01'),
  };

  db.users.set(tenant1.id, tenant1);
  db.users.set(landlord1.id, landlord1);
  db.users.set(agent1.id, agent1);
  db.users.set(admin1.id, admin1);

  // Create property
  const property1: Property = {
    id: 'property-1',
    title: '3 Bedroom Flat in Lekki Phase 1',
    address: '15 Admiralty Way, Lekki Phase 1, Lagos',
    landlordId: landlord1.id,
    agentId: agent1.id,
    createdAt: new Date('2024-01-01'),
  };

  db.properties.set(property1.id, property1);

  // Create rental (started 6 months ago - meets duration threshold)
  const rental1: Rental = {
    id: 'rental-1',
    propertyId: property1.id,
    tenantId: tenant1.id,
    landlordId: landlord1.id,
    agentId: agent1.id,
    startDate: new Date('2024-07-01'),
    status: 'active',
    createdAt: new Date('2024-07-01'),
  };

  db.rentals.set(rental1.id, rental1);

  // Create verification (landlord confirmed + duration met)
  const verification1: TenantVerification = {
    id: 'verification-1',
    rentalId: rental1.id,
    tenantId: tenant1.id,
    propertyId: property1.id,
    verificationMethods: ['landlord_confirmation', 'rental_duration'],
    landlordConfirmed: true,
    landlordConfirmedAt: new Date('2024-10-01'),
    rentalDurationMet: true,
    adminApproved: false,
    isVerified: true,
    createdAt: new Date('2024-07-01'),
    updatedAt: new Date('2024-10-01'),
  };

  db.verifications.set(verification1.id, verification1);

  // Create a sample review
  const review1: Review = {
    id: 'review-1',
    propertyId: property1.id,
    tenantId: tenant1.id,
    rentalId: rental1.id,
    verificationId: verification1.id,
    ratings: {
      powerSupply: 4,
      waterAvailability: 5,
      floodingIssues: 5,
      security: 4,
      landlordBehavior: 5,
      agentBehavior: 4,
    },
    powerSupplyComment: 'Power supply is fairly stable. NEPA comes about 18 hours daily, and the estate has a backup generator.',
    waterAvailabilityComment: 'Excellent water supply. Borehole water is always available, and the estate also has water treatment.',
    floodingComment: 'No flooding issues at all. The drainage system works perfectly even during heavy rain.',
    securityComment: 'Good security with 24/7 guards at the estate gate. However, could use more lighting at night.',
    landlordBehaviorComment: 'Mrs. Adebayo is very professional and responsive. She handles repairs quickly and communicates well.',
    agentBehaviorComment: 'Chidi Properties was helpful during the rental process, though sometimes slow to respond.',
    overallComment: 'Overall, this is a great property in a good location. The landlord is excellent, and the amenities are as advertised. Would recommend!',
    isVerified: true,
    createdAt: new Date('2024-12-15'),
  };

  db.reviews.set(review1.id, review1);

  // Create a landlord reply
  const reply1: ReviewReply = {
    id: 'reply-1',
    reviewId: review1.id,
    userId: landlord1.id,
    userRole: 'landlord',
    content: 'Thank you John for your honest review! I\'m glad you\'re enjoying the property. I\'ve noted your feedback about the lighting and will work with the estate management to improve it. Please don\'t hesitate to reach out if you need anything.',
    createdAt: new Date('2024-12-16'),
  };

  db.reviewReplies.set(reply1.id, reply1);
}

// Initialize demo data
seedDemoData();

