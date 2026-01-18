"use client";
import { useState } from 'react';
import { db } from '@/lib/db';

export default function AuthButton() {
  const { isLoading, user, error } = db.useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sentEmail, setSentEmail] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSending(true);
    
    try {
      await db.auth.sendMagicCode({ email });
      setSentEmail(email);
      setShowCodeInput(true);
      setEmail('');
    } catch (err: any) {
      setAuthError(err.message || 'Failed to send code');
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    
    try {
      await db.auth.signInWithMagicCode({ email: sentEmail, code });
      setShowCodeInput(false);
      setCode('');
      setSentEmail('');
    } catch (err: any) {
      setAuthError(err.message || 'Invalid code');
    }
  };

  const handleSignOut = () => {
    db.auth.signOut();
    setShowCodeInput(false);
    setCode('');
    setSentEmail('');
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 text-text-secondary">
        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-text-secondary">
          {user.email}
        </span>
        <button
          onClick={handleSignOut}
          className="px-4 py-2 text-sm font-semibold text-white bg-bg-darker hover:bg-border-light rounded-lg transition-colors"
        >
          Sign Out
        </button>
      </div>
    );
  }

  if (showCodeInput) {
    return (
      <form onSubmit={handleVerifyCode} className="flex items-center gap-2">
        <div className="text-sm text-text-secondary">
          Code sent to {sentEmail}
        </div>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter 6-digit code"
          maxLength={6}
          className="px-3 py-2 text-sm bg-bg-dark border border-border-color rounded-lg focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 w-40"
          required
        />
        <button
          type="submit"
          disabled={code.length !== 6}
          className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Verify
        </button>
        <button
          type="button"
          onClick={() => {
            setShowCodeInput(false);
            setSentEmail('');
            setCode('');
          }}
          className="px-3 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          Cancel
        </button>
        {authError && (
          <span className="text-sm text-red-400">{authError}</span>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSendCode} className="flex items-center gap-2">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className="px-3 py-2 text-sm bg-bg-dark border border-border-color rounded-lg focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 w-64"
        required
      />
      <button
        type="submit"
        disabled={isSending}
        className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary to-accent rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isSending ? 'Sending...' : 'Sign In'}
      </button>
      {authError && (
        <span className="text-sm text-red-400">{authError}</span>
      )}
    </form>
  );
}
