import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreditCard, Smartphone, Landmark, Banknote, Lock, CheckCircle2 } from "lucide-react";
import { api, FALLBACK_PRODUCT_IMAGE, resolveImageUrl } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

const PAYMENT_METHODS = [
  { id: "card", label: "Credit / Debit Card", desc: "Tokenized gateway — card details are never stored", icon: CreditCard },
  { id: "upi", label: "Instant UPI / Wallet", desc: "Immediate digital authorization", icon: Smartphone },
  { id: "net_banking", label: "Net Banking", desc: "Direct bank settlement", icon: Landmark },
  { id: "cod", label: "Cash on Delivery", desc: "Pay upon doorstep receipt", icon: Banknote },
];

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [shipping, setShipping] = useState({
    recipient_name: user?.full_name || "",
    phone: user?.phone || "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "United States",
  });
  const [saveAddress, setSaveAddress] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    api
      .getAddresses()
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.is_default) || list[0];
        if (def) setSelectedAddressId(String(def.id));
      })
      .catch(console.error);
  }, []);

  const items = cart.items || [];

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast("Your bag is empty.", "error");
      return;
    }

    setPlacing(true);
    try {
      const payload = {
        payment_method: paymentMethod,
        notes: notes.trim() || null,
        save_address: saveAddress,
      };

      if (selectedAddressId !== "new") {
        payload.address_id = Number(selectedAddressId);
      } else {
        payload.shipping_details = shipping;
      }

      const order = await api.checkout(payload);
      await refreshCart();
      showToast(`Order ${order.order_number} placed successfully!`);
      navigate("/orders", { state: { newOrderNumber: order.order_number } });
    } catch (err) {
      showToast(err.message || "Could not complete checkout.", "error");
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-editorial text-3xl text-neutral-950">Your Bag Is Empty</h1>
        <p className="text-sm text-neutral-500 mt-2">
          Add pieces to your shopping bag before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block bg-neutral-950 text-white px-8 py-3.5 text-xs uppercase tracking-[0.2em]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-neutral-200 pb-6 mb-10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">
          Secure Checkout
        </p>
        <h1 className="font-editorial text-4xl text-neutral-950 mt-1">Complete Your Order</h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-10">
          {/* Customer Details */}
          <section className="border border-neutral-200 p-6 sm:p-8">
            <h2 className="font-editorial text-2xl text-neutral-950 pb-3 border-b border-neutral-200">
              1. Client Information
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-neutral-500">Account Holder</span>
                <p className="font-medium text-neutral-950 mt-0.5">{user?.full_name}</p>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-neutral-500">Confirmation Email</span>
                <p className="font-medium text-neutral-950 mt-0.5">{user?.email}</p>
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="border border-neutral-200 p-6 sm:p-8">
            <h2 className="font-editorial text-2xl text-neutral-950 pb-3 border-b border-neutral-200">
              2. Shipping Address
            </h2>

            {addresses.length > 0 && (
              <div className="mt-5 space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                      selectedAddressId === String(addr.id)
                        ? "border-neutral-950 bg-velora-stone/50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressChoice"
                      value={String(addr.id)}
                      checked={selectedAddressId === String(addr.id)}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className="mt-1 accent-neutral-950"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-neutral-950">{addr.recipient_name}</p>
                      <p className="text-neutral-600">
                        {addr.address_line1}
                        {addr.address_line2 ? `, ${addr.address_line2}` : ""}, {addr.city}, {addr.state}{" "}
                        {addr.postal_code}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">{addr.phone}</p>
                    </div>
                  </label>
                ))}

                <label
                  className={`flex items-center gap-3 p-4 border cursor-pointer transition-colors ${
                    selectedAddressId === "new"
                      ? "border-neutral-950 bg-velora-stone/50"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="addressChoice"
                    value="new"
                    checked={selectedAddressId === "new"}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    className="accent-neutral-950"
                  />
                  <span className="text-sm font-medium text-neutral-950">Deliver to a new shipping address</span>
                </label>
              </div>
            )}

            {selectedAddressId === "new" && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                      Recipient Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={shipping.recipient_name}
                      onChange={(e) => setShipping({ ...shipping, recipient_name: e.target.value })}
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={5}
                      value={shipping.phone}
                      onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    value={shipping.address_line1}
                    onChange={(e) => setShipping({ ...shipping, address_line1: e.target.value })}
                    placeholder="148 Mercer Street"
                    className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                    Apartment / Suite (Optional)
                  </label>
                  <input
                    type="text"
                    value={shipping.address_line2}
                    onChange={(e) => setShipping({ ...shipping, address_line2: e.target.value })}
                    className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      required
                      value={shipping.state}
                      onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      required
                      value={shipping.postal_code}
                      onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })}
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-neutral-700 pt-1">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="accent-neutral-950"
                  />
                  Save this address to my account for future orders
                </label>
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="border border-neutral-200 p-6 sm:p-8">
            <h2 className="font-editorial text-2xl text-neutral-950 pb-3 border-b border-neutral-200">
              3. Payment Method
            </h2>
            <p className="text-xs text-neutral-500 mt-3 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-velora-accent" />
              Security notice: VELORA never collects or stores raw card numbers or CVV credentials.
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`text-left p-4 border transition-colors ${
                      active
                        ? "border-neutral-950 bg-velora-stone/70"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-neutral-900" />
                      {active && <CheckCircle2 className="w-4 h-4 text-neutral-950" />}
                    </div>
                    <p className="mt-3 text-sm font-semibold text-neutral-950">{pm.label}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">{pm.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <label className="block text-[11px] uppercase tracking-wider text-neutral-600 mb-1.5">
                Delivery Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gate code, concierge instructions, or gift note..."
                className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-velora-stone/70 border border-neutral-200 p-6 sm:p-8 sticky top-28">
            <h2 className="font-editorial text-2xl text-neutral-950 pb-4 border-b border-neutral-200">
              Order Summary
            </h2>

            <div className="mt-4 divide-y divide-neutral-200 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center gap-4">
                  <img
                    src={resolveImageUrl(item.product_image)}
                    alt={item.product_name}
                    onError={(e) => {
                      if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }
                    }}
                    className="w-14 h-18 object-cover bg-white shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-950 truncate">{item.product_name}</p>
                    <p className="text-xs text-neutral-500">
                      Qty: {item.quantity}
                      {item.selected_size ? ` · ${item.selected_size}` : ""}
                      {item.selected_color ? ` · ${item.selected_color}` : ""}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">
                    ${Number(item.line_total).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-5 border-t border-neutral-200 space-y-2.5 text-sm">
              <div className="flex justify-between text-neutral-700">
                <span>Subtotal</span>
                <span className="tabular-nums">${Number(cart.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-700">
                <span>Express Shipping</span>
                <span className="tabular-nums">
                  {Number(cart.estimated_shipping) === 0
                    ? "Complimentary"
                    : `$${Number(cart.estimated_shipping).toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-neutral-700">
                <span>Estimated Tax (8%)</span>
                <span className="tabular-nums">${Number(cart.estimated_tax).toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-neutral-300 flex justify-between items-baseline">
              <span className="text-sm uppercase tracking-[0.16em] font-semibold">Total Due</span>
              <span className="text-2xl font-semibold tabular-nums text-neutral-950">
                ${Number(cart.total).toFixed(2)}
              </span>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="mt-7 w-full bg-neutral-950 text-white py-4 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-60"
            >
              {placing ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
