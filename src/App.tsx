import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminGuard } from './components/AdminGuard';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ExplorePage } from './pages/ExplorePage';
import { AppDetailsPage } from './pages/AppDetailsPage';
import { DeveloperDashboardPage } from './pages/DeveloperDashboardPage';
import { CreateProjectPage } from './pages/CreateProjectPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminReviewPage } from './pages/AdminReviewPage';
import { PrivacyPolicyPage, TermsPage, ContactPage, AboutPage } from './pages/LegalPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppDataProvider>
            <BrowserRouter>
              <ScrollToTop />
              <div className="min-h-screen flex flex-col">
                <Navbar />
                <main className="flex-1">
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupPage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/app/:id" element={<AppDetailsPage />} />

                    <Route
                      path="/developer"
                      element={
                        <ProtectedRoute allowedRoles={['developer', 'admin']}>
                          <DeveloperDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/developer/projects"
                      element={
                        <ProtectedRoute allowedRoles={['developer', 'admin']}>
                          <DeveloperDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/developer/create"
                      element={
                        <ProtectedRoute allowedRoles={['developer', 'admin']}>
                          <CreateProjectPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/developer/edit/:id"
                      element={
                        <ProtectedRoute allowedRoles={['developer', 'admin']}>
                          <CreateProjectPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/admin"
                      element={
                        <AdminGuard>
                          <AdminDashboardPage />
                        </AdminGuard>
                      }
                    />
                    <Route
                      path="/admin/pending"
                      element={
                        <AdminGuard>
                          <AdminDashboardPage />
                        </AdminGuard>
                      }
                    />
                    <Route
                      path="/admin/review/:id"
                      element={
                        <AdminGuard>
                          <AdminReviewPage />
                        </AdminGuard>
                      }
                    />

                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </BrowserRouter>
          </AppDataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
