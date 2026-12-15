import React, { useState } from 'react';
import { X, Send, Check, AlertCircle } from 'lucide-react';
import { LogoIcon } from './Logo';

export default function OrbChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const cleanPhone = phone.replace(/\D/g, '');
    const trimmedEmail = email.trim();

    if (!trimmedName || cleanPhone.length !== 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter your name, a valid 10-digit mobile number, and email.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/visitor-enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          phone: cleanPhone,
          email: trimmedEmail,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit your details. Please try again.');
      }

      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
    } catch (err: any) {
      setError(err?.message || 'Unable to submit your details. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setError('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 h-14 w-14">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Quick Student Enquiry Form"
          className="absolute bottom-[4.5rem] right-0 w-[300px] sm:w-[320px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-gray-200 flex flex-col"
        >
          <div className="bg-[#0F244C] text-white px-4 py-3 flex items-center justify-between gap-2 rounded-t-2xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-xs">
                <LogoIcon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-extrabold tracking-tight truncate">Indore Colleges</h3>
                <p className="text-[10px] text-slate-300 truncate">Quick Student Connect</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close student form"
              className="text-slate-300 hover:text-white rounded-lg p-1 hover:bg-white/10 transition cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {submitted ? (
            <div className="p-5 text-center space-y-3">
              <div className="h-11 w-11 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <Check className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-extrabold text-[#0F244C]">Thanks for Visiting!</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  We have received your details and sent a welcome email from Indore Colleges.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setIsOpen(false);
                }}
                className="w-full rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 text-xs font-bold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
              <div>
                <label htmlFor="orb-student-name" className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Student Name
                </label>
                <input
                  id="orb-student-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 bg-white text-gray-800 text-xs focus:outline-none focus:ring-1 focus:ring-[#FA6E00] focus:border-[#FA6E00]"
                />
              </div>

              <div>
                <label htmlFor="orb-student-phone" className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:ring-1 focus-within:ring-[#FA6E00] focus-within:border-[#FA6E00]">
                  <span className="bg-slate-50 border-r border-slate-200 text-gray-500 px-2.5 flex items-center font-bold text-xs select-none">
                    +91
                  </span>
                  <input
                    id="orb-student-phone"
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit number"
                    className="flex-1 px-3 py-2 bg-white text-xs text-gray-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="orb-student-email" className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  id="orb-student-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 bg-white text-gray-800 text-xs focus:outline-none focus:ring-1 focus:ring-[#FA6E00] focus:border-[#FA6E00]"
                />
              </div>

              {error && (
                <div className="flex items-start gap-1.5 rounded-xl bg-red-50 border border-red-100 p-2 text-[11px] text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#FA6E00] hover:bg-red-600 text-white rounded-xl py-2.5 text-xs font-bold transition shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? 'Submitting...' : 'Submit'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setError('');
          setIsOpen((prev) => !prev);
        }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-900 shadow-xl shadow-slate-400/20 border-2 border-[#FA6E00] p-2 cursor-pointer"
        aria-label={isOpen ? 'Close quick student form' : 'Open quick student form'}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X className="h-6 w-6 text-slate-700" />
        ) : (
          <LogoIcon className="h-9 w-9" />
        )}
      </button>
    </div>
  );
}
