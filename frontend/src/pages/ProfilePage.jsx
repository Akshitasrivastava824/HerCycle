import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  CheckCircle2,
  AlertCircle,
  Shield,
  LogOut,
  Palette,
  Check,
  Sun,
  Moon,
  Sliders,
  History,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { userApi } from '../services/api';
import { extractErrorMessage } from '../utils/constants';
import { PageWrapper } from '../components/MotionPrimitives';
import ConfirmModal from '../components/ConfirmModal';

export default function ProfilePage() {
  const { user, refreshProfile, logout } = useAuth();
  const {
    paletteId,
    setPaletteId,
    palettes,
    toneLevel,
    setToneLevel,
    mixHue,
    setMixHue,
    mixSpread,
    setMixSpread,
  } = useTheme();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    defaultCycleLength: user?.defaultCycleLength || 28,
    defaultPeriodLength: user?.defaultPeriodLength || 5,
    dateOfBirth: user?.dateOfBirth || '',
  });
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [activityLogs, setActivityLogs] = useState([]);

  useEffect(() => {
    userApi
      .getActivityLogs(0, 15)
      .then((res) => setActivityLogs(res.data.content || []))
      .catch(() => setActivityLogs([]));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    setSavingProfile(true);
    try {
      await userApi.updateProfile({
        fullName: profileForm.fullName,
        defaultCycleLength: Number(profileForm.defaultCycleLength),
        defaultPeriodLength: Number(profileForm.defaultPeriodLength),
        dateOfBirth: profileForm.dateOfBirth || null,
      });
      await refreshProfile();
      setMsg('Profile updated successfully.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      const res = await userApi.changePassword(pwdForm);
      setMsg(res.data.message);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingPwd(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <PageWrapper>
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-lavender-900">Profile & Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Personalize your color palette, light/dark tone, mixed colors, cycle defaults, and sign out safely
        </p>
      </div>

      {/* Account Identity & Logout Banner */}
      <div className="hercycle-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-16 h-16 rounded-2xl object-cover ring-4 ring-lavender-100"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl hercycle-gradient text-white font-extrabold text-2xl flex items-center justify-center shadow-glow">
              {user?.fullName?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user?.fullName}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-lavender-100 text-lavender-800">
              <Shield className="w-3 h-3" />
              <span>{user?.authProvider === 'GOOGLE' ? 'Google OAuth Account' : 'Email & Password Account'}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setLogoutConfirmOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-sm font-bold transition self-start sm:self-center border border-rose-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Appearance, Color Palettes, Dark/Light Slider & Mixed Color Sliders */}
      <div className="hercycle-card p-6 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Palette className="w-5 h-5 text-lavender-600" />
            <span>Appearance, Color Palettes & Tone Controls</span>
          </div>
          <span className="text-xs text-slate-500">All changes apply live across every page</span>
        </div>

        {/* 6 Distinct Palettes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {palettes.map((p) => {
            const selected = paletteId === p.id;
            const gradientStyle = p.isMixed
              ? 'linear-gradient(135deg, #7c3aed 0%, #ec4899 35%, #f59e0b 70%, #06b6d4 100%)'
              : `linear-gradient(135deg, ${p.primary} 0%, ${p.secondary} 100%)`;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPaletteId(p.id)}
                className={`p-3.5 rounded-2xl border-2 text-left transition relative ${
                  selected
                    ? 'border-lavender-700 bg-white/95 shadow-md'
                    : 'border-white/70 bg-white/60 hover:bg-white/90 hover:border-lavender-200'
                }`}
              >
                <div
                  className="h-11 w-full rounded-xl mb-2.5 flex items-center justify-end px-2.5 shadow-inner"
                  style={{ background: gradientStyle }}
                >
                  {selected && (
                    <span className="w-5 h-5 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-sm">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-900">{p.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{p.description}</p>
              </button>
            );
          })}
        </div>

        {/* Sliders Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-lavender-100/70">
          {/* Light / Dark Tone Slider */}
          <div className="p-4 rounded-2xl bg-white/60 border border-lavender-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                {toneLevel >= 55 ? <Moon className="w-4 h-4 text-lavender-700" /> : <Sun className="w-4 h-4 text-amber-500" />}
                <span>Light / Dark Brightness Tone</span>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-900">
                {toneLevel}% {toneLevel >= 55 ? 'Dark' : 'Light'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={toneLevel}
              onChange={(e) => setToneLevel(Number(e.target.value))}
              className="w-full accent-lavender-700 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-medium text-slate-500">
              <span>Airy Light</span>
              <span>Balanced</span>
              <span>Deep Dark</span>
            </div>
          </div>

          {/* Mixed Multi-Color Palette Sliders */}
          <div className="p-4 rounded-2xl bg-white/60 border border-lavender-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <Sliders className="w-4 h-4 text-lavender-700" />
                <span>Mixed Color Customizer</span>
              </div>
              {paletteId !== 'prism-mix' && (
                <button
                  type="button"
                  onClick={() => setPaletteId('prism-mix')}
                  className="text-xs font-bold text-lavender-700 hover:underline"
                >
                  Activate Mix
                </button>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Base Color Hue</span>
                <span>{mixHue}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={mixHue}
                onChange={(e) => {
                  setPaletteId('prism-mix');
                  setMixHue(Number(e.target.value));
                }}
                style={{
                  background:
                    'linear-gradient(to right, #ef4444, #f59e0b, #10b981, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
                }}
                className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Multi-Color Mix Spread</span>
                <span>{mixSpread}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={mixSpread}
                onChange={(e) => {
                  setPaletteId('prism-mix');
                  setMixSpread(Number(e.target.value));
                }}
                className="w-full accent-lavender-700 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Personal Info */}
        <form onSubmit={handleProfileSave} className="hercycle-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <User className="w-4 h-4 text-lavender-600" />
            <span>Personal & Cycle Settings</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                className="hercycle-input"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Default Cycle Length (days)</label>
              <input
                type="number"
                min="18"
                max="60"
                value={profileForm.defaultCycleLength}
                onChange={(e) => setProfileForm({ ...profileForm, defaultCycleLength: e.target.value })}
                className="hercycle-input"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Default Bleeding Length (days)</label>
              <input
                type="number"
                min="1"
                max="15"
                value={profileForm.defaultPeriodLength}
                onChange={(e) => setProfileForm({ ...profileForm, defaultPeriodLength: e.target.value })}
                className="hercycle-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date of Birth</label>
              <input
                type="date"
                value={profileForm.dateOfBirth}
                onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                className="hercycle-input"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingProfile} className="hercycle-btn-primary">
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Security / Change Password */}
        <form onSubmit={handlePasswordSave} className="hercycle-card p-6 sm:p-7 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Lock className="w-4 h-4 text-lavender-600" />
              <span>Security & Password</span>
            </div>

            {user?.authProvider === 'GOOGLE' && (
              <p className="text-xs text-slate-500 bg-lavender-50 p-3 rounded-xl border border-lavender-100">
                You signed in with Google. You can also set a local password below if you'd like to sign in with email & password as well.
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Current Password</label>
                <input
                  type="password"
                  required={user?.authProvider !== 'GOOGLE'}
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  placeholder={user?.authProvider === 'GOOGLE' ? 'Leave blank if not set yet' : '••••••••'}
                  className="hercycle-input"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  className="hercycle-input"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                  className="hercycle-input"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={savingPwd} className="hercycle-btn-primary">
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      {/* Account Login, Logout & Activity History */}
      <div className="hercycle-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <History className="w-4 h-4 text-lavender-600" />
            <span>Login, Logout & Account Activity History</span>
          </div>
          <span className="text-xs text-slate-500">Stored in PostgreSQL (`user_activity_logs`)</span>
        </div>

        {activityLogs.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No activity logs recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="border-b border-lavender-100 text-slate-500 uppercase text-[11px]">
                  <th className="py-2.5 pr-4">Action</th>
                  <th className="py-2.5 pr-4">Details</th>
                  <th className="py-2.5 pr-4">IP Address</th>
                  <th className="py-2.5">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lavender-50">
                {activityLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-lavender-50/40">
                    <td className="py-2.5 pr-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-lavender-100 text-lavender-900">
                        {log.actionType}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-700">{log.description}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">{log.ipAddress || '—'}</td>
                    <td className="py-2.5 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={logoutConfirmOpen}
        title="Log out of HerCycle?"
        message="Are you sure you want to log out? You will need to sign in again to access your private records."
        confirmLabel="Yes, Log Out"
        onConfirm={async () => {
          setLogoutConfirmOpen(false);
          await handleLogout();
        }}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </PageWrapper>
  );
}
