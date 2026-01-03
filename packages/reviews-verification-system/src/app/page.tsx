'use client';

import Link from 'next/link';
import { db } from '@/lib/db';
import PageNav from '@/components/PageNav';

export default function Landing() {
  const properties = Array.from(db.properties.values());
  const totalReviews = db.reviews.size;
  const verifiedTenants = Array.from(db.verifications.values()).filter(v => v.isVerified).length;

  return (
    <>
      <PageNav />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">ShowRoom</h1>
                <p className="text-sm text-gray-600 mt-1">Nigeria&apos;s Trusted Rental Platform</p>
              </div>
              <div className="flex gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{totalReviews}</div>
                  <div className="text-xs text-gray-600">Reviews</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{verifiedTenants}</div>
                  <div className="text-xs text-gray-600">Verified Tenants</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Find Your Perfect Home
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Read verified tenant reviews covering power supply, water availability, flooding, 
              security, and landlord behavior. Make informed rental decisions.
            </p>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Verified Tenants Only</h3>
              <p className="text-gray-600">
                Reviews from landlord-confirmed tenants who have lived in the property for 3+ months.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Factual Categories</h3>
              <p className="text-gray-600">
                Detailed ratings on power, water, flooding, security, and landlord behavior.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Immutable Reviews</h3>
              <p className="text-gray-600">
                Reviews cannot be edited or deleted. Landlords can reply but not remove them.
              </p>
            </div>
          </div>

          {/* Properties List */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Available Properties</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => {
                const propertyReviews = Array.from(db.reviews.values()).filter(
                  r => r.propertyId === property.id
                );
                const avgRating = propertyReviews.length > 0
                  ? propertyReviews.reduce((sum, r) => {
                      const avg = (r.ratings.powerSupply + r.ratings.waterAvailability + 
                                  r.ratings.floodingIssues + r.ratings.security + 
                                  r.ratings.landlordBehavior) / 5;
                      return sum + avg;
                    }, 0) / propertyReviews.length
                  : 0;

                return (
                  <Link
                    key={property.id}
                    href={`/property/${property.id}`}
                    className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="h-48 bg-gradient-to-br from-blue-400 to-blue-600"></div>
                    <div className="p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">
                        {property.title}
                      </h4>
                      <p className="text-sm text-gray-600 mb-4">{property.address}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {avgRating > 0 ? (
                            <>
                              <svg className="w-5 h-5 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                              </svg>
                              <span className="text-sm font-medium text-gray-900">
                                {avgRating.toFixed(1)}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-gray-500">No reviews yet</span>
                          )}
                        </div>
                        <span className="text-sm text-gray-500">
                          {propertyReviews.length} {propertyReviews.length === 1 ? 'review' : 'reviews'}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-gray-400">
              © 2025 ShowRoom. Nigeria&apos;s trusted rental platform with verified tenant reviews.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
