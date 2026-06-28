import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import AuthLayout      from './layout/auth_layout';
import Login           from './page/auth/login';
import Register        from './page/auth/register';
import Otp             from './page/auth/otp';
import ForgotPassword  from './page/auth/forgot-password';
import OtpForgot       from './page/auth/otp-forgot-password';
import NewPassword     from './page/auth/new-password';
import AuthCallback    from './page/auth/callback';

import DashboardLayout from './layout/dashboard_layout';
import Dashboard       from './page/dashboard/dashboard';
import MyUsers         from './page/dashboard/my-users';
import TopUp           from './page/dashboard/topup';
import AssignPlan      from './page/dashboard/plan';
import BuyTheme        from './page/dashboard/theme';
import Stores          from './page/dashboard/stores';
import ProtectedRoute  from './components/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth pages — shared centered card layout */}
        <Route element={<AuthLayout />}>
          <Route path="/login"                   element={<Login />} />
          <Route path="/auth/register"           element={<Register />} />
          <Route path="/auth/otp"                element={<Otp />} />
          <Route path="/auth/forgot-password"    element={<ForgotPassword />} />
          <Route path="/auth/otp-forgot-password" element={<OtpForgot />} />
          <Route path="/auth/new-password"       element={<NewPassword />} />
        </Route>

        {/* OAuth callback — no card layout needed */}
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Protected dashboard */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}
        >
          <Route index              element={<Dashboard />} />
          <Route path="my-users"   element={<MyUsers />} />
          <Route path="topup"      element={<TopUp />} />
          <Route path="plan"       element={<AssignPlan />} />
          <Route path="theme"      element={<BuyTheme />} />
          <Route path="stores"     element={<Stores />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
