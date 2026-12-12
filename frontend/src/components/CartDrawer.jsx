import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { X, Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { FALLBACK_PRODUCT_IMAGE, resolveImageUrl } from "../services/api";

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateItemQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const subtotal = Number(cart.subtotal || 0);
  const freeShippingRemaining = Math.max(0, 250 - subtotal);
  const progressPct = Math.min(100, (subtotal / 250) * 100);

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={() => setDrawerOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-fade-up">
        {/* Header */}
        <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold tracking-wide text-neutral-950">
              Shopping Bag
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
              {cart.item_count || 0} {cart.item_count === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-2 text-neutral-500 hover:text-neutral-950 transition-colors"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3 bg-velora-stone border-b border-neutral-200/70">
          <p className="text-xs text-neutral-700 text-center">
            {freeShippingRemaining === 0
              ? "You qualify for complimentary express shipping."
              : `Add $${freeShippingRemaining.toFixed(2)} more for complimentary express shipping.`}
          </p>
          <div className="mt-2 h-1 w-full bg-neutral-200 overflow-hidden">
            <div
              className="h-full bg-neutral-950 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-neutral-100">
          {!cart.items || cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-10 h-10 text-neutral-300 mb-3" />
              <p className="font-editorial text-xl text-neutral-900">Your bag is empty</p>
              <p className="text-xs text-neutral-500 mt-1 max-w-[240px]">
                Explore our curated collection of outerwear, cashmere, and leather goods.
              </p>
              <Link
                to="/products"
                onClick={() => setDrawerOpen(false)}
                className="mt-6 bg-neutral-950 text-white px-6 py-3 text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.id} className="py-4 flex gap-4">
                <Link
                  to={`/products/${item.product_slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className="w-20 h-24 bg-velora-stone shrink-0 overflow-hidden"
                >
                  <img
                    src={resolveImageUrl(item.product_image)}
                    alt={item.product_name}
                    onError={(e) => {
                      if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${item.product_slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="text-sm font-medium text-neutral-950 hover:text-velora-accent truncate"
                      >
                        {item.product_name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-neutral-400 hover:text-red-600 transition-colors shrink-0"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {(item.selected_size || item.selected_color) && (
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {[item.selected_size, item.selected_color].filter(Boolean).join(" / ")}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-neutral-300">
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-1.5 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock_quantity}
                        className="p-1.5 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold tabular-nums text-neutral-950">
                      ${Number(item.line_total).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.items && cart.items.length > 0 && (
          <div className="p-6 border-t border-neutral-200 bg-velora-stone/50 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-neutral-950">
                  ${Number(cart.subtotal).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-neutral-500">
                <span>Shipping &amp; Tax</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate("/cart");
                }}
                className="py-3 border border-neutral-950 text-neutral-950 text-xs uppercase tracking-[0.18em] font-medium hover:bg-neutral-100 transition-colors"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate("/checkout");
                }}
                className="py-3 bg-neutral-950 text-white text-xs uppercase tracking-[0.18em] font-medium hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5"
              >
                Checkout <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
