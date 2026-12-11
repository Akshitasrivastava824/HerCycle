import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, AlertCircle, ShieldCheck, Eye, EyeOff, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../utils/constants';
import { CycleLotusIllustration, HerCycleBrandMark } from '../components/Illustrations';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-12"
      style={{
        background:
          'radial-gradient(circle at 85% 15%, rgba(232, 180, 196, 0.28) 0%, transparent 45%), linear-gradient(135deg, #fdf9f7 0%, #f6effa 100%)',
      }}
    >
      {/* Left Editorial Showcase (6 cols) */}
      <div
        className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 xl:p-16 text-white relative overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, #24103b 0%, #4d2268 48%, #9b3b6b 100%)',
        }}
      >
        <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-rose-300/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 -right-24 w-80 h-80 rounded-full bg-fuchsia-300/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg">
            <HerCycleBrandMark className="w-7 h-7 text-rose-100" />
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight block leading-none">HerCycle</span>
            <span className="text-xs text-rose-100/80 font-medium">Women's Menstrual Health Suite</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg my-auto py-8">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-block"
          >
            <CycleLotusIllustration className="w-40 h-40" />
          </motion.div>

          <h2 className="text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
            Your health history, thoughtfully organized.
          </h2>
          <p className="text-rose-100/85 text-sm xl:text-base leading-relaxed">
            Create your private account in seconds to start tracking periods, daily symptoms, pain levels, and yearly health analytics.
          </p>

          <ul className="space-y-2.5 text-sm text-rose-100/90">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-rose-200 shrink-0" />
              <span>Interactive calendar with period & prediction highlights</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-rose-200 shrink-0" />
              <span>Advanced search across months, years, and pain levels</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-rose-200 shrink-0" />
              <span>Private & secure—only you can view your health records</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 text-xs text-rose-100/80 font-medium">
          <ShieldCheck className="w-4 h-4 text-rose-200 shrink-0" />
          <span>BCrypt encrypted passwords & strict per-user data isolation</span>
        </div>
      </div>

      {/* Right Register Card (6 cols) */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
          className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-soft border border-rose-100/80 p-7 sm:p-10"
        >
          <div className="flex items-center justify-center gap-2.5 mb-6 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
              style={{ background: 'linear-gradient(135deg, #4d2268 0%, #9b3b6b 100%)' }}
            >
              <HerCycleBrandMark className="w-6 h-6" />
            </div>
            <span className="text-xl font-extrabold text-[#381850]">HerCycle</span>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#f6effa] border border-[#eadcf2] mb-7">
            <Link
              to="/login"
              className="py-2 text-center rounded-xl text-slate-500 hover:text-[#381850] font-semibold text-sm transition"
            >
              Sign In
            </Link>
            <div className="py-2 text-center rounded-xl bg-white text-[#381850] font-bold text-sm shadow-xs">
              Create Account
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-[#2b124c] tracking-tight flex items-center gap-2">
              <span>Start your journey</span>
              <Sparkles className="w-5 h-5 text-[#9b3b6b]" />
            </h1>
            <p className="text-sm text-slate-500 mt-1">Create a free, private HerCycle account</p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Google Quick Sign-Up */}
          <a
            href={`${import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api$/, '') : `http://${window.location.hostname}:8080`}/oauth2/authorization/google`}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-[#e5d4eb] bg-white hover:bg-[#faf4fc] text-slate-800 text-sm font-bold transition shadow-xs mb-5"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>Sign up with Google</span>
          </a>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px bg-[#efe4f4] flex-1" />
            <span className="text-[11px] text-slate-400 uppercase tracking-wider font-bold">or register with email</span>
            <div className="h-px bg-[#efe4f4] flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Jane Doe"
                  className="hercycle-input pl-10 border-[#e5d4eb]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="hercycle-input pl-10 border-[#e5d4eb]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password (min 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="hercycle-input pl-10 pr-10 border-[#e5d4eb]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  className="hercycle-input pl-10 border-[#e5d4eb]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{ background: 'linear-gradient(135deg, #4d2268 0%, #9b3b6b 100%)' }}
              className="w-full py-3 rounded-xl text-white font-bold text-sm shadow-lg hover:opacity-95 active:scale-[0.99] transition disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
