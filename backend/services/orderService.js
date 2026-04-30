const { v4: uuidv4 } = require('uuid');
const { firestore: db } = require('../firebase-config');

const ORDERS_COLLECTION = 'orders';

/**
 * Valid delivery status values
 * @type {string[]}
 */
const VALID_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

/**
 * Seed sample orders into Firestore if collection is empty
 */
async function seedSampleOrdersIfEmpty() {
  const snapshot = await db.collection(ORDERS_COLLECTION).limit(1).get();
  if (!snapshot.empty) return;

  const sampleOrders = [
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

  const batch = db.batch();
  for (const order of sampleOrders) {
    const docRef = db.collection(ORDERS_COLLECTION).doc(order.id);
    batch.set(docRef, order);
  }
  await batch.commit();
  console.log(`[${new Date().toISOString()}] Seeded ${sampleOrders.length} sample orders into Firestore`);
}

// Run seed on module load
seedSampleOrdersIfEmpty();

/**
 * Get all orders from Firestore
 * @returns {Promise<Array<Object>>} Array of all orders
 */
async function getAllOrders() {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Fetching all orders from Firestore`);
  const snapshot = await db.collection(ORDERS_COLLECTION).orderBy('createdAt', 'desc').get();
  return snapshot.docs.map(doc => doc.data());
}

/**
 * Get order by ID from Firestore
 * @param {string} id - Order ID
 * @returns {Promise<Object|null>} Order object or null if not found
 */
async function getOrderById(id) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Fetching order with ID: ${id}`);
  const doc = await db.collection(ORDERS_COLLECTION).doc(id).get();
  return doc.exists ? doc.data() : null;
}

/**
 * Create a new order in Firestore
 * @param {Object} orderData - Order data
 * @param {string} orderData.customerName - Customer name
 * @param {string} orderData.restaurantName - Restaurant name
 * @param {Array} orderData.foodItems - Array of food items
 * @param {number} orderData.totalAmount - Total amount
 * @returns {Promise<Object>} Newly created order
 */
async function createOrder({ customerName, restaurantName, foodItems, totalAmount }) {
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
  await db.collection(ORDERS_COLLECTION).doc(newOrder.id).set(newOrder);
  console.log(`[${timestamp}] Created new order with ID: ${newOrder.id}`);
  return newOrder;
}

/**
 * Update order delivery status in Firestore
 * @param {string} id - Order ID
 * @param {string} newStatus - New delivery status
 * @returns {Promise<Object|null>} Updated order or null if not found
 */
async function updateOrderStatus(id, newStatus) {
  const timestamp = new Date().toISOString();
  const docRef = db.collection(ORDERS_COLLECTION).doc(id);
  const doc = await docRef.get();
  if (!doc.exists) {
    console.log(`[${timestamp}] Order not found for status update. ID: ${id}`);
    return null;
  }
  const updatedData = {
    deliveryStatus: newStatus,
    updatedAt: timestamp
  };
  await docRef.update(updatedData);
  console.log(`[${timestamp}] Updated order ${id} status to: ${newStatus}`);
  return { ...doc.data(), ...updatedData };
}

/**
 * Cancel (delete) an order from Firestore
 * @param {string} id - Order ID
 * @returns {Promise<boolean>} True if deleted, false if not found
 */
async function cancelOrder(id) {
  const timestamp = new Date().toISOString();
  const docRef = db.collection(ORDERS_COLLECTION).doc(id);
  const doc = await docRef.get();
  if (!doc.exists) {
    console.log(`[${timestamp}] Order not found for cancellation. ID: ${id}`);
    return false;
  }
  await docRef.delete();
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
