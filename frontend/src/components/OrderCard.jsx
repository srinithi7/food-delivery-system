import UpdateStatus from './UpdateStatus';
import CancelOrder from './CancelOrder';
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
        <UpdateStatus
          orderId={order.id}
          currentStatus={order.deliveryStatus}
          onUpdate={onUpdate}
        />
        <CancelOrder
          orderId={order.id}
          deliveryStatus={order.deliveryStatus}
          onCancel={onUpdate}
        />
      </div>

      <div className="order-dates">
        <small>Created: {new Date(order.createdAt).toLocaleString()}</small>
      </div>
    </div>
  );
}

export default OrderCard;
