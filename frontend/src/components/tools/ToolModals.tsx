'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Lock,
  Monitor,
  Nfc,
  Plus,
  QrCode,
  RefreshCw,
  ShieldAlert,
  Star,
  Trash2,
  Unlock,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useQuikBite } from '../../store/QuikBiteContext';
import { DietaryType, StaffMember } from '../../types/quikbite';
import { formatINR } from '../../utils/export';

export type ActiveToolModalId =
  | null
  | 'qr-ordering'
  | 'reservations'
  | 'menu-setup'
  | 'menu-showcase'
  | 'staff'
  | 'customers-crm'
  | 'customer-security'
  | 'change-password'
  | 'social-nfc'
  | 'coupons'
  | 'google-reviews'
  | 'trust-reviews'
  | 'wallet'
  | 'whatsapp-support'
  | 'video-guide'
  | 'system-status'
  | 'about-license';

export const ToolModals: React.FC<{
  activeTool: ActiveToolModalId;
  onClose: () => void;
}> = ({ activeTool, onClose }) => {
  const {
    state,
    updateSettings,
    toggleTableQrLock,
    addReservation,
    updateReservationStatus,
    upsertMenuItem,
    deleteMenuItem,
    upsertStaff,
    toggleStaffActive,
    toggleCustomerBlocked,
    upsertCoupon,
    toggleCouponActive,
    topUpWallet,
    resetDemoData,
  } = useQuikBite();

  // Local form states
  const [selectedTableQR, setSelectedTableQR] = useState('Table 01');
  const [resName, setResName] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resParty, setResParty] = useState('4');
  const [resTable, setResTable] = useState('Table 02');
  const [resSlot, setResSlot] = useState('8:00 PM Today');

  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuCat, setNewMenuCat] = useState('Coffee');
  const [newMenuPrice, setNewMenuPrice] = useState('');
  const [newMenuDiet, setNewMenuDiet] = useState<DietaryType>('veg');

  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState<StaffMember['role']>('Cashier');
  const [staffPin, setStaffPin] = useState('');
  const [staffPhone, setStaffPhone] = useState('');

  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState<'percent' | 'flat'>('percent');
  const [cpnVal, setCpnVal] = useState('');
  const [cpnMin, setCpnMin] = useState('300');

  const [pwdSaved, setPwdSaved] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copy = (txt: string) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedText(txt);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <>
      {/* 1. QR Ordering */}
      <Modal
        open={activeTool === 'qr-ordering'}
        onClose={onClose}
        title="QR Ordering & Table Standees"
        subtitle="Manage table QR locks and print standee QR codes"
        maxWidth="max-w-2xl"
      >
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {state.tables.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelectedTableQR(t.number)}
                className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between text-xs ${
                  selectedTableQR === t.number
                    ? 'border-[#C86D3B] bg-[#C86D3B]/10'
                    : 'border-[#E7E2D8] dark:border-stone-800'
                }`}
              >
                <div>
                  <div className="font-bold">{t.number}</div>
                  <div className="text-[11px] text-stone-500">
                    {t.seats} seats • {t.status}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleTableQrLock(t.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold inline-flex items-center gap-1 ${
                    t.qrLocked
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {t.qrLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  {t.qrLocked ? 'Locked' : 'Open'}
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 p-6 flex flex-col items-center text-center justify-center space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#C86D3B]">
              {state.settings.cafeName}
            </div>
            <div className="w-36 h-36 rounded-2xl bg-white p-3 flex items-center justify-center border border-[#E7E2D8]">
              <QrCode className="w-28 h-28 text-[#1C1613]" />
            </div>
            <div className="font-extrabold text-base">{selectedTableQR}</div>
            <p className="text-[11px] text-stone-500">
              Scan to order • GPS Geofence {state.settings.geofenceEnabled ? 'Active' : 'Off'}
            </p>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white text-xs font-bold"
            >
              Print Table QR
            </button>
          </div>
        </div>
      </Modal>

      {/* 2. Table Reservations */}
      <Modal
        open={activeTool === 'reservations'}
        onClose={onClose}
        title="Table Reservations"
        subtitle="Manage bookings, party sizes, and QR table locks"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!resName.trim()) return;
              addReservation({
                guestName: resName.trim(),
                phone: resPhone.trim() || '+91 98000 00000',
                partySize: parseInt(resParty, 10) || 2,
                tableNumber: resTable,
                timeSlot: resSlot,
                status: 'confirmed',
                qrLocked: true,
              });
              setResName('');
              setResPhone('');
            }}
            className="grid sm:grid-cols-5 gap-2"
          >
            <input
              type="text"
              required
              value={resName}
              onChange={(e) => setResName(e.target.value)}
              placeholder="Guest Name"
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            />
            <input
              type="number"
              min="1"
              value={resParty}
              onChange={(e) => setResParty(e.target.value)}
              placeholder="Guests"
              className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            />
            <select
              value={resTable}
              onChange={(e) => setResTable(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            >
              {state.tables.map((t) => (
                <option key={t.id} value={t.number}>
                  {t.number}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#C86D3B] text-white text-xs font-bold"
            >
              + Book
            </button>
          </form>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {state.reservations.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold">
                    {r.guestName} ({r.partySize} guests) • {r.tableNumber}
                  </div>
                  <div className="text-[11px] text-stone-500">
                    {r.timeSlot} • {r.phone}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={r.status}
                    onChange={(e) =>
                      updateReservationStatus(r.id, e.target.value as typeof r.status)
                    }
                    className="px-2 py-1 rounded-lg bg-white dark:bg-stone-800 border border-[#E7E2D8] dark:border-stone-700 text-[11px] font-semibold"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="seated">Seated</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* 3. Menu Setup */}
      <Modal
        open={activeTool === 'menu-setup'}
        onClose={onClose}
        title="Menu Setup & Availability"
        subtitle="Add new items, toggle out-of-stock, or remove dishes"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const price = parseFloat(newMenuPrice);
              if (!newMenuName.trim() || isNaN(price) || price <= 0) return;
              upsertMenuItem({
                name: newMenuName.trim(),
                category: newMenuCat,
                price,
                dietary: newMenuDiet,
                description: 'Freshly prepared to order.',
                prepTimeMins: 5,
                inStock: true,
              });
              setNewMenuName('');
              setNewMenuPrice('');
            }}
            className="grid sm:grid-cols-5 gap-2"
          >
            <input
              type="text"
              required
              value={newMenuName}
              onChange={(e) => setNewMenuName(e.target.value)}
              placeholder="Item Name"
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            />
            <select
              value={newMenuCat}
              onChange={(e) => setNewMenuCat(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            >
              <option>Coffee</option>
              <option>Beverages</option>
              <option>Bakery</option>
              <option>Food</option>
            </select>
            <input
              type="number"
              required
              value={newMenuPrice}
              onChange={(e) => setNewMenuPrice(e.target.value)}
              placeholder="Price ₹"
              className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs tabular-nums"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#C86D3B] text-white text-xs font-bold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto">
            {state.menu.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold">{m.name}</div>
                  <div className="text-[11px] text-stone-500">
                    {m.category} • {formatINR(m.price)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => upsertMenuItem({ ...m, inStock: !m.inStock })}
                    className={`px-2.5 py-1 rounded-lg font-semibold ${
                      m.inStock
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {m.inStock ? 'In Stock' : 'Sold Out'}
                  </button>
                  <button
                    onClick={() => deleteMenuItem(m.id)}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* 4. Menu Showcase (Digital TV Display) */}
      <Modal
        open={activeTool === 'menu-showcase'}
        onClose={onClose}
        title="Menu Showcase — Digital TV Display"
        subtitle="Live customer-facing menu board preview"
        maxWidth="max-w-3xl"
      >
        <div className="rounded-2xl bg-[#111315] text-[#F5F2EB] p-6 space-y-5 border border-stone-800">
          <div className="flex items-center justify-between border-b border-stone-800 pb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#C86D3B]">
                Today&apos;s Board
              </div>
              <h3 className="text-xl font-extrabold">{state.settings.cafeName}</h3>
            </div>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg bg-[#C86D3B] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Monitor className="w-3.5 h-3.5" /> Print / Cast
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {state.menu
              .filter((m) => m.inStock)
              .map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#191C1F] border border-stone-800 flex justify-between items-start gap-3"
                >
                  <div>
                    <div className="font-bold text-sm">{m.name}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{m.description}</div>
                  </div>
                  <div className="font-extrabold text-sm text-[#C86D3B] tabular-nums shrink-0">
                    {formatINR(m.price)}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </Modal>

      {/* 5. Staff & Team */}
      <Modal
        open={activeTool === 'staff'}
        onClose={onClose}
        title="Staff & Team PIN Access"
        subtitle="Manage Owner, Manager, Cashier, Chef & Waiter roles"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!staffName.trim() || staffPin.length !== 4) return;
              upsertStaff({
                name: staffName.trim(),
                role: staffRole,
                pin: staffPin,
                phone: staffPhone.trim() || '+91 98000 00000',
                active: true,
              });
              setStaffName('');
              setStaffPin('');
              setStaffPhone('');
            }}
            className="grid sm:grid-cols-5 gap-2"
          >
            <input
              type="text"
              required
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              placeholder="Staff Name"
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            />
            <select
              value={staffRole}
              onChange={(e) => setStaffRole(e.target.value as StaffMember['role'])}
              className="px-2.5 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            >
              <option>Cashier</option>
              <option>Manager</option>
              <option>Waiter</option>
              <option>Chef</option>
              <option>Owner</option>
            </select>
            <input
              type="text"
              required
              maxLength={4}
              value={staffPin}
              onChange={(e) => setStaffPin(e.target.value.replace(/\D/g, ''))}
              placeholder="4-digit PIN"
              className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs tabular-nums"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#C86D3B] text-white text-xs font-bold"
            >
              + Add Staff
            </button>
          </form>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {state.staff.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold">
                    {s.name}{' '}
                    <span className="ml-1.5 px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-800 text-[10px]">
                      {s.role}
                    </span>
                  </div>
                  <div className="text-[11px] text-stone-500">
                    PIN: •••{s.pin.slice(-1)} • {s.phone}
                  </div>
                </div>
                <button
                  onClick={() => toggleStaffActive(s.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${
                    s.active ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {s.active ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* 6. Customers & CRM */}
      <Modal
        open={activeTool === 'customers-crm'}
        onClose={onClose}
        title="Customers & Loyalty CRM"
        subtitle="Visit history, lifetime spend, and loyalty points"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {state.customers.map((c) => (
            <div
              key={c.id}
              className="p-3 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-bold">{c.name}</div>
                <div className="text-[11px] text-stone-500">
                  {c.phone} • {c.visits} visits • {c.loyaltyPoints} pts
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-extrabold tabular-nums">{formatINR(c.totalSpend)}</span>
                <button
                  onClick={() => toggleCustomerBlocked(c.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${
                    c.blocked ? 'bg-rose-100 text-rose-700' : 'bg-stone-100 dark:bg-stone-800'
                  }`}
                >
                  {c.blocked ? 'Blocked' : 'Block'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* 7. Customer Security & Geofence */}
      <Modal
        open={activeTool === 'customer-security'}
        onClose={onClose}
        title="Customer Security & GPS Geofencing"
        subtitle="Prevent off-premise QR orders and manage blocked numbers"
      >
        <div className="space-y-5 text-xs">
          <div className="p-4 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 space-y-3">
            <label className="flex items-center justify-between font-bold">
              <span>Enforce GPS Geofence for QR Orders</span>
              <input
                type="checkbox"
                checked={state.settings.geofenceEnabled}
                onChange={(e) => updateSettings({ geofenceEnabled: e.target.checked })}
                className="accent-[#C86D3B]"
              />
            </label>
            <div>
              <div className="flex justify-between mb-1">
                <span>Allowed Radius</span>
                <span className="font-bold tabular-nums">
                  {state.settings.geofenceRadiusMeters} meters
                </span>
              </div>
              <input
                type="range"
                min={25}
                max={250}
                step={5}
                value={state.settings.geofenceRadiusMeters}
                onChange={(e) =>
                  updateSettings({ geofenceRadiusMeters: Number(e.target.value) })
                }
                className="w-full accent-[#C86D3B]"
              />
            </div>
          </div>

          <div>
            <div className="font-bold mb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-500" /> Blocked Users
            </div>
            {state.customers.filter((c) => c.blocked).length === 0 ? (
              <p className="text-stone-500">No blocked guests right now.</p>
            ) : (
              state.customers
                .filter((c) => c.blocked)
                .map((c) => (
                  <div
                    key={c.id}
                    className="flex justify-between items-center p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 mb-1.5"
                  >
                    <span>
                      {c.name} ({c.phone})
                    </span>
                    <button
                      onClick={() => toggleCustomerBlocked(c.id)}
                      className="text-rose-600 font-bold underline"
                    >
                      Unblock
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>
      </Modal>

      {/* 8. Change Password */}
      <Modal
        open={activeTool === 'change-password'}
        onClose={() => {
          setPwdSaved(false);
          onClose();
        }}
        title="Password & Owner Credentials"
        subtitle="Update workspace password (simulated locally)"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPwdSaved(true);
          }}
          className="space-y-3 text-xs"
        >
          <input
            type="password"
            required
            placeholder="Current Password"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
          />
          <input
            type="password"
            required
            placeholder="New Password"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
          />
          {pwdSaved && (
            <div className="text-emerald-600 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Password updated successfully.
            </div>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white font-bold"
          >
            Save New Password
          </button>
        </form>
      </Modal>

      {/* 9. Social NFC */}
      <Modal
        open={activeTool === 'social-nfc'}
        onClose={onClose}
        title="Social NFC & Tap Card"
        subtitle="Configure your cafe's digital NFC tap card & bio link"
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-2xl bg-[#1C1613] text-[#F5F2EB] p-5 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-[#C86D3B] font-bold">
                NFC Tap Card
              </div>
              <div className="text-base font-extrabold mt-0.5">{state.settings.cafeName}</div>
              <div className="text-stone-400 mt-1">quikbite.os/@{state.settings.nfcHandle}</div>
            </div>
            <Nfc className="w-8 h-8 text-[#C86D3B]" />
          </div>
          <div>
            <label className="font-semibold block mb-1">Public Handle</label>
            <input
              type="text"
              value={state.settings.nfcHandle}
              onChange={(e) => updateSettings({ nfcHandle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Instagram URL</label>
            <input
              type="text"
              value={state.settings.instagramUrl}
              onChange={(e) => updateSettings({ instagramUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
            />
          </div>
        </div>
      </Modal>

      {/* 10. Coupons & Offers */}
      <Modal
        open={activeTool === 'coupons'}
        onClose={onClose}
        title="Coupons & Promo Offers"
        subtitle="Active codes work immediately inside Counter POS"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = parseFloat(cpnVal);
              if (!cpnCode.trim() || isNaN(val) || val <= 0) return;
              upsertCoupon({
                code: cpnCode.trim().toUpperCase(),
                type: cpnType,
                value: val,
                minOrder: parseFloat(cpnMin) || 0,
                active: true,
              });
              setCpnCode('');
              setCpnVal('');
            }}
            className="grid grid-cols-4 gap-2"
          >
            <input
              type="text"
              required
              value={cpnCode}
              onChange={(e) => setCpnCode(e.target.value)}
              placeholder="CODE"
              className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 uppercase"
            />
            <select
              value={cpnType}
              onChange={(e) => setCpnType(e.target.value as 'percent' | 'flat')}
              className="px-2 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
            >
              <option value="percent">% Off</option>
              <option value="flat">₹ Flat</option>
            </select>
            <input
              type="number"
              required
              value={cpnVal}
              onChange={(e) => setCpnVal(e.target.value)}
              placeholder="Value"
              className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 tabular-nums"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#C86D3B] text-white font-bold"
            >
              + Create
            </button>
          </form>

          <div className="space-y-2">
            {state.coupons.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 flex items-center justify-between"
              >
                <div>
                  <div className="font-extrabold">{c.code}</div>
                  <div className="text-stone-500">
                    {c.type === 'percent' ? `${c.value}% off` : `${formatINR(c.value)} off`} • Min{' '}
                    {formatINR(c.minOrder)} • Used {c.usageCount}x
                  </div>
                </div>
                <button
                  onClick={() => toggleCouponActive(c.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${
                    c.active ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* 11. Google Reviews */}
      <Modal
        open={activeTool === 'google-reviews'}
        onClose={onClose}
        title="Google Reviews Booster"
        subtitle="Share your direct 5-star review link at checkout"
      >
        <div className="space-y-4 text-xs">
          <input
            type="text"
            value={state.settings.googleReviewUrl}
            onChange={(e) => updateSettings({ googleReviewUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800"
          />
          <button
            onClick={() => copy(state.settings.googleReviewUrl)}
            className="w-full py-2.5 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            {copiedText ? 'Copied Review Link ✓' : 'Copy Google Review Link'}
          </button>
        </div>
      </Modal>

      {/* 12. Trust & Reviews */}
      <Modal
        open={activeTool === 'trust-reviews'}
        onClose={onClose}
        title="Trust & Guest Reviews"
        subtitle="Recent verified dine-in ratings"
      >
        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-[#F7F4EF] dark:bg-[#111315]">
            <div className="text-3xl font-extrabold tabular-nums">4.9</div>
            <div>
              <div className="flex text-amber-500">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <div className="text-stone-500 mt-0.5">Based on 312 verified QR check-ins</div>
            </div>
          </div>
          <div className="p-3 rounded-xl border border-[#E7E2D8] dark:border-stone-800">
            <div className="font-bold">Aarav M. • ★★★★★</div>
            <p className="text-stone-500 mt-1">
              &ldquo;Fastest QR ordering experience—Flat White arrived at Table 03 in 4 minutes!&rdquo;
            </p>
          </div>
        </div>
      </Modal>

      {/* 13. Wallet */}
      <Modal
        open={activeTool === 'wallet'}
        onClose={onClose}
        title="QuikBite Prepaid Wallet"
        subtitle="Instant top-ups for WhatsApp & SMS order alerts"
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] flex items-center justify-between">
            <div>
              <div className="text-stone-500">Current Balance</div>
              <div className="text-2xl font-extrabold tabular-nums text-[#166534] dark:text-emerald-400">
                {formatINR(state.walletBalance)}
              </div>
            </div>
            <button
              onClick={() => topUpWallet(500)}
              className="px-4 py-2 rounded-xl bg-[#C86D3B] text-white font-bold"
            >
              + Top Up ₹500
            </button>
          </div>
        </div>
      </Modal>

      {/* 14. WhatsApp Support */}
      <Modal
        open={activeTool === 'whatsapp-support'}
        onClose={onClose}
        title="Help & WhatsApp Support"
        subtitle="24/7 Hospitality Operations Desk"
      >
        <div className="space-y-3 text-xs">
          <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
            Need help configuring thermal printers, GST slabs, or multi-counter KDS? Reach our
            hospitality engineers directly.
          </p>
          <div className="p-3.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] font-semibold">
            WhatsApp Concierge: +91 98450 22190 • support@quikbite.os
          </div>
        </div>
      </Modal>

      {/* 15. Video Setup Guide */}
      <Modal
        open={activeTool === 'video-guide'}
        onClose={onClose}
        title="Video Setup Guide"
        subtitle="3-minute walkthrough of Counter POS, KDS & Auto-Inventory"
      >
        <div className="rounded-xl bg-[#111315] text-[#F5F2EB] p-8 text-center space-y-3">
          <div className="text-sm font-bold">QuikBite OS Quickstart Walkthrough</div>
          <p className="text-xs text-stone-400">
            1. Create an order in POS → 2. Verify in UPI Queue → 3. Prepare in KDS → 4. Check auto-deducted beans in Inventory.
          </p>
        </div>
      </Modal>

      {/* 16. System Status */}
      <Modal
        open={activeTool === 'system-status'}
        onClose={onClose}
        title="System Status"
        subtitle="Local-first engine diagnostics"
      >
        <div className="space-y-2 text-xs">
          {[
            'POS & Cart Engine — Operational',
            'KDS Live Sync — Operational',
            'localStorage Persistence — Connected',
            'Web Audio Chime Synthesizer — Ready',
          ].map((line) => (
            <div
              key={line}
              className="p-3 rounded-xl bg-[#DCFCE7]/50 dark:bg-emerald-950/30 text-[#166534] dark:text-emerald-300 font-semibold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" /> {line}
            </div>
          ))}
        </div>
      </Modal>

      {/* 17. About & License */}
      <Modal
        open={activeTool === 'about-license'}
        onClose={onClose}
        title="About QuikBite OS"
        subtitle="Version 1.0.0 • Frontend-Only SaaS Workspace"
      >
        <div className="space-y-4 text-xs">
          <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
            QuikBite OS is running in local-first mode with in-memory +{' '}
            <code>localStorage</code> persistence. Resetting demo data restores the original
            pre-seeded cafe state.
          </p>
          <button
            onClick={() => {
              resetDemoData();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl border border-rose-300 text-rose-600 font-bold inline-flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </div>
      </Modal>
    </>
  );
};
