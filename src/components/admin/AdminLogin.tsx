import React, { useEffect, useState } from 'react';
import { ArrowLeft, Info, Lock } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface AdminLoginProps {
  onSuccessLocal: (token: string) => void;
  onSuccessSupabase: () => void;
  onBackToSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSuccessLocal,
  onSuccessSupabase,
  onBackToSite,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serverConfigured, setServerConfigured] = useState<boolean>(isSupabaseConfigured);
  const [checkingStatus, setCheckingStatus] = useState(!isSupabaseConfigured);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isSupabaseConfigured) {
      setServerConfigured(true);
      setCheckingStatus(false);
      return;
    }
    let mounted = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (mounted) {
          setServerConfigured(Boolean(data.configured));
          setCheckingStatus(false);
        }
      })
      .catch(() => {
        if (mounted) setCheckingStatus(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter your admin email and password.');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      setLoading(true);
      try {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError || !data.user) {
          throw new Error(signInError?.message || 'Sign-in failed.');
        }

        const { data: adminRow, error: adminErr } = await supabase
          .from('admin_users')
          .select('user_id')
          .eq('user_id', data.user.id)
          .maybeSingle();

        if (adminErr || !adminRow) {
  console.error('Admin authorization error:', adminErr);
  console.error('Admin record:', adminRow);

  await supabase.auth.signOut();

  throw new Error(
    adminErr?.message || 'No matching administrator record found.'
  );
}
        onSuccessSupabase();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Server-verified admin sign in (requires ADMIN_PASSWORD set on server)
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const body = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !body.token) {
        throw new Error(body.error || 'Invalid admin credentials.');
      }
      onSuccessLocal(body.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] bg-[#070B14] px-6 py-16 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0D1424] p-8 shadow-2xl">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Public Website</span>
        </button>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-blue-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">
              Admin Portal Login
            </h1>
            <p className="text-xs text-slate-400">
              {isSupabaseConfigured
                ? 'Supabase Auth & Row Level Security'
                : 'Private Content Management'}
            </p>
          </div>
        </div>

        {checkingStatus ? (
          <p className="mt-8 text-sm text-slate-400">Checking admin configuration...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {!serverConfigured && !isSupabaseConfigured && (
              <div className="rounded-lg border border-amber-900/60 bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-200">
                <div className="flex items-center gap-2 font-semibold text-amber-300 mb-1">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>Admin Credentials Not Configured Yet</span>
                </div>
                Set <code className="font-mono">ADMIN_PASSWORD</code> in your server environment secrets (or configure <code className="font-mono">VITE_SUPABASE_URL</code> &amp; <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>) to sign in. Visitors cannot create admin passwords from the browser.
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sanjanachinta127@gmail.com"
                className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-red-900/70 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (!serverConfigured && !isSupabaseConfigured)}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Signing In...' : 'Sign In to Admin Dashboard'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
