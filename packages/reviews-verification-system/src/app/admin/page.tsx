'use client';

import { useState, useEffect } from 'react';
import { db, calculateRentalDuration } from '@/lib/db';
import { TenantVerification, User, Property, Rental } from '@/lib/types';
import { adminApproveVerification } from '@/lib/actions';

export default function AdminDashboard() {
  const [verifications, setVerifications] = useState<
    Array<TenantVerification & { tenant?: User; property?: Property; rental?: Rental }>
  >([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Simulate current user (admin-1 for demo)
    const user = db.users.get('admin-1');
    setCurrentUser(user || null);

    // Get all verifications with related data
    const allVerifications = Array.from(db.verifications.values()).map((v) => {
      const rental = db.rentals.get(v.rentalId);
      const tenant = db.users.get(v.tenantId);
      const property = db.properties.get(v.propertyId);

      return {
        ...v,
        tenant,
        property,
        rental,
      };
    });

    setVerifications(allVerifications);
  };

  const handleApprove = async (verificationId: string) => {
    if (!currentUser) return;

    const result = await adminApproveVerification(currentUser.id, verificationId);
    if (result.success) {
      loadData();
    } else {
      alert(result.error);
    }
  };

  const filteredVerifications = verifications.filter((v) => {
    if (filter === 'pending') return !v.isVerified;
    if (filter === 'verified') return v.isVerified;
    return true;
  });

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="mt-2 text-gray-600">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">Manage tenant verifications</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">Total Verifications</div>
            <div className="text-3xl font-bold text-gray-900">{verifications.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">Verified</div>
            <div className="text-3xl font-bold text-green-600">
              {verifications.filter((v) => v.isVerified).length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">Pending</div>
            <div className="text-3xl font-bold text-yellow-600">
              {verifications.filter((v) => !v.isVerified).length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">Total Reviews</div>
            <div className="text-3xl font-bold text-blue-600">{db.reviews.size}</div>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'pending'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('verified')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'verified'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Verified
            </button>
          </div>
        </div>

        {/* Verifications List */}
        <div className="space-y-4">
          {filteredVerifications.map((verification) => {
            const rentalDuration = verification.rental
              ? calculateRentalDuration(
                  verification.rental.startDate,
                  verification.rental.endDate
                )
              : 0;

            return (
              <div
                key={verification.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {verification.tenant?.name}
                    </h3>
                    <p className="text-sm text-gray-600">{verification.tenant?.email}</p>
                  </div>
                  <div>
                    {verification.isVerified ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Pending
                      </span>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <div className="text-sm font-medium text-gray-700 mb-1">Property</div>
                  <div className="text-gray-900">{verification.property?.title}</div>
                  <div className="text-sm text-gray-600">{verification.property?.address}</div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">
                      Verification Status
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <svg
                          className={`w-4 h-4 ${
                            verification.landlordConfirmed ? 'text-green-600' : 'text-gray-400'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-gray-700">
                          Landlord Confirmation:{' '}
                          {verification.landlordConfirmed ? 'Confirmed' : 'Pending'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <svg
                          className={`w-4 h-4 ${
                            verification.rentalDurationMet ? 'text-green-600' : 'text-gray-400'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-gray-700">
                          Rental Duration: {rentalDuration.toFixed(1)} months{' '}
                          {verification.rentalDurationMet ? '(Met)' : '(Not met)'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <svg
                          className={`w-4 h-4 ${
                            verification.adminApproved ? 'text-green-600' : 'text-gray-400'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-gray-700">
                          Admin Approval: {verification.adminApproved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">Rental Details</div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div>
                        Start Date:{' '}
                        {verification.rental?.startDate.toLocaleDateString('en-NG')}
                      </div>
                      <div>Status: {verification.rental?.status}</div>
                      <div>
                        Created:{' '}
                        {new Date(verification.createdAt).toLocaleDateString('en-NG')}
                      </div>
                    </div>
                  </div>
                </div>

                {!verification.isVerified && (
                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleApprove(verification.id)}
                      className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Approve Verification
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {filteredVerifications.length === 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <p className="text-gray-600">No verifications found.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}


