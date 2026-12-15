'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  ActivityEvent,
  BusinessSettings,
  CouponOffer,
  Ingredient,
  MenuItem,
  Order,
  OrderChannel,
  OrderItem,
  OrderStatus,
  PayFlow,
  PaymentMode,
  QuikBiteState,
  RecipeIngredientUsage,
  Reservation,
  StaffMember,
} from '../types/quikbite';
import { INITIAL_SEED_STATE } from '../data/seed';
import { playChime } from '../utils/audio';

const STORAGE_KEY = 'quikbite_os_state_v1';

export interface CreateOrderInput {
  channel: OrderChannel;
  tableNumber?: string;
  payAt: PayFlow;
  paymentMode: PaymentMode;
  items: OrderItem[];
  promoCode?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

interface QuikBiteContextValue {
  state: QuikBiteState;
  toggleDarkMode: (force?: boolean) => void;
  updateSettings: (partial: Partial<BusinessSettings>) => void;
  createOrder: (input: CreateOrderInput) => Order;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  verifyUpiPayment: (orderId: string) => void;
  settleBill: (orderId: string, mode: PaymentMode) => void;
  toggleOrderItemPrepared: (orderId: string, orderItemId: string) => void;
  adjustInventory: (ingredientId: string, delta: number) => void;
  addIngredient: (ing: Omit<Ingredient, 'id' | 'lastUpdated'>) => void;
  upsertMenuItem: (item: Omit<MenuItem, 'id'> & { id?: string }) => void;
  deleteMenuItem: (id: string) => void;
  updateMenuRecipe: (menuItemId: string, recipe: RecipeIngredientUsage[]) => void;
  topUpWallet: (amount: number, description?: string) => void;
  upsertStaff: (member: Omit<StaffMember, 'id'> & { id?: string }) => void;
  toggleStaffActive: (staffId: string) => void;
  toggleTableQrLock: (tableId: string) => void;
  addReservation: (res: Omit<Reservation, 'id'>) => void;
  updateReservationStatus: (resId: string, status: Reservation['status']) => void;
  toggleCustomerBlocked: (customerId: string) => void;
  upsertCoupon: (coupon: Omit<CouponOffer, 'id' | 'usageCount'> & { id?: string }) => void;
  toggleCouponActive: (couponId: string) => void;
  recordToolUse: (toolId: string) => void;
  toggleFavoriteTool: (toolId: string) => void;
  resetDemoData: () => void;
}

const QuikBiteContext = createContext<QuikBiteContextValue | null>(null);

function loadState(): QuikBiteState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_STATE;
    const parsed = JSON.parse(raw) as Partial<QuikBiteState>;
    return {
      ...INITIAL_SEED_STATE,
      ...parsed,
      settings: {
        ...INITIAL_SEED_STATE.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return INITIAL_SEED_STATE;
  }
}

export const QuikBiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<QuikBiteState>(INITIAL_SEED_STATE);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const toggleDarkMode = useCallback((force?: boolean) => {
    setState((prev) => ({
      ...prev,
      darkMode: typeof force === 'boolean' ? force : !prev.darkMode,
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<BusinessSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const createOrder = useCallback((input: CreateOrderInput): Order => {
    const nowIso = new Date().toISOString();
    const orderNum = `QB-${1042 + Math.floor(Math.random() * 900)}`;
    const subtotal = input.items.reduce((acc, it) => acc + it.unitPrice * it.quantity, 0);

    let discount = 0;
    const promo = input.promoCode?.trim().toUpperCase();
    const matchedCoupon = promo
      ? state.coupons.find((c) => c.code === promo && c.active && subtotal >= c.minOrder)
      : undefined;
    if (matchedCoupon) {
      discount =
        matchedCoupon.type === 'percent'
          ? Math.round((subtotal * matchedCoupon.value) / 100)
          : matchedCoupon.value;
    }

    const taxable = Math.max(0, subtotal - discount);
    const tax = Number(((taxable * state.settings.gstPercent) / 100).toFixed(2));
    const deliveryFee =
      input.channel === 'delivery' && state.settings.deliveryEnabled
        ? state.settings.deliveryFee + state.settings.packingCharge
        : 0;
    const platformFee = Math.max(2, Math.round(taxable * 0.01));
    const total = Number((taxable + tax + deliveryFee + platformFee).toFixed(2));

    const isUpiPending = input.paymentMode === 'UPI' && input.payAt === 'first';
    const initialStatus: OrderStatus = isUpiPending ? 'upi_queue' : 'pending';
    const paymentVerified = input.paymentMode !== 'Pay Later' && !isUpiPending;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      channel: input.channel,
      tableNumber: input.channel === 'table' ? input.tableNumber : undefined,
      payAt: input.payAt,
      paymentMode: input.paymentMode,
      paymentVerified,
      status: initialStatus,
      items: input.items,
      subtotal,
      tax,
      discount,
      platformFee,
      total,
      promoCode: matchedCoupon?.code,
      customerName: input.customerName?.trim() || undefined,
      customerPhone: input.customerPhone?.trim() || undefined,
      customerEmail: input.customerEmail?.trim() || undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (state.settings.audioEnabled && state.settings.audioOnNewOrder) {
      playChime('new_order', state.settings.audioVolume);
    }

    setState((prev) => {
      // Auto-deduct inventory if enabled
      let updatedIngredients = prev.ingredients;
      const inventoryAlerts: ActivityEvent[] = [];

      if (prev.settings.autoDeductInventory) {
        const deductions: Record<string, number> = {};
        input.items.forEach((oi) => {
          const menuMatch = prev.menu.find((m) => m.id === oi.menuItemId);
          menuMatch?.recipe?.forEach((r) => {
            deductions[r.ingredientId] = (deductions[r.ingredientId] || 0) + r.qty * oi.quantity;
          });
        });

        updatedIngredients = prev.ingredients.map((ing) => {
          const deduct = deductions[ing.id] || 0;
          if (!deduct) return ing;
          const nextQty = Math.max(0, Number((ing.stockQty - deduct).toFixed(2)));
          if (nextQty <= ing.lowStockThreshold && ing.stockQty > ing.lowStockThreshold) {
            inventoryAlerts.push({
              id: `act-inv-${Date.now()}-${ing.id}`,
              type: 'inventory',
              message: `Low stock alert: ${ing.name} (${nextQty} ${ing.unit} left)`,
              timestamp: nowIso,
            });
          }
          return { ...ing, stockQty: nextQty, lastUpdated: nowIso };
        });
      }

      // Update table occupancy
      const updatedTables = prev.tables.map((t) => {
        if (input.channel === 'table' && t.number === input.tableNumber) {
          return { ...t, status: 'occupied' as const, currentOrderId: newOrder.id };
        }
        return t;
      });

      // Update coupon usage
      const updatedCoupons = matchedCoupon
        ? prev.coupons.map((c) =>
            c.id === matchedCoupon.id ? { ...c, usageCount: c.usageCount + 1 } : c
          )
        : prev.coupons;

      // Update or add CRM customer
      let updatedCustomers = prev.customers;
      if (input.customerPhone?.trim()) {
        const phone = input.customerPhone.trim();
        const existing = prev.customers.find((c) => c.phone === phone);
        if (existing) {
          updatedCustomers = prev.customers.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  visits: c.visits + 1,
                  totalSpend: Number((c.totalSpend + total).toFixed(2)),
                  loyaltyPoints: c.loyaltyPoints + Math.floor(total / 20),
                  lastVisit: nowIso,
                }
              : c
          );
        } else {
          updatedCustomers = [
            {
              id: `cust-${Date.now()}`,
              name: input.customerName?.trim() || 'Guest',
              phone,
              email: input.customerEmail?.trim(),
              visits: 1,
              totalSpend: total,
              loyaltyPoints: Math.floor(total / 20),
              lastVisit: nowIso,
            },
            ...prev.customers,
          ];
        }
      }

      const orderEvent: ActivityEvent = {
        id: `act-${Date.now()}`,
        type: 'order',
        message: `${newOrder.orderNumber} placed (${newOrder.tableNumber || newOrder.channel.replace('_', ' ')}) — ₹${total.toFixed(0)}`,
        timestamp: nowIso,
      };

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        ingredients: updatedIngredients,
        tables: updatedTables,
        coupons: updatedCoupons,
        customers: updatedCustomers,
        activities: [orderEvent, ...inventoryAlerts, ...prev.activities].slice(0, 40),
      };
    });

    return newOrder;
  }, [state.coupons, state.settings]);

  const advanceOrderStatus = useCallback((orderId: string, nextStatus: OrderStatus) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;

      if (prev.settings.audioEnabled && prev.settings.audioOnKdsReady && nextStatus === 'ready') {
        playChime('kds_ready', prev.settings.audioVolume);
      }

      const orders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status: nextStatus,
          updatedAt: nowIso,
          prepStartedAt: nextStatus === 'in_kitchen' && !o.prepStartedAt ? nowIso : o.prepStartedAt,
          completedAt: nextStatus === 'completed' ? nowIso : o.completedAt,
          items:
            nextStatus === 'ready' || nextStatus === 'completed'
              ? o.items.map((it) => ({ ...it, prepared: true }))
              : o.items,
        };
      });

