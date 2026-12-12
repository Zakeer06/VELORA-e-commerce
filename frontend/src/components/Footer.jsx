import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="font-editorial text-3xl tracking-[0.26em] text-white uppercase font-semibold">
              VELORA
            </Link>
            <p className="mt-4 text-sm text-neutral-400 leading-relaxed max-w-xs">
              Modern architectural essentials crafted from noble Italian wools, Grade-A cashmere, and full-grain Tuscan leather.
            </p>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold mb-4">Collections</h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link to="/products" className="hover:text-white transition-colors">
                  All Pieces
                </Link>
              </li>
              <li>
                <Link to="/products?category=outerwear" className="hover:text-white transition-colors">
                  Outerwear
                </Link>
              </li>
              <li>
                <Link to="/products?category=knitwear" className="hover:text-white transition-colors">
                  Cashmere Knitwear
                </Link>
              </li>
              <li>
                <Link to="/products?category=footwear" className="hover:text-white transition-colors">
                  Italian Footwear
                </Link>
              </li>
              <li>
                <Link to="/products?category=leather-goods" className="hover:text-white transition-colors">
                  Leather Goods
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold mb-4">Client Services</h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link to="/orders" className="hover:text-white transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">
                  Account &amp; Addresses
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-white transition-colors">
                  Member Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold mb-4">Atelier Flagship</h4>
            <p className="text-sm text-neutral-400 leading-relaxed">
              148 Mercer Street, SoHo
              <br />
              New York, NY 10012
              <br />
              concierge@velora.com
            </p>
            <div className="mt-5 pt-4 border-t border-neutral-800">
              <Link
                to="/admin/login"
                className="text-xs uppercase tracking-[0.18em] text-neutral-400 hover:text-white transition-colors"
              >
                Staff &amp; Admin Portal &rarr;
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>&copy; {new Date().getFullYear()} VELORA Atelier. All rights reserved.</p>
          <p className="tracking-wider uppercase">Crafted with enduring materials &middot; Secure Checkout</p>
        </div>
      </div>
    </footer>
  );
}
