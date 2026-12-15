'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  CreditCard,
  ImagePlus,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Store,
  Upload,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useQuikBite } from '../store/QuikBiteContext';
import { PayFlow } from '../types/quikbite';

const STEPS = [
  { id: 1, label: 'Payment', desc: '₹1 anti-spam check' },
  { id: 2, label: 'Business', desc: 'Name & optional logo' },
  { id: 3, label: 'Location', desc: 'GPS & store discovery' },
  { id: 4, label: 'Preferences', desc: 'Pay First or Later' },
];

export const SetupWizardPage: React.FC = () => {
  const router = useRouter();
  const { state, updateSettings } = useQuikBite();

  const [step, setStep] = useState(1);
  const [verified, setVerified] = useState(false);
  const [cafeName, setCafeName] = useState(state.settings.cafeName || '');
  const [logoPreview, setLogoPreview] = useState<string | undefined>(state.settings.logoDataUrl);
  const [city, setCity] = useState(state.settings.city);
  const [address, setAddress] = useState(state.settings.address);
  const [gpsPinned, setGpsPinned] = useState(false);
  const [payFlow, setPayFlow] = useState<PayFlow>(state.settings.defaultPayFlow);

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLocateMe = () => {
    setCity('Bengaluru');
    setAddress('12th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560038');
    setGpsPinned(true);
  };

  const handleLaunch = () => {
    updateSettings({
      cafeName: cafeName.trim() || 'Roast & Bloom Cafe',
      logoDataUrl: logoPreview,
      city: city.trim() || 'Bengaluru',
      address: address.trim() || 'Indiranagar, Bengaluru',
      defaultPayFlow: payFlow,
      onboardingCompleted: true,
    });
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#111315] text-[#F5F2EB] flex flex-col lg:flex-row">
      {/* Left Progress Rail */}
      <aside className="lg:w-80 bg-[#191C1F] border-b lg:border-b-0 lg:border-r border-stone-800 p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-10">
            <BrandLogo dark subtitle="Workspace Setup" />
            <button
              onClick={() => router.push('/')}
              className="text-xs text-stone-400 hover:text-white inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </button>
          </div>

          <div className="space-y-4">
            {STEPS.map((s) => {
              const isDone = step > s.id || (s.id === 1 && verified && step > 1);
              const isCurrent = step === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                  }}
                  className={`flex items-start gap-3.5 p-3 rounded-xl border transition-colors ${
                    isCurrent
                      ? 'bg-[#111315] border-[#C86D3B]/70'
                      : 'border-transparent opacity-75'
                  } ${s.id < step ? 'cursor-pointer hover:opacity-100' : ''}`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                        ? 'bg-[#C86D3B] text-white'
                        : 'bg-stone-800 text-stone-400'
                    }`}
                  >
                    {isDone ? '✓' : s.id}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{s.label}</div>
                    <div className="text-xs text-stone-400">{s.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="hidden lg:block pt-8 border-t border-stone-800 space-y-2 text-xs text-stone-400">
          <div className="font-semibold text-stone-300">Need setup help?</div>
          <div className="flex items-center gap-4">
            <a
              href="#whatsapp"
              onClick={(e) => {
                e.preventDefault();
                alert('WhatsApp Onboarding Concierge: +91 98450 22190');
              }}
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
            </a>
            <a
              href="mailto:support@quikbite.os"
              className="inline-flex items-center gap-1.5 text-stone-300 hover:underline"
            >
              <Mail className="w-3.5 h-3.5" /> Email
            </a>
          </div>
        </div>
      </aside>

      {/* Right Focused Screen */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
                className="rounded-2xl bg-[#191C1F] border border-stone-800 p-7 sm:p-9 space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-800/60 text-emerald-300 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% Auto-Refunded
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold">
                    Nominal ₹1.00 Account Verification
                  </h1>
                  <p className="text-sm text-stone-400 mt-2 leading-relaxed">
                    To prevent automated spam workspaces and enable instant UPI &amp; WhatsApp order
                    alerts, we run a quick ₹1.00 check. It is refunded automatically within seconds.
                  </p>
                </div>

                <div className="rounded-xl bg-[#111315] border border-stone-800 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-[#C86D3B]" />
                    <div>
                      <div className="text-sm font-semibold">UPI / Card Mandate Check</div>
                      <div className="text-xs text-stone-400">Simulated instant verification</div>
                    </div>
                  </div>
                  <div className="text-lg font-extrabold tabular-nums text-emerald-400">₹1.00</div>
                </div>

                <button
                  onClick={() => {
                    setVerified(true);
                    setStep(2);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#C86D3B] text-white font-semibold text-sm hover:bg-[#b55f31] transition-colors inline-flex items-center justify-center gap-2"
                >
                  Verify &amp; Continue <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
                className="rounded-2xl bg-[#191C1F] border border-stone-800 p-7 sm:p-9 space-y-6"
              >
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C86D3B]">
                    Step 2 of 4
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
                    Name your cafe or restaurant
                  </h1>
                  <p className="text-sm text-stone-400 mt-1">
                    This appears on your digital QR menu, thermal bills, and POS header.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-stone-300">
                    Cafe / Restaurant Name
                  </label>
                  <input
                    type="text"
                    value={cafeName}
                    onChange={(e) => setCafeName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && cafeName.trim()) setStep(3);
                    }}
                    placeholder="e.g. Roast & Bloom Cafe"
                    autoFocus
                    className="w-full px-4 py-3.5 rounded-xl bg-[#111315] border border-stone-700 focus:border-[#C86D3B] focus:outline-none text-sm font-medium"
                  />
                  <div className="text-[11px] text-stone-500">Press Enter ↵ to continue</div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-stone-300">
                    Logo Upload (Optional • PNG, JPG, WEBP max 5MB)
                  </label>
                  <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-dashed border-stone-700 bg-[#111315]/70 hover:border-[#C86D3B] cursor-pointer transition-colors">
                    <div className="flex items-center gap-3">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="w-12 h-12 rounded-xl object-cover border border-stone-700"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-stone-800 flex items-center justify-center text-stone-400">
                          <ImagePlus className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-semibold">
                          {logoPreview ? 'Logo ready — click to replace' : 'Click to upload cafe logo'}
                        </div>
                        <div className="text-[11px] text-stone-500">Shown on bills &amp; QR menu</div>
                      </div>
                    </div>
                    <Upload className="w-4 h-4 text-stone-400" />
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoFile}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    onClick={() => setStep(3)}
                    className="px-4 py-3 rounded-xl text-xs font-semibold text-stone-400 hover:text-white"
                  >
                    Skip logo for now
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="px-6 py-3 rounded-xl bg-[#C86D3B] text-white font-semibold text-sm hover:bg-[#b55f31] inline-flex items-center gap-2"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
                className="rounded-2xl bg-[#191C1F] border border-stone-800 p-7 sm:p-9 space-y-6"
              >
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C86D3B]">
                    Step 3 of 4
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
                    Pinpoint your store location
                  </h1>
                  <p className="text-sm text-stone-400 mt-1">
                    Powers GPS-verified table ordering, guest check-ins, and local store discovery.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-stone-300 block mb-1.5">
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-[#111315] border border-stone-700 focus:border-[#C86D3B] focus:outline-none text-sm"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={handleLocateMe}
                        className="w-full py-3 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Compass className="w-4 h-4 text-[#C86D3B]" />
                        {gpsPinned ? 'GPS Coordinates Pinned ✓' : 'Use Current Location'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-stone-300 block mb-1.5">
                      Full Store Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-[#111315] border border-stone-700 focus:border-[#C86D3B] focus:outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#111315] border border-stone-800 p-4 flex items-start gap-3 text-xs text-stone-300">
                  <MapPin className="w-4 h-4 text-[#C86D3B] shrink-0 mt-0.5" />
                  <span>
                    Guests within <strong>75m</strong> of your coordinates can scan table QRs seamlessly.
                    Off-premise scans are automatically blocked.
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setStep(2)}
                    className="px-4 py-3 rounded-xl text-xs font-semibold text-stone-400 hover:text-white"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => setStep(4)}
                    className="px-6 py-3 rounded-xl bg-[#C86D3B] text-white font-semibold text-sm hover:bg-[#b55f31] inline-flex items-center gap-2"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
                className="rounded-2xl bg-[#191C1F] border border-stone-800 p-7 sm:p-9 space-y-6"
              >
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C86D3B]">
                    Step 4 of 4
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
                    Choose your primary payment flow
                  </h1>
                  <p className="text-sm text-stone-400 mt-1">
                    You can always override this per order on the POS screen.
                  </p>
                </div>

                <div className="grid gap-3.5">
                  {[
                    {
                      id: 'first' as const,
                      title: 'Option 1: Pay First (Counter / QSR)',
                      desc: 'Customer pays via UPI, Card, or Cash before the ticket enters the kitchen.',
                      badge: 'Recommended for Cafes',
                    },
                    {
                      id: 'last' as const,
                      title: 'Option 2: Pay at the End (Table Service)',
                      desc: 'Orders go straight to Kitchen Display; guests settle one consolidated bill at the end.',
                      badge: 'Fine & Casual Dine-In',
                    },
                  ].map((opt) => {
                    const selected = payFlow === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPayFlow(opt.id)}
                        className={`text-left p-5 rounded-2xl border transition-all ${
                          selected
                            ? 'bg-[#C86D3B]/15 border-[#C86D3B]'
                            : 'bg-[#111315] border-stone-800 hover:border-stone-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm">{opt.title}</span>
                          {selected && <CheckCircle2 className="w-5 h-5 text-[#C86D3B]" />}
                        </div>
                        <p className="text-xs text-stone-400 mt-1.5">{opt.desc}</p>
                        <span className="inline-block mt-2.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-800 text-stone-300">
                          {opt.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setStep(3)}
                    className="px-4 py-3 rounded-xl text-xs font-semibold text-stone-400 hover:text-white"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleLaunch}
                    className="px-6 py-3.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 inline-flex items-center gap-2 shadow-lg"
                  >
                    <Store className="w-4 h-4" /> Launch Workspace →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
