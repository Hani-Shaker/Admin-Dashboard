
import { useEffect, useState } from 'react';
import { getAdminCarts } from '../api/adminCartApi';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AdminOnlyBanner from '../components/AdminOnlyBanner';
import { money } from '../utils/format';
import './AdminCarts.css';
import { AlertTriangle, ShoppingCart, Package, DollarSign } from 'lucide-react';

export default function AdminCarts() {
  const { isAdmin } = useAuth();
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCart, setSelectedCart] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCarts, setTotalCarts] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  
  const totalItems = carts.reduce(
    (total, cart) => total + (cart.itemCount || 0),
    0
  );

  const totalValue = carts.reduce(
    (total, cart) => total + (cart.subtotal || 0),
    0
  );

  useEffect(() => {
    const fetchCarts = async () => {
      setError('');

      // Non-admin users can open the page, but get no data.
      if (!isAdmin) {
        setCarts([]);
        setTotalCarts(0);
        setTotalPages(1);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        // Real data: GET /orders/admin/carts?page=N
        const data = await getAdminCarts(currentPage);

        setCarts(data.carts || []);
        setTotalCarts(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError(getErrorMessage(err) || 'Failed to load carts');
      } finally {
        setLoading(false);
      }
    };

    fetchCarts();
  }, [currentPage, retryCount, isAdmin]);

  
  if (loading) {
    return (
      <div className="carts-page">
        <div className="carts-header">
          <h1>Carts</h1>
          <p>Manage and monitor customer shopping carts</p>
        </div>

        <div className="carts-stats">
          {[1, 2, 3].map((item) => (
            <div className="carts-stat-card skeleton-card" key={item}>
              <div className="skeleton skeleton-icon"></div>
              <div className="skeleton skeleton-text"></div>
              <div className="skeleton skeleton-number"></div>
            </div>
          ))}
        </div>

        <div className="carts-table-card">
          <div className="skeleton-table">
            {[1, 2, 3, 4, 5].map((item) => (
              <div className="skeleton-row" key={item}>
                <div className="skeleton skeleton-cell"></div>
                <div className="skeleton skeleton-cell"></div>
                <div className="skeleton skeleton-cell"></div>
                <div className="skeleton skeleton-cell"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

 
  if (error) {
    return (
      <div className="carts-page">
        <div className="carts-error">
          <div className="error-icon"><AlertTriangle size={28} /></div>

          <h2>Something went wrong!</h2>

          <p>{error}</p>

          <button
            className="retry-btn"
            onClick={() => setRetryCount((prev) => prev + 1)}
            disabled={loading}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="carts-page">
      {!isAdmin && <AdminOnlyBanner className="mb-4" />}
      <div className="carts-header">
        <h1>Carts</h1>
        <p>Manage and monitor customer shopping carts</p>
      </div>
      <div className="carts-stats">
        <div className="carts-stat-card">
          <div className="stat-top">
            <span className="stat-icon carts-icon"><ShoppingCart size={22} /></span>
            <span className="stat-badge">All Carts</span>
          </div>

          <p className="carts-stat-label">Total Carts</p>
          <h2 className="carts-stat-number">{totalCarts}</h2>
        </div>

        <div className="carts-stat-card">
          <div className="stat-top">
            <span className="stat-icon items-icon"><Package size={22} /></span>
            <span className="stat-badge">Products</span>
          </div>

          <p className="carts-stat-label">Total Items</p>
          <h2 className="carts-stat-number">{totalItems}</h2>
        </div>

        <div className="carts-stat-card">
          <div className="stat-top">
            <span className="stat-icon value-icon"><DollarSign size={22} /></span>
            <span className="stat-badge">Combined Value</span>
          </div>

          <p className="carts-stat-label">Total Cart Value</p>
          <h2 className="carts-stat-number">{money(totalValue)}</h2>
        </div>
      </div>

     
      <div className="carts-table-card">
        <div className="carts-table-header">
          <h2>All Carts</h2>
          <p>A list of all customer shopping carts</p>
        </div>

        <div className="carts-table-wrapper">
          <table className="carts-table">
            <thead>
              <tr>
                <th>Cart ID</th>
                <th>Customer</th>
                <th>Total Items</th>
                <th>Total</th>
                <th>Created At</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {carts.length > 0 ? (
                carts.map((cart) => (
                  <tr key={cart._id}>
                    <td>
                      <span className="cart-id">
                        #{cart._id.slice(-6)}
                      </span>
                    </td>

                    <td>
                      <div className="cart-customer-info">
                        {cart.user?.avatar || cart.user?.image ? (
                          <img
                            src={cart.user.avatar || cart.user.image}
                            alt="Customer"
                            className="cart-customer-image"
                          />
                        ) : (
                          <div className="cart-customer-avatar">
                            {(cart.user?.username ||
                              cart.user?.email ||
                              'G')
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <span className="cart-customer">
                          {cart.user?.username ||
                            cart.user?.email ||
                            'Guest'}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className="cart-item-count">
                        {cart.itemCount}
                      </span>
                    </td>

                    <td>
                      <span className="cart-subtotal">
                        {money(cart.subtotal)}
                      </span>
                    </td>

                    <td>
                      {new Date(cart.createdAt).toLocaleDateString()}
                    </td>

                    <td>
                      <button
                        className="view-details-btn"
                        onClick={() => setSelectedCart(cart)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="carts-empty">
                    No carts found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="carts-table-footer">
          Showing {carts.length} of {totalCarts} carts
        </div>

        
        <div className="carts-pagination">
          <button
            className="page-arrow"
            onClick={() => setCurrentPage((prev) => prev - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            <span>‹</span>
          </button>

          <span className="page-number">
            {currentPage} / {totalPages}
          </span>

          <button
            className="page-arrow"
            onClick={() => setCurrentPage((prev) => prev + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            <span>›</span>
          </button>
        </div>
      </div>

      {/* Cart Details Modal */}
      {selectedCart && (
        <div
          className="cart-modal-overlay"
          onClick={() => setSelectedCart(null)}
        >
          <div
            className="cart-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cart-modal-header">
              <div>
                <h2>Cart Details</h2>
                <p>#{selectedCart._id.slice(-6)}</p>
              </div>

              <button
                className="cart-modal-close"
                onClick={() => setSelectedCart(null)}
              >
                ×
              </button>
            </div>

            <div className="cart-modal-body">
              <div className="modal-info">
                <span>Customer</span>
                <strong>
                  {selectedCart.user?.username ||
                    selectedCart.user?.email ||
                    'Guest'}
                </strong>
              </div>

              <div className="modal-info">
                <span>Total Items</span>
                <strong>{selectedCart.itemCount}</strong>
              </div>

              <h3>Products</h3>

              {(selectedCart.items || []).map((item, idx) => (
                <div className="modal-product" key={item._id || idx}>
                  <img src={item.image} alt={item.name} />

                  <div className="modal-product-info">
                    <strong>{item.name}</strong>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong>
                    {money(Number(item.price || 0) * Number(item.quantity || 0))}
                  </strong>
                </div>
              ))}

              <div className="modal-total">
                <span>Subtotal</span>
                <strong>{money(selectedCart.subtotal)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
