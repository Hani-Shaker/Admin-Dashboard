
import { useEffect, useState } from "react";
import {
  ImagePlus,
  X,
  Package,
  Save,
  ArrowLeft,
  Tag,
  DollarSign,
  Boxes,
  FileText,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const MAX_IMAGES = 5;

const emptyForm = {
  name: "",
  shortDescription: "",
  description: "",
  price: "",
  discountPrice: "",
  stock: "",
  sku: "",
  category: "",
  subcategory: "",
  brand: "",
  tags: "",
  featured: false,
  isActive: true,
};

// Field component is outside ProductForm to prevent losing input focus.
function Field({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
  value,
  error,
  onChange,
}) {
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  return (
    <div>
      <label
        className="mb-2 block text-sm font-semibold text-slate-700"
        htmlFor={name}
      >
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={type === "number" ? "0" : undefined}
        step={name === "stock" ? "1" : "any"}
        className={`${inputClass} ${
          error ? "border-rose-400 focus:border-rose-500" : ""
        }`}
      />

      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ProductForm({
  initialData = null,
  onSubmit,
  isEdit = false,
  submitting = false,
}) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...(initialData || {}),
    price: initialData?.price ?? "",
    discountPrice: initialData?.discountPrice ?? "",
    stock: initialData?.stock ?? "",
    tags: Array.isArray(initialData?.tags)
      ? initialData.tags.join(", ")
      : initialData?.tags || "",
  }));

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingImages, setExistingImages] = useState(
    initialData?.images || []
  );
  const [deletedImages, setDeletedImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState("");
  const [previews, setPreviews] = useState([]);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  const sectionClass =
    "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  // Create and clean up image preview URLs.
  useEffect(() => {
    const urls = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  // Handle image selection.
  const handleImages = (event) => {
    const files = Array.from(event.target.files || []);
    const totalImages = existingImages.length + selectedFiles.length;

    setImageError("");

    if (totalImages + files.length > MAX_IMAGES) {
      setImageError("You can upload a maximum of 5 images.");
      event.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) => !file.type.startsWith("image/")
    );

    if (invalidFile) {
      setImageError("Please select valid image files only.");
      event.target.value = "";
      return;
    }

    setSelectedFiles((previous) => [...previous, ...files]);
    event.target.value = "";
  };

  // Remove a newly selected image.
  const removeNewImage = (index) => {
    setSelectedFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Mark an existing image for deletion.
  const removeExistingImage = (image) => {
    setExistingImages((previous) =>
      previous.filter((item) => item.public_id !== image.public_id)
    );

    setDeletedImages((previous) =>
      previous.includes(image.public_id)
        ? previous
        : [...previous, image.public_id]
    );
  };

  // Validate all form fields.
  const validate = () => {
    const newErrors = {};

    const price = Number(form.price);
    const discountPrice = Number(form.discountPrice);
    const stock = Number(form.stock);

    if (!form.name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (!form.shortDescription.trim()) {
      newErrors.shortDescription = "Short description is required.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (
      form.price === "" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      newErrors.price = "Enter a valid price greater than zero.";
    }

    if (
      form.discountPrice !== "" &&
      (
        !Number.isFinite(discountPrice) ||
        discountPrice <= 0 ||
        discountPrice >= price
      )
    ) {
      newErrors.discountPrice =
        "Discount price must be greater than zero and lower than the original price.";
    }

    if (
      form.stock === "" ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      newErrors.stock = "Enter a valid stock quantity.";
    } else if (!Number.isInteger(stock)) {
      newErrors.stock = "Stock must be a whole number.";
    }

    if (!form.category.trim()) {
      newErrors.category = "Category is required.";
    }

    const hasImages =
      existingImages.length + selectedFiles.length > 0;

    if (!hasImages) {
      setImageError("Please upload at least one product image.");
    } else {
      setImageError("");
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0 && hasImages;
  };

  // Build and submit multipart/form-data.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!validate()) {
      toast.error("Please fix the highlighted fields before saving.");

      // Scroll to the first visible error (a field or the images section).
      setTimeout(() => {
        document
          .querySelector("p.text-rose-600")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);

      return;
    }

    const formData = new FormData();

    formData.append("name", form.name.trim());
    formData.append(
      "shortDescription",
      form.shortDescription.trim()
    );
    formData.append("description", form.description.trim());
    formData.append("price", String(form.price));
    formData.append("stock", String(form.stock));
    formData.append("category", form.category.trim());

    // On edit, send an empty value too if the discount was cleared.
    if (isEdit || form.discountPrice !== "") {
      formData.append("discountPrice", form.discountPrice);
    }

    if (form.sku.trim()) {
      formData.append("sku", form.sku.trim());
    }

    if (form.subcategory.trim()) {
      formData.append("subcategory", form.subcategory.trim());
    }

    if (form.brand.trim()) {
      formData.append("brand", form.brand.trim());
    }

    const tagsArray = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (tagsArray.length > 0) {
      formData.append("tags", JSON.stringify(tagsArray));
    }

    formData.append("featured", String(form.featured));
    formData.append("isActive", String(form.isActive));

    selectedFiles.forEach((file) => {
      formData.append("images", file);
    });

    if (isEdit && deletedImages.length > 0) {
      formData.append(
        "deletedImages",
        JSON.stringify(deletedImages)
      );
    }

    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Package size={17} />
            Product Management
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {isEdit
              ? "Update your product information and images."
              : "Create a new product for your online store."}
          </p>
        </div>

        <Link
          to="/dashboard/products"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>
      </div>

      {/* Basic Information */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText size={20} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Basic Information
            </h2>
            <p className="text-xs text-slate-500">
              Product name and descriptions
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <Field
            label="Product Name"
            name="name"
            placeholder="e.g. Wireless Headphones"
            required
            value={form.name}
            error={errors.name}
            onChange={updateField}
          />

          <Field
            label="Short Description"
            name="shortDescription"
            placeholder="A short summary of your product"
            required
            value={form.shortDescription}
            error={errors.shortDescription}
            onChange={updateField}
          />

          <div>
            <label className={labelClass} htmlFor="description">
              Full Description <span className="text-rose-500">*</span>
            </label>

            <textarea
              id="description"
              name="description"
              rows={5}
              value={form.description}
              onChange={updateField}
              placeholder="Describe your product in detail..."
              className={`${inputClass} resize-y ${
                errors.description ? "border-rose-400" : ""
              }`}
            />

            {errors.description && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Pricing and Inventory */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
            <DollarSign size={20} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Pricing & Inventory
            </h2>
            <p className="text-xs text-slate-500">
              Set your prices and stock quantity
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Price (EGP)"
            name="price"
            type="number"
            placeholder="0.00"
            required
            value={form.price}
            error={errors.price}
            onChange={updateField}
          />

          <Field
            label="Discount Price (EGP)"
            name="discountPrice"
            type="number"
            placeholder="Optional"
            value={form.discountPrice}
            error={errors.discountPrice}
            onChange={updateField}
          />

          <Field
            label="Stock Quantity"
            name="stock"
            type="number"
            placeholder="0"
            required
            value={form.stock}
            error={errors.stock}
            onChange={updateField}
          />

          <Field
            label="SKU"
            name="sku"
            placeholder="e.g. PROD-001"
            value={form.sku}
            error={errors.sku}
            onChange={updateField}
          />
        </div>
      </section>

      {/* Categories */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600">
            <Tag size={20} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Classification
            </h2>
            <p className="text-xs text-slate-500">
              Organize your product
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Category"
            name="category"
            placeholder="e.g. Electronics"
            required
            value={form.category}
            error={errors.category}
            onChange={updateField}
          />

          <Field
            label="Subcategory"
            name="subcategory"
            placeholder="e.g. Audio"
            value={form.subcategory}
            error={errors.subcategory}
            onChange={updateField}
          />

          <Field
            label="Brand"
            name="brand"
            placeholder="e.g. Sony"
            value={form.brand}
            error={errors.brand}
            onChange={updateField}
          />

          <Field
            label="Tags"
            name="tags"
            placeholder="wireless, audio, bluetooth"
            value={form.tags}
            error={errors.tags}
            onChange={updateField}
          />
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Separate tags with commas.
        </p>
      </section>

      {/* Product Images */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
            <ImagePlus size={20} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Product Images
            </h2>
            <p className="text-xs text-slate-500">
              Upload up to 5 images
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {existingImages.map((image) => (
            <div
              key={image.public_id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <img
                src={image.url}
                alt="Existing product"
                className="h-full w-full object-cover"
              />

              <button
                type="button"
                onClick={() => removeExistingImage(image)}
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-rose-600 text-white opacity-100 shadow transition hover:bg-rose-700 sm:opacity-0 sm:group-hover:opacity-100"
                title="Remove existing image"
              >
                <X size={16} />
              </button>
            </div>
          ))}

          {previews.map((preview, index) => (
            <div
              key={`${preview}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
            >
              <img
                src={preview}
                alt={`New product preview ${index + 1}`}
                className="h-full w-full object-cover"
              />

              <button
                type="button"
                onClick={() => removeNewImage(index)}
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-rose-600 text-white shadow transition hover:bg-rose-700"
                title="Remove image"
              >
                <X size={16} />
              </button>
            </div>
          ))}

          {existingImages.length + selectedFiles.length < MAX_IMAGES && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600">
              <ImagePlus size={28} />
              <span className="mt-2 text-xs font-semibold">
                Add Images
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImages}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>PNG, JPG, JPEG and other image formats</span>
          <span>
            {existingImages.length + selectedFiles.length}/{MAX_IMAGES}
          </span>
        </div>

        {imageError && (
          <p className="mt-3 text-sm font-medium text-rose-600">
            {imageError}
          </p>
        )}
      </section>

      {/* Visibility */}
      <section className={sectionClass}>
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-cyan-600">
            <Boxes size={20} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Product Settings
            </h2>
            <p className="text-xs text-slate-500">
              Control product visibility and promotion
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Featured Product
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Highlight this product
              </p>
            </div>

            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={updateField}
              className="h-5 w-5 accent-indigo-600"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Active Product
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Make product available
              </p>
            </div>

            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={updateField}
              className="h-5 w-5 accent-indigo-600"
            />
          </label>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Link
          to="/dashboard/products"
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={18} />
          {submitting
            ? "Saving..."
            : isEdit
              ? "Save Changes"
              : "Create Product"}
        </button>
      </div>
    </form>
  );
}
