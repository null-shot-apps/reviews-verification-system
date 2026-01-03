# ShowRoom - Tenant Review & Verification System

## Overview

ShowRoom is a Nigeria-focused rental platform with a comprehensive tenant review and verification system. The system ensures only verified tenants can submit reviews, preventing spam and ensuring authenticity.

## Key Features

### 1. Multi-Method Tenant Verification

Tenants can be verified through **any one** of the following methods:

- **Landlord Confirmation**: Landlord manually confirms the tenant has rented their property
- **Rental Duration Threshold**: Automatic verification after 3+ months of rental
- **Admin Approval**: Manual approval by platform administrators

### 2. Immutable Reviews

- Reviews **cannot be edited or deleted** after submission
- Ensures authenticity and prevents manipulation
- Landlords and agents can reply publicly but cannot remove reviews

### 3. Factual Review Categories

Reviews cover specific, factual categories:

- **Power Supply**: Accuracy of power supply claims (hours per day, generator backup)
- **Water Availability**: Reliability of water supply (borehole, tap water, frequency)
- **Flooding Issues**: Drainage and flooding during rainy season (1=severe, 5=none)
- **Security**: Security measures and neighborhood safety
- **Landlord Behavior**: Professionalism, responsiveness, maintenance handling
- **Agent Behavior**: Agent professionalism (optional, if property has an agent)

Each category includes:
- 1-5 star rating
- Detailed text comment (minimum 10 characters)

### 4. Spam Prevention

- **Duplicate Prevention**: One review per tenant per property
- **Cooldown Period**: 24-hour cooldown between submission attempts
- **Verification Required**: Only verified tenants can submit reviews
- **Submission Logging**: Tracks all submission attempts with timestamps

### 5. Public Landlord/Agent Replies

- Landlords and agents can reply publicly to reviews
- One reply per user per review
- Replies are immutable (cannot be edited or deleted)
- Provides transparency and accountability

## User Roles

### Tenant
- View properties and reviews
- Submit reviews (if verified)
- Track verification status

### Landlord
- View their properties
- Confirm tenant verifications
- Reply to reviews on their properties
- Cannot remove or hide reviews

### Agent
- View properties they manage
- Reply to reviews on managed properties
- Cannot remove or hide reviews

### Admin
- Approve tenant verifications
- View all verifications and reviews
- Monitor system health

## Pages & Routes

### Public Pages

- **`/`** - Landing page with property listings and review counts
- **`/property/[id]`** - Property detail page with reviews and verification status

### Dashboard Pages

- **`/landlord`** - Landlord dashboard for confirming tenants
- **`/admin`** - Admin dashboard for managing verifications

## Data Models

### User
```typescript
{
  id: string;
  email: string;
  name: string;
  role: 'tenant' | 'landlord' | 'agent' | 'admin';
  phoneNumber?: string;
  createdAt: Date;
}
```

### Property
```typescript
{
  id: string;
  title: string;
  address: string;
  landlordId: string;
  agentId?: string;
  createdAt: Date;
}
```

### Rental
```typescript
{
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
```

### TenantVerification
```typescript
{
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
```

### Review
```typescript
{
  id: string;
  propertyId: string;
  tenantId: string;
  rentalId: string;
  verificationId: string;
  ratings: {
    powerSupply: number; // 1-5
    waterAvailability: number; // 1-5
    floodingIssues: number; // 1-5
    security: number; // 1-5
    landlordBehavior: number; // 1-5
    agentBehavior?: number; // 1-5 (optional)
  };
  powerSupplyComment: string;
  waterAvailabilityComment: string;
  floodingComment: string;
  securityComment: string;
  landlordBehaviorComment: string;
  agentBehaviorComment?: string;
  overallComment: string;
  isVerified: boolean;
  createdAt: Date;
  // NO updatedAt or deletedAt - immutable!
}
```

