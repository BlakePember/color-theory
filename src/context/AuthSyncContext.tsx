import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import {
  buildWardrobeBackupJson,
  captureLocalWardrobeSnapshot,
  fetchCloudWardrobeRow,
  hydrateLocalWardrobeSnapshot,
  mergeWardrobeSnapshots,
  parseAndImportWardrobeBackup,
  upsertCloudWardrobeRow,
} from '../lib/cloudSync';
import { subscribeLocalDataChanges } from '../lib/localStoreBus';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'error';

export interface AuthSyncContextValue {
  isConfigured: boolean;
  user: User | null;
  loadingAuth: boolean;
  syncStatus: CloudSyncStatus;
  lastSyncedAt: string | null;
  syncError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  exportBackupJson: () => void;
  importBackupJson: (rawText: string) => Promise<{ ok: boolean; message: string }>;
}

const AuthSyncContext = createContext<AuthSyncContextValue | null>(null);

const DEBOUNCE_MS = 1500;

export function AuthSyncProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('local');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const userRef = useRef<User | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const pendingOfflineDirtyRef = useRef<boolean>(false);
  const syncedUserIdRef = useRef<string | null>(null);
  const inFlightSyncRef = useRef<boolean>(false);

  const isOnline = () =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false;

  const runFullMergeSync = useCallback(async (targetUser: User) => {
    if (!supabase || inFlightSyncRef.current) return;
    if (!isOnline()) {
      pendingOfflineDirtyRef.current = true;
      setSyncStatus('offline');
      return;
    }

    inFlightSyncRef.current = true;
    setSyncStatus('syncing');
    setSyncError(null);

    try {
      const localSnapshot = captureLocalWardrobeSnapshot();
      const { row: cloudRow, error: fetchErr } = await fetchCloudWardrobeRow(
        targetUser.id
      );

      if (fetchErr) {
        setSyncStatus(isOnline() ? 'error' : 'offline');
        setSyncError(fetchErr);
        return;
      }

      if (!cloudRow) {
        // First time this account signs in: push existing local wardrobe up to Supabase
        const pushed = await upsertCloudWardrobeRow(targetUser.id, localSnapshot);
        if (pushed.ok) {
          pendingOfflineDirtyRef.current = false;
          setLastSyncedAt(pushed.updatedAt);
          setSyncStatus('synced');
        } else {
          setSyncStatus(isOnline() ? 'error' : 'offline');
          setSyncError(pushed.error ?? 'Could not save wardrobe to cloud.');
        }
        return;
      }

      // Smart merge cloud + local arrays by id & pick newest profile/preferences
      const merged = mergeWardrobeSnapshots(localSnapshot, cloudRow);
      hydrateLocalWardrobeSnapshot(merged);

      const pushed = await upsertCloudWardrobeRow(targetUser.id, merged);
      if (pushed.ok) {
        pendingOfflineDirtyRef.current = false;
        setLastSyncedAt(pushed.updatedAt);
        setSyncStatus('synced');
      } else {
        setSyncStatus(isOnline() ? 'error' : 'offline');
        setSyncError(pushed.error ?? 'Merged locally; cloud push failed.');
      }
    } finally {
      inFlightSyncRef.current = false;
    }
  }, []);

  const pushCurrentLocalToCloud = useCallback(async (targetUser: User) => {
    if (!supabase) return;
    if (!isOnline()) {
      pendingOfflineDirtyRef.current = true;
      setSyncStatus('offline');
      return;
    }
    if (inFlightSyncRef.current) return;

    inFlightSyncRef.current = true;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const snapshot = captureLocalWardrobeSnapshot();
      const res = await upsertCloudWardrobeRow(targetUser.id, snapshot);
      if (res.ok) {
        pendingOfflineDirtyRef.current = false;
        setLastSyncedAt(res.updatedAt);
        setSyncStatus('synced');
      } else {
        setSyncStatus(isOnline() ? 'error' : 'offline');
        setSyncError(res.error ?? 'Sync failed; saved locally.');
      }
    } finally {
      inFlightSyncRef.current = false;
    }
  }, []);

  // Initialize Supabase Auth listener cleanly
  useEffect(() => {
    if (!supabase) {
      setLoadingAuth(false);
      setSyncStatus('local');
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const sessionUser = data.session?.user ?? null;
        userRef.current = sessionUser;
        setUser(sessionUser);
        setLoadingAuth(false);
        if (sessionUser && syncedUserIdRef.current !== sessionUser.id) {
          syncedUserIdRef.current = sessionUser.id;
          void runFullMergeSync(sessionUser);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setLoadingAuth(false);
      });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const nextUser = session?.user ?? null;
      userRef.current = nextUser;
      setUser(nextUser);
      setLoadingAuth(false);

      if (nextUser) {
        if (syncedUserIdRef.current !== nextUser.id) {
          syncedUserIdRef.current = nextUser.id;
          void runFullMergeSync(nextUser);
        }
      } else {
        syncedUserIdRef.current = null;
        pendingOfflineDirtyRef.current = false;
        if (debounceTimerRef.current !== null) {
          window.clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = null;
        }
        setSyncStatus('local');
        setSyncError(null);
      }
    });

    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
    };
  }, [runFullMergeSync]);

  // Debounced 1.5s background auto-save on any local store mutation while signed in
  useEffect(() => {
    const unsub = subscribeLocalDataChanges(() => {
      const activeUser = userRef.current;
      if (!activeUser || !supabase) return;

      if (!isOnline()) {
        pendingOfflineDirtyRef.current = true;
        setSyncStatus('offline');
        return;
      }

      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      setSyncStatus('syncing');
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        if (userRef.current) {
          void pushCurrentLocalToCloud(userRef.current);
        }
      }, DEBOUNCE_MS);
    });

    return () => {
      unsub();
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [pushCurrentLocalToCloud]);

  // Track browser online/offline state and flush pending changes on reconnect
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOffline = () => {
      if (userRef.current) {
        setSyncStatus('offline');
      }
    };
    const handleOnline = () => {
      if (userRef.current) {
        if (pendingOfflineDirtyRef.current) {
          void runFullMergeSync(userRef.current);
        } else {
          setSyncStatus('synced');
        }
      }
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [runFullMergeSync]);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase || typeof window === 'undefined') return;
    setSyncError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setSyncError(error.message);
      setSyncStatus('error');
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    await supabase.auth.signOut();
    userRef.current = null;
    syncedUserIdRef.current = null;
    setUser(null);
    setSyncStatus('local');
    setSyncError(null);
    // Intentionally preserves localStorage wardrobe data!
  }, []);

  const syncNow = useCallback(async () => {
    if (!userRef.current || !supabase) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    await runFullMergeSync(userRef.current);
  }, [runFullMergeSync]);

  const exportBackupJson = useCallback(() => {
    if (typeof document === 'undefined') return;
    const json = buildWardrobeBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mens-style-blueprint-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const importBackupJson = useCallback(
    async (rawText: string): Promise<{ ok: boolean; message: string }> => {
      const res = parseAndImportWardrobeBackup(rawText);
      if (!res.ok || !res.merged) {
        return { ok: false, message: res.error ?? 'Backup import failed.' };
      }
      if (userRef.current && supabase && isOnline()) {
        await pushCurrentLocalToCloud(userRef.current);
      }
      return { ok: true, message: res.summary ?? 'Backup restored successfully.' };
    },
    [pushCurrentLocalToCloud]
  );

  const value = useMemo<AuthSyncContextValue>(
    () => ({
      isConfigured: isSupabaseConfigured,
      user,
      loadingAuth,
      syncStatus,
      lastSyncedAt,
      syncError,
      signInWithGoogle,
      signOut,
      syncNow,
      exportBackupJson,
      importBackupJson,
    }),
    [
      user,
      loadingAuth,
      syncStatus,
      lastSyncedAt,
      syncError,
      signInWithGoogle,
      signOut,
      syncNow,
      exportBackupJson,
      importBackupJson,
    ]
  );

  return (
    <AuthSyncContext.Provider value={value}>
      {children}
    </AuthSyncContext.Provider>
  );
}

const FALLBACK_CONTEXT: AuthSyncContextValue = {
  isConfigured: isSupabaseConfigured,
  user: null,
  loadingAuth: false,
  syncStatus: 'local',
  lastSyncedAt: null,
  syncError: null,
  signInWithGoogle: async () => {},
  signOut: async () => {},
  syncNow: async () => {},
  exportBackupJson: () => {},
  importBackupJson: async () => ({ ok: false, message: 'Unavailable' }),
};

export function useAuthSync(): AuthSyncContextValue {
  return useContext(AuthSyncContext) ?? FALLBACK_CONTEXT;
}
