import { useState } from 'react';
import { cancelOrder } from '../api/orderApi';
import './CancelOrder.css';

function CancelOrder({ orderId, deliveryStatus, onCancel }) {
  const [loading, setLoading] = useState(false);
  const canCancel = !['Delivered', 'Cancelled'].includes(deliveryStatus);

  const handleCancel = async () => {
    if (!canCancel) return;
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    
    setLoading(true);
    try {
      await cancelOrder(orderId);
      if (onCancel) onCancel();
    } catch (error) {
      alert(error.error || 'Failed to cancel order');
    } finally {
      setLoading(false);
    }
  };

  if (!canCancel) return null;

  return (
    <button
      className="btn btn-danger cancel-btn"
      onClick={handleCancel}
      disabled={loading}
    >
      {loading ? 'Cancelling...' : 'Cancel Order'}
    </button>
  );
}

export default CancelOrder;
