import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Loader = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-slate-950">
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-xl bg-violet-500/20 animate-ping"/>
        <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
            <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
      <div className="w-32 h-0.5 bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full w-1/2 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full animate-[shimmer_1.4s_infinite]"
          style={{ animation: 'slide 1.4s ease-in-out infinite' }}/>
      </div>
    </div>
    <style>{`@keyframes slide { 0%{transform:translateX(-100%)} 100%{transform:translateX(300%)} }`}</style>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <Loader/>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace/>;
  return children;
};

export default ProtectedRoute;