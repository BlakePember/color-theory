import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  Download,
  LogOut,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { CloudSyncStatus, useAuthSync } from '../context/AuthSyncContext';

function GoogleGIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function syncStatusDisplay(status: CloudSyncStatus): {
  label: string;
  dotClass: string;
  textClass: string;
} {
  switch (status) {
    case 'synced':
      return {
        label: 'Synced',
        dotClass: 'bg-[#3B6241]',
        textClass: 'text-[#28472D]',
      };
    case 'syncing':
      return {
        label: 'Syncing...',
        dotClass: 'bg-[#C4822A] animate-pulse',
        textClass: 'text-[#7A4D1D]',
      };
    case 'offline':
      return {
        label: 'Offline — saved locally',
        dotClass: 'bg-[#8A8780]',
        textClass: 'text-[#5E5C56]',
      };
    case 'error':
      return {
        label: 'Sync paused — saved locally',
        dotClass: 'bg-[#A63F46]',
        textClass: 'text-[#8B2E35]',
      };
    default:
      return {
        label: 'Saved locally',
        dotClass: 'bg-[#8A8780]',
        textClass: 'text-[#5E5C56]',
      };
  }
}

interface AccountMenuProps {
  compact?: boolean;
}

export function AccountMenu({ compact = false }: AccountMenuProps) {
  const {
    isConfigured,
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
  } = useAuthSync();

  const [open, setOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.id]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importBackupJson(text);
      setBackupFeedback(res);
    } catch {
      setBackupFeedback({ ok: false, message: 'Could not read selected file.' });
    }
  };

  if (!user) {
    const disabled = !isConfigured || loadingAuth;
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => void signInWithGoogle()}
        data-testid={compact ? 'auth-signin-mobile' : 'auth-signin-desktop'}
        title={
          !isConfigured
            ? 'Cloud sync is running in local-only mode (configure Supabase env vars to enable Google Sign-In)'
            : 'Sign in with Google to sync outfits, closet & trips across devices'
        }
        className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border font-medium transition ${
          compact
            ? 'h-8 px-2.5 text-[11px]'
            : 'h-[44px] px-3 text-xs'
        } ${
          disabled
            ? 'cursor-not-allowed border-[#E2E0D8] bg-[#FAF9F6] text-[#8A8780] opacity-70'
            : 'border-[#DCDAD1] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.03)] hover:border-[#1A1A19]'
        }`}
      >
        <GoogleGIcon className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
        <span className="whitespace-nowrap">Sign In</span>
      </button>
    );
  }

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split('@')[0] ||
    'Account';
  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ||
    (user.user_metadata?.picture as string | undefined) ||
    null;
  const initials = getInitials(displayName, user.email);
  const statusInfo = syncStatusDisplay(syncStatus);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${displayName}`}
        data-testid={compact ? 'account-menu-mobile' : 'account-menu-desktop'}
        onClick={() => {
          setOpen((v) => !v);
          setBackupFeedback(null);
        }}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-[#DCDAD1] bg-white transition hover:border-[#1A1A19] ${
          compact ? 'h-8 px-1.5' : 'h-[44px] px-2.5'
        }`}
      >
        <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-[#1A1A19] text-[10px] font-semibold text-[#F5F4F0]">
          {avatarUrl && !avatarFailed ? (
            <img
              src={avatarUrl}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            initials
          )}
          <span
            aria-hidden="true"
            className={`absolute right-0 bottom-0 h-2 w-2 rounded-full ring-1 ring-white ${statusInfo.dotClass}`}
          />
        </span>
        {!compact && (
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#66645E] transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account and cloud sync"
          data-testid="account-menu-dropdown"
          className="absolute right-0 z-40 mt-2 w-72 overflow-hidden rounded-2xl border border-[#D8D5CC] bg-white shadow-[0_14px_40px_rgba(26,26,25,0.14)]"
        >
          {/* Identity Header */}
          <div className="border-b border-[#ECEAE4] bg-[#FAF9F6] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-[#1A1A19] text-xs font-semibold text-[#F5F4F0]">
                {avatarUrl && !avatarFailed ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[#1A1A19]">
                  {displayName}
                </div>
                {user.email && (
                  <div className="truncate text-[11px] text-[#66645E]">
                    {user.email}
                  </div>
                )}
              </div>
            </div>

            {/* Live Sync Indicator */}
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5">
              <div className={`flex items-center gap-1.5 text-[11px] font-medium ${statusInfo.textClass}`}>
                {syncStatus === 'synced' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3B6241]" />
                ) : syncStatus === 'syncing' ? (
                  <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin text-[#C4822A]" />
                ) : syncStatus === 'offline' ? (
                  <CloudOff className="h-3.5 w-3.5 shrink-0 text-[#7A7770]" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#A63F46]" />
                )}
                <span>{statusInfo.label}</span>
              </div>
              {lastSyncedAt && syncStatus === 'synced' && (
                <span className="font-mono text-[9.5px] text-[#8A8780]">
                  {new Date(lastSyncedAt).toLocaleTimeString([], {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>

            {syncError && (
              <p className="mt-1.5 text-[10.5px] leading-snug text-[#9B363E]">
                {syncError}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="p-1.5">
            <button
              type="button"
              role="menuitem"
              disabled={syncStatus === 'syncing'}
              onClick={() => void syncNow()}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1A19] transition hover:bg-[#FAF9F6] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#5E5C56] ${
                  syncStatus === 'syncing' ? 'animate-spin' : ''
                }`}
              />
              <span>Sync Now</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                exportBackupJson();
                setBackupFeedback({
                  ok: true,
                  message: 'Downloaded .json wardrobe backup.',
                });
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1A19] transition hover:bg-[#FAF9F6]"
            >
              <Download className="h-3.5 w-3.5 text-[#5E5C56]" />
              <span>Export Backup (.json)</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#1A1A19] transition hover:bg-[#FAF9F6]"
            >
              <Upload className="h-3.5 w-3.5 text-[#5E5C56]" />
              <span>Import Backup (.json)</span>
            </button>

            {backupFeedback && (
              <div
                className={`mx-2 my-1 rounded-lg px-2.5 py-1.5 text-[11px] ${
                  backupFeedback.ok
                    ? 'bg-[#EEF5EF] text-[#28472D]'
                    : 'bg-[#FCF4F4] text-[#9B363E]'
                }`}
              >
                {backupFeedback.message}
              </div>
            )}

            <div className="my-1.5 border-t border-[#ECEAE4]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void signOut();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#9B363E] transition hover:bg-[#FCF4F4]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
