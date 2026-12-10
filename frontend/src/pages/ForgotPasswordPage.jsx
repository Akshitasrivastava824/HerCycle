import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { KeyRound, Mail, Lock, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { authApi } from '../services/api';
import { extractErrorMessage } from '../utils/constants';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email);
      setToken(res.data.resetToken || '');
      setInfo(res.data.message);
      setStep(2);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.resetPassword({ token, newPassword, confirmPassword });
      setInfo(res.data.message);
      setStep(3);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-8"
      style={{
        background:
          'radial-gradient(circle at 80% 20%, rgba(232, 180, 196, 0.3) 0%, transparent 45%), linear-gradient(135deg, #fdf9f7 0%, #f6effa 100%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-soft border border-rose-100/80 max-w-md w-full p-8 sm:p-10"
      >
        <div className="text-center mb-6">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white mx-auto mb-3 shadow-lg"
            style={{ background: 'linear-gradient(135deg, #4d2268 0%, #9b3b6b 100%)' }}
          >
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#2b124c]">Reset Password</h1>
          <p className="text-sm text-slate-500 mt-1">Recover access to your HerCycle account</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{info}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestToken} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="hercycle-input pl-10 border-[#e5d4eb]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ background: 'linear-gradient(135deg, #4d2268 0%, #9b3b6b 100%)' }}
              className="w-full py-3 rounded-xl text-white font-bold text-sm shadow-lg hover:opacity-95 transition disabled:opacity-60"
            >
              {loading ? 'Generating Token...' : 'Request Reset Token'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Reset Token
              </label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="hercycle-input font-mono border-[#e5d4eb]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="hercycle-input pl-10 border-[#e5d4eb]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="hercycle-input pl-10 border-[#e5d4eb]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ background: 'linear-gradient(135deg, #4d2268 0%, #9b3b6b 100%)' }}
              className="w-full py-3 rounded-xl text-white font-bold text-sm shadow-lg hover:opacity-95 transition disabled:opacity-60"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        {step === 3 && (
          <Link
            to="/login"
            style={{ background: 'linear-gradient(135deg, #4d2268 0%, #9b3b6b 100%)' }}
            className="block w-full text-center py-3 rounded-xl text-white font-bold text-sm shadow-lg"
          >
            Back to Sign In
          </Link>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link to="/login" className="inline-flex items-center gap-1.5 font-bold text-[#9b3b6b] hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to login</span>
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
