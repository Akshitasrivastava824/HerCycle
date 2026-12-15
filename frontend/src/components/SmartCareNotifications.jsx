import React, { useState, useEffect, useMemo } from 'react';
import { Bell, Heart, Sparkles, Utensils, Activity, ShoppingBag, Check, X, Settings2 } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import api from '../services/api';

const CARE_ITEMS = [
  { id: 'pads', label: 'Sanitary Pads', emoji: '🩹' },
  { id: 'tampons', label: 'Tampons', emoji: '🌸' },
  { id: 'cup', label: 'Menstrual Cup', emoji: '🏆' },
  { id: 'medicine', label: 'Pain Relief Medicine', emoji: '💊' },
  { id: 'hotbag', label: 'Hot Water Bag', emoji: '🔥' },
  { id: 'chocolate', label: 'Dark Chocolate / Snacks', emoji: '🍫' },
  { id: 'tea', label: 'Herbal / Ginger Tea', emoji: '🍵' },
  { id: 'rest', label: 'Extra Rest & Comfort', emoji: '🛋️' },
];

const NATURE_OPTIONS = [
  { id: 'emotional', label: 'Emotional / Need Extra Care', emoji: '🥺' },
  { id: 'tired', label: 'Tired / Low Energy', emoji: '😴' },
  { id: 'cramping', label: 'Pain / Cramps Prone', emoji: '😣' },
  { id: 'anxious', label: 'Anxious / Overthinking', emoji: '💭' },
  { id: 'calm', label: 'Usually Calm & Steady', emoji: '🌿' },
];

