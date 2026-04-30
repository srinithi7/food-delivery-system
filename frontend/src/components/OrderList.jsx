import OrderCard from './OrderCard';
import './OrderList.css';

function OrderList({ orders, onUpdate }) {
  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📦</div>
        <h3>No orders found</h3>
        <p>Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="orders-grid">
      {orders.map(order => (
        <OrderCard key={order.id} order={order} onUpdate={onUpdate} />
      ))}
    </div>
  );
}

export default OrderList;
