import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Package, ChevronDown, ChevronUp, CheckCircle2, XCircle } from "lucide-react";
import { api, FALLBACK_PRODUCT_IMAGE, resolveImageUrl } from "../services/api";
import { useToast } from "../context/ToastContext";

const STATUS_BADGE = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-sky-100 text-sky-800 border-sky-200",
  processing: "bg-indigo-100 text-indigo-800 border-indigo-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const { showToast } = useToast();
  const location = useLocation();
  const newOrderNumber = location.state?.newOrderNumber;

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getMyOrders();
      setOrders(data);
      if (data.length > 0) setExpandedId(data[0].id);
    } catch (err) {
      showToast(err.message || "Could not load orders.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    try {
      const updated = await api.cancelOrder(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order ${updated.order_number} cancelled.`, "info");
    } catch (err) {
      showToast(err.message || "Unable to cancel order.", "error");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-neutral-200 pb-6 mb-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">
          Order History
        </p>
        <h1 className="font-editorial text-4xl text-neutral-950 mt-1">My Orders</h1>
      </div>

      {newOrderNumber && (
        <div className="mb-8 p-5 bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-900">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <p className="text-sm">
            Thank you for your purchase! Order <span className="font-semibold">{newOrderNumber}</span> has been confirmed.
          </p>
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((n) => (
            <div key={n} className="h-28 bg-velora-stone border border-neutral-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center bg-velora-stone/60 border border-neutral-200">
          <Package className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h2 className="font-editorial text-2xl text-neutral-950">No orders placed yet</h2>
          <p className="text-sm text-neutral-500 mt-1">
            When you complete an order, its status and tracking details will appear here.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-block bg-neutral-950 text-white px-7 py-3 text-xs uppercase tracking-[0.2em]"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const isOpen = expandedId === order.id;
            const badgeClass = STATUS_BADGE[order.status] || "bg-neutral-100 text-neutral-800";
            const canCancel = order.status === "pending" || order.status === "confirmed";

            return (
              <div key={order.id} className="border border-neutral-200 bg-white">
                {/* Summary Header */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : order.id)}
                  className="w-full p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-velora-stone/40 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-sm text-neutral-950 tracking-wide">
                        {order.order_number}
                      </span>
                      <span className={`text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 border font-semibold ${badgeClass}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500">
                      Placed on {new Date(order.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}{" "}
                      &middot; {order.items.length} {order.items.length === 1 ? "line item" : "line items"}
                    </p>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="text-right">
                      <p className="text-[11px] uppercase tracking-wider text-neutral-500">Total</p>
                      <p className="text-base font-semibold tabular-nums text-neutral-950">
                        ${Number(order.total_amount).toFixed(2)}
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-neutral-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-neutral-400" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-neutral-200 bg-velora-stone/30">
                    <div className="divide-y divide-neutral-200">
                      {order.items.map((item) => (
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
                            <p className="text-sm font-medium text-neutral-950">{item.product_name}</p>
                            <p className="text-xs text-neutral-500 mt-0.5">
                              Qty: {item.quantity} &times; ${Number(item.unit_price).toFixed(2)}
                              {item.selected_size ? ` · Size: ${item.selected_size}` : ""}
                              {item.selected_color ? ` · Color: ${item.selected_color}` : ""}
                            </p>
                          </div>
                          <p className="text-sm font-semibold tabular-nums">
                            ${Number(item.line_total).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 pt-5 border-t border-neutral-200 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                      <div>
                        <p className="uppercase tracking-[0.16em] text-neutral-500 font-semibold mb-1.5">
                          Shipping Destination
                        </p>
                        <p className="text-neutral-900 font-medium">{order.shipping_snapshot.recipient_name}</p>
                        <p className="text-neutral-600">{order.shipping_snapshot.address_line1}</p>
                        <p className="text-neutral-600">
                          {order.shipping_snapshot.city}, {order.shipping_snapshot.state}{" "}
                          {order.shipping_snapshot.postal_code}
                        </p>
                      </div>

                      <div>
                        <p className="uppercase tracking-[0.16em] text-neutral-500 font-semibold mb-1.5">
                          Payment Reference
                        </p>
                        {order.payment ? (
                          <>
                            <p className="text-neutral-900 uppercase font-medium">
                              {order.payment.payment_method.replace("_", " ")} &middot;{" "}
                              <span className="text-emerald-700">{order.payment.payment_status}</span>
                            </p>
                            <p className="text-neutral-500 mt-0.5 tabular-nums">
                              Ref: {order.payment.transaction_reference}
                            </p>
                          </>
                        ) : (
                          <p className="text-neutral-500">N/A</p>
                        )}
                      </div>

                      <div className="space-y-1 md:text-right">
                        <p className="text-neutral-600">
                          Subtotal: <span className="tabular-nums font-medium">${Number(order.subtotal).toFixed(2)}</span>
                        </p>
                        <p className="text-neutral-600">
                          Shipping: <span className="tabular-nums font-medium">${Number(order.shipping_fee).toFixed(2)}</span>
                        </p>
                        <p className="text-neutral-600">
                          Tax: <span className="tabular-nums font-medium">${Number(order.tax_amount).toFixed(2)}</span>
                        </p>
                        <p className="text-sm font-semibold text-neutral-950 pt-1">
                          Total: <span className="tabular-nums">${Number(order.total_amount).toFixed(2)}</span>
                        </p>
                      </div>
                    </div>

                    {canCancel && (
                      <div className="mt-5 pt-4 border-t border-neutral-200 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order.id)}
                          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-red-700 border border-red-200 px-4 py-2 hover:bg-red-50 transition-colors"
                        >
                          <XCircle className="w-4 h-4" /> Cancel Order
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
