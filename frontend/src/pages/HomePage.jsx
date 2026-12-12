import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Truck, RotateCcw, Sparkles } from "lucide-react";
import { api, FALLBACK_PRODUCT_IMAGE, INLINE_SVG_FALLBACK, resolveImageUrl } from "../services/api";
import { useToast } from "../context/ToastContext";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/LoadingSkeleton";

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      setLoading(true);
      try {
        const [cats, featRes, newRes, bestRes] = await Promise.all([
          api.getCategories(),
          api.getProducts({ featured: true, limit: 4, sort_by: "popular" }),
          api.getProducts({ new_arrival: true, limit: 4, sort_by: "newest" }),
          api.getProducts({ best_seller: true, limit: 4, sort_by: "popular" }),
        ]);
        if (!active) return;
        setCategories(cats || []);
        setFeatured(featRes.items || []);
        setNewArrivals(newRes.items || []);
        setBestSellers(bestRes.items || []);
      } catch (err) {
        console.error("Failed to load home data:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail.trim());
      showToast(res.message || "Subscribed to VELORA.");
      setNewsletterEmail("");
    } catch (err) {
      showToast(err.message || "Please enter a valid email address.", "error");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* 1. Editorial Hero Banner */}
      <section className="relative w-full h-[540px] sm:h-[620px] lg:h-[680px] overflow-hidden bg-velora-stone">
        <img
          src="/images/hero-editorial.jpg"
          alt="VELORA Autumn Winter Collection"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/75 via-neutral-950/35 to-transparent" />

        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
          <div className="max-w-xl text-white animate-fade-up">
            <span className="inline-block text-[11px] uppercase tracking-[0.26em] text-amber-200/90 mb-4 font-medium">
              Atelier Collection &middot; 2026
            </span>
            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-normal leading-[1.03] tracking-tight">
              Quiet Luxury,
              <br />
              Tailored for Today.
            </h1>
            <p className="mt-5 text-sm sm:text-base text-neutral-200 leading-relaxed max-w-md font-light">
              Discover architectural wool outerwear, Grade-A Mongolian cashmere, and hand-burnished Tuscan leather crafted to endure beyond seasons.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="bg-white text-neutral-950 px-8 py-3.5 text-xs uppercase tracking-[0.22em] font-semibold hover:bg-velora-sand transition-colors inline-flex items-center gap-2.5"
              >
                Shop Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products?new_arrival=true"
                className="border border-white/70 text-white px-7 py-3.5 text-xs uppercase tracking-[0.22em] font-medium hover:bg-white/10 transition-colors"
              >
                New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Pillars Strip */}
      <section className="border-b border-neutral-200 bg-velora-stone/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-velora-accent shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-semibold text-neutral-950">Complimentary Shipping</p>
              <p className="text-xs text-neutral-500">On all orders over $250</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-velora-accent shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-semibold text-neutral-950">Noble Materials</p>
              <p className="text-xs text-neutral-500">Italian wool &amp; pure cashmere</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-velora-accent shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-semibold text-neutral-950">30-Day Returns</p>
              <p className="text-xs text-neutral-500">Effortless doorstep pickup</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-velora-accent shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-semibold text-neutral-950">Secure Checkout</p>
              <p className="text-xs text-neutral-500">Encrypted order protection</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shopping Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">Curated Departments</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-neutral-950 mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="text-xs uppercase tracking-[0.18em] text-neutral-900 hover:text-velora-accent transition-colors inline-flex items-center gap-1.5 pb-1 border-b border-neutral-900 hover:border-velora-accent"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-velora-stone block"
            >
              <img
                src={resolveImageUrl(cat.image_url)}
                alt={cat.name}
                loading="lazy"
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  } else {
                    e.currentTarget.src = INLINE_SVG_FALLBACK;
                  }
                }}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/75 via-neutral-950/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-sm font-medium tracking-wide">{cat.name}</p>
                <p className="text-[11px] text-neutral-300 mt-0.5 tabular-nums">
                  {cat.product_count} {cat.product_count === 1 ? "piece" : "pieces"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="bg-velora-stone/50 py-16 sm:py-20 border-y border-neutral-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">Editor&apos;s Selection</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-neutral-950 mt-1">
                Featured Pieces
              </h2>
            </div>
            <Link
              to="/products?featured=true"
              className="text-xs uppercase tracking-[0.18em] text-neutral-900 hover:text-velora-accent transition-colors inline-flex items-center gap-1.5"
            >
              Explore Featured <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Promotional Editorial Split Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Link
            to="/products?category=mens-fashion"
            className="group relative h-[380px] sm:h-[440px] overflow-hidden bg-velora-stone block"
          >
            <img
              src="/images/promo-outerwear.jpg"
              alt="The Tailored Edit"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/75 via-neutral-950/20 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <span className="text-[11px] uppercase tracking-[0.22em] text-amber-200">Winter Tailoring</span>
              <h3 className="font-editorial text-3xl sm:text-4xl mt-1">Men&apos;s &amp; Outerwear Edit</h3>
              <p className="text-xs sm:text-sm text-neutral-200 mt-2 max-w-sm">
                Double-faced Italian coats, tailored shirting, and structured suiting.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] border-b border-white pb-1">
                Shop Men&apos;s &amp; Outerwear <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/products?category=leather-goods"
            className="group relative h-[380px] sm:h-[440px] overflow-hidden bg-velora-stone block"
          >
            <img
              src="/images/promo-accessories.jpg"
              alt="Leather & Silk Accessories"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/75 via-neutral-950/20 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <span className="text-[11px] uppercase tracking-[0.22em] text-amber-200">Artisanal Craft</span>
              <h3 className="font-editorial text-3xl sm:text-4xl mt-1">Leather, Silk &amp; Eyewear</h3>
              <p className="text-xs sm:text-sm text-neutral-200 mt-2 max-w-sm">
                Tactile Tuscan calfskin satchels, Lake Como silk, and Japanese acetate.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] border-b border-white pb-1">
                Shop Accessories <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">Just Landed</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-neutral-950 mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/products?new_arrival=true"
            className="text-xs uppercase tracking-[0.18em] text-neutral-900 hover:text-velora-accent transition-colors inline-flex items-center gap-1.5"
          >
            See All New <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Best Sellers */}
      <section className="bg-velora-stone/50 py-16 sm:py-20 border-t border-neutral-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">Client Favorites</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-neutral-950 mt-1">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/products?best_seller=true"
              className="text-xs uppercase tracking-[0.18em] text-neutral-900 hover:text-velora-accent transition-colors inline-flex items-center gap-1.5"
            >
              Shop Best Sellers <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Newsletter Subscription */}
      <section className="bg-white py-20 border-t border-neutral-200">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.24em] text-velora-accent font-semibold">
            Private Client List
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl text-neutral-950 mt-2">
            Receive Early Access &amp; Editorial Notes
          </h2>
          <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
            Subscribe for private capsule previews, restock alerts, and complimentary express delivery on your first order.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:border-neutral-950 transition-colors"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="bg-neutral-950 text-white px-7 py-3 text-xs uppercase tracking-[0.2em] font-medium hover:bg-neutral-800 transition-colors disabled:opacity-60 shrink-0"
            >
              {subscribing ? "Joining..." : "Subscribe"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
