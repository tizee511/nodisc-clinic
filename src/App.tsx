/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { DataStoreProvider } from './context/DataStoreContext';
import { AdminErpProvider } from './context/AdminErpContext';
import { LanguageProvider } from './context/LanguageContext';
import { ClinicProvider } from './context/ClinicContext';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';

// Public Clinic Pages (lazy-loaded per route for smaller initial bundle)
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const DepartmentsPage = lazy(() =>
  import('./pages/DepartmentsPage').then((m) => ({ default: m.DepartmentsPage }))
);
const DepartmentPage = lazy(() =>
  import('./pages/DepartmentPage').then((m) => ({ default: m.DepartmentPage }))
);
const SpecializationsPage = lazy(() =>
  import('./pages/SpecializationsPage').then((m) => ({ default: m.SpecializationsPage }))
);
const SpecializationDetailPage = lazy(() =>
  import('./pages/SpecializationDetailPage').then((m) => ({ default: m.SpecializationDetailPage }))
);
const DoctorsPage = lazy(() =>
  import('./pages/DoctorsPage').then((m) => ({ default: m.DoctorsPage }))
);
const DoctorProfilePage = lazy(() =>
  import('./pages/DoctorProfilePage').then((m) => ({ default: m.DoctorProfilePage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const PatientJourneyPage = lazy(() =>
  import('./pages/PatientJourneyPage').then((m) => ({ default: m.PatientJourneyPage }))
);
const LibraryPage = lazy(() =>
  import('./pages/LibraryPage').then((m) => ({ default: m.LibraryPage }))
);
const LibraryDetailPage = lazy(() =>
  import('./pages/LibraryDetailPage').then((m) => ({ default: m.LibraryDetailPage }))
);
const MediaCenterPage = lazy(() =>
  import('./pages/MediaCenterPage').then((m) => ({ default: m.MediaCenterPage }))
);
const LocationsPage = lazy(() =>
  import('./pages/LocationsPage').then((m) => ({ default: m.LocationsPage }))
);
const BranchDetailPage = lazy(() =>
  import('./pages/BranchDetailPage').then((m) => ({ default: m.BranchDetailPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const NewsDetailPage = lazy(() =>
  import('./pages/NewsPage').then((m) => ({ default: m.NewsDetailPage }))
);
const StoriesPage = lazy(() =>
  import('./pages/StoriesPage').then((m) => ({ default: m.StoriesPage }))
);
const StoryDetailPage = lazy(() =>
  import('./pages/StoriesPage').then((m) => ({ default: m.StoryDetailPage }))
);
const BookAppointmentPage = lazy(() =>
  import('./pages/BookAppointmentPage').then((m) => ({ default: m.BookAppointmentPage }))
);
const CampaignsPage = lazy(() =>
  import('./pages/CampaignsPage').then((m) => ({ default: m.CampaignsPage }))
);
const CampaignDetailPage = lazy(() =>
  import('./pages/CampaignsPage').then((m) => ({ default: m.CampaignDetailPage }))
);

// Store & Pharmacy Pages
const StoreHomePage = lazy(() =>
  import('./pages/store/StoreHomePage').then((m) => ({ default: m.StoreHomePage }))
);
const StoreOffersPage = lazy(() =>
  import('./pages/store/StoreOffersPage').then((m) => ({ default: m.StoreOffersPage }))
);
const StoreWishlistPage = lazy(() =>
  import('./pages/store/StoreWishlistPage').then((m) => ({ default: m.StoreWishlistPage }))
);
const StoreCategoryPage = lazy(() =>
  import('./pages/store/StoreCategoryPage').then((m) => ({ default: m.StoreCategoryPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/store/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() =>
  import('./pages/store/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/store/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderResultPage = lazy(() =>
  import('./pages/store/OrderResultPage').then((m) => ({ default: m.OrderResultPage }))
);
const PrescriptionOrderPage = lazy(() =>
  import('./pages/store/PrescriptionOrderPage').then((m) => ({ default: m.PrescriptionOrderPage }))
);
const StoreAccountPage = lazy(() =>
  import('./pages/store/StoreAccountPage').then((m) => ({ default: m.StoreAccountPage }))
);
const StorePoliciesPage = lazy(() =>
  import('./pages/store/StorePoliciesPage').then((m) => ({ default: m.StorePoliciesPage }))
);

// Support & Search Pages
const CareersPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.CareersPage }))
);
const ComplaintsPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.ComplaintsPage }))
);
const ContactPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.ContactPage }))
);
const SearchPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.SearchPage }))
);
const SurveyPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.SurveyPage }))
);

