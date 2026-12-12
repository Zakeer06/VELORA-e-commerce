import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Star, Minus, Plus, ShoppingBag, Check, Truck, ShieldCheck, ArrowLeft } from "lucide-react";
import { api, FALLBACK_PRODUCT_IMAGE, INLINE_SVG_FALLBACK, resolveImageUrl } from "../services/api";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeImage, setActiveImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      setLoading(true);
      setError("");
      try {
        const res = await api.getProductDetail(slug);
        if (!active) return;
        const p = res.product;
        setProduct(p);
        setRelated(res.related_products || []);
        setActiveImage(resolveImageUrl(p.image_url));
        setSelectedSize(Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes[0] : "");
        setSelectedColor(
          Array.isArray(p.colors) && p.colors.length > 0 ? p.colors[0].name || p.colors[0] : ""
        );
        setQuantity(1);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Product not found");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetail();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] bg-velora-stone" />
          <div className="space-y-4 py-6">
            <div className="h-4 bg-neutral-200 w-1/4" />
            <div className="h-10 bg-neutral-200 w-3/4" />
            <div className="h-6 bg-neutral-200 w-1/3" />
            <div className="h-24 bg-neutral-200 w-full mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-editorial text-3xl text-neutral-950">Piece Not Found</h1>
        <p className="text-sm text-neutral-500 mt-2">{error || "This item may no longer be available."}</p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 bg-neutral-950 text-white px-7 py-3 text-xs uppercase tracking-[0.2em]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>
      </div>
    );
  }

  const gallery = Array.from(
    new Set(
      [product.image_url, ...(Array.isArray(product.gallery_images) ? product.gallery_images : [])]
        .filter(Boolean)
        .map(resolveImageUrl)
    )
  );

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
  };

  const handleBuyNow = async () => {
    await addToCart(
      product,
      { quantity, selected_size: selectedSize, selected_color: selectedColor },
      false
    );
    navigate("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-neutral-500 mb-8">
        <Link to="/" className="hover:text-neutral-950">
          Home
        </Link>
        <span>/</span>
        <Link to={`/products?category=${product.category_slug || ""}`} className="hover:text-neutral-950">
          {product.category_name || "Collection"}
        </Link>
        <span>/</span>
        <span className="text-neutral-950 truncate">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Images */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {gallery.length > 1 && (
            <div className="flex sm:flex-col gap-3 sm:w-20 shrink-0 overflow-x-auto">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-16 sm:w-full aspect-[3/4] overflow-hidden border transition-all shrink-0 ${
                    activeImage === img ? "border-neutral-950 opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    onError={(e) => {
                      if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 aspect-[3/4] bg-velora-stone overflow-hidden">
            <img
              src={activeImage || resolveImageUrl(product.image_url)}
              alt={product.name}
              onError={(e) => {
                if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                } else {
                  e.currentTarget.src = INLINE_SVG_FALLBACK;
                }
              }}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {/* Right: Info & Selectors */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs uppercase tracking-[0.2em] text-velora-accent font-semibold">
              {product.category_name}
            </span>
            <span className="text-xs text-neutral-400 tracking-wider">SKU: {product.sku}</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl text-neutral-950 mt-2 leading-tight">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2 text-xs text-neutral-600">
            <div className="flex items-center gap-0.5 text-velora-accent">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.round(Number(product.rating)) ? "fill-velora-accent" : "text-neutral-300"
                  }`}
                />
              ))}
            </div>
            <span className="font-medium text-neutral-900 tabular-nums">{Number(product.rating).toFixed(1)}</span>
            <span>({product.review_count} reviews)</span>
          </div>

          {/* Price */}
          <div className="mt-6 flex items-baseline gap-3 tabular-nums">
            {hasDiscount ? (
              <>
                <span className="text-2xl font-semibold text-neutral-950">${discountPrice.toFixed(2)}</span>
                <span className="text-base text-neutral-400 line-through">${price.toFixed(2)}</span>
                <span className="bg-neutral-950 text-white text-[10px] uppercase tracking-[0.16em] px-2.5 py-1">
                  Save {discountPct}%
                </span>
              </>
            ) : (
              <span className="text-2xl font-semibold text-neutral-950">${price.toFixed(2)}</span>
            )}
          </div>

          <p className="mt-5 text-sm text-neutral-600 leading-relaxed">{product.description}</p>

          {/* Color Selection */}
          {Array.isArray(product.colors) && product.colors.length > 0 && (
            <div className="mt-7 pt-6 border-t border-neutral-200">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] mb-3">
                <span className="text-neutral-500">Color</span>
                <span className="font-medium text-neutral-950">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-3">
                {product.colors.map((c, idx) => {
                  const name = c.name || c;
                  const hex = c.hex || "#111111";
                  const active = selectedColor === name;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedColor(name)}
                      title={name}
                      className={`w-8 h-8 rounded-full p-0.5 border transition-all ${
                        active ? "border-neutral-950 scale-110" : "border-neutral-300 hover:border-neutral-500"
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {Array.isArray(product.sizes) && product.sizes.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] mb-3">
                <span className="text-neutral-500">Size</span>
                <span className="font-medium text-neutral-950">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] px-4 py-2.5 text-xs uppercase tracking-wider border transition-colors ${
                        active
                          ? "bg-neutral-950 text-white border-neutral-950 font-semibold"
                          : "bg-white text-neutral-800 border-neutral-300 hover:border-neutral-950"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-neutral-300 h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="px-3.5 h-full text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
                  disabled={quantity >= product.stock_quantity}
                  className="px-3.5 h-full text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={product.stock_quantity <= 0}
                className="flex-1 h-12 bg-neutral-950 text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-neutral-800 transition-colors disabled:bg-neutral-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.stock_quantity > 0 ? "Add to Bag" : "Out of Stock"}
              </button>
            </div>

            {product.stock_quantity > 0 && (
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full h-12 border border-neutral-950 text-neutral-950 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-velora-stone transition-colors"
              >
                Buy Now &mdash; Express Checkout
              </button>
            )}
          </div>

          {/* Stock & Service Guarantees */}
          <div className="mt-6 pt-6 border-t border-neutral-200 space-y-2.5 text-xs text-neutral-600">
            <div className="flex items-center gap-2">
              <Check className={`w-4 h-4 ${product.stock_quantity > 0 ? "text-emerald-700" : "text-red-600"}`} />
              <span>
                {product.stock_quantity > 5
                  ? `In stock and ready to dispatch (${product.stock_quantity} available)`
                  : product.stock_quantity > 0
                  ? `Low stock — only ${product.stock_quantity} remaining`
                  : "Currently out of stock"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-velora-accent" />
              <span>Complimentary express shipping on orders over $250</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-velora-accent" />
              <span>Authenticity &amp; 30-day complimentary returns guaranteed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-16 border-t border-neutral-200">
          <div className="mb-10">
            <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">Complete the Look</p>
            <h2 className="font-editorial text-3xl text-neutral-950 mt-1">You May Also Appreciate</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
