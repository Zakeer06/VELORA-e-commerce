import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const GUEST_CART_KEY = "velora_guest_bag";
const CartContext = createContext(null);

const FREE_SHIPPING_THRESHOLD = 250;
const STANDARD_SHIPPING_FEE = 15;
const TAX_RATE = 0.08;

function computeGuestSummary(items) {
  let subtotal = 0;
  let itemCount = 0;
  const formatted = items.map((item) => {
    const unitPrice = Number(item.unit_price);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    itemCount += item.quantity;
    return { ...item, line_total: lineTotal };
  });

  subtotal = Number(subtotal.toFixed(2));
  const shipping = subtotal <= 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  return {
    id: 0,
    items: formatted,
    item_count: itemCount,
    subtotal,
    estimated_shipping: shipping,
    estimated_tax: tax,
    total,
  };
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState(computeGuestSummary([]));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const readGuestBag = () => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const writeGuestBag = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    setCart(computeGuestSummary(items));
  };

  const fetchServerCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(computeGuestSummary(readGuestBag()));
      return;
    }
    setLoading(true);
    try {
      // Sync guest bag items if user just logged in
      const guestItems = readGuestBag();
      if (guestItems.length > 0) {
        for (const gi of guestItems) {
          try {
            await api.addCartItem({
              product_id: gi.product_id,
              quantity: gi.quantity,
              selected_size: gi.selected_size || "",
              selected_color: gi.selected_color || "",
            });
          } catch {
            // Skip unavailable item during merge
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }
      const data = await api.getCart();
      setCart(data);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchServerCart();
  }, [fetchServerCart]);

  const addToCart = async (product, { quantity = 1, selected_size = "", selected_color = "" } = {}, openDrawer = true) => {
    if (!product) return;
    if (product.stock_quantity <= 0) {
      showToast("This piece is currently out of stock.", "error");
      return;
    }

    if (isAuthenticated) {
      try {
        const data = await api.addCartItem({
          product_id: product.id,
          quantity,
          selected_size,
          selected_color,
        });
        setCart(data);
        showToast(`${product.name} added to your bag.`);
        if (openDrawer) setDrawerOpen(true);
      } catch (err) {
        showToast(err.message || "Could not add item to bag.", "error");
      }
      return;
    }

    // Guest cart handling
    const current = readGuestBag();
    const matchIndex = current.findIndex(
      (i) =>
        i.product_id === product.id &&
        (i.selected_size || "") === (selected_size || "") &&
        (i.selected_color || "") === (selected_color || "")
    );

    if (matchIndex >= 0) {
      const nextQty = current[matchIndex].quantity + quantity;
      if (nextQty > product.stock_quantity) {
        showToast(`Only ${product.stock_quantity} available in stock.`, "error");
        return;
      }
      current[matchIndex].quantity = nextQty;
    } else {
      if (quantity > product.stock_quantity) {
        showToast(`Only ${product.stock_quantity} available in stock.`, "error");
        return;
      }
      current.push({
        id: `${product.id}-${selected_size}-${selected_color}-${Date.now()}`,
        product_id: product.id,
        product_name: product.name,
        product_slug: product.slug,
        product_image: product.image_url,
        unit_price: Number(product.effective_price ?? product.discount_price ?? product.price),
        original_price: Number(product.price),
        quantity,
        selected_size: selected_size || "",
        selected_color: selected_color || "",
        stock_quantity: product.stock_quantity,
      });
    }

    writeGuestBag(current);
    showToast(`${product.name} added to your bag.`);
    if (openDrawer) setDrawerOpen(true);
  };

  const updateItemQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    if (isAuthenticated) {
      try {
        const data = await api.updateCartItem(itemId, quantity);
        setCart(data);
      } catch (err) {
        showToast(err.message || "Unable to update quantity.", "error");
      }
      return;
    }

    const current = readGuestBag().map((item) => {
      if (item.id === itemId) {
        if (quantity > item.stock_quantity) {
          showToast(`Only ${item.stock_quantity} units available.`, "error");
          return item;
        }
        return { ...item, quantity };
      }
      return item;
    });
    writeGuestBag(current);
  };

  const removeItem = async (itemId) => {
    if (isAuthenticated) {
      try {
        const data = await api.removeCartItem(itemId);
        setCart(data);
        showToast("Item removed from bag.", "info");
      } catch (err) {
        showToast(err.message || "Unable to remove item.", "error");
      }
      return;
    }

    const next = readGuestBag().filter((item) => item.id !== itemId);
    writeGuestBag(next);
    showToast("Item removed from bag.", "info");
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        const data = await api.clearCart();
        setCart(data);
      } catch (err) {
        console.error(err);
      }
      return;
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setCart(computeGuestSummary([]));
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        setDrawerOpen,
        refreshCart: fetchServerCart,
        addToCart,
        updateItemQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
