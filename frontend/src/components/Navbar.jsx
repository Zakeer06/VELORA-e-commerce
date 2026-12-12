import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Package,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, isAuthenticated, isAdminAuthenticated, logoutUser } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  const navLinkClass = ({ isActive }) =>
    `text-xs uppercase tracking-[0.18em] transition-colors duration-200 ${
      isActive ? "text-neutral-950 font-semibold" : "text-neutral-600 hover:text-neutral-950"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
      {/* Top Announcement Strip */}
      <div className="bg-neutral-950 text-white text-[11px] tracking-[0.18em] uppercase py-2 px-4 text-center">
        Complimentary Express Delivery On Orders Over $250 &middot; Autumn / Winter Atelier Collection
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 sm:h-18 flex items-center justify-between gap-4">
          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 text-neutral-900 hover:text-velora-accent transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Left Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6">
            <NavLink to="/products" className={navLinkClass}>
              Shop All
            </NavLink>
            <NavLink to="/products?new_arrival=true" className="text-xs uppercase tracking-[0.18em] text-neutral-600 hover:text-neutral-950 transition-colors">
              New Arrivals
            </NavLink>
            <NavLink to="/products?category=mens-fashion" className="text-xs uppercase tracking-[0.18em] text-neutral-600 hover:text-neutral-950 transition-colors">
              Men&apos;s
            </NavLink>
            <NavLink to="/products?category=womens-fashion" className="text-xs uppercase tracking-[0.18em] text-neutral-600 hover:text-neutral-950 transition-colors">
              Women&apos;s
            </NavLink>
            <NavLink to="/products?category=leather-goods" className="text-xs uppercase tracking-[0.18em] text-neutral-600 hover:text-neutral-950 transition-colors">
              Leather
            </NavLink>
          </nav>

          {/* Center Brand Logo */}
          <Link
            to="/"
            className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[0.26em] text-neutral-950 uppercase"
          >
            VELORA
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-1.5 text-neutral-700 hover:text-neutral-950 transition-colors"
              aria-label="Search catalog"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-4">
                <Link
                  to="/orders"
                  className="text-xs uppercase tracking-[0.16em] text-neutral-600 hover:text-neutral-950 flex items-center gap-1.5"
                >
                  <Package className="w-3.5 h-3.5" />
                  Orders
                </Link>
                <Link
                  to="/profile"
                  className="text-xs uppercase tracking-[0.16em] text-neutral-800 hover:text-velora-accent flex items-center gap-1.5 font-medium"
                >
                  <User className="w-3.5 h-3.5" />
                  {user?.full_name?.split(" ")[0]}
                </Link>
                <button
                  type="button"
                  onClick={logoutUser}
                  title="Sign out"
                  className="text-neutral-500 hover:text-neutral-950 transition-colors"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden sm:flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-neutral-700 hover:text-neutral-950 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )}

            <Link
              to={isAdminAuthenticated ? "/admin" : "/admin/login"}
              className="hidden md:flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-neutral-500 hover:text-velora-accent transition-colors border border-neutral-200 px-2.5 py-1"
              title="Admin Dashboard"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 text-neutral-900 hover:text-velora-accent transition-colors py-1 pl-1"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-[19px] h-[19px]" />
              <span className="text-xs font-semibold tabular-nums bg-neutral-950 text-white min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center">
                {cart.item_count || 0}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="py-3 border-t border-neutral-100 animate-fade-up">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 max-w-2xl mx-auto">
              <Search className="w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coats, cashmere, loafers, totes..."
                className="w-full py-2 text-sm bg-transparent focus:outline-none placeholder:text-neutral-400"
              />
              <button
                type="submit"
                className="text-xs uppercase tracking-[0.18em] bg-neutral-950 text-white px-5 py-2 hover:bg-neutral-800 transition-colors shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-900"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
                <span className="font-editorial text-2xl tracking-[0.22em] font-semibold">VELORA</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1 text-neutral-500 hover:text-neutral-950"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="mt-5 flex border border-neutral-300">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pieces..."
                  className="w-full px-3 py-2 text-sm focus:outline-none"
                />
                <button type="submit" className="px-3 bg-neutral-950 text-white text-xs uppercase tracking-wider">
                  Go
                </button>
              </form>

              <div className="mt-6 flex flex-col gap-4">
                <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-900 py-1">
                  Home
                </Link>
                <Link to="/products" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-900 py-1">
                  All Products
                </Link>
                <Link to="/products?new_arrival=true" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-700 py-1">
                  New Arrivals
                </Link>
                <Link to="/products?category=mens-fashion" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-700 py-1">
                  Men&apos;s Fashion
                </Link>
                <Link to="/products?category=womens-fashion" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-700 py-1">
                  Women&apos;s Fashion
                </Link>
                <Link to="/products?category=leather-goods" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-700 py-1">
                  Leather Goods
                </Link>
                <Link to="/products?category=outerwear" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-700 py-1">
                  Outerwear
                </Link>
                <Link to="/cart" onClick={() => setMobileOpen(false)} className="text-sm uppercase tracking-[0.16em] text-neutral-900 py-1">
                  Shopping Bag ({cart.item_count || 0})
                </Link>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-200 flex flex-col gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="text-xs uppercase tracking-[0.16em] font-medium text-neutral-900"
                  >
                    Account ({user?.full_name})
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="text-xs uppercase tracking-[0.16em] text-neutral-700"
                  >
                    My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setMobileOpen(false);
                    }}
                    className="text-left text-xs uppercase tracking-[0.16em] text-red-700"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 bg-neutral-950 text-white text-xs uppercase tracking-[0.18em]"
                >
                  Sign In / Register
                </Link>
              )}
              <Link
                to={isAdminAuthenticated ? "/admin" : "/admin/login"}
                onClick={() => setMobileOpen(false)}
                className="text-center py-2 border border-neutral-300 text-xs uppercase tracking-[0.18em] text-neutral-700"
              >
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
