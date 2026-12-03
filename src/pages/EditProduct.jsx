
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, RefreshCw } from "lucide-react";

import ProductForm from "../components/ProductForm";
import {
  getProductById,
  updateProduct,
} from "../api/products";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProductById(id);

        const productData =
          response?.product || response?.data?.product;

        if (!productData) {
          throw new Error("Product data was not found.");
        }

        setProduct(productData);
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Could not load product details.";

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleUpdate = async (formData) => {
    try {
      setSubmitting(true);

      await updateProduct(id, formData);

      toast.success("Product updated successfully.");
      navigate("/dashboard/products");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "Could not update product. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <RefreshCw size={20} className="animate-spin text-indigo-600" />
          Loading product details...
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Could not load product
        </h2>

        <p className="mt-2 text-sm text-rose-600">
          {error || "Product was not found."}
        </p>

        <Link
          to="/dashboard/products"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <ProductForm
      key={product._id || id}
      initialData={product}
      onSubmit={handleUpdate}
      isEdit
      submitting={submitting}
    />
  );
}

