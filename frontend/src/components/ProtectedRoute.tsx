import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children }: { children: JSX.Element }){
  const auth = useContext(AuthContext);
  if (!auth || auth.loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <div className="rounded-full border border-white/20 border-t-white h-10 w-10 animate-spin" />
      </div>
    );
  }
  if (!auth.token) return <Navigate to="/login" replace />;
  return children;
}
