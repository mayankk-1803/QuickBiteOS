'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { MenuItem, OrderChannel, OrderItem, PayFlow, PaymentMode } from '../../types/quikbite';
import { DietaryDot } from '../../components/ui/DietaryDot';
import { Modal } from '../../components/ui/Modal';
import { formatINR } from '../../utils/export';

export const PosPage: React.FC = () => {
  const { state, createOrder } = useQuikBite();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Items');
  const [cart, setCart] = useState<OrderItem[]>([]);

  // Checkout state
  const [channel, setChannel] = useState<OrderChannel>('walk_in');
  const [tableNumber, setTableNumber] = useState('Table 01');
  const [payAt, setPayAt] = useState<PayFlow>(state.settings.defaultPayFlow);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(
    state.settings.defaultPayFlow === 'last' ? 'Pay Later' : 'UPI'
  );
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [placedOrderNum, setPlacedOrderNum] = useState<string | null>(null);

  // Modifier modal state
  const [modItem, setModItem] = useState<MenuItem | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [itemNotes, setItemNotes] = useState('');

  // Custom item modal
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(state.menu.map((m) => m.category)));
    return ['All Items', ...cats];
  }, [state.menu]);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.menu.filter((m) => {
      const catOk = category === 'All Items' || m.category === category;
      const qOk = !q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [state.menu, category, search]);

  const openItemModal = (item: MenuItem) => {
    if (!item.variants?.length && !item.addons?.length) {
      // Quick add directly if no modifiers
      addOrderItem({
        id: `ci-${Date.now()}-${Math.random()}`,
        menuItemId: item.id,
        name: item.name,
        quantity: 1,
        unitPrice: item.price,
      });
      return;
    }
    setModItem(item);
    setSelectedVariantId(item.variants?.[0]?.id || '');
    setSelectedAddonIds([]);
    setItemNotes('');
  };

  const addOrderItem = (newItem: OrderItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (c) =>
          c.menuItemId === newItem.menuItemId &&
          c.variantName === newItem.variantName &&
          JSON.stringify(c.addonNames || []) === JSON.stringify(newItem.addonNames || []) &&
          (c.notes || '') === (newItem.notes || '')
      );
      if (existingIdx >= 0) {
        return prev.map((c, idx) =>
          idx === existingIdx ? { ...c, quantity: c.quantity + newItem.quantity } : c
        );
      }
      return [...prev, newItem];
    });
  };

  const confirmModifierAdd = () => {
    if (!modItem) return;
    const variant = modItem.variants?.find((v) => v.id === selectedVariantId);
    const addons = modItem.addons?.filter((a) => selectedAddonIds.includes(a.id)) || [];
    const unitPrice =
      modItem.price +
      (variant?.priceDelta || 0) +
      addons.reduce((sum, a) => sum + a.price, 0);

    addOrderItem({
      id: `ci-${Date.now()}`,
      menuItemId: modItem.id,
      name: modItem.name,
      quantity: 1,
      unitPrice,
      variantName: variant?.name,
      addonNames: addons.map((a) => a.name),
      notes: itemNotes.trim() || undefined,
    });
    setModItem(null);
  };

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(customPrice);
    if (!customName.trim() || isNaN(price) || price <= 0) return;
    addOrderItem({
      id: `ci-custom-${Date.now()}`,
      menuItemId: 'custom',
      name: customName.trim(),
      quantity: 1,
      unitPrice: price,
    });
    setCustomName('');
    setCustomPrice('');
    setCustomModalOpen(false);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, quantity: it.quantity + delta } : it))
        .filter((it) => it.quantity > 0)
    );
  };

  const subtotal = cart.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const matchedCoupon = promoCode.trim()
    ? state.coupons.find(
        (c) =>
          c.code === promoCode.trim().toUpperCase() && c.active && subtotal >= c.minOrder
      )
    : undefined;
  const discount = matchedCoupon
    ? matchedCoupon.type === 'percent'
      ? Math.round((subtotal * matchedCoupon.value) / 100)
      : matchedCoupon.value
    : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Number(((taxable * state.settings.gstPercent) / 100).toFixed(2));
  const deliveryFee =
    channel === 'delivery' && state.settings.deliveryEnabled
      ? state.settings.deliveryFee + state.settings.packingCharge
      : 0;
  const total = Number((taxable + tax + deliveryFee).toFixed(2));

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    const order = createOrder({
      channel,
      tableNumber: channel === 'table' ? tableNumber : undefined,
      payAt,
      paymentMode,
      items: cart,
      promoCode: promoCode.trim() || undefined,
      customerName,
      customerPhone,
      customerEmail,
    });
    setCart([]);
    setPromoCode('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setPlacedOrderNum(order.orderNumber);
    setTimeout(() => setPlacedOrderNum(null), 4500);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left: Menu Selection */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coffee, sourdough, pastries..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-sm focus:outline-none focus:border-[#C86D3B]"
            />
          </div>
          <button
            onClick={() => setCustomModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold hover:border-[#C86D3B] inline-flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4 text-[#C86D3B]" /> Add Custom Item
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                  : 'bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:border-[#C86D3B]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => item.inStock && openItemModal(item)}
              disabled={!item.inStock}
              className={`text-left rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-4 transition-all flex flex-col justify-between ${
                item.inStock
                  ? 'hover:border-[#C86D3B] hover:shadow-sm'
                  : 'opacity-50 cursor-not-allowed'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <DietaryDot type={item.dietary} />
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F4EF] dark:bg-stone-800 text-stone-500">
                    {item.prepTimeMins}m
                  </span>
                </div>
                <h3 className="font-bold text-sm mt-2.5">{item.name}</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#E7E2D8]/60 dark:border-stone-800">
                <span className="font-extrabold text-sm tabular-nums">{formatINR(item.price)}</span>
                <span className="text-xs font-semibold text-[#C86D3B]">
                  {item.variants?.length || item.addons?.length ? 'Customize +' : 'Add +'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Current Order & Checkout Panel */}
      <div className="lg:col-span-5 xl:col-span-4 rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5 space-y-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#C86D3B]" />
            <h2 className="font-bold text-base">Current Order</h2>
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => setCart([])}
              className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        {placedOrderNum && (
          <div className="rounded-xl bg-[#DCFCE7] text-[#166534] p-3 text-xs font-semibold flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Order {placedOrderNum} sent to KDS!
            </span>
            <button onClick={() => router.push('/dashboard/kds')} className="underline">
              View KDS
            </button>
          </div>
        )}

        {/* Channel & Table Selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F7F4EF] dark:bg-[#111315]">
          {[
            { id: 'walk_in' as const, label: 'Walk-in' },
            { id: 'table' as const, label: 'Dine-In' },
            { id: 'delivery' as const, label: 'Delivery' },
          ].map((ch) => (
            <button
              key={ch.id}
              onClick={() => setChannel(ch.id)}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                channel === ch.id
                  ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>

        {channel === 'table' && (
          <select
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold"
          >
            {state.tables.map((t) => (
              <option key={t.id} value={t.number}>
                {t.number} ({t.seats} seats — {t.status})
              </option>
            ))}
          </select>
        )}

        {/* Pay At Toggle */}
        <div className="flex items-center justify-between text-xs bg-[#F7F4EF] dark:bg-[#111315] p-2.5 rounded-xl">
          <span className="font-semibold text-stone-600 dark:text-stone-300">Pay At:</span>
          <div className="flex gap-1.5">
            {(['first', 'last'] as const).map((pf) => (
              <button
                key={pf}
                onClick={() => {
                  setPayAt(pf);
                  if (pf === 'last') setPaymentMode('Pay Later');
                  else if (paymentMode === 'Pay Later') setPaymentMode('UPI');
                }}
                className={`px-3 py-1 rounded-lg font-semibold capitalize ${
                  payAt === pf
                    ? 'bg-[#C86D3B] text-white'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                }`}
              >
                {pf}
              </button>
            ))}
          </div>
        </div>

        {/* Cart Items */}
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {cart.length === 0 ? (
            <div className="text-center py-8 text-xs text-stone-400">
              Tap menu items on the left to build an order.
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{item.name}</div>
                  {(item.variantName || (item.addonNames && item.addonNames.length > 0)) && (
                    <div className="text-[11px] text-stone-500 truncate">
                      {[item.variantName, ...(item.addonNames || [])].filter(Boolean).join(' • ')}
                    </div>
                  )}
                  {item.notes && (
                    <div className="text-[10px] italic text-[#C86D3B]">Note: {item.notes}</div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 bg-white dark:bg-stone-800 rounded-lg border border-[#E7E2D8] dark:border-stone-700 px-1 py-0.5">
                    <button onClick={() => updateQty(item.id, -1)} className="p-1">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold tabular-nums w-4 text-center">
                      {item.quantity}
                    </span>
                    <button onClick={() => updateQty(item.id, 1)} className="p-1">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="text-xs font-bold tabular-nums w-14 text-right">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Optional Customer Details & Promo */}
        <div className="space-y-2 pt-2 border-t border-[#E7E2D8] dark:border-stone-800">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name (opt)"
              className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            />
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Phone (opt)"
              className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="Promo code (e.g. BREW100)"
              className="flex-1 px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs uppercase"
            />
            {matchedCoupon && (
              <span className="px-2.5 py-2 rounded-xl bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">
                -{formatINR(discount)}
              </span>
            )}
          </div>
        </div>

        {/* Payment Mode */}
        <div className="grid grid-cols-4 gap-1.5">
          {(['UPI', 'Cash', 'Card', 'Pay Later'] as PaymentMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setPaymentMode(mode)}
              className={`py-2 rounded-xl text-[11px] font-bold border transition-colors ${
                paymentMode === mode
                  ? 'bg-[#1C1613] dark:bg-[#C86D3B] text-white border-transparent'
                  : 'bg-[#F7F4EF] dark:bg-[#111315] border-[#E7E2D8] dark:border-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Totals */}
        <div className="space-y-1.5 text-xs pt-2 border-t border-[#E7E2D8] dark:border-stone-800">
          <div className="flex justify-between text-stone-500">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-[#166534] dark:text-emerald-400">
              <span>Discount</span>
              <span className="tabular-nums">-{formatINR(discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-stone-500">
            <span>GST ({state.settings.gstPercent}%)</span>
            <span className="tabular-nums">{formatINR(tax)}</span>
          </div>
          {deliveryFee > 0 && (
            <div className="flex justify-between text-stone-500">
              <span>Delivery &amp; Packing</span>
              <span className="tabular-nums">{formatINR(deliveryFee)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-extrabold pt-1.5">
            <span>Total</span>
            <span className="tabular-nums">{formatINR(total)}</span>
          </div>
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={cart.length === 0}
          className="w-full py-3.5 rounded-xl bg-[#C86D3B] text-white font-bold text-sm hover:bg-[#b55f31] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          Place Order • {formatINR(total)}
        </button>
      </div>

      {/* Item Modifier Modal */}
      <Modal
        open={Boolean(modItem)}
        onClose={() => setModItem(null)}
        title={modItem?.name}
        subtitle={`Base price ${modItem ? formatINR(modItem.price) : ''}`}
      >
        {modItem && (
          <div className="space-y-5">
            {modItem.variants && modItem.variants.length > 0 && (
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Select Size / Variant
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {modItem.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`p-3 rounded-xl border text-xs font-semibold text-left flex justify-between ${
                        selectedVariantId === v.id
                          ? 'border-[#C86D3B] bg-[#C86D3B]/10'
                          : 'border-[#E7E2D8] dark:border-stone-800'
                      }`}
                    >
                      <span>{v.name}</span>
                      <span className="tabular-nums">
                        {v.priceDelta > 0 ? `+${formatINR(v.priceDelta)}` : 'Included'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {modItem.addons && modItem.addons.length > 0 && (
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Add-ons &amp; Toppings
                </div>
                <div className="space-y-2">
                  {modItem.addons.map((a) => {
                    const checked = selectedAddonIds.includes(a.id);
                    return (
                      <label
                        key={a.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-[#E7E2D8] dark:border-stone-800 cursor-pointer text-xs"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedAddonIds((prev) =>
                                checked ? prev.filter((id) => id !== a.id) : [...prev, a.id]
                              )
                            }
                            className="accent-[#C86D3B]"
                          />
                          {a.name}
                        </span>
                        <span className="font-bold tabular-nums">
                          {a.price > 0 ? `+${formatINR(a.price)}` : 'Free'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-1.5">
                Kitchen Notes
              </label>
              <input
                type="text"
                value={itemNotes}
                onChange={(e) => setItemNotes(e.target.value)}
                placeholder="e.g. Extra hot, light ice, no sugar"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
              />
            </div>

            <button
              onClick={confirmModifierAdd}
              className="w-full py-3 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white font-bold text-sm"
            >
              Add to Order
            </button>
          </div>
        )}
      </Modal>

      {/* Custom Item Modal */}
      <Modal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        title="Add Custom Item"
        subtitle="Quickly bill an off-menu item or special request"
      >
        <form onSubmit={handleAddCustomItem} className="space-y-4">
          <div>
            <label className="text-xs font-semibold block mb-1">Item Name</label>
            <input
              type="text"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g. Custom Gift Hamper"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Price (₹)</label>
            <input
              type="number"
              required
              min="1"
              value={customPrice}
              onChange={(e) => setCustomPrice(e.target.value)}
              placeholder="250"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-sm tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#C86D3B] text-white font-bold text-sm"
          >
            Add to Current Order
          </button>
        </form>
      </Modal>
    </div>
  );
};
