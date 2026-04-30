import { updateOrderStatus, cancelOrder } from '../api/orderApi';
import './OrderCard.css';

const STATUS_COLORS = {
  'Pending': 'status-pending',
  'Confirmed': 'status-confirmed',
  'Preparing': 'status-preparing',
  'Out for Delivery': 'status-out_for_delivery',
  'Delivered': 'status-delivered',
  'Cancelled': 'status-cancelled'
};

function OrderCard({ order, onUpdate }) {
  const handleStatusUpdate = async (newStatus) => {
    try {
      await updateOrderStatus(order.id, newStatus);
      onUpdate();
    } catch (error) {
      alert(error.error || 'Failed to update status');
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await cancelOrder(order.id);
      onUpdate();
    } catch (error) {
      alert(error.error || 'Failed to cancel order');
    }
  };

  const canCancel = !['Delivered', 'Cancelled'].includes(order.deliveryStatus);

  return (
    <div className="order-card card-hover">
      <div className="order-header">
        <h3>{order.customerName}</h3>
        <span className={`status-badge ${STATUS_COLORS[order.deliveryStatus] || 'status-pending'}`}>
          {order.deliveryStatus}
        </span>
      </div>
      
      <div className="order-restaurant">
        🏪 {order.restaurantName}
      </div>

      <div className="order-items">
        {order.foodItems.map((item, idx) => (
          <div key={idx} className="order-item">
            <span>{item.name} x{item.qty}</span>
            <span>${(item.price * item.qty).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="order-total">
        <strong>Total: <span className="total-orange">${order.totalAmount.toFixed(2)}</span></strong>
      </div>

      <div className="order-footer">
        <div className="status-update">
          <select
            className="form-input status-select"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) handleStatusUpdate(e.target.value);
            }}
          >
            <option value="" disabled>Update Status</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Preparing">Preparing</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        {canCancel && (
          <button className="btn btn-danger cancel-btn" onClick={handleCancel}>
            Cancel Order
          </button>
        )}
      </div>

      <div className="order-dates">
        <small>Created: {new Date(order.createdAt).toLocaleString()}</small>
      </div>
    </div>
  );
}

export default OrderCard;
