
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import ProductForm from "../components/ProductForm";
import { createProduct } from "../api/products";
import { getErrorMessage } from "../api/axios";

export default function AddProduct() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (formData) => {
    try {
      setSubmitting(true);

      await createProduct(formData);

      toast.success("Product created successfully.");
      navigate("/dashboard/products");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProductForm
      onSubmit={handleCreate}
      submitting={submitting}
    />
  );
}
