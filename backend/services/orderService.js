const { v4: uuidv4 } = require('uuid');
const { firestore } = require('../firebase-config');

const ordersCollection = firestore.collection('orders');

/**
 * Valid delivery status values
 * @type {string[]}
 */
const VALID_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

/**
 * Seed sample orders if collection is empty
 */
async function seedSampleOrdersIfEmpty() {
  try {
    const snapshot = await ordersCollection.limit(1).get();
    if (!snapshot.empty) return;

    const sampleOrders = [
      {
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

    const batch = firestore.batch();
    sampleOrders.forEach(order => {
      const docRef = ordersCollection.doc(uuidv4());
      batch.set(docRef, order);
    });
    await batch.commit();
    console.log(`[${new Date().toISOString()}] Seeded ${sampleOrders.length} sample orders into Firestore`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error seeding sample orders:`, error.message);
  }
}

// Run seed on module load
seedSampleOrdersIfEmpty();

/**
 * Get all orders from Firestore
 * @returns {Promise<Array<Object>>} Array of all orders
 */
async function getAllOrders() {
  try {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] Fetching all orders from Firestore`);
    const snapshot = await ordersCollection.orderBy('createdAt', 'desc').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error fetching orders:`, error.message);
    return [];
  }
}

/**
 * Get order by ID from Firestore
 * @param {string} id - Order ID
 * @returns {Promise<Object|null>} Order object or null if not found
 */
async function getOrderById(id) {
  try {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] Fetching order with ID: ${id}`);
    const doc = await ordersCollection.doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() };
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error fetching order:`, error.message);
    return null;
  }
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
async function createOrder({ customerName, restaurantName, foodItems, totalAmount, deliveryAddress }) {
  try {
    const timestamp = new Date().toISOString();
    const newOrder = {
      customerName,
      restaurantName,
      foodItems,
      totalAmount,
      deliveryStatus: 'Pending',
      createdAt: timestamp,
      updatedAt: timestamp
    };
    if (deliveryAddress) newOrder.deliveryAddress = deliveryAddress;
    const docRef = await ordersCollection.add(newOrder);
    console.log(`[${timestamp}] Created new order with ID: ${docRef.id}`);
    return { id: docRef.id, ...newOrder };
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error creating order:`, error.message);
    throw error;
  }
}

/**
 * Update order delivery status in Firestore
 * @param {string} id - Order ID
 * @param {string} newStatus - New delivery status
 * @returns {Promise<Object|null>} Updated order or null if not found
 */
async function updateOrderStatus(id, newStatus) {
  try {
    const timestamp = new Date().toISOString();
    const orderRef = ordersCollection.doc(id);
    const doc = await orderRef.get();
    
    if (!doc.exists) {
      console.log(`[${timestamp}] Order not found for status update. ID: ${id}`);
      return null;
    }
    
    const updateData = {
      deliveryStatus: newStatus,
      updatedAt: timestamp
    };
    
    await orderRef.update(updateData);
    console.log(`[${timestamp}] Updated order ${id} status to: ${newStatus}`);
    
    const updatedDoc = await orderRef.get();
    return { id: updatedDoc.id, ...updatedDoc.data() };
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error updating order:`, error.message);
    return null;
  }
}

/**
 * Cancel (delete) an order from Firestore
 * @param {string} id - Order ID
 * @returns {Promise<boolean>} True if deleted, false if not found
 */
async function cancelOrder(id) {
  try {
    const timestamp = new Date().toISOString();
    const orderRef = ordersCollection.doc(id);
    const doc = await orderRef.get();
    
    if (!doc.exists) {
      console.log(`[${timestamp}] Order not found for cancellation. ID: ${id}`);
      return false;
    }
    
    await orderRef.delete();
    console.log(`[${timestamp}] Cancelled (deleted) order with ID: ${id}`);
    return true;
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error cancelling order:`, error.message);
    return false;
  }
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
