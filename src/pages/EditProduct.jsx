
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft } from "lucide-react";

import ProductForm from "../components/ProductForm";
import { FormSkeleton } from "../components/Skeleton";
import { ADMIN_ONLY_MESSAGE, getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
  getProductById,
  updateProduct,
} from "../api/products";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      // Non-admin users get no product data.
      if (!isAdmin) {
        setError(ADMIN_ONLY_MESSAGE);
        setLoading(false);
        return;
      }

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
  }, [id, isAdmin]);

  const handleUpdate = async (formData) => {
    try {
      setSubmitting(true);

      await updateProduct(id, formData);

      toast.success("Product updated successfully.");
      navigate("/dashboard/products");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <FormSkeleton />;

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

