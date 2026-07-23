import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

import Home from './pages/public/Home';
import PropertyList from './pages/public/PropertyList';
import PropertyDetail from './pages/public/PropertyDetail';
import Agents from './pages/public/Agents';
import Builders from './pages/public/Builders';
import Blog from './pages/public/Blog';
import BlogDetail from './pages/public/BlogDetail';
import StaticPage from './pages/public/StaticPage';
import Faq from './pages/public/Faq';
import NotFound from './pages/public/NotFound';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import DashboardOverview from './pages/dashboard/DashboardOverview';
import AddEditProperty from './pages/dashboard/AddEditProperty';
import MyListings from './pages/dashboard/MyListings';
import Leads from './pages/dashboard/Leads';
import Profile from './pages/dashboard/Profile';
import Subscription from './pages/dashboard/Subscription';
import Wishlist from './pages/dashboard/customer/Wishlist';
import MyEnquiries from './pages/dashboard/customer/MyEnquiries';

import AdminOverview from './pages/dashboard/admin/AdminOverview';
import PropertyApprovals from './pages/dashboard/admin/PropertyApprovals';
import UserManagement from './pages/dashboard/admin/UserManagement';
import PackageManagement from './pages/dashboard/admin/PackageManagement';
import AdManagement from './pages/dashboard/admin/AdManagement';
import CmsManagement from './pages/dashboard/admin/CmsManagement';
import Reports from './pages/dashboard/admin/Reports';

const PROVIDER_ROLES = ['owner', 'agent', 'builder'];

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ style: { fontSize: '14px' } }} />
        <Routes>
          {/* Public site */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/properties" element={<PropertyList />} />
            <Route path="/property/:slug" element={<PropertyDetail />} />
            <Route path="/agents" element={<Agents />} />
            <Route path="/builders" element={<Builders />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogDetail />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/pricing" element={<Subscription />} />
            <Route path="/about-us" element={<StaticPage />} />
            <Route path="/contact-us" element={<StaticPage />} />
            <Route path="/privacy-policy" element={<StaticPage />} />
            <Route path="/terms-conditions" element={<StaticPage />} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            <Route
              path="/wishlist"
              element={
                <ProtectedRoute roles={['customer']}>
                  <Wishlist />
                </ProtectedRoute>
              }
            />

            <Route
              path="/list-property"
              element={
                <ProtectedRoute roles={[...PROVIDER_ROLES, 'superadmin']}>
                  <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                    <AddEditProperty />
                  </div>
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Dashboard (role-aware) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="profile" element={<Profile />} />

            {/* Owner / Agent / Builder */}
            <Route
              path="my-listings"
              element={
                <ProtectedRoute roles={PROVIDER_ROLES}>
                  <MyListings />
                </ProtectedRoute>
              }
            />
            <Route
              path="add-property"
              element={
                <ProtectedRoute roles={PROVIDER_ROLES}>
                  <AddEditProperty />
                </ProtectedRoute>
              }
            />
            <Route
              path="edit-property/:id"
              element={
                <ProtectedRoute roles={PROVIDER_ROLES}>
                  <AddEditProperty />
                </ProtectedRoute>
              }
            />
            <Route
              path="leads"
              element={
                <ProtectedRoute roles={PROVIDER_ROLES}>
                  <Leads />
                </ProtectedRoute>
              }
            />
            <Route
              path="subscription"
              element={
                <ProtectedRoute roles={PROVIDER_ROLES}>
                  <Subscription />
                </ProtectedRoute>
              }
            />

            {/* Customer */}
            <Route
              path="enquiries"
              element={
                <ProtectedRoute roles={['customer']}>
                  <MyEnquiries />
                </ProtectedRoute>
              }
            />

            {/* Super Admin */}
            <Route
              path="properties"
              element={
                <ProtectedRoute roles={['superadmin']}>
                  <PropertyApprovals />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute roles={['superadmin']}>
                  <UserManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="packages"
              element={
                <ProtectedRoute roles={['superadmin']}>
                  <PackageManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="ads"
              element={
                <ProtectedRoute roles={['superadmin']}>
                  <AdManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="cms"
              element={
                <ProtectedRoute roles={['superadmin']}>
                  <CmsManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports"
              element={
                <ProtectedRoute roles={['superadmin']}>
                  <Reports />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
