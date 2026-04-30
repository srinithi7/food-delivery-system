import { useState } from 'react';
import { placeOrder } from '../api/orderApi';
import './PlaceOrder.css';

const RESTAURANTS = [
  'Pizza Palace',
  'Sushi World',
  'Burger Barn',
  'Thai Orchid',
  'Pasta Paradise',
  'Mexican Fiesta'
];

function PlaceOrder({ onOrderPlaced }) {
  const [formData, setFormData] = useState({
    customerName: '',
    restaurantName: RESTAURANTS[0],
    deliveryAddress: '',
    foodItems: [{ name: '', qty: 1, price: '' }]
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const calculateTotal = () => {
    return formData.foodItems.reduce((total, item) => {
      return total + (parseFloat(item.price) || 0) * (parseInt(item.qty) || 0);
    }, 0);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFoodItemChange = (index, field, value) => {
    const updatedItems = [...formData.foodItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setFormData(prev => ({ ...prev, foodItems: updatedItems }));
  };

  const addFoodItem = () => {
    setFormData(prev => ({
      ...prev,
      foodItems: [...prev.foodItems, { name: '', qty: 1, price: '' }]
    }));
  };

  const removeFoodItem = (index) => {
    if (formData.foodItems.length === 1) return;
    const updatedItems = formData.foodItems.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, foodItems: updatedItems }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (!formData.restaurantName) newErrors.restaurantName = 'Restaurant is required';
    if (!formData.deliveryAddress.trim()) newErrors.deliveryAddress = 'Delivery address is required';
    
    const invalidItems = formData.foodItems.some(item => !item.name.trim() || !item.price);
    if (invalidItems) newErrors.foodItems = 'All food items must have name and price';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const orderData = {
        customerName: formData.customerName,
        restaurantName: formData.restaurantName,
        foodItems: formData.foodItems.map(item => ({
          name: item.name,
          qty: parseInt(item.qty),
          price: parseFloat(item.price)
        })),
        totalAmount: calculateTotal(),
        deliveryAddress: formData.deliveryAddress
      };

      await placeOrder(orderData);
      setShowToast(true);
      setFormData({
        customerName: '',
        restaurantName: RESTAURANTS[0],
        deliveryAddress: '',
        foodItems: [{ name: '', qty: 1, price: '' }]
      });
      
      if (onOrderPlaced) onOrderPlaced();
      
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      alert(error.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="place-order">
      {showToast && (
        <div className="toast">
          Order placed successfully! 🎉
        </div>
      )}
      
      <div className="order-form-card">
        <div className="form-header">
          <h2>Place New Order</h2>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input
              type="text"
              name="customerName"
              value={formData.customerName}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your name"
            />
            {errors.customerName && <div className="form-error">{errors.customerName}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Restaurant</label>
            <select
              name="restaurantName"
              value={formData.restaurantName}
              onChange={handleInputChange}
              className="form-input"
            >
              {RESTAURANTS.map(rest => (
                <option key={rest} value={rest}>{rest}</option>
              ))}
            </select>
            {errors.restaurantName && <div className="form-error">{errors.restaurantName}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Delivery Address</label>
            <input
              type="text"
              name="deliveryAddress"
              value={formData.deliveryAddress}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter delivery address"
            />
            {errors.deliveryAddress && <div className="form-error">{errors.deliveryAddress}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Food Items</label>
            {formData.foodItems.map((item, index) => (
              <div key={index} className="food-item-row">
                <input
                  type="text"
                  placeholder="Item name"
                  value={item.name}
                  onChange={(e) => handleFoodItemChange(index, 'name', e.target.value)}
                  className="form-input item-input"
                />
                <input
                  type="number"
                  placeholder="Qty"
                  value={item.qty}
                  min="1"
                  onChange={(e) => handleFoodItemChange(index, 'qty', e.target.value)}
                  className="form-input qty-input"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={item.price}
                  step="0.01"
                  min="0"
                  onChange={(e) => handleFoodItemChange(index, 'price', e.target.value)}
                  className="form-input price-input"
                />
                <button
                  type="button"
                  className="remove-item-btn"
                  onClick={() => removeFoodItem(index)}
                  disabled={formData.foodItems.length === 1}
                >
                  ✕
                </button>
              </div>
            ))}
            {errors.foodItems && <div className="form-error">{errors.foodItems}</div>}
            <button type="button" className="add-item-btn" onClick={addFoodItem}>
              + Add Item
            </button>
          </div>

          <div className="total-section">
            <span>Total Amount:</span>
            <span className="total-amount">${calculateTotal().toFixed(2)}</span>
          </div>

          <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Placing Order...
              </>
            ) : (
              'Place Order'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PlaceOrder;
