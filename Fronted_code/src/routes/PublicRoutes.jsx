// src/routes/PublicRoutes.jsx
import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Spinner from '../components/Spinner';

const ForgotPassword = lazy(() => import('../pages/Auth/ForgotPassword'));
const ResetComplete = lazy(() => import('../pages/Auth/ResetComplete'));
const ResetPassword = lazy(() => import('../pages/Auth/ResetPassword'));
const Logout = lazy(() => import('../pages/Auth/Logout'));

const VerifyResetPassword = lazy(() =>
  import('../pages/Auth/VerifyResetPassword')
);

export default function PublicRoutes() {
  return (
    <Suspense
      fallback={
        <div className="w-[100vw] h-[100vh] flex items-center justify-center ">
          <Spinner />
        </div>
      }
    >
      <div className="flex flex-row mx-auto">
        <Routes>
          {/* Auth */}
          <Route path="/logout" element={<Logout />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password-otp" element={<ResetPassword />} />
          <Route path="/reset-complete" element={<ResetComplete />} />
          <Route path="/verify-reset-otp" element={<VerifyResetPassword />} />
        </Routes>
      </div>
    </Suspense>
  );
}
