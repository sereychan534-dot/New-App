import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Bell,
  CalendarClock,
  ClipboardList,
  FileDown,
  LayoutDashboard,
  Plus,
  UserCircle2,
} from 'lucide-react';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BikeFormModal } from './components/modals/BikeFormModal';
import { ScheduleFormModal } from './components/modals/ScheduleFormModal';
import { ServiceRecordModal } from './components/modals/ServiceRecordModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { AuthGateView } from './components/views/AuthGateView';
import { DashboardView } from './components/views/DashboardView';
import { ExportSyncView } from './components/views/ExportSyncView';
import { HistoryView } from './components/views/HistoryView';
import { SchedulesView } from './components/views/SchedulesView';
import { useNotifications } from './hooks/useNotifications';
import { auth, facebookProvider, googleProvider } from './lib/firebase';
import {
  createMotorcycle,
  createSchedule,
  createServiceRecord,
  deleteMotorcycleWithData,
  deleteSchedule,
  deleteServiceRecord,
  ensureUserProfile,
  seedSampleMotorcycle,
  subscribeUserGarage,
  toggleScheduleState,
  updateBikeOdometer,
  updateMotorcycleDetails,
  updateUserPreferences,
} from './lib/firestoreService';
import { evaluateSchedule } from './lib/maintenanceEngine';
import type {
  AppTab,
  MaintenanceSchedule,
  Motorcycle,
  ServiceRecord,
  UserProfile,
} from './types/moto';