      const tables =
        nextStatus === 'completed' || nextStatus === 'cancelled'
          ? prev.tables.map((t) =>
              t.currentOrderId === orderId
                ? { ...t, status: 'available' as const, currentOrderId: undefined }
                : t
            )
          : prev.tables;

      const labelMap: Record<OrderStatus, string> = {
        upi_queue: 'UPI Queue',
        pending: 'Pending',
        in_kitchen: 'In Kitchen',
        ready: 'Ready to Serve',
        completed: 'Completed',
        cancelled: 'Cancelled',
      };

      const act: ActivityEvent = {
        id: `act-${Date.now()}`,
        type: nextStatus === 'in_kitchen' || nextStatus === 'ready' ? 'kds' : 'order',
        message: `${target.orderNumber} moved to ${labelMap[nextStatus]}`,
        timestamp: nowIso,
      };

      return {
        ...prev,
        orders,
        tables,
        activities: [act, ...prev.activities].slice(0, 40),
      };
    });
  }, []);

  const verifyUpiPayment = useCallback((orderId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      if (prev.settings.audioEnabled && prev.settings.audioOnPayment) {
        playChime('payment', prev.settings.audioVolume);
      }
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentVerified: true,
                status: o.status === 'upi_queue' ? 'pending' : o.status,
                updatedAt: nowIso,
              }
            : o
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            type: 'payment' as const,
            message: `UPI payment verified for ${target.orderNumber} (₹${target.total.toFixed(0)})`,
            timestamp: nowIso,
          },
          ...prev.activities,
        ].slice(0, 40),
      };
    });
  }, []);

  const settleBill = useCallback((orderId: string, mode: PaymentMode) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      if (prev.settings.audioEnabled && prev.settings.audioOnPayment) {
        playChime('payment', prev.settings.audioVolume);
      }
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, paymentMode: mode, paymentVerified: true, updatedAt: nowIso }
            : o
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            type: 'payment' as const,
            message: `Bill settled via ${mode} for ${target.orderNumber}`,
            timestamp: nowIso,
          },
          ...prev.activities,
        ].slice(0, 40),
      };
    });
  }, []);

  const toggleOrderItemPrepared = useCallback((orderId: string, orderItemId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: o.items.map((it) =>
                it.id === orderItemId ? { ...it, prepared: !it.prepared } : it
              ),
            }
          : o
      ),
    }));
  }, []);

  const adjustInventory = useCallback((ingredientId: string, delta: number) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const ing = prev.ingredients.find((i) => i.id === ingredientId);
      if (!ing) return prev;
      const nextQty = Math.max(0, Number((ing.stockQty + delta).toFixed(2)));
      return {
        ...prev,
        ingredients: prev.ingredients.map((i) =>
          i.id === ingredientId ? { ...i, stockQty: nextQty, lastUpdated: nowIso } : i
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            type: 'inventory' as const,
            message: `Adjusted ${ing.name} by ${delta > 0 ? `+${delta}` : delta} ${ing.unit} (Now: ${nextQty} ${ing.unit})`,
            timestamp: nowIso,
          },
          ...prev.activities,
        ].slice(0, 40),
      };
    });
  }, []);

  const addIngredient = useCallback((ing: Omit<Ingredient, 'id' | 'lastUpdated'>) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      ingredients: [
        { ...ing, id: `ing-${Date.now()}`, lastUpdated: nowIso },
        ...prev.ingredients,
      ],
    }));
  }, []);

  const upsertMenuItem = useCallback((item: Omit<MenuItem, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (item.id) {
        return {
          ...prev,
          menu: prev.menu.map((m) => (m.id === item.id ? { ...m, ...item, id: m.id } : m)),
        };
      }
      return {
        ...prev,
        menu: [{ ...item, id: `menu-${Date.now()}` }, ...prev.menu],
      };
    });
  }, []);

  const deleteMenuItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.filter((m) => m.id !== id),
    }));
  }, []);

  const updateMenuRecipe = useCallback((menuItemId: string, recipe: RecipeIngredientUsage[]) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => (m.id === menuItemId ? { ...m, recipe } : m)),
    }));
  }, []);

  const topUpWallet = useCallback((amount: number, description = 'Instant UPI Wallet Top-Up') => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      walletBalance: Number((prev.walletBalance + amount).toFixed(2)),
      walletTransactions: [
        {
          id: `wt-${Date.now()}`,
          type: 'credit',
          amount,
          description,
          timestamp: nowIso,
        },
        ...prev.walletTransactions,
      ],
    }));
  }, []);

  const upsertStaff = useCallback((member: Omit<StaffMember, 'id'> & { id?: string }) => {
    setState((prev) => {
      if (member.id) {
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === member.id ? { ...s, ...member, id: s.id } : s)),
        };
      }
      return {
        ...prev,
        staff: [...prev.staff, { ...member, id: `st-${Date.now()}` }],
      };
    });
  }, []);

  const toggleStaffActive = useCallback((staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)),
    }));
  }, []);

  const toggleTableQrLock = useCallback((tableId: string) => {
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) => (t.id === tableId ? { ...t, qrLocked: !t.qrLocked } : t)),
    }));
  }, []);

  const addReservation = useCallback((res: Omit<Reservation, 'id'>) => {
    setState((prev) => ({
      ...prev,
      reservations: [{ ...res, id: `res-${Date.now()}` }, ...prev.reservations],
    }));
  }, []);

  const updateReservationStatus = useCallback((resId: string, status: Reservation['status']) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) => (r.id === resId ? { ...r, status } : r)),
    }));
  }, []);

  const toggleCustomerBlocked = useCallback((customerId: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, blocked: !c.blocked } : c
      ),
    }));
  }, []);

  const upsertCoupon = useCallback((coupon: Omit<CouponOffer, 'id' | 'usageCount'> & { id?: string }) => {
    setState((prev) => {
      if (coupon.id) {
        return {
          ...prev,
          coupons: prev.coupons.map((c) => (c.id === coupon.id ? { ...c, ...coupon, id: c.id } : c)),
        };
      }
      return {
        ...prev,
        coupons: [{ ...coupon, id: `cpn-${Date.now()}`, usageCount: 0 }, ...prev.coupons],
      };
    });
  }, []);

  const toggleCouponActive = useCallback((couponId: string) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => (c.id === couponId ? { ...c, active: !c.active } : c)),
    }));
  }, []);

  const recordToolUse = useCallback((toolId: string) => {
    setState((prev) => ({
      ...prev,
      recentTools: [toolId, ...prev.recentTools.filter((id) => id !== toolId)].slice(0, 6),
    }));
  }, []);

  const toggleFavoriteTool = useCallback((toolId: string) => {
    setState((prev) => ({
      ...prev,
      favoriteTools: prev.favoriteTools.includes(toolId)
        ? prev.favoriteTools.filter((id) => id !== toolId)
        : [...prev.favoriteTools, toolId],
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_SEED_STATE);
  }, []);

  return (
    <QuikBiteContext.Provider
      value={{
        state,
        toggleDarkMode,
        updateSettings,
        createOrder,
        advanceOrderStatus,
        verifyUpiPayment,
        settleBill,
        toggleOrderItemPrepared,
        adjustInventory,
        addIngredient,
        upsertMenuItem,
        deleteMenuItem,
        updateMenuRecipe,
        topUpWallet,
        upsertStaff,
        toggleStaffActive,
        toggleTableQrLock,
        addReservation,
        updateReservationStatus,
        toggleCustomerBlocked,
        upsertCoupon,
        toggleCouponActive,
        recordToolUse,
        toggleFavoriteTool,
        resetDemoData,
      }}
    >
      {children}
    </QuikBiteContext.Provider>
  );
};

export function useQuikBite() {
  const ctx = useContext(QuikBiteContext);
  if (!ctx) throw new Error('useQuikBite must be used within QuikBiteProvider');
  return ctx;
}
