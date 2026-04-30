const { v4: uuidv4 } = require('uuid');

/**
 * In-memory storage for orders
 * @type {Array<Object>}
 */
let orders = [
  {
    id: uuidv4(),
    customerName: 'John Doe',
    restaurantName: 'Pizza Palace',
    foodItems: [
      { name: 'Margherita Pizza', qty: 1, price: 12.99 },
      { name: 'Garlic Bread', qty: 2, price: 4.99 }
    ],
    totalAmount: 22.97,
    deliveryStatus: 'Preparing',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: uuidv4(),
    customerName: 'Jane Smith',
    restaurantName: 'Sushi World',
    foodItems: [
      { name: 'Dragon Roll', qty: 2, price: 14.99 },
      { name: 'Miso Soup', qty: 1, price: 3.99 }
    ],
    totalAmount: 33.97,
    deliveryStatus: 'Out for Delivery',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: uuidv4(),
    customerName: 'Bob Wilson',
    restaurantName: 'Burger Barn',
    foodItems: [
      { name: 'Classic Burger', qty: 1, price: 8.99 },
      { name: 'French Fries', qty: 1, price: 3.99 },
      { name: 'Chocolate Shake', qty: 1, price: 5.99 }
    ],
    totalAmount: 18.97,
    deliveryStatus: 'Delivered',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

/**
 * Valid delivery status values
 * @type {string[]}
 */
const VALID_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

/**
 * Get all orders
 * @returns {Array<Object>} Array of all orders
 */
function getAllOrders() {
  console.log(`[${new Date().toISOString()}] Fetching all orders. Count: ${orders.length}`);
  return orders;
}

/**
 * Get order by ID
 * @param {string} id - Order ID
 * @returns {Object|undefined} Order object or undefined if not found
 */
function getOrderById(id) {
  console.log(`[${new Date().toISOString()}] Fetching order with ID: ${id}`);
  return orders.find(order => order.id === id);
}

/**
 * Create a new order
 * @param {Object} orderData - Order data
 * @param {string} orderData.customerName - Customer name
 * @param {string} orderData.restaurantName - Restaurant name
 * @param {Array} orderData.foodItems - Array of food items
 * @param {number} orderData.totalAmount - Total amount
 * @returns {Object} Newly created order
 */
function createOrder({ customerName, restaurantName, foodItems, totalAmount }) {
  const timestamp = new Date().toISOString();
  const newOrder = {
    id: uuidv4(),
    customerName,
    restaurantName,
    foodItems,
    totalAmount,
    deliveryStatus: 'Pending',
    createdAt: timestamp,
    updatedAt: timestamp
  };
  orders.push(newOrder);
  console.log(`[${timestamp}] Created new order with ID: ${newOrder.id}`);
  return newOrder;
}

/**
 * Update order delivery status
 * @param {string} id - Order ID
 * @param {string} newStatus - New delivery status
 * @returns {Object|null} Updated order or null if not found
 */
function updateOrderStatus(id, newStatus) {
  const timestamp = new Date().toISOString();
  const order = orders.find(o => o.id === id);
  if (!order) {
    console.log(`[${timestamp}] Order not found for status update. ID: ${id}`);
    return null;
  }
  order.deliveryStatus = newStatus;
  order.updatedAt = timestamp;
  console.log(`[${timestamp}] Updated order ${id} status to: ${newStatus}`);
  return order;
}

/**
 * Cancel an order (delete)
 * @param {string} id - Order ID
 * @returns {boolean} True if deleted, false if not found
 */
function cancelOrder(id) {
  const timestamp = new Date().toISOString();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) {
    console.log(`[${timestamp}] Order not found for cancellation. ID: ${id}`);
    return false;
  }
  orders.splice(index, 1);
  console.log(`[${timestamp}] Cancelled (deleted) order with ID: ${id}`);
  return true;
}

/**
 * Get valid status values
 * @returns {string[]} Array of valid status values
 */
function getValidStatuses() {
  return VALID_STATUSES;
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getValidStatuses
};