export default function SmartCareNotifications({ user }) {
  const storageKey = user?.email ? `hercycle_care_prefs_${user.email}` : 'hercycle_care_prefs_guest';
  const readKey = user?.email ? `hercycle_care_read_${user.email}` : 'hercycle_care_read_guest';

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedItems, setSelectedItems] = useState(prefs?.items || ['pads', 'medicine', 'hotbag']);
  const [selectedNature, setSelectedNature] = useState(prefs?.nature || 'emotional');
  const [dashboardData, setDashboardData] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [liveToast, setLiveToast] = useState(null);
  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = localStorage.getItem(readKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (user?.email && !localStorage.getItem(storageKey)) {
      setShowOnboarding(true);
    }
  }, [user?.email, storageKey]);

  useEffect(() => {
    if (!user) return;
    api.get('/dashboard')
      .then((res) => setDashboardData(res.data))
      .catch(() => {});
  }, [user, openDropdown]);

  const firstName = user?.fullName?.split(' ')[0] || 'Akshita';

  const playCareChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 gentle chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + idx * 0.12 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.12);
        osc.stop(ctx.currentTime + idx * 0.12 + 0.5);
      });
    } catch {
      // Ignore if browser blocks autoplay before user interaction
    }
  };

  const savePreferences = () => {
    const newPrefs = {
      items: selectedItems,
      nature: selectedNature,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(storageKey, JSON.stringify(newPrefs));
    setPrefs(newPrefs);
    setShowOnboarding(false);
  };

  const toggleItem = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const notifications = useMemo(() => {
    const list = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const itemLabels = (prefs?.items || ['pads', 'medicine'])
      .map((id) => CARE_ITEMS.find((c) => c.id === id)?.label)
      .filter(Boolean)
      .join(', ');

    const nextDateStr = dashboardData?.nextPredictedPeriodDate;
    const cycleDay = dashboardData?.currentCycleDay;
    const periodLen = user?.defaultPeriodLength || 5;

    let daysUntil = null;
    if (nextDateStr) {
      const nextDate = new Date(nextDateStr);
      nextDate.setHours(0, 0, 0, 0);
      daysUntil = Math.round((nextDate - today) / (1000 * 60 * 60 * 24));
    }

    // 1. During Period Notification
    if (cycleDay && cycleDay >= 1 && cycleDay <= periodLen) {
      const natureMsg =
        prefs?.nature === 'anxious'
          ? `Take a deep breath, ${firstName}. Don't overthink anything today—you're doing amazing and you're not alone.`
          : prefs?.nature === 'tired'
          ? `It's okay to slow down today, ${firstName}. Grab your ${itemLabels || 'comfort items'}, rest well, and be gentle with yourself.`
          : `How are you feeling today, ${firstName}? Don't worry, you are not alone—we're right here with you. Stay hydrated and smile! 💜`;

      list.push({
        id: `during-period-day-${cycleDay}`,
        type: 'period',
        icon: Heart,
        color: 'text-rose-600 bg-rose-50 border-rose-200',
        title: `Day ${cycleDay} Care Check-in 💜`,
        message: natureMsg,
        tag: 'During Period',
      });
    }

    // 2. 15 Days Before Period Notification (or 1-15 days window)
    if (daysUntil !== null && daysUntil >= 0 && daysUntil <= 15) {
      list.push({
        id: `pre-period-essentials-${nextDateStr}`,
        type: 'essentials',
        icon: ShoppingBag,
        color: 'text-purple-600 bg-purple-50 border-purple-200',
        title: `${firstName}, your period is ${daysUntil === 0 ? 'today' : `in ${daysUntil} days`}!`,
        message: `Time to check & keep ready your: ${itemLabels || 'Sanitary Pads, Pain Relief Medicine'}. Being prepared keeps you stress-free!`,
        tag: '15-Day Reminder',
      });

      list.push({
        id: `pre-period-diet-${nextDateStr}`,
        type: 'diet',
        icon: Utensils,
        color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
        title: `What to Eat Now (Avoid Period Pain) 🥗`,
        message: `Eat iron & magnesium-rich foods: spinach, bananas, almonds, dark chocolate, warm water & ginger tea. Cut back on salty snacks & excess caffeine.`,
        tag: 'Pre-Period Diet',
      });

      list.push({
        id: `pre-period-exercise-${nextDateStr}`,
        type: 'exercise',
        icon: Activity,
        color: 'text-amber-600 bg-amber-50 border-amber-200',
        title: `Healthy Exercises Before Periods 🧘‍♀️`,
        message: `Do 15–20 mins of brisk walking, Cat-Cow stretch, Child's Pose yoga, or light pelvic stretches to boost blood flow and reduce cramps.`,
        tag: 'Healthy Exercise',
      });
    } else if (daysUntil === null) {
      list.push({
        id: 'log-first-period-tip',
        type: 'info',
        icon: Sparkles,
        color: 'text-lavender-700 bg-lavender-50 border-lavender-200',
        title: `Welcome ${firstName}! Unlock 15-Day Care Alerts`,
        message: `Log your last period date so HerCycle can remind you 15 days before your next cycle with diet, exercise & essentials tips!`,
        tag: 'Getting Started',
      });
    }

    return list;
  }, [dashboardData, prefs, firstName, user?.defaultPeriodLength]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  // Background/Closed-App Scheduled Notifications:
  // - Android (Capacitor): schedules native system notifications every 1h (during period) or 5h (15 days before)
  // - Web: only fires browser Notification when tab is in background (document.hidden === true)
  useEffect(() => {
    if (!notifications.length) return;

    const hasDuringPeriod = notifications.some((n) => n.type === 'period');
    const hasPrePeriod = notifications.some((n) => n.type === 'essentials');
    const isNewUser = notifications.some((n) => n.type === 'info');

    // Interval: 1h during period, 5h before 15 days, 12h for new/normal days
    const intervalMs = hasDuringPeriod
      ? 60 * 60 * 1000
      : hasPrePeriod
      ? 5 * 60 * 60 * 1000
      : 12 * 60 * 60 * 1000;

    const pickMessage = () => {
      const careItemsText = (prefs?.items || ['pads', 'medicine'])
        .map((id) => CARE_ITEMS.find((c) => c.id === id)?.label)
        .filter(Boolean)
        .join(', ');

      const duringMessages = [
        {
          tag: 'During Period • Care Check-in',
          title: `How are you feeling today, ${firstName}? 💜`,
          message: `Don't worry, you are not alone—we're right here with you. Take a warm sip, rest if you need to, and smile!`,
        },
        {
          tag: 'During Period • Comfort Reminder',
          title: `Be gentle with yourself, ${firstName} 🌸`,
          message: `Keep your ${careItemsText || 'comfort essentials'} handy. You're doing great—take it slow today!`,
        },
        {
          tag: 'During Period • Hydration & Warmth',
          title: `Time for a warm drink, ${firstName} 🍵`,
          message: `Warm water or ginger tea helps relax cramps naturally. Stay cozy and hydrated!`,
        },
        {
          tag: 'During Period • Mood Boost',
          title: `You've got this, ${firstName}! ✨`,
          message: `It's completely okay to feel low or tired today. Put on your favorite song or take a short nap.`,
        },
        {
          tag: 'During Period • Gentle Care',
          title: `Sending you warm hugs, ${firstName} 🤗`,
          message: `Remember to log your pain or mood in HerCycle so we can support you even better.`,
        },
      ];

      const newUserMessages = [
        {
          tag: 'Welcome to HerCycle 💜',
          title: `Why are you waiting, ${firstName}? ✨`,
          message: `Aa jao apna first period capture karne! Log your first date to unlock smart predictions & care tips.`,
        },
        {
          tag: 'Get Started 🌸',
          title: `Start your cycle journey, ${firstName}!`,
          message: `Just 10 seconds to log your last period—HerCycle will take care of the rest!`,
        },
      ];

      const normalDayMessages = [
        {
          tag: 'Daily Health Check-in 🌸',
          title: `Hey ${firstName}, aapne aaj app use kiya? 💜`,
          message: `Apne aaj ke symptoms aur mood toh bata dijiye, aur apni health track kijiye!`,
        },
        {
          tag: 'Wellness Tip 💧',
          title: `Stay hydrated & active, ${firstName}! ✨`,
          message: `Log your daily energy or any mild symptoms in HerCycle to keep your health insights accurate.`,
        },
      ];

      if (hasDuringPeriod) {
        return duringMessages[Math.floor(Math.random() * duringMessages.length)];
      }
      if (hasPrePeriod) {
        const preList = notifications.filter((n) => n.type !== 'period');
        return preList[Math.floor(Math.random() * preList.length)] || notifications[0];
      }
      if (isNewUser) {
        return newUserMessages[Math.floor(Math.random() * newUserMessages.length)];
      }
      return normalDayMessages[Math.floor(Math.random() * normalDayMessages.length)];
    };

    // 1. Native Android Background Notifications (works even when app is closed)
    if (Capacitor.isNativePlatform()) {
      (async () => {
        try {
          const perm = await LocalNotifications.requestPermissions();
          if (perm.display !== 'granted') return;

          const pending = await LocalNotifications.getPending();
          if (pending.notifications.length > 0) {
            await LocalNotifications.cancel({ notifications: pending.notifications });
          }

          const scheduled = [];
          const count = hasDuringPeriod ? 12 : 6; // schedule next 12h or 30h
          for (let i = 1; i <= count; i++) {
            const msg = pickMessage();
            scheduled.push({
              id: 100 + i,
              title: msg.title,
              body: msg.message,
              schedule: { at: new Date(Date.now() + i * intervalMs) },
              sound: 'default',
            });
          }
          await LocalNotifications.schedule({ notifications: scheduled });
        } catch {
          // Ignore if native scheduling fails
        }
      })();
      return;
    }

    // 2. Web Browser: only notify when user is NOT actively using the app (document.hidden)
    const timer = setInterval(() => {
      if (!document.hidden) return;
      const target = pickMessage();
      if (!target) return;
      playCareChime();
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(target.title, { body: target.message });
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [notifications]);

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    localStorage.setItem(readKey, JSON.stringify(allIds));
    setReadIds(allIds);
  };

  const requestBrowserNotif = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    if (perm === 'granted' && notifications.length > 0) {
      new Notification(notifications[0].title, { body: notifications[0].message });
    }
  };

  return (
    <>
      <Toaster position="top-center" richColors closeButton expand={true} />

      {/* Notification Bell Button */}
      <div className="relative">
        <button
          onClick={() => {
            setOpenDropdown((o) => !o);
            playCareChime();
          }}
          className="relative p-2.5 rounded-full bg-white/85 backdrop-blur-md border border-lavender-200 shadow-sm hover:shadow-md transition-all text-deep-purple-700 hover:bg-lavender-50"
          title="Smart Care Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center shadow">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Dropdown Panel */}
        <AnimatePresence>
          {openDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-12 w-[calc(100vw-1.5rem)] sm:w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-lavender-200 z-50 overflow-hidden"
            >
            <div className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span className="font-semibold text-sm">HerCycle Smart Care</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setOpenDropdown(false);
                    setShowOnboarding(true);
                  }}
                  className="p-1 rounded-lg hover:bg-white/20 transition"
                  title="Edit Period Care Preferences"
                >
                  <Settings2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setOpenDropdown(false)}
                  className="p-1 rounded-lg hover:bg-white/20 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto p-3 space-y-2.5">
              {notifications.map((n) => {
                const Icon = n.icon;
                const isRead = readIds.includes(n.id);
                return (
                  <div
                    key={n.id}
                    className={`p-3 rounded-xl border transition ${n.color} ${
                      isRead ? 'opacity-75' : 'shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Icon className="w-5 h-5 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                            {n.tag}
                          </span>
                        </div>
                        <p className="font-semibold text-sm text-gray-900 mt-0.5">{n.title}</p>
                        <p className="text-xs text-gray-700 mt-1 leading-relaxed">{n.message}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs">
              <button
                onClick={requestBrowserNotif}
                className="text-purple-600 font-medium hover:underline"
              >
                Enable Phone/Browser Alerts
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium"
                >
                  <Check className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* First-Time Period Care Preferences Modal */}
      {showOnboarding && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-lavender-200 overflow-hidden">
            <div className="px-6 py-5 bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 text-white">
              <h3 className="text-lg font-bold">Hey {firstName}! Let's Personalize Your Care 💜</h3>
              <p className="text-xs text-white/90 mt-1">
                Tell us what you usually need for your periods so we can remind you 15 days before and support you during your cycle.
              </p>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  1. What do you use / keep ready for periods?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CARE_ITEMS.map((item) => {
                    const active = selectedItems.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-xs font-medium transition ${
                          active
                            ? 'bg-purple-50 border-purple-500 text-purple-800 shadow-sm'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span>{item.emoji}</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  2. How do you usually feel during periods?
                </label>
                <div className="space-y-1.5">
                  {NATURE_OPTIONS.map((opt) => {
                    const active = selectedNature === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedNature(opt.id)}
                        className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition ${
                          active
                            ? 'bg-pink-50 border-pink-500 text-pink-900 shadow-sm'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span>{opt.emoji}</span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowOnboarding(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-200/60"
              >
                Later
              </button>
              <button
                type="button"
                onClick={savePreferences}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 shadow-md"
              >
                Save My Care Plan 💜
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
