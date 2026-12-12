import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/src/contexts/ThemeContext';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { SiteProvider } from '@/src/contexts/SiteContext';
import { AdsProvider } from '@/src/contexts/AdsContext';
import { Layout } from '@/src/components/Layout';
import { ProtectedRoute } from '@/src/components/ProtectedRoute';
import { HomePage } from '@/src/pages/HomePage';
import { TournamentsPage } from '@/src/pages/TournamentsPage';
import { TournamentDetailPage } from '@/src/pages/TournamentDetailPage';
import { MatchesPage } from '@/src/pages/MatchesPage';
import { LeaderboardPage } from '@/src/pages/LeaderboardPage';
import { RulesPage } from '@/src/pages/RulesPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { RegisterPage } from '@/src/pages/RegisterPage';
import { ForgotPasswordPage } from '@/src/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/src/pages/ResetPasswordPage';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { AdminPage } from '@/src/pages/AdminPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SiteProvider>
          <AdsProvider>
            <BrowserRouter>
              <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/tournaments" element={<TournamentsPage />} />
                <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
                <Route path="/matches" element={<MatchesPage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/rules" element={<RulesPage />} />
                <Route path="/contact" element={<ContactPage />} />

                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
          </AdsProvider>
        </SiteProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