// Admin Control Panel Pages
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminHomepageEditor = lazy(() =>
  import('./pages/admin/AdminHomepageEditor').then((m) => ({ default: m.AdminHomepageEditor }))
);
const AdminDepartmentsPage = lazy(() =>
  import('./pages/admin/AdminDepartmentsPage').then((m) => ({ default: m.AdminDepartmentsPage }))
);
const AdminContentPage = lazy(() =>
  import('./pages/admin/AdminContentPage').then((m) => ({ default: m.AdminContentPage }))
);
const AdminBookingsPage = lazy(() =>
  import('./pages/admin/AdminBookingsPage').then((m) => ({ default: m.AdminBookingsPage }))
);
const AdminScheduleSmsPage = lazy(() =>
  import('./pages/admin/AdminScheduleSmsPage').then((m) => ({ default: m.AdminScheduleSmsPage }))
);
const AdminCampaignsPage = lazy(() =>
  import('./pages/admin/AdminCampaignsPage').then((m) => ({ default: m.AdminCampaignsPage }))
);
const AdminStoreStructurePage = lazy(() =>
  import('./pages/admin/AdminStoreStructurePage').then((m) => ({
    default: m.AdminStoreStructurePage,
  }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminPrescriptionsPage = lazy(() =>
  import('./pages/admin/AdminPrescriptionsPage').then((m) => ({
    default: m.AdminPrescriptionsPage,
  }))
);
const AdminInboxPage = lazy(() =>
  import('./pages/admin/AdminInboxPage').then((m) => ({ default: m.AdminInboxPage }))
);
const AdminReportsPage = lazy(() =>
  import('./pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminTasksPage = lazy(() =>
  import('./pages/admin/AdminTasksPage').then((m) => ({ default: m.AdminTasksPage }))
);
const AdminBranchesStaffPage = lazy(() =>
  import('./pages/admin/AdminBranchesStaffPage').then((m) => ({
    default: m.AdminBranchesStaffPage,
  }))
);
const AdminPatientsEmrPage = lazy(() =>
  import('./pages/admin/AdminPatientsEmrPage').then((m) => ({
    default: m.AdminPatientsEmrPage,
  }))
);
const AdminCalendarQueuePage = lazy(() =>
  import('./pages/admin/AdminCalendarQueuePage').then((m) => ({
    default: m.AdminCalendarQueuePage,
  }))
);
const AdminClinicalUnitsPage = lazy(() =>
  import('./pages/admin/AdminClinicalUnitsPage').then((m) => ({
    default: m.AdminClinicalUnitsPage,
  }))
);
const AdminPharmacyPosPage = lazy(() =>
  import('./pages/admin/AdminPharmacyPosPage').then((m) => ({
    default: m.AdminPharmacyPosPage,
  }))
);
const AdminStoreOpsPage = lazy(() =>
  import('./pages/admin/AdminStoreOpsPage').then((m) => ({ default: m.AdminStoreOpsPage }))
);
const AdminInventoryPage = lazy(() =>
  import('./pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage }))
);
const AdminPurchasingPage = lazy(() =>
  import('./pages/admin/AdminPurchasingPage').then((m) => ({ default: m.AdminPurchasingPage }))
);
const AdminFinancePage = lazy(() =>
  import('./pages/admin/AdminFinancePage').then((m) => ({ default: m.AdminFinancePage }))
);

const PageLoader: React.FC = () => (
  <div
    role="status"
    aria-label="Loading page"
    className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4 py-16 text-center"
  >
    <div className="w-10 h-10 rounded-full border-3 border-[#BCE0EF] dark:border-[#334155] border-t-[#1B4965] dark:border-t-[#5FA8D3] animate-spin" />
    <span className="text-xs font-medium text-[#64748B] dark:text-[#CBD5E1]">
      جاري تحميل المحتوى الطبي...
    </span>
  </div>
);

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setMapsQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <DataStoreProvider>
          <AdminErpProvider>
            <LanguageProvider>
            <ClinicProvider>
              {mapsQuotaExceeded && (
                <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
                  <span>
                    Google Maps Platform quota reached. If you are the app owner, visit{' '}
                    <a
                      href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold text-amber-950 hover:text-amber-800"
                    >
                      maps developer site
                    </a>{' '}
                    for instructions to update your account.
                  </span>
                </div>
              )}
              <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Admin Control Panel Routes */}
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/admin" element={<AdminOverviewPage />} />
                    <Route path="/admin/homepage" element={<AdminHomepageEditor />} />
                    <Route path="/admin/departments" element={<AdminDepartmentsPage />} />
                    <Route path="/admin/content" element={<AdminContentPage />} />
                    <Route path="/admin/bookings" element={<AdminBookingsPage />} />
                    <Route path="/admin/schedule-sms" element={<AdminScheduleSmsPage />} />
                    <Route path="/admin/campaigns" element={<AdminCampaignsPage />} />
                    <Route path="/admin/store-structure" element={<AdminStoreStructurePage />} />
                    <Route path="/admin/products" element={<AdminProductsPage />} />
                    <Route path="/admin/orders" element={<AdminOrdersPage />} />
                    <Route path="/admin/prescriptions" element={<AdminPrescriptionsPage />} />
                    <Route path="/admin/inbox" element={<AdminInboxPage />} />
                    <Route path="/admin/reports" element={<AdminReportsPage />} />
                    <Route path="/admin/users" element={<AdminUsersPage />} />
                    <Route path="/admin/settings" element={<AdminSettingsPage />} />
                    <Route path="/admin/tasks" element={<AdminTasksPage />} />
                    <Route path="/admin/branches-staff" element={<AdminBranchesStaffPage />} />
                    <Route path="/admin/patients" element={<AdminPatientsEmrPage />} />
                    <Route path="/admin/emr" element={<AdminPatientsEmrPage emrMode />} />
                    <Route path="/admin/calendar" element={<AdminCalendarQueuePage />} />
                    <Route path="/admin/clinical-units" element={<AdminClinicalUnitsPage />} />
                    <Route path="/admin/pos" element={<AdminPharmacyPosPage />} />
                    <Route path="/admin/store-ops" element={<AdminStoreOpsPage />} />
                    <Route path="/admin/inventory" element={<AdminInventoryPage />} />
                    <Route path="/admin/purchasing" element={<AdminPurchasingPage />} />
                    <Route path="/admin/finance" element={<AdminFinancePage />} />

                    {/* Public Clinic Website & Store Routes */}
                    <Route element={<Layout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/departments" element={<DepartmentsPage />} />
                      <Route path="/departments/:slug" element={<DepartmentPage />} />
                      <Route path="/specializations" element={<SpecializationsPage />} />
                      <Route path="/specializations/:slug" element={<SpecializationDetailPage />} />
                      <Route path="/doctors" element={<DoctorsPage />} />
                      <Route path="/doctors/:slug" element={<DoctorProfilePage />} />
                      <Route path="/services" element={<ServicesPage />} />
                      <Route path="/services/:slug" element={<ServiceDetailPage />} />
                      <Route path="/patient-journey" element={<PatientJourneyPage />} />
                      <Route path="/visit-guide" element={<PatientJourneyPage />} />
                      <Route path="/library" element={<LibraryPage />} />
                      <Route path="/library/:slug" element={<LibraryDetailPage />} />
                      <Route path="/media-center" element={<MediaCenterPage />} />
                      <Route path="/locations" element={<LocationsPage />} />
                      <Route path="/locations/:slug" element={<BranchDetailPage />} />
                      <Route path="/news" element={<NewsPage />} />
                      <Route path="/news/:slug" element={<NewsDetailPage />} />
                      <Route path="/stories" element={<StoriesPage />} />
                      <Route path="/stories/:slug" element={<StoryDetailPage />} />
                      <Route path="/book" element={<BookAppointmentPage />} />
                      <Route path="/campaigns" element={<CampaignsPage />} />
                      <Route path="/campaigns/:slug" element={<CampaignDetailPage />} />

                      {/* Store & Pharmacy Routes */}
                      <Route path="/store" element={<StoreHomePage />} />
                      <Route path="/store/offers" element={<StoreOffersPage />} />
                      <Route path="/store/wishlist" element={<StoreWishlistPage />} />
                      <Route path="/store/category/:slug" element={<StoreCategoryPage />} />
                      <Route path="/store/product/:slug" element={<ProductDetailPage />} />
                      <Route path="/store/cart" element={<CartPage />} />
                      <Route path="/store/checkout" element={<CheckoutPage />} />
                      <Route path="/store/order-result" element={<OrderResultPage />} />
                      <Route path="/store/prescription" element={<PrescriptionOrderPage />} />
                      <Route path="/store/account" element={<StoreAccountPage />} />
                      <Route path="/store/policies" element={<StorePoliciesPage />} />
                      <Route path="/store/policies/:policySlug" element={<StorePoliciesPage />} />

                      {/* Support & Search */}
                      <Route path="/policies/:policySlug" element={<StorePoliciesPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/complaints" element={<ComplaintsPage />} />
                      <Route path="/careers" element={<CareersPage />} />
                      <Route path="/survey" element={<SurveyPage />} />
                      <Route path="/search" element={<SearchPage />} />

                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </ClinicProvider>
          </LanguageProvider>
          </AdminErpProvider>
        </DataStoreProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
