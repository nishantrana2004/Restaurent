"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { VegBadge } from "@/components/VegBadge";
import { useRestaurant } from "@/context/RestaurantContext";
import { MENU_CATEGORIES, type MenuItem } from "@/lib/types";

export function MenuManagerTab() {
  const { menu, settings, addMenuItem, updateMenuItem, deleteMenuItem } =
    useRestaurant();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(MENU_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [isVeg, setIsVeg] = useState(true);
  const [isSpecial, setIsSpecial] = useState(false);
  const [spiceLevel, setSpiceLevel] = useState<MenuItem["spice_level"]>("Medium");
  const [prepTime, setPrepTime] = useState(15);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) return;
    addMenuItem({
      name: name.trim(),
      category,
      description: description.trim() || "Freshly prepared in our kitchen.",
      price: numericPrice,
      is_veg: isVeg,
      is_special: isSpecial,
      is_available: true,
      spice_level: spiceLevel,
      prep_time: prepTime,
    });
    setName("");
    setPrice("");
    setDescription("");
    setIsSpecial(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Add New Dish Form */}
      <form
        onSubmit={handleAdd}
        className="h-fit rounded-2xl border border-amber-200 bg-white p-5 shadow-sm lg:col-span-4"
      >
        <h3 className="text-base font-bold text-stone-900">Add New Dish</h3>
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Dish Name *
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shahi Paneer"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium outline-none focus:border-saffron-500"
              >
                {MENU_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Price ({settings.currency}) *
              </label>
              <input
                required
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="290"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Spice Level
              </label>
              <select
                value={spiceLevel}
                onChange={(e) =>
                  setSpiceLevel(e.target.value as MenuItem["spice_level"])
                }
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium outline-none"
              >
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Spicy">Spicy</option>
                <option value="Sweet">Sweet</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Prep Time (min)
              </label>
              <input
                type="number"
                min={1}
                value={prepTime}
                onChange={(e) => setPrepTime(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Description *
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short appetizing description..."
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
            />
          </div>

          <div className="flex items-center gap-4 pt-1 text-xs font-semibold text-stone-700">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isVeg}
                onChange={(e) => setIsVeg(e.target.checked)}
                className="accent-emerald-600"
              />
              Vegetarian
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isSpecial}
                onChange={(e) => setIsSpecial(e.target.checked)}
                className="accent-saffron-500"
              />
              Chef Special
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-saffron-500 py-2.5 text-xs font-bold text-white hover:bg-saffron-600"
          >
            <Plus className="h-4 w-4" />
            Add Dish to Menu
          </button>
        </div>
      </form>

      {/* Menu List */}
      <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm lg:col-span-8">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="text-base font-bold text-stone-900">
            Menu Items ({menu.length})
          </h3>
          <span className="text-xs text-stone-500">
            Toggle availability instantly updates the QR Menu
          </span>
        </div>

        <div className="mt-3 divide-y divide-stone-100">
          {menu.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="flex items-start gap-2.5">
                <div className="mt-1">
                  <VegBadge isVeg={item.is_veg} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-stone-900">
                      {item.name}
                    </span>
                    {item.is_special && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        Special
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500">
                    {item.category} · {settings.currency}
                    {item.price} · {item.spice_level}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    updateMenuItem(item.id, { is_special: !item.is_special })
                  }
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    item.is_special
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-stone-200 text-stone-500 hover:bg-stone-50"
                  }`}
                >
                  {item.is_special ? "★ Special" : "☆ Special"}
                </button>
                <button
                  onClick={() =>
                    updateMenuItem(item.id, { is_available: !item.is_available })
                  }
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    item.is_available
                      ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                      : "bg-rose-100 text-rose-700 hover:bg-rose-200"
                  }`}
                >
                  {item.is_available ? "In Stock" : "Out of Stock"}
                </button>
                <button
                  onClick={() => deleteMenuItem(item.id)}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete dish"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
