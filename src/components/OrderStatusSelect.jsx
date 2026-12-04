import { useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import { toast } from "react-toastify";

const STATUSES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-sky-50 text-sky-700 border-sky-200",
  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function OrderStatusSelect({ order, onStatusUpdated }) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    if (newStatus === order.status) return;

    const isConfirmed = window.confirm(
      `Are you sure you want to change the status to "${newStatus}"?`,
    );
    if (!isConfirmed) return;

    setIsUpdating(true);
    try {
      await api.patch(`/orders/admin/${order._id}/status`, {
        status: newStatus,
      });
      toast.success(`Order status updated to ${newStatus}`);
      if (onStatusUpdated) onStatusUpdated(order._id, newStatus);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <select
      value={order.status}
      onChange={handleStatusChange}
      disabled={isUpdating}
      className={`rounded-full px-3 py-1 text-xs font-semibold border outline-none cursor-pointer transition-colors ${STATUSES[order.status] || "bg-slate-50"} ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <option value="pending">Pending</option>
      <option value="confirmed">Confirmed</option>
      <option value="processing">Processing</option>
      <option value="shipped">Shipped</option>
      <option value="delivered">Delivered</option>
      <option value="cancelled">Cancelled</option>
    </select>
  );
}
