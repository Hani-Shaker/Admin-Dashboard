import { Link } from "react-router-dom";
import { money } from "../utils/format";

const statusStyles = {
  delivered: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-300",
  processing: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  confirmed: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  shipped: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
};

const total = (o) => Number(o.totalPrice ?? o.total ?? o.totalAmount ?? 0);
const dateOf = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";
const label = (s = "") => s.charAt(0).toUpperCase() + s.slice(1);
export default function RecentOrders({ orders = [], limit = 5 }) {
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);

  return (
    <section className="w-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Recent Orders</h2>

        <Link
          to="/dashboard/orders"
          className="text-sm font-medium text-blue-600 transition hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          View All
        </Link>
      </div>

      {recentOrders.length === 0 ? (
        <div className="py-10 text-center text-gray-500 dark:text-slate-400">No orders found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-gray-200 text-sm text-gray-500 dark:border-slate-700 dark:text-slate-400">
                <th className="px-4 py-3 font-medium">Order ID</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.map((order) => {
                const id = order._id || order.id || "";
                return (
                  <tr
                    key={id}
                    className="border-b border-gray-100 transition hover:bg-gray-50 last:border-0 dark:border-slate-700 dark:hover:bg-slate-700/50"
                  >
                    <td className="px-4 py-4 font-mono text-sm font-medium text-gray-800 dark:text-slate-100">
                      #{String(id).slice(-6).toUpperCase()}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-slate-300">
                      {order.user?.username || order.user?.name || "Guest"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600 dark:text-slate-300">
                      {dateOf(order.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-800 dark:text-slate-100">
                      {money(total(order))}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[order.status] ||
                          "bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {label(order.status)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
