
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Package,
  RefreshCw,
  Pencil,
  Trash2,
  SlidersHorizontal,
  X,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "react-toastify";

import { getProducts, deleteProduct } from "../api/products";
import { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Pagination from "../components/Pagination";
import { TableSkeleton } from "../components/Skeleton";
import ConfirmModal from "../components/ConfirmModal";

const formatPrice = (price) => {
  const value = Number(price);

  if (!Number.isFinite(value)) return "-";

  return new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(value);
};

export default function Products() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("");

  const [showFilters, setShowFilters] = useState(false);

  // Delete confirmation modal states
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      setError("");

      // Non-admin users can open the page, but get no data.
      if (!isAdmin) {
        setProducts([]);
        setTotalPages(1);
        setTotalProducts(0);
        setLoading(false);
        return;
      }

      setLoading(true);

      const params = {
        page: currentPage,
        limit: 10,
      };

      if (search.trim()) params.search = search.trim();
      if (category.trim()) params.category = category.trim();
      if (brand.trim()) params.brand = brand.trim();
      if (minPrice !== "") params.minPrice = minPrice;
      if (maxPrice !== "") params.maxPrice = maxPrice;
      if (sort) params.sort = sort;

      const response = await getProducts(params);

      setProducts(
        Array.isArray(response?.products) ? response.products : []
      );

      setCurrentPage(Number(response?.currentPage) || currentPage);
      setTotalPages(Number(response?.totalPages) || 1);
      setTotalProducts(Number(response?.totalProducts) || 0);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Could not load products. Please try again.";

      setError(message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, currentPage, search, category, brand, minPrice, maxPrice, sort]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchProducts();
    }, 350);

    return () => clearTimeout(timeout);
  }, [fetchProducts]);

  // Open confirmation modal
  const handleDelete = (product) => {
    setSelectedProduct(product);
  };

  // Delete product after confirmation
  const confirmDelete = async () => {
    if (!selectedProduct || deleting) return;

    try {
      setDeleting(true);

      await deleteProduct(selectedProduct._id);

      toast.success("Product deleted successfully.");

      setSelectedProduct(null);

      if (products.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        await fetchProducts();
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  // Close confirmation modal
  const cancelDelete = () => {
    if (deleting) return;

    setSelectedProduct(null);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setBrand("");
    setMinPrice("");
    setMaxPrice("");
    setSort("");
    setCurrentPage(1);
  };

  const hasFilters =
    search || category || brand || minPrice || maxPrice || sort;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Package size={16} />
            <span>Store Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Products
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your products, inventory, and product information.
          </p>
        </div>

        <Link
          to="/dashboard/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 hover:shadow-indigo-600/30"
        >
          <Plus size={18} />
          Add New Product
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Products
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {totalProducts}
              </p>
            </div>

            <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Package size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Current Page
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {currentPage}
                <span className="ml-2 text-base font-medium text-slate-400">
                  / {totalPages}
                </span>
              </p>
            </div>

            <div className="grid h-12 w-12 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <SlidersHorizontal size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search products by name, description, or brand..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition ${
              showFilters || hasFilters
                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal size={18} />
            Filters
            {hasFilters && (
              <span className="h-2 w-2 rounded-full bg-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={fetchProducts}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {showFilters && (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 xl:grid-cols-5">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </label>
              <input
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Enter category"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Brand
              </label>
              <input
                value={brand}
                onChange={(event) => {
                  setBrand(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Enter brand"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Minimum Price
              </label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(event) => {
                  setMinPrice(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Min price"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Maximum Price
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Max price"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sort By
              </label>
              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              >
                <option value="">Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            {hasFilters && (
              <div className="sm:col-span-2 xl:col-span-5">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 transition hover:text-rose-700"
                >
                  <X size={16} />
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">All Products</h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {products.length} products on this page
            </p>
          </div>

          <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {totalProducts} Total
          </span>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : error ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <AlertCircle size={36} className="mb-3 text-rose-500" />
            <h3 className="font-bold text-slate-800">
              Could not load products
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={fetchProducts}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <Package size={30} />
            </div>
            <h3 className="font-bold text-slate-800">No products found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4 font-semibold">Product</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Brand</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Stock</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {products.map((product) => {
                  const imageUrl =
                    product.images?.[0]?.url || product.image || "";

                  return (
                    <tr
                      key={product._id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product.name || "Product"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon
                                size={20}
                                className="text-slate-400"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate text-sm font-semibold text-slate-800">
                              {product.name || "Unnamed Product"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              ID: {product._id?.slice(-8) || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                          {product.category || "-"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {product.brand || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="text-sm font-bold text-slate-800">
                          {formatPrice(product.price)}
                        </div>
                        {product.discountPrice != null && (
                          <p className="mt-1 text-xs text-emerald-600">
                            Discount: {formatPrice(product.discountPrice)}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            Number(product.stock) > 10
                              ? "bg-emerald-50 text-emerald-700"
                              : Number(product.stock) > 0
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {product.stock ?? 0} in stock
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/dashboard/products/${product._id}/edit`}
                            title="Edit product"
                            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil size={16} />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            title="Delete product"
                            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(selectedProduct)}
        title="Delete Product"
        message={
          selectedProduct
            ? `Are you sure you want to delete "${selectedProduct.name}"? This action cannot be undone.`
            : "Are you sure you want to delete this product?"
        }
        confirmText="Delete Product"
        cancelText="Keep Product"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        loading={deleting}
      />
    </div>
  );
}
