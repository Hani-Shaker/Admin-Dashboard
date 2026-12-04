import { useCallback, useEffect, useMemo, useState } from 'react';
import { getErrorMessage } from '../api/axios';
import { getAdminOrders, updateOrderStatus } from '../api/orders';
import { useAuth } from '../context/AuthContext';
import { OrdersSkeleton } from '../components/Skeleton';
import AdminOnlyBanner from '../components/AdminOnlyBanner';
import { money } from '../utils/format';
import { toast } from 'react-toastify';
import { Search, X, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

// --- Helpers ---
const total = (o) => Number(o.totalPrice ?? o.total ?? o.totalAmount ?? 0);
const itemsOf = (o) => o.items || o.orderItems || o.products || [];
const date = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '');

const STATUSES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-sky-50 text-sky-700 border-sky-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Orders() {
  const { isAdmin } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter & Modal States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadOrders = useCallback(async () => {
    setError('');
    // Non-admin users can open the page, but get no data.
    if (!isAdmin) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setOrders(await getAdminOrders());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  // --- Filter Logic ---
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchLower = searchQuery.toLowerCase();
      const orderId = order._id?.toLowerCase() || '';
      const customerName = order.user?.username?.toLowerCase() || order.user?.name?.toLowerCase() || '';
      
      const matchesSearch = orderId.includes(searchLower) || customerName.includes(searchLower);
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  // --- Pagination Logic ---
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // --- Update Status ---
  const handleStatusChange = async (orderId, newStatus, currentStatus) => {
    if (newStatus === currentStatus) return;
    const isConfirmed = window.confirm(`Are you sure you want to change the status to "${newStatus}"?`);
    if (!isConfirmed) return;

    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)));
      
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <OrdersSkeleton />;
  if (error) {
    return (
      <div role="alert" className="p-6 text-red-500">
        <p>{error}</p>
        <button onClick={loadOrders} className="mt-2 text-sm font-semibold underline">Try again</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4">
      {!isAdmin && <AdminOnlyBanner />}

      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Orders Management</h1>
          <p className="text-sm text-slate-500 mt-1">View and update customer orders.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">
          Total: {orders.length}
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by Order ID or Customer Name..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-200 text-sm bg-white outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Total</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                currentItems.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">#{order._id.slice(-6).toUpperCase()}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {order.user?.username || order.user?.name || 'Guest'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{date(order.createdAt)}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">{money(total(order))}</td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value, order.status)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold border outline-none cursor-pointer ${STATUSES[order.status] || 'bg-slate-50'}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-between bg-white">
          <p className="text-sm text-slate-500">
            Page <span className="font-semibold text-slate-800">{currentPage}</span> of <span className="font-semibold text-slate-800">{totalPages || 1}</span>
          </p>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft size={18} />
            </button>
            
            {/* Page Numbers */}
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                .map((page, idx, arr) => {
                  const showEllipsis = idx > 0 && page - arr[idx - 1] > 1;
                  return (
                    <div key={page} className="flex items-center gap-1">
                      {showEllipsis && <span className="text-slate-400 px-1">...</span>}
                      <button
                        onClick={() => handlePageChange(page)}
                        className={`h-8 w-8 rounded-lg text-sm font-medium transition ${
                          currentPage === page
                            ? 'bg-indigo-600 text-white border border-indigo-600'
                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {page}
                      </button>
                    </div>
                  );
                })}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between p-5 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Order Detail</p>
                <h2 className="text-lg font-bold text-slate-800 font-mono">
                  #{selectedOrder._id.slice(-8).toUpperCase()}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)} 
                className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-6">
              
              {/* Badges Row */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide
                    ${selectedOrder.status === 'cancelled' ? 'bg-rose-50 text-rose-500' : 
                      selectedOrder.status === 'delivered' ? 'bg-emerald-50 text-emerald-500' : 
                      'bg-blue-50 text-blue-500'}`}
                  >
                    {selectedOrder.status}
                  </span>
                  
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide
                    ${selectedOrder.isPaid ? 'bg-emerald-50 text-emerald-500' : 'bg-amber-50 text-amber-500'}`}
                  >
                    {selectedOrder.isPaid ? 'PAID' : 'PENDING'}
                  </span>
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  {selectedOrder.paymentMethod || 'Cash'}
                </span>
              </div>

              {/* Info Section */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Info</p>
                <div className="rounded-xl border border-slate-100 bg-white">
                  <div className="flex justify-between p-3 border-b border-slate-100 text-sm">
                    <span className="text-slate-500">Placed</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(selectedOrder.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 border-b border-slate-100 text-sm">
                    <span className="text-slate-500">Customer</span>
                    <span className="font-semibold text-slate-800">
                      {selectedOrder.user?.username || selectedOrder.user?.name || 'Guest'}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 border-b border-slate-100 text-sm">
                    <span className="text-slate-500">Email</span>
                    <span className="font-semibold text-slate-800">
                      {selectedOrder.user?.email || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 text-sm">
                    <span className="text-slate-500">Ship to</span>
                    <span className="font-semibold text-slate-800 text-right max-w-[60%]">
                      {selectedOrder.shippingAddress 
                        ? `${selectedOrder.shippingAddress.city}, ${selectedOrder.shippingAddress.country}`
                        : 'No Address'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Section */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Items</p>
                <div className="space-y-2">
                  {itemsOf(selectedOrder).map((item, idx) => {
                    const product = item.product || item;
                    const itemPrice = Number(item.price || product.price || 0);
                    const quantity = Number(item.quantity || 1);
                    
                    return (
                      <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-100 p-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                            {product.images?.[0] || product.image ? (
                              <img src={product.images?.[0]?.url || product.images?.[0] || product.image} alt={product.name} className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-slate-300 text-xs">Img</span>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800 line-clamp-1">{product.name || 'Product'}</p>
                            <p className="text-xs text-slate-500">× {quantity} - {money(itemPrice)}</p>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-slate-800 whitespace-nowrap ml-2">{money(itemPrice * quantity)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Totals Section */}
              <div>
                <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2">
                  {(() => {
                    const items = itemsOf(selectedOrder);
                    const calculatedSubtotal = items.reduce((sum, item) => {
                      return sum + (Number(item.price || item.product?.price || 0) * Number(item.quantity || 1));
                    }, 0);
                    
                    const shipping = Number(selectedOrder.shippingPrice || 0);
                    const tax = Number(selectedOrder.taxPrice || 0);
                    const finalTotal = Number(selectedOrder.totalPrice || (calculatedSubtotal + shipping + tax));

                    return (
                      <>
                        <div className="flex justify-between text-sm text-slate-500">
                          <span>Subtotal</span>
                          <span className="font-semibold text-slate-800">{money(calculatedSubtotal)}</span>
                        </div>
                        {shipping > 0 && (
                          <div className="flex justify-between text-sm text-slate-500">
                            <span>Shipping</span>
                            <span className="font-semibold text-slate-800">{money(shipping)}</span>
                          </div>
                        )}
                        {tax > 0 && (
                          <div className="flex justify-between text-sm text-slate-500">
                            <span>Tax</span>
                            <span className="font-semibold text-slate-800">{money(tax)}</span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-slate-100 mt-2">
                          <span className="font-bold text-slate-800">Total</span>
                          <span className="font-bold text-slate-800">{money(finalTotal)}</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}