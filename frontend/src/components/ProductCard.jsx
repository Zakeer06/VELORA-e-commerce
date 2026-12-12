import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Star, ShoppingBag, Eye } from "lucide-react";
import { useCart } from "../context/CartContext";
import { FALLBACK_PRODUCT_IMAGE, INLINE_SVG_FALLBACK, resolveImageUrl } from "../services/api";
import QuickViewModal from "./QuickViewModal";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const imgRef = useRef(null);
  const resolvedPrimary = resolveImageUrl(product.image_url);

  const [imgSrc, setImgSrc] = useState(resolvedPrimary);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  useEffect(() => {
    setImgSrc(resolvedPrimary);
    setImgLoaded(false);
  }, [resolvedPrimary]);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [imgSrc]);

  const price = Number(product.price);
  const discountPrice =
    product.discount_price !== null && product.discount_price !== undefined
      ? Number(product.discount_price)
      : null;
  const hasDiscount = discountPrice !== null && discountPrice < price;
  const discountPercent = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0;

  const defaultSize = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes[0] : "";
  const defaultColor =
    Array.isArray(product.colors) && product.colors.length > 0
      ? product.colors[0].name || product.colors[0]
      : "";

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, {
      quantity: 1,
      selected_size: defaultSize,
      selected_color: defaultColor,
    });
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  const handleImageError = () => {
    if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
      setImgSrc(FALLBACK_PRODUCT_IMAGE);
    } else if (imgSrc !== INLINE_SVG_FALLBACK) {
      setImgSrc(INLINE_SVG_FALLBACK);
    }
    setImgLoaded(true);
  };

  return (
    <>
      <div className="group flex flex-col bg-white h-full">
        <Link
          to={`/products/${product.slug}`}
          className="relative block aspect-[3/4] overflow-hidden bg-velora-stone"
        >
          {/* Loading Placeholder */}
          {!imgLoaded && (
            <div className="absolute inset-0 bg-velora-stone animate-pulse flex items-center justify-center">
              <span className="font-editorial text-sm tracking-[0.24em] text-neutral-400 uppercase">
                VELORA
              </span>
            </div>
          )}

          <img
            ref={imgRef}
            src={imgSrc}
            alt={product.name}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={handleImageError}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
            {hasDiscount && (
              <span className="bg-neutral-950 text-white text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 font-medium">
                -{discountPercent}%
              </span>
            )}
            {product.is_new_arrival && !hasDiscount && (
              <span className="bg-white/95 text-neutral-900 text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 font-medium">
                New
              </span>
            )}
            {product.stock_quantity === 0 && (
              <span className="bg-red-800 text-white text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 font-medium">
                Sold Out
              </span>
            )}
          </div>

          {/* Quick View Pill */}
          <button
            type="button"
            onClick={handleQuickView}
            className="absolute top-2.5 right-2.5 z-10 bg-white/95 hover:bg-neutral-950 text-neutral-900 hover:text-white px-2.5 py-1.5 text-[10px] uppercase tracking-[0.16em] font-medium flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300 shadow-sm"
            aria-label={`Quick view ${product.name}`}
          >
            <Eye className="w-3 h-3" />
            <span className="hidden sm:inline">Quick View</span>
          </button>
        </Link>

        {/* Card Content */}
        <div className="pt-3.5 flex flex-col flex-1 justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-velora-muted">
              <span className="truncate">{product.category_name || "Atelier"}</span>
              <span className="flex items-center gap-1 text-neutral-700 tabular-nums shrink-0">
                <Star className="w-3 h-3 fill-velora-accent text-velora-accent" />
                {Number(product.rating || 4.5).toFixed(1)}
              </span>
            </div>

            <Link
              to={`/products/${product.slug}`}
              className="mt-1 block text-xs sm:text-[14px] font-medium text-neutral-950 hover:text-velora-accent transition-colors leading-snug line-clamp-2"
            >
              {product.name}
            </Link>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2 tabular-nums">
                {hasDiscount ? (
                  <>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-950">
                      ${discountPrice.toFixed(2)}
                    </span>
                    <span className="text-[11px] text-neutral-400 line-through">
                      ${price.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-xs sm:text-sm font-semibold text-neutral-950">
                    ${price.toFixed(2)}
                  </span>
                )}
              </div>

              {Array.isArray(product.colors) && product.colors.length > 0 && (
                <div className="flex items-center gap-1">
                  {product.colors.slice(0, 3).map((c, idx) => (
                    <span
                      key={idx}
                      title={c.name || ""}
                      className="w-2.5 h-2.5 rounded-full border border-neutral-300"
                      style={{ backgroundColor: c.hex || "#111111" }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Direct Add to Cart Button */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock_quantity <= 0}
              className="w-full py-2.5 px-3 border border-neutral-950 bg-white hover:bg-neutral-950 text-neutral-950 hover:text-white text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-medium transition-colors disabled:border-neutral-300 disabled:text-neutral-400 disabled:hover:bg-white flex items-center justify-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {product.stock_quantity > 0 ? "Add to Cart" : "Out of Stock"}
            </button>
          </div>
        </div>
      </div>

      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
}
