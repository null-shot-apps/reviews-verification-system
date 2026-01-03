'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { TenantVerification, User, Property, Rental } from '@/lib/types';
import { confirmTenantVerification } from '@/lib/actions';

export default function LandlordDashboard() {
  const [verifications, setVerifications] = useState<
    Array<TenantVerification & { tenant?: User; property?: Property; rental?: Rental }>
  >([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Simulate current user (landlord-1 for demo)
    const user = db.users.get('landlord-1');
    setCurrentUser(user || null);

    if (!user) return;

    // Get verifications for landlord's properties
    const landlordRentals = Array.from(db.rentals.values()).filter(
      (r) => r.landlordId === user.id
    );

    const landlordVerifications = Array.from(db.verifications.values())
      .filter((v) => landlordRentals.some((r) => r.id === v.rentalId))
      .map((v) => {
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

    setVerifications(landlordVerifications);
  };

  const handleConfirm = async (verificationId: string) => {
    if (!currentUser) return;

    const result = await confirmTenantVerification(currentUser.id, verificationId);
    if (result.success) {
      loadData();
    } else {
      alert(result.error);
    }
  };

  if (!currentUser || currentUser.role !== 'landlord') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="mt-2 text-gray-600">You need landlord privileges to access this page.</p>
        </div>
      </div>
    );
  }

  const pendingVerifications = verifications.filter((v) => !v.landlordConfirmed);
  const confirmedVerifications = verifications.filter((v) => v.landlordConfirmed);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Landlord Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">
            Welcome, {currentUser.name} - Confirm your tenants
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">Total Tenants</div>
            <div className="text-3xl font-bold text-gray-900">{verifications.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">Pending Confirmation</div>
            <div className="text-3xl font-bold text-yellow-600">
              {pendingVerifications.length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="text-sm text-gray-600 mb-1">Confirmed</div>
            <div className="text-3xl font-bold text-green-600">
              {confirmedVerifications.length}
            </div>
          </div>
        </div>

        {/* Pending Confirmations */}
        {pendingVerifications.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Pending Confirmations ({pendingVerifications.length})
            </h2>
            <div className="space-y-4">
              {pendingVerifications.map((verification) => (
                <div
                  key={verification.id}
                  className="bg-white rounded-lg shadow-sm border border-yellow-200 p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {verification.tenant?.name}
                      </h3>
                      <p className="text-sm text-gray-600">{verification.tenant?.email}</p>
                      <p className="text-sm text-gray-600">{verification.tenant?.phoneNumber}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Awaiting Confirmation
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="text-sm font-medium text-gray-700 mb-1">Property</div>
                    <div className="text-gray-900">{verification.property?.title}</div>
                    <div className="text-sm text-gray-600">{verification.property?.address}</div>
                  </div>

                  <div className="mb-4 text-sm text-gray-600">
                    <div>
                      Rental Start Date:{' '}
                      {verification.rental?.startDate.toLocaleDateString('en-NG')}
                    </div>
                    <div>Status: {verification.rental?.status}</div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleConfirm(verification.id)}
                      className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Confirm This Tenant
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Confirmed Tenants */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Confirmed Tenants ({confirmedVerifications.length})
          </h2>
          {confirmedVerifications.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <p className="text-gray-600">No confirmed tenants yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {confirmedVerifications.map((verification) => (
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
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Confirmed
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="text-sm font-medium text-gray-700 mb-1">Property</div>
                    <div className="text-gray-900">{verification.property?.title}</div>
                    <div className="text-sm text-gray-600">{verification.property?.address}</div>
                  </div>

                  <div className="text-sm text-gray-600">
                    <div>
                      Confirmed on:{' '}
                      {verification.landlordConfirmedAt?.toLocaleDateString('en-NG')}
                    </div>
                    <div>
                      Rental Start: {verification.rental?.startDate.toLocaleDateString('en-NG')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

