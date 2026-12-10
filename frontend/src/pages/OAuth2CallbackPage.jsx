import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OAuth2CallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithOAuthToken } = useAuth();

  useEffect(() => {
    const token = params.get('token');
    if (token) {
      loginWithOAuthToken(token)
        .then(() => navigate('/dashboard'))
        .catch(() => navigate('/login'));
    } else {
      navigate('/login');
    }
  }, [params, loginWithOAuthToken, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="hercycle-card p-8 text-center">
        <div className="w-8 h-8 border-4 border-lavender-200 border-t-lavender-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium text-slate-600">Completing Google Sign-In...</p>
      </div>
    </div>
  );
}
