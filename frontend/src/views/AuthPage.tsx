'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

const inputClass = 'w-full rounded-xl border border-[#D9D2C7] bg-white px-3 py-2.5 text-sm';

export function AuthPage({ mode }: { mode: 'register' | 'login' }) {
  const isRegistration = mode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [requestId, setRequestId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function submit(action: 'send' | 'verify') {
    setBusy(true);
    setError('');
    setNotice('');
    const verifying = action === 'verify';
    try {
      const response = await fetch(`/api/auth/${verifying ? 'verify' : mode}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(verifying ? { email, code, requestId } : { email, name }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result) {
        setError(result?.error || 'The authentication server is unavailable. Please try again.');
        return;
      }
      if (verifying) {
        window.location.assign(isRegistration ? '/setup' : '/dashboard');
      } else {
        setRequestId(result.requestId);
        setCode('');
        setNotice(isRegistration
          ? `We sent a six-digit code to ${email}.`
          : `If ${email} is registered, you’ll receive a six-digit code.`);
      }
    } catch {
      setError('Could not reach the authentication server. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(requestId ? 'verify' : 'send');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-12">
      <Link href="/" aria-label="QuikBite OS home"><BrandLogo /></Link>
      <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold">{requestId ? 'Check your email' : isRegistration ? 'Create an account' : 'Log in'}</h1>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {notice && <p role="status" className="text-sm text-stone-600">{notice}</p>}
          {requestId ? (
            <label className="block space-y-1.5 text-sm font-semibold">
              <span>Verification code</span>
              <input className={inputClass} value={code} onChange={(event) => setCode(event.target.value)}
                autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required />
            </label>
          ) : (
            <>
              {isRegistration && (
                <label className="block space-y-1.5 text-sm font-semibold">
                  <span>Name</span>
                  <input className={inputClass} autoComplete="name" value={name}
                    onChange={(event) => setName(event.target.value)} maxLength={100} required />
                </label>
              )}
              <label className="block space-y-1.5 text-sm font-semibold">
                <span>Email</span>
                <input className={inputClass} type="email" autoComplete="email" value={email}
                  onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
              </label>
            </>
          )}
          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[#1C1613] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
            {busy ? 'Please wait…' : requestId ? 'Verify code' : 'Email me a code'}
          </button>
          {requestId && (
            <div className="flex justify-between gap-4 text-sm font-semibold">
              <button type="button" disabled={busy} onClick={() => void submit('send')}>Resend code</button>
              <button type="button" disabled={busy} onClick={() => {
                setRequestId('');
                setCode('');
                setError('');
                setNotice('');
              }}>Change email</button>
            </div>
          )}
        </form>
        <div className="mt-6 text-sm text-stone-600">
          {isRegistration ? 'Already registered? ' : 'New to QuikBite? '}
          <Link className="font-semibold text-[#1C1613] underline" href={isRegistration ? '/login' : '/register'}>
            {isRegistration ? 'Log in' : 'Create an account'}
          </Link>
        </div>
      </div>
    </main>
  );
}
