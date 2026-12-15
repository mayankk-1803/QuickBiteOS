'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Link2,
  Minus,
  Package,
  Plus,
  Search,
} from 'lucide-react';
import { useQuikBite } from '../../store/QuikBiteContext';
import { Ingredient, MenuItem, RecipeIngredientUsage } from '../../types/quikbite';
import { Modal } from '../../components/ui/Modal';

export const InventoryPage: React.FC = () => {
  const { state, updateSettings, addIngredient, adjustInventory, updateMenuRecipe } = useQuikBite();

  const [search, setSearch] = useState('');
  const [filterLowOnly, setFilterLowOnly] = useState(false);

  // Inline add form
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [unit, setUnit] = useState('g');
  const [threshold, setThreshold] = useState('');

  // Quick stock adjustment modal
  const [adjustTarget, setAdjustTarget] = useState<Ingredient | null>(null);
  const [adjustDelta, setAdjustDelta] = useState('100');

  // Recipe mapping drawer/modal
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [selectedMenuId, setSelectedMenuId] = useState(state.menu[0]?.id || '');

  const lowStockCount = useMemo(
    () => state.ingredients.filter((i) => i.stockQty <= i.lowStockThreshold).length,
    [state.ingredients]
  );

  const filteredIngredients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.ingredients.filter((i) => {
      const lowOk = !filterLowOnly || i.stockQty <= i.lowStockThreshold;
      const qOk = !q || i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q);
      return lowOk && qOk;
    });
  }, [state.ingredients, filterLowOnly, search]);

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(stockQty);
    const alert = parseFloat(threshold);
    if (!name.trim() || isNaN(qty) || isNaN(alert)) return;
    addIngredient({
      code: code.trim() || `ING-${String(state.ingredients.length + 1).padStart(3, '0')}`,
      name: name.trim(),
      stockQty: qty,
      unit: unit.trim() || 'g',
      lowStockThreshold: alert,
    });
    setCode('');
    setName('');
    setStockQty('');
    setThreshold('');
  };

  const selectedMenuItem: MenuItem | undefined = state.menu.find((m) => m.id === selectedMenuId);

  const handleRecipeQtyChange = (ingredientId: string, qtyStr: string) => {
    if (!selectedMenuItem) return;
    const qty = parseFloat(qtyStr);
    const current = selectedMenuItem.recipe || [];
    let next: RecipeIngredientUsage[];
    if (isNaN(qty) || qty <= 0) {
      next = current.filter((r) => r.ingredientId !== ingredientId);
    } else if (current.some((r) => r.ingredientId === ingredientId)) {
      next = current.map((r) => (r.ingredientId === ingredientId ? { ...r, qty } : r));
    } else {
      next = [...current, { ingredientId, qty }];
    }
    updateMenuRecipe(selectedMenuItem.id, next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Inventory &amp; Recipes</h1>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Track raw ingredients and auto-deduct stock on every POS order
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={state.settings.autoDeductInventory}
              onChange={(e) => updateSettings({ autoDeductInventory: e.target.checked })}
              className="accent-[#C86D3B]"
            />
            Enable Auto-Deduction
          </label>
          <button
            onClick={() => setRecipeModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#1C1613] dark:bg-[#C86D3B] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Link2 className="w-3.5 h-3.5" /> Recipe Mapping
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-4">
          <div className="text-xs text-stone-500">Total Ingredients</div>
          <div className="text-2xl font-extrabold mt-1 tabular-nums">{state.ingredients.length}</div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-4">
          <div className="text-xs text-stone-500">Optimal Stock</div>
          <div className="text-2xl font-extrabold mt-1 tabular-nums text-[#166534] dark:text-emerald-400">
            {state.ingredients.length - lowStockCount}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-4">
          <div className="text-xs text-stone-500">Low Stock Alerts</div>
          <div className="text-2xl font-extrabold mt-1 tabular-nums text-amber-600">
            {lowStockCount}
          </div>
        </div>
      </div>

      {/* Inline Add Ingredient Form */}
      <form
        onSubmit={handleAddIngredient}
        className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 p-5"
      >
        <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
          Add Ingredient / Stock Item
        </div>
        <div className="grid sm:grid-cols-6 gap-2.5">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ID (e.g. ING-009)"
            className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ingredient Name"
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
          />
          <input
            type="number"
            required
            value={stockQty}
            onChange={(e) => setStockQty(e.target.value)}
            placeholder="Stock Qty"
            className="px-3 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs tabular-nums"
          />
          <div className="flex gap-2">
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
            >
              <option value="g">g</option>
              <option value="ml">ml</option>
              <option value="pcs">pcs</option>
              <option value="slices">slices</option>
            </select>
            <input
              type="number"
              required
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              placeholder="Alert @"
              className="w-full px-2.5 py-2 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#C86D3B] text-white text-xs font-bold hover:bg-[#b55f31]"
          >
            + Add Item
          </button>
        </div>
      </form>

      {/* Active Ingredients Ledger */}
      <div className="rounded-2xl bg-white dark:bg-[#191C1F] border border-[#E7E2D8] dark:border-stone-800 overflow-hidden">
        <div className="p-4 border-b border-[#E7E2D8] dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Package className="w-4 h-4 text-[#C86D3B]" />
            Active Ingredients Ledger
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ingredient..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
              />
            </div>
            <button
              onClick={() => setFilterLowOnly((f) => !f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                filterLowOnly
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'border-[#E7E2D8] dark:border-stone-800 text-stone-600 dark:text-stone-300'
              }`}
            >
              Filter Low Stock
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F4EF] dark:bg-[#111315] text-stone-500 border-b border-[#E7E2D8] dark:border-stone-800">
              <tr>
                <th className="py-3 px-4 font-bold">Code</th>
                <th className="py-3 px-4 font-bold">Ingredient</th>
                <th className="py-3 px-4 font-bold text-right">Stock Qty</th>
                <th className="py-3 px-4 font-bold text-right">Alert Threshold</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2D8] dark:divide-stone-800">
              {filteredIngredients.map((ing) => {
                const isLow = ing.stockQty <= ing.lowStockThreshold;
                return (
                  <tr key={ing.id} className="hover:bg-[#F7F4EF]/50 dark:hover:bg-stone-800/30">
                    <td className="py-3 px-4 font-mono text-[11px] text-stone-500">{ing.code}</td>
                    <td className="py-3 px-4 font-bold">{ing.name}</td>
                    <td className="py-3 px-4 text-right font-extrabold tabular-nums">
                      {ing.stockQty} {ing.unit}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-500 tabular-nums">
                      {ing.lowStockThreshold} {ing.unit}
                    </td>
                    <td className="py-3 px-4">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">
                          Optimal
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setAdjustTarget(ing);
                          setAdjustDelta('100');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#F7F4EF] dark:bg-stone-800 border border-[#E7E2D8] dark:border-stone-700 font-semibold hover:border-[#C86D3B]"
                      >
                        + / - Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      <Modal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust ${adjustTarget?.name || ''}`}
        subtitle={`Current stock: ${adjustTarget?.stockQty} ${adjustTarget?.unit}`}
      >
        {adjustTarget && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-1.5">
                Quantity ({adjustTarget.unit})
              </label>
              <input
                type="number"
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-sm tabular-nums"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  const val = Math.abs(parseFloat(adjustDelta) || 0);
                  if (val > 0) adjustInventory(adjustTarget.id, -val);
                  setAdjustTarget(null);
                }}
                className="py-2.5 rounded-xl border border-rose-300 text-rose-600 text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Minus className="w-4 h-4" /> Deduct Stock
              </button>
              <button
                onClick={() => {
                  const val = Math.abs(parseFloat(adjustDelta) || 0);
                  if (val > 0) adjustInventory(adjustTarget.id, val);
                  setAdjustTarget(null);
                }}
                className="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Restock / Add
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Recipe Mapping Modal */}
      <Modal
        open={recipeModalOpen}
        onClose={() => setRecipeModalOpen(false)}
        title="Recipe Mapping"
        subtitle="Link menu items to raw ingredients for automatic deduction"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold block mb-1.5">Select Menu Item</label>
            <select
              value={selectedMenuId}
              onChange={(e) => setSelectedMenuId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EF] dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs font-semibold"
            >
              {state.menu.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.category})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {state.ingredients.map((ing) => {
              const currentQty =
                selectedMenuItem?.recipe?.find((r) => r.ingredientId === ing.id)?.qty || '';
              return (
                <div
                  key={ing.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F4EF]/70 dark:bg-[#111315] border border-[#E7E2D8] dark:border-stone-800 text-xs"
                >
                  <div>
                    <div className="font-semibold">{ing.name}</div>
                    <div className="text-[11px] text-stone-500">Unit: {ing.unit}</div>
                  </div>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={currentQty}
                    onChange={(e) => handleRecipeQtyChange(ing.id, e.target.value)}
                    className="w-24 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-[#E7E2D8] dark:border-stone-700 text-right tabular-nums"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
};