function formatAuthErrorMessage(err: unknown, provider: 'google' | 'facebook'): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Sign-in was canceled before completion. Please try again.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'An account already exists with this email using another sign-in method. Please sign in with the provider you originally used.';
  }
  if (code === 'auth/operation-not-allowed') {
    return provider === 'facebook'
      ? 'Facebook sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Facebook). Enable Facebook there or sign in with Google.'
      : 'Google sign-in is currently disabled in Firebase Authentication settings.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This preview domain is not authorized in Firebase Authentication settings.';
  }
  return err instanceof Error
    ? err.message
    : `${provider === 'facebook' ? 'Facebook' : 'Google'} sign-in could not be completed. Please try again.`;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoadingProvider, setAuthLoadingProvider] = useState<'google' | 'facebook' | null>(null);
  const [authError, setAuthError] = useState('');

  // Cloud-synced Firestore state
  const [cloudProfile, setCloudProfile] = useState<UserProfile | null>(null);
  const [cloudBikes, setCloudBikes] = useState<Motorcycle[]>([]);
  const [cloudSchedules, setCloudSchedules] = useState<MaintenanceSchedule[]>([]);
  const [cloudRecords, setCloudRecords] = useState<ServiceRecord[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [selectedBikeId, setSelectedBikeId] = useState<string>('');
  const [filterBikeId, setFilterBikeId] = useState<string | 'all'>('all');

  const [showBikeModal, setShowBikeModal] = useState(false);
  const [editingBike, setEditingBike] = useState<Motorcycle | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [completingSchedule, setCompletingSchedule] = useState<MaintenanceSchedule | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('moto-care-theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      window.localStorage.setItem('moto-care-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      window.localStorage.setItem('moto-care-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setAuthError('');
        void ensureUserProfile(currentUser);
      } else {
        setCloudProfile(null);
        setCloudBikes([]);
        setCloudSchedules([]);
        setCloudRecords([]);
        setSelectedBikeId('');
        setFilterBikeId('all');
        setShowSettingsModal(false);
        setShowBikeModal(false);
        setShowScheduleModal(false);
        setShowRecordModal(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    const unsub = subscribeUserGarage(user.uid, {
      onBikes: (nextBikes) => {
        setCloudBikes(nextBikes);
        setSelectedBikeId((prev) => {
          if (prev && nextBikes.some((b) => b.id === prev)) return prev;
          return nextBikes[0]?.id ?? '';
        });
      },
      onSchedules: setCloudSchedules,
      onRecords: setCloudRecords,
      onProfile: setCloudProfile,
    });
    return () => unsub();
  }, [authReady, user]);

  const profile = cloudProfile;
  const bikes = cloudBikes;
  const schedules = cloudSchedules;
  const records = cloudRecords;

  const selectedBike = useMemo(
    () => bikes.find((b) => b.id === selectedBikeId) ?? bikes[0] ?? null,
    [bikes, selectedBikeId]
  );

  const bikeMap = useMemo(() => new Map(bikes.map((b) => [b.id, b])), [bikes]);

  const evaluatedSchedules = useMemo(
    () =>
      schedules.map((sched) =>
        evaluateSchedule(sched, bikeMap.get(sched.bikeId), profile)
      ),
    [schedules, bikeMap, profile]
  );

  const urgentCount = useMemo(
    () =>
      evaluatedSchedules.filter(
        (s) => s.status === 'overdue' || s.status === 'due-soon'
      ).length,
    [evaluatedSchedules]
  );

  const { permission, requestPermission, sendTestAlert } = useNotifications(
    evaluatedSchedules,
    profile?.notificationsEnabled ?? false
  );

  const handleSignInWithGoogle = async () => {
    setAuthLoadingProvider('google');
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatAuthErrorMessage(err, 'google'));
    } finally {
      setAuthLoadingProvider(null);
    }
  };

  const handleSignInWithFacebook = async () => {
    setAuthLoadingProvider('facebook');
    setAuthError('');
    try {
      await signInWithPopup(auth, facebookProvider);
    } catch (err) {
      setAuthError(formatAuthErrorMessage(err, 'facebook'));
    } finally {
      setAuthLoadingProvider(null);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveTab('dashboard');
    setShowSettingsModal(false);
  };

  const handleUpdatePreferences = async (
    patch: Partial<
      Pick<
        UserProfile,
        'displayName' | 'unitSystem' | 'currency' | 'notificationsEnabled' | 'reminderLeadDays' | 'reminderLeadDistance'
      >
    >
  ) => {
    if (!user || !cloudProfile) return;
    await updateUserPreferences(user.uid, cloudProfile, patch);
  };

  const handleEnableBrowserAlerts = async () => {
    const result = await requestPermission();
    if (result === 'granted') {
      await handleUpdatePreferences({ notificationsEnabled: true });
    }
  };

  const handleUpdateOdometer = async (bikeId: string, newOdometer: number) => {
    if (!user) return;
    await updateBikeOdometer(bikeId, newOdometer);
  };

  const handleToggleScheduleNotifications = async (sched: MaintenanceSchedule) => {
    if (!user) return;
    await toggleScheduleState(sched.id, sched.active, !sched.notificationsActive);
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (!user) return;
    await deleteSchedule(scheduleId);
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (!user) return;
    await deleteServiceRecord(recordId);
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    mobileLabel: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Garage', icon: LayoutDashboard },
    { id: 'schedules', label: 'Schedules', mobileLabel: 'Schedules', icon: CalendarClock },
    { id: 'history', label: 'Service Log', mobileLabel: 'History', icon: ClipboardList },
    { id: 'export', label: 'Export & Sync', mobileLabel: 'Export', icon: FileDown },
  ];

  const openNewScheduleOrBike = () => {
    if (bikes.length === 0) {
      setEditingBike(null);
      setShowBikeModal(true);
    } else {
      setShowScheduleModal(true);
    }
  };

  const openNewRecordOrBike = (sched: MaintenanceSchedule | null = null) => {
    if (bikes.length === 0) {
      setEditingBike(null);
      setShowBikeModal(true);
    } else {
      setCompletingSchedule(sched);
      setShowRecordModal(true);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0E13] text-[#0F141B] dark:text-[#F1F5F9] flex flex-col items-center justify-center p-6">
        <div className="w-10 h-10 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
        <p className="mt-4 text-sm font-semibold font-display tracking-tight text-slate-900 dark:text-slate-100">
          Loading Moto-Care Garage...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthGateView
        onSignInGoogle={handleSignInWithGoogle}
        onSignInFacebook={handleSignInWithFacebook}
        authLoadingProvider={authLoadingProvider}
        authError={authError}
        onDismissError={() => setAuthError('')}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0E13] text-[#0F141B] dark:text-[#F1F5F9] flex flex-col">
      {/* Top Bar (3-Zone Contract: Brand — Primary Nav — Action + Account Icon) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/90 dark:bg-[#0B0E13]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="cursor-pointer text-lg sm:text-xl font-bold tracking-tight font-display text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Moto-Care
          </button>

          {/* Zone 2: Concise Single-Line Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`cursor-pointer min-h-[40px] px-1 text-sm font-medium transition-colors border-b-2 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-amber-500 text-slate-900 dark:text-slate-100'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {item.id === 'schedules' && urgentCount > 0 ? ` (${urgentCount})` : ''}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action & Account Settings Icon */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openNewRecordOrBike(null)}
              className="cursor-pointer min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold px-3.5 sm:px-4 py-2 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              {bikes.length === 0 ? 'Add Bike' : 'Log Service'}
            </button>

            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              aria-label="Account and Settings"
              title="Account & Settings"
              className="cursor-pointer min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141922] text-slate-700 dark:text-slate-200 hover:border-amber-500/70 transition-colors p-1 shrink-0"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-lg object-cover"
                />
              ) : (
                <UserCircle2 className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {activeTab === 'dashboard' && (
          <DashboardView
            bikes={bikes}
            selectedBike={selectedBike}
            onSelectBike={setSelectedBikeId}
            evaluatedSchedules={evaluatedSchedules}
            records={records}
            currency={profile?.currency ?? 'USD'}
            onChangeCurrency={(code) => void handleUpdatePreferences({ currency: code })}
            onAddBike={() => {
              setEditingBike(null);
              setShowBikeModal(true);
            }}
            onEditBike={(bike) => {
              setEditingBike(bike);
              setShowBikeModal(true);
            }}
            onUpdateOdometer={handleUpdateOdometer}
            onCompleteSchedule={(sched) => openNewRecordOrBike(sched)}
            onLogService={() => openNewRecordOrBike(null)}
            onNavigateTab={setActiveTab}
            onSeedStarterBike={async () => {
              setSeeding(true);
              try {
                await seedSampleMotorcycle(user.uid);
              } finally {
                setSeeding(false);
              }
            }}
            seeding={seeding}
          />
        )}

        {activeTab === 'schedules' && (
          <SchedulesView
            bikes={bikes}
            selectedBikeId={filterBikeId}
            onSelectBikeFilter={setFilterBikeId}
            evaluatedSchedules={evaluatedSchedules}
            onAddSchedule={openNewScheduleOrBike}
            onCompleteSchedule={(sched) => openNewRecordOrBike(sched)}
            onToggleNotifications={handleToggleScheduleNotifications}
            onDeleteSchedule={handleDeleteSchedule}
            notificationPermission={permission}
            onEnableBrowserAlerts={handleEnableBrowserAlerts}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            bikes={bikes}
            selectedBikeId={filterBikeId}
            onSelectBikeFilter={setFilterBikeId}
            records={records}
            currency={profile?.currency ?? 'USD'}
            onAddRecord={() => openNewRecordOrBike(null)}
            onDeleteRecord={handleDeleteRecord}
            onGoToExport={() => setActiveTab('export')}
          />
        )}

        {activeTab === 'export' && (
          <ExportSyncView
            profile={profile}
            bikes={bikes}
            selectedBike={selectedBike}
            evaluatedSchedules={evaluatedSchedules}
            records={records}
            notificationPermission={permission}
            onEnableBrowserAlerts={handleEnableBrowserAlerts}
            onSendTestNotification={() => {
              const sent = sendTestAlert(
                'Moto-Care Automated Reminder',
                selectedBike
                  ? `${selectedBike.year} ${selectedBike.make} ${selectedBike.model}: Chain & oil check scheduled.`
                  : 'Service scheduling notifications are active on this device.'
              );
              if (!sent) {
                void handleEnableBrowserAlerts();
              }
            }}
            onUpdatePreferences={handleUpdatePreferences}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {/* Mobile Thumb-Zone Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 dark:bg-[#0B0E13]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`cursor-pointer min-h-[44px] flex flex-col items-center justify-center relative ${
                isActive
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="relative">
                <Icon className="w-[22px] h-[22px]" />
                {item.id === 'schedules' && urgentCount > 0 && (
                  <Bell className="w-3 h-3 text-rose-500 absolute -top-1 -right-2" />
                )}
              </div>
              <span className="text-[11px] font-medium tracking-tight mt-0.5 whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />

      {/* Account & Settings Modal */}
      {showSettingsModal && (
        <SettingsModal
          user={user}
          profile={profile}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          notificationPermission={permission}
          onEnableBrowserAlerts={handleEnableBrowserAlerts}
          onSendTestNotification={() => {
            const sent = sendTestAlert(
              'Moto-Care Automated Reminder',
              selectedBike
                ? `${selectedBike.year} ${selectedBike.make} ${selectedBike.model}: Chain & oil check scheduled.`
                : 'Service scheduling notifications are active on this device.'
            );
            if (!sent) {
              void handleEnableBrowserAlerts();
            }
          }}
          onUpdatePreferences={handleUpdatePreferences}
          onSignOut={handleSignOut}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {/* Bike, Schedule, and Service Record Modals */}
      {showBikeModal && (
        <BikeFormModal
          initialBike={editingBike}
          defaultUnit={profile?.unitSystem ?? 'km'}
          onClose={() => {
            setShowBikeModal(false);
            setEditingBike(null);
          }}
          onSave={async (data, autoCreateSchedules) => {
            if (editingBike) {
              await updateMotorcycleDetails(user.uid, editingBike.id, data);
            } else {
              const newId = await createMotorcycle(user.uid, data, autoCreateSchedules);
              setSelectedBikeId(newId);
            }
          }}
          onDelete={async (bike) => {
            await deleteMotorcycleWithData(bike.id, schedules, records);
          }}
        />
      )}

      {showScheduleModal && bikes.length > 0 && (
        <ScheduleFormModal
          bikes={bikes}
          defaultBikeId={selectedBike?.id ?? bikes[0].id}
          onClose={() => setShowScheduleModal(false)}
          onSave={async (input) => {
            await createSchedule(user.uid, input);
          }}
        />
      )}

      {showRecordModal && bikes.length > 0 && (
        <ServiceRecordModal
          bikes={bikes}
          defaultBikeId={selectedBike?.id ?? bikes[0].id}
          linkedSchedule={completingSchedule}
          currency={profile?.currency ?? 'USD'}
          onClose={() => {
            setShowRecordModal(false);
            setCompletingSchedule(null);
          }}
          onSave={async (input, linkedBike, linkedSched) => {
            await createServiceRecord(user.uid, input, linkedBike, linkedSched);
          }}
        />
      )}
    </div>
  );
}
