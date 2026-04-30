import { useState, useEffect, useCallback } from 'react';
import { getAllOrders } from '../api/orderApi';
import PlaceOrder from '../components/PlaceOrder';
import OrderList from '../components/OrderList';
import './Orders.css';

const STATUS_FILTERS = ['All', 'Active', 'Delivered', 'Cancelled'];

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const fetchOrders = useCallback(async () => {
    try {
      const data = await getAllOrders();
      setOrders(Array.isArray(data) ? data : data.orders || data.data || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleOrderPlaced = () => {
    fetchOrders();
  };

  const handleOrderUpdate = () => {
    fetchOrders();
  };

  const filteredOrders = (orders || []).filter(order => {
    const matchesSearch = order.customerName.toLowerCase().includes(search.toLowerCase()) ||
                         order.restaurantName.toLowerCase().includes(search.toLowerCase());
    
    if (activeFilter === 'All') return matchesSearch;
    if (activeFilter === 'Active') {
      return matchesSearch && !['Delivered', 'Cancelled'].includes(order.deliveryStatus);
    }
    if (activeFilter === 'Delivered') {
      return matchesSearch && order.deliveryStatus === 'Delivered';
    }
    if (activeFilter === 'Cancelled') {
      return matchesSearch && order.deliveryStatus === 'Cancelled';
    }
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="orders-page">
        <div className="container">
          <div className="skeleton-header skeleton"></div>
          <div className="skeleton-filters skeleton"></div>
          <div className="orders-grid">
            {[1,2,3].map(i => (
              <div key={i} className="skeleton-card skeleton"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container">
        <PlaceOrder onOrderPlaced={handleOrderPlaced} />
        
        <div className="orders-section">
          <div className="orders-header">
            <h2>Your Orders</h2>
            <div className="orders-count">{filteredOrders.length} orders found</div>
          </div>

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search by customer or restaurant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input search-input"
            />
          </div>

          <div className="status-filters">
            {STATUS_FILTERS.map(filter => (
              <button
                key={filter}
                className={activeFilter === filter ? 'filter-btn active' : 'filter-btn'}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <OrderList orders={filteredOrders} onUpdate={handleOrderUpdate} />
        </div>
      </div>
    </div>
  );
}

export default Orders;
