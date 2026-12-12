import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, AlertCircle, RotateCw } from "lucide-react";
import { api } from "../services/api";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/LoadingSkeleton";

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const minPrice = searchParams.get("min_price") || "";
  const maxPrice = searchParams.get("max_price") || "";
  const sortBy = searchParams.get("sort_by") || "popular";
  const featured = searchParams.get("featured") || "";
  const newArrival = searchParams.get("new_arrival") || "";
  const bestSeller = searchParams.get("best_seller") || "";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    setSearchInput(search);
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [search, minPrice, maxPrice]);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getProducts({
        search: search || undefined,
        category: category || undefined,
        min_price: minPrice || undefined,
        max_price: maxPrice || undefined,
        sort_by: sortBy,
        featured: featured === "true" ? "true" : undefined,
        new_arrival: newArrival === "true" ? "true" : undefined,
        best_seller: bestSeller === "true" ? "true" : undefined,
        page,
        limit: 48,
      });
      setProducts(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.total_pages || 1);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError(err.message || "Unable to connect to catalog service.");
      setProducts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, sortBy, featured, newArrival, bestSeller, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (!("page" in updates)) {
      next.delete("page");
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter({ search: searchInput.trim() });
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    updateFilter({ min_price: minInput.trim(), max_price: maxInput.trim() });
  };

  const hasActiveFilters = Boolean(
    search || category || minPrice || maxPrice || featured || newArrival || bestSeller
  );

  const FilterPanel = () => (
    <div className="space-y-8">
      {/* Categories */}
      <div>
        <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-neutral-950 mb-4">
          Category
        </h3>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => updateFilter({ category: "" })}
            className={`text-left text-sm py-1 transition-colors ${
              !category ? "font-semibold text-neutral-950" : "text-neutral-600 hover:text-neutral-950"
            }`}
          >
            All Departments
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilter({ category: cat.slug })}
              className={`text-left text-sm py-1 flex items-center justify-between transition-colors ${
                category === cat.slug
                  ? "font-semibold text-neutral-950"
                  : "text-neutral-600 hover:text-neutral-950"
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs text-neutral-400 tabular-nums">{cat.product_count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Collections / Flags */}
      <div className="pt-6 border-t border-neutral-200">
        <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-neutral-950 mb-4">
          Curations
        </h3>
        <div className="flex flex-col gap-2.5">
          <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={featured === "true"}
              onChange={(e) => updateFilter({ featured: e.target.checked ? "true" : "" })}
              className="accent-neutral-950 w-4 h-4"
            />
            Featured Pieces
          </label>
          <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={newArrival === "true"}
              onChange={(e) => updateFilter({ new_arrival: e.target.checked ? "true" : "" })}
              className="accent-neutral-950 w-4 h-4"
            />
            New Arrivals
          </label>
          <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={bestSeller === "true"}
              onChange={(e) => updateFilter({ best_seller: e.target.checked ? "true" : "" })}
              className="accent-neutral-950 w-4 h-4"
            />
            Best Sellers
          </label>
        </div>
      </div>

      {/* Price Filter */}
      <div className="pt-6 border-t border-neutral-200">
        <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-neutral-950 mb-4">
          Price Range ($)
        </h3>
        <form onSubmit={handlePriceApply} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              className="border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:border-neutral-950"
            />
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              className="border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:border-neutral-950"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-neutral-950 text-white text-xs uppercase tracking-[0.18em] hover:bg-neutral-800 transition-colors"
          >
            Apply Price
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { label: "Under $150", min: "", max: "150" },
            { label: "$150 - $350", min: "150", max: "350" },
            { label: "$350+", min: "350", max: "" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => updateFilter({ min_price: preset.min, max_price: preset.max })}
              className="text-[11px] border border-neutral-300 px-2.5 py-1 text-neutral-700 hover:border-neutral-950 hover:text-neutral-950 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full py-2.5 border border-neutral-300 text-xs uppercase tracking-[0.18em] text-neutral-700 hover:border-neutral-950 hover:text-neutral-950 transition-colors"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Page Header */}
      <div className="border-b border-neutral-200 pb-8 mb-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">
          VELORA Catalog
        </p>
        <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-editorial text-4xl sm:text-5xl text-neutral-950">
              {category
                ? categories.find((c) => c.slug === category)?.name || "Collection"
                : newArrival === "true"
                ? "New Arrivals"
                : bestSeller === "true"
                ? "Best Sellers"
                : featured === "true"
                ? "Featured Pieces"
                : "All Pieces"}
            </h1>
            <p className="text-sm text-neutral-500 mt-1 tabular-nums">
              Showing {products.length} of {total} curated items
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products..."
                className="w-full border border-neutral-300 pl-10 pr-16 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    updateFilter({ search: "" });
                  }}
                  className="absolute right-12 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-0 top-0 bottom-0 px-3 bg-neutral-950 text-white text-[11px] uppercase tracking-wider"
              >
                Go
              </button>
            </form>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 border border-neutral-300 px-4 py-2.5 text-xs uppercase tracking-[0.16em]"
              >
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </button>

              <select
                value={sortBy}
                onChange={(e) => updateFilter({ sort_by: e.target.value })}
                aria-label="Sort products"
                className="border border-neutral-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:border-neutral-950"
              >
                <option value="popular">Sort: Most Popular</option>
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Sort: Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Pills */}
        {hasActiveFilters && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {category && (
              <button
                type="button"
                onClick={() => updateFilter({ category: "" })}
                className="inline-flex items-center gap-1.5 text-xs bg-velora-stone border border-neutral-300 px-3 py-1 text-neutral-800 hover:border-neutral-950"
              >
                Category: {categories.find((c) => c.slug === category)?.name || category}
                <X className="w-3 h-3" />
              </button>
            )}
            {featured === "true" && (
              <button
                type="button"
                onClick={() => updateFilter({ featured: "" })}
                className="inline-flex items-center gap-1.5 text-xs bg-velora-stone border border-neutral-300 px-3 py-1 text-neutral-800 hover:border-neutral-950"
              >
                Featured Pieces <X className="w-3 h-3" />
              </button>
            )}
            {newArrival === "true" && (
              <button
                type="button"
                onClick={() => updateFilter({ new_arrival: "" })}
                className="inline-flex items-center gap-1.5 text-xs bg-velora-stone border border-neutral-300 px-3 py-1 text-neutral-800 hover:border-neutral-950"
              >
                New Arrivals <X className="w-3 h-3" />
              </button>
            )}
            {bestSeller === "true" && (
              <button
                type="button"
                onClick={() => updateFilter({ best_seller: "" })}
                className="inline-flex items-center gap-1.5 text-xs bg-velora-stone border border-neutral-300 px-3 py-1 text-neutral-800 hover:border-neutral-950"
              >
                Best Sellers <X className="w-3 h-3" />
              </button>
            )}
            {(minPrice || maxPrice) && (
              <button
                type="button"
                onClick={() => updateFilter({ min_price: "", max_price: "" })}
                className="inline-flex items-center gap-1.5 text-xs bg-velora-stone border border-neutral-300 px-3 py-1 text-neutral-800 hover:border-neutral-950"
              >
                Price: ${minPrice || "0"} - ${maxPrice || "Any"} <X className="w-3 h-3" />
              </button>
            )}
            {search && (
              <button
                type="button"
                onClick={() => updateFilter({ search: "" })}
                className="inline-flex items-center gap-1.5 text-xs bg-velora-stone border border-neutral-300 px-3 py-1 text-neutral-800 hover:border-neutral-950"
              >
                Search: &ldquo;{search}&rdquo; <X className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-velora-accent hover:underline ml-2"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Main Content Layout */}
      <div className="flex gap-8 lg:gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-56 shrink-0">
          <FilterPanel />
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <div className="py-16 text-center bg-red-50/70 border border-red-200 px-6">
              <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
              <p className="font-editorial text-2xl text-neutral-950">Could not load products</p>
              <p className="text-sm text-neutral-600 mt-1">{error}</p>
              <button
                type="button"
                onClick={loadProducts}
                className="mt-6 inline-flex items-center gap-2 bg-neutral-950 text-white px-7 py-3 text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center bg-velora-stone/60 border border-neutral-200 px-6">
              <p className="font-editorial text-2xl text-neutral-950">No pieces match your selection</p>
              <p className="text-sm text-neutral-500 mt-2">
                Try adjusting your price range, search term, or category filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 bg-neutral-950 text-white px-7 py-3 text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors"
              >
                View All Products
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-14 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateFilter({ page: page - 1 })}
                    className="px-4 py-2 border border-neutral-300 text-xs uppercase tracking-wider disabled:opacity-40 hover:border-neutral-950"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => updateFilter({ page: p })}
                      className={`w-9 h-9 text-xs tabular-nums border ${
                        p === page
                          ? "bg-neutral-950 text-white border-neutral-950"
                          : "border-neutral-300 text-neutral-700 hover:border-neutral-950"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => updateFilter({ page: page + 1 })}
                    className="px-4 py-2 border border-neutral-300 text-xs uppercase tracking-wider disabled:opacity-40 hover:border-neutral-950"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden flex">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full p-6 overflow-y-auto z-10">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-neutral-200">
              <h2 className="font-editorial text-2xl">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-neutral-500 hover:text-neutral-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}
    </div>
  );
}
