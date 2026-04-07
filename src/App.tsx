import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import ClientsPage from './pages/ClientsPage'
import CalendarPage from './pages/CalendarPage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
import ServicesPage from './pages/ServicesPage'
import NotFound from './pages/NotFound'
import LandingPage from './pages/LandingPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import PricingPage from './pages/PricingPage'
import { ThemeProvider } from './components/theme-provider'
import ClientAuthPage from './pages/ClientAuthPage'
import ClientBookingPage from './pages/ClientBookingPage'
import ClientAnamnesisPage from './pages/ClientAnamnesisPage'
import ClientDetailsPage from './pages/ClientDetailsPage'
import AppointmentsPage from './pages/AppointmentsPage'
import MFAVerificationPage from './pages/MFAVerificationPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminRoute from './components/AdminRoute'
import AppointmentConfirmationPage from './pages/AppointmentConfirmationPage'
import FinancePage from './pages/FinancePage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import { Toaster } from 'sonner'

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/clients" element={<ProtectedRoute><ClientsPage /></ProtectedRoute>} />
        <Route path="/clients/:id" element={<ProtectedRoute><ClientDetailsPage /></ProtectedRoute>} />
        <Route path="/appointments" element={<ProtectedRoute><AppointmentsPage /></ProtectedRoute>} />
        <Route path="/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
        <Route path="/services" element={<ProtectedRoute><ServicesPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/finance" element={<ProtectedRoute><FinancePage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/pricing" element={<ProtectedRoute><PricingPage /></ProtectedRoute>} />
        <Route path="/sign-in" element={<PublicRoute><SignInPage /></PublicRoute>} />
        <Route path="/mfa-verify" element={<MFAVerificationPage />} />
        <Route path="/sign-up" element={<PublicRoute><SignUpPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/:id/client" element={<ClientAuthPage />} />
        <Route path="/:id/client/booking" element={<ClientBookingPage />} />
        <Route path="/:id/client/anamnesis" element={<ClientAnamnesisPage />} />
        <Route path="/confirmation/:id" element={<AppointmentConfirmationPage />} />
        <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster
        richColors
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '1.25rem',
            fontFamily: 'var(--font-sans)',
            backgroundColor: 'var(--card)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
          },
        }}
      />
    </ThemeProvider>
  )
}

export default App