### ReviewReply
```typescript
{
  id: string;
  reviewId: string;
  userId: string;
  userRole: 'landlord' | 'agent';
  content: string;
  createdAt: Date;
  // NO updatedAt or deletedAt - immutable!
}
```

## Validation Rules

### Review Submission
1. Tenant must have a rental record for the property
2. Tenant must be verified (any verification method)
3. Tenant cannot have already reviewed the property
4. Must respect 24-hour cooldown period
5. All required ratings must be 1-5
6. All required comments must be at least 10 characters

### Reply Submission
1. User must be landlord or agent
2. Landlord can only reply to reviews on their properties
3. Agent can only reply to reviews on properties they manage
4. One reply per user per review
5. Reply must be at least 10 characters

### Verification
1. Landlord confirmation: Landlord must own the property
2. Rental duration: Automatically checked (3+ months)
3. Admin approval: User must have admin role

## Demo Data

The system includes demo data with:
- 1 tenant (John Doe)
- 1 landlord (Mrs. Adebayo)
- 1 agent (Chidi Properties)
- 1 admin (Admin User)
- 1 property (3 Bedroom Flat in Lekki Phase 1)
- 1 active rental (6 months duration)
- 1 verified tenant (landlord confirmed + duration met)
- 1 sample review with landlord reply

### Demo User IDs
- Tenant: `tenant-1`
- Landlord: `landlord-1`
- Agent: `agent-1`
- Admin: `admin-1`

## Integration Points

### Authentication System
The system expects a user authentication context that provides:
- Current user ID
- Current user role
- User session management

Currently uses mock user (`tenant-1`) for demo. Replace with actual auth in production.

### Database
Currently uses in-memory storage (`Map` objects) for demo purposes.

**Production Integration:**
- Replace `src/lib/db.ts` with actual database queries
- Recommended: Cloudflare D1, PostgreSQL, or MongoDB
- All database operations are abstracted in `src/lib/actions.ts`

### Video Upload System
Reviews can be extended to include video testimonials:
- Add `videoUrl?: string` to Review model
- Integrate with existing video upload system
- Add video player to ReviewCard component

### Search System
Reviews can enhance search functionality:
- Index review ratings for property ranking
- Filter properties by minimum rating thresholds
- Search review comments for keywords

## Security Considerations

### Implemented
- ✅ Verification required before review submission
- ✅ Duplicate review prevention
- ✅ Spam cooldown period
- ✅ Role-based access control
- ✅ Immutable reviews and replies
- ✅ Submission logging for audit trail

### Production Requirements
- 🔒 Add rate limiting on API endpoints
- 🔒 Implement CAPTCHA for review submission
- 🔒 Add IP-based spam detection
- 🔒 Implement content moderation for offensive language
- 🔒 Add email verification for new users
- 🔒 Implement proper authentication (JWT, OAuth, etc.)

## Future Enhancements

1. **Review Helpfulness Voting**: Allow users to mark reviews as helpful
2. **Review Photos**: Allow tenants to upload photos with reviews
3. **Review Videos**: Integrate video testimonials
4. **Landlord Verification**: Verify landlord identity before listing properties
5. **Review Analytics**: Dashboard showing review trends and insights
6. **Email Notifications**: Notify landlords/agents of new reviews
7. **Review Reporting**: Allow users to report inappropriate reviews
8. **Multi-language Support**: Support for Nigerian languages
9. **Mobile App**: Native iOS/Android apps
10. **Review Incentives**: Reward verified tenants for honest reviews

## Technical Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS 4
- **Deployment**: Cloudflare (OpenNext)
- **Language**: TypeScript
- **State Management**: React hooks
- **Data Storage**: In-memory (demo) - replace with database

## Getting Started

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Deploy to Cloudflare
pnpm deploy
```

## Environment Variables

```env
# Add these in production
DATABASE_URL=your_database_url
AUTH_SECRET=your_auth_secret
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_api_token
```

## License

Proprietary - ShowRoom Nigeria

