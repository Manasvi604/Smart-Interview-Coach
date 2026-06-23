import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/Layout/ProtectedRoute';

const LoginPage   = React.lazy(() => import('./pages/LoginPage'));
const SignupPage  = React.lazy(() => import('./pages/SignupPage'));
const Dashboard   = React.lazy(() => import('./pages/DashboardPage'));

const Fallback = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center">
    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 animate-pulse"/>
  </div>
);

const PublicOnlyRoute = ({ children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  return user ? <Navigate to="/dashboard" replace/> : children;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<Fallback/>}>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace/>}/>
            <Route path="/login"    element={<PublicOnlyRoute><LoginPage/></PublicOnlyRoute>}/>
            <Route path="/register" element={<PublicOnlyRoute><SignupPage/></PublicOnlyRoute>}/>
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
            <Route path="*" element={<Navigate to="/login" replace/>}/>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}