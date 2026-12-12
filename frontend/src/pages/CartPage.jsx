import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { FALLBACK_PRODUCT_IMAGE, resolveImageUrl } from "../services/api";

export default function CartPage() {
  const { cart, updateItemQuantity, removeItem, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const items = cart.items || [];
  const subtotal = Number(cart.subtotal || 0);
  const shipping = Number(cart.estimated_shipping || 0);
  const tax = Number(cart.estimated_tax || 0);
  const total = Number(cart.total || 0);
  const freeShippingRemaining = Math.max(0, 250 - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-neutral-200 pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">
            Your Selection
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-neutral-950 mt-1">Shopping Bag</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs uppercase tracking-[0.16em] text-neutral-500 hover:text-red-700 transition-colors"
          >
            Clear Bag
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center bg-velora-stone/60 border border-neutral-200">
          <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
          <h2 className="font-editorial text-3xl text-neutral-950">Your shopping bag is empty</h2>
          <p className="text-sm text-neutral-500 mt-2 max-w-md mx-auto">
            Browse our latest arrivals in outerwear, knitwear, and Italian leather goods.
          </p>
          <Link
            to="/products"
            className="mt-7 inline-block bg-neutral-950 text-white px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-neutral-800 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Items List */}
          <div className="lg:col-span-8">
            <div className="bg-velora-stone/70 px-5 py-3.5 border border-neutral-200 mb-6 text-xs text-neutral-700">
              {freeShippingRemaining === 0
                ? "Complimentary Express Delivery unlocked for this order."
                : `Add $${freeShippingRemaining.toFixed(2)} more to unlock Complimentary Express Delivery.`}
            </div>

            <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {items.map((item) => (
                <div key={item.id} className="py-6 flex gap-5 sm:gap-6">
                  <Link
                    to={`/products/${item.product_slug}`}
                    className="w-24 sm:w-28 aspect-[3/4] bg-velora-stone shrink-0 overflow-hidden"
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

                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/products/${item.product_slug}`}
                          className="text-base font-medium text-neutral-950 hover:text-velora-accent transition-colors"
                        >
                          {item.product_name}
                        </Link>
                        {(item.selected_size || item.selected_color) && (
                          <p className="text-xs text-neutral-500 mt-1">
                            {[
                              item.selected_size ? `Size: ${item.selected_size}` : null,
                              item.selected_color ? `Color: ${item.selected_color}` : null,
                            ]
                              .filter(Boolean)
                              .join("  |  ")}
                          </p>
                        )}
                        <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                          Unit Price: ${Number(item.unit_price).toFixed(2)}
                        </p>
                      </div>

                      <p className="text-base font-semibold tabular-nums text-neutral-950">
                        ${Number(item.line_total).toFixed(2)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-neutral-300">
                        <button
                          type="button"
                          onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-2 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-sm font-medium tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock_quantity}
                          className="p-2 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-neutral-500 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-velora-stone/70 border border-neutral-200 p-6 sm:p-8 sticky top-28">
              <h2 className="font-editorial text-2xl text-neutral-950 pb-4 border-b border-neutral-200">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-neutral-700">
                  <span>Subtotal ({cart.item_count} items)</span>
                  <span className="tabular-nums font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Estimated Shipping</span>
                  <span className="tabular-nums font-medium">
                    {shipping === 0 ? "Complimentary" : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Estimated Tax (8%)</span>
                  <span className="tabular-nums font-medium">${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-neutral-300 flex justify-between items-baseline">
                <span className="text-sm uppercase tracking-[0.16em] font-semibold text-neutral-950">Total</span>
                <span className="text-2xl font-semibold tabular-nums text-neutral-950">
                  ${total.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="mt-7 w-full bg-neutral-950 text-white py-4 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
              >
                {isAuthenticated ? "Proceed to Checkout" : "Sign In & Checkout"}
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                to="/products"
                className="mt-3 block text-center py-2.5 text-xs uppercase tracking-[0.18em] text-neutral-600 hover:text-neutral-950"
              >
                Continue Shopping
              </Link>

              <div className="mt-6 pt-5 border-t border-neutral-200 flex items-center gap-2 text-xs text-neutral-500">
                <ShieldCheck className="w-4 h-4 text-velora-accent shrink-0" />
                <span>Encrypted checkout &middot; Card details are never stored</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
