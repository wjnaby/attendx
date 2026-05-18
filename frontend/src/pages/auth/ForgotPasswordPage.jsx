import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
      toast.success('Reset link sent if email exists');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 px-6 font-sans">
      <div className="w-full max-w-md space-y-8 animate-slide-up">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm font-display">A</span>
          </div>
          <span className="font-display font-bold text-lg text-slate-900 dark:text-white">AttendX</span>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto">
              <span className="text-3xl">📧</span>
            </div>
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Check your email</h2>
            <p className="text-slate-500 text-sm">We sent a password reset link to <strong>{email}</strong></p>
            <Link to="/login" className="block text-brand-600 text-sm font-medium hover:text-brand-700">Back to login</Link>
          </div>
        ) : (
          <>
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Forgot password?</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Enter your email to receive a reset link</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition text-sm"
                />
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-300 text-white font-semibold rounded-xl transition text-sm">
                {loading ? 'Sending...' : 'Send reset link'}
              </button>
            </form>
            <p className="text-center text-sm text-slate-500">
              <Link to="/login" className="text-brand-600 font-medium hover:text-brand-700">Back to login</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
