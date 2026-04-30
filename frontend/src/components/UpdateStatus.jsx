import { useState } from 'react';
import { updateOrderStatus } from '../api/orderApi';
import './UpdateStatus.css';

const STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

function UpdateStatus({ orderId, currentStatus, onUpdate }) {
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!selectedStatus) return;
    setLoading(true);
    try {
      await updateOrderStatus(orderId, selectedStatus);
      setSelectedStatus('');
      if (onUpdate) onUpdate();
    } catch (error) {
      alert(error.error || 'Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="update-status">
      <select
        className="form-input status-select"
        value={selectedStatus}
        onChange={(e) => setSelectedStatus(e.target.value)}
      >
        <option value="">Update Status ({currentStatus})</option>
        {STATUSES.filter(s => s !== currentStatus).map(status => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>
      <button
        className="btn btn-secondary update-btn"
        onClick={handleUpdate}
        disabled={!selectedStatus || loading}
      >
        {loading ? 'Updating...' : 'Update'}
      </button>
    </div>
  );
}

export default UpdateStatus;
