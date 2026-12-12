import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, Star, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { FALLBACK_PRODUCT_IMAGE, INLINE_SVG_FALLBACK, resolveImageUrl } from "../services/api";

export default function QuickViewModal({ product, onClose }) {
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState(
    Array.isArray(product?.sizes) && product.sizes.length > 0 ? product.sizes[0] : ""
  );
  const [selectedColor, setSelectedColor] = useState(
    Array.isArray(product?.colors) && product.colors.length > 0
      ? product.colors[0].name || product.colors[0]
      : ""
  );
  const [quantity, setQuantity] = useState(1);
  const [imgSrc, setImgSrc] = useState(resolveImageUrl(product?.image_url));

  useEffect(() => {
    setImgSrc(resolveImageUrl(product?.image_url));
  }, [product?.image_url]);

  if (!product) return null;

  const price = Number(product.price);
  const discountPrice = product.discount_price !== null ? Number(product.discount_price) : null;
  const hasDiscount = discountPrice !== null && discountPrice < price;
  const discountPct = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0;

  const handleAdd = async () => {
    await addToCart(product, {
      quantity,
      selected_size: selectedSize,
      selected_color: selectedColor,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-neutral-200 shadow-2xl grid grid-cols-1 md:grid-cols-2 animate-fade-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 p-2 bg-white/90 text-neutral-600 hover:text-neutral-950 border border-neutral-200"
          aria-label="Close quick view"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div className="aspect-[3/4] bg-velora-stone overflow-hidden">
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => {
              if (imgSrc !== FALLBACK_PRODUCT_IMAGE) setImgSrc(FALLBACK_PRODUCT_IMAGE);
              else if (imgSrc !== INLINE_SVG_FALLBACK) setImgSrc(INLINE_SVG_FALLBACK);
            }}
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Details */}
        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-velora-accent font-semibold">
              {product.category_name || "Atelier"}
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-neutral-950 mt-1 leading-snug">
              {product.name}
            </h2>

            <div className="mt-2.5 flex items-center gap-2 text-xs text-neutral-600">
              <Star className="w-3.5 h-3.5 fill-velora-accent text-velora-accent" />
              <span className="font-medium text-neutral-900 tabular-nums">
                {Number(product.rating).toFixed(1)}
              </span>
              <span>({product.review_count} reviews)</span>
            </div>

            <div className="mt-4 flex items-baseline gap-2.5 tabular-nums">
              {hasDiscount ? (
                <>
                  <span className="text-xl font-semibold text-neutral-950">
                    ${discountPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-neutral-400 line-through">${price.toFixed(2)}</span>
                  <span className="bg-neutral-950 text-white text-[10px] uppercase tracking-[0.16em] px-2 py-0.5">
                    -{discountPct}%
                  </span>
                </>
              ) : (
                <span className="text-xl font-semibold text-neutral-950">${price.toFixed(2)}</span>
              )}
            </div>

            <p className="mt-4 text-xs sm:text-sm text-neutral-600 leading-relaxed line-clamp-3">
              {product.short_description || product.description}
            </p>

            {/* Color Options */}
            {Array.isArray(product.colors) && product.colors.length > 0 && (
              <div className="mt-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-2">
                  Color: <span className="text-neutral-950 font-medium">{selectedColor}</span>
                </p>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c, idx) => {
                    const name = c.name || c;
                    const hex = c.hex || "#111111";
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedColor(name)}
                        title={name}
                        className={`w-6 h-6 rounded-full p-0.5 border ${
                          selectedColor === name ? "border-neutral-950 scale-110" : "border-neutral-300"
                        }`}
                      >
                        <span
                          className="block w-full h-full rounded-full"
                          style={{ backgroundColor: hex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Options */}
            {Array.isArray(product.sizes) && product.sizes.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-2">Size</p>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-1.5 text-xs uppercase border ${
                        selectedSize === size
                          ? "bg-neutral-950 text-white border-neutral-950"
                          : "bg-white text-neutral-800 border-neutral-300 hover:border-neutral-950"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-neutral-200 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-neutral-300 h-11">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="px-3 h-full text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
                  disabled={quantity >= product.stock_quantity}
                  className="px-3 h-full text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={product.stock_quantity <= 0}
                className="flex-1 h-11 bg-neutral-950 text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-neutral-800 transition-colors disabled:bg-neutral-300 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stock_quantity > 0 ? "Add to Bag" : "Out of Stock"}
              </button>
            </div>

            <Link
              to={`/products/${product.slug}`}
              onClick={onClose}
              className="w-full py-2 text-center text-xs uppercase tracking-[0.16em] text-neutral-700 hover:text-neutral-950 inline-flex items-center justify-center gap-1.5"
            >
              View Full Product Details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
