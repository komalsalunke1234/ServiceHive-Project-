import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function HomeRedirect() {
  const auth = useContext(AuthContext);
  if (auth?.token) return <Navigate to="/dashboard" replace />;
  return <Navigate to="/login" replace />;
}