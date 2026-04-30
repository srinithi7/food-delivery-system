const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getValidStatuses
} = require('../services/orderService');

/**
 * POST /api/orders
 * Place a new order
 * Validates all required fields and returns 201 on success
 */
router.post('/', (req, res) => {
  const timestamp = new Date().toISOString();
  const { customerName, restaurantName, foodItems, totalAmount, deliveryAddress } = req.body;

  // Validate required fields
  const missingFields = [];
  if (!customerName) missingFields.push('customerName');
  if (!restaurantName) missingFields.push('restaurantName');
  if (!foodItems) missingFields.push('foodItems');
  if (totalAmount === undefined) missingFields.push('totalAmount');

  if (missingFields.length > 0) {
    console.log(`[${timestamp}] Missing fields in order creation: ${missingFields.join(', ')}`);
    return res.status(400).json({
      error: `Missing required fields: ${missingFields.join(', ')}`
    });
  }

  // Validate foodItems is an array
  if (!Array.isArray(foodItems) || foodItems.length === 0) {
    return res.status(400).json({
      error: 'foodItems must be a non-empty array'
    });
  }

  // Simulate restaurant unavailable
  if (restaurantName.includes('CLOSED')) {
    console.log(`[${timestamp}] Restaurant unavailable: ${restaurantName}`);
    return res.status(503).json({
      error: 'Restaurant is currently unavailable'
    });
  }

  // Simulate payment failure
  if (totalAmount > 9999) {
    console.log(`[${timestamp}] Payment declined for amount: ${totalAmount}`);
    return res.status(402).json({
      error: 'Payment declined'
    });
  }

  const newOrder = createOrder({ customerName, restaurantName, foodItems, totalAmount, deliveryAddress });
  res.status(201).json(newOrder);
});

/**
 * GET /api/orders
 * Get all orders
 */
router.get('/', (req, res) => {
  const orders = getAllOrders();
  res.status(200).json(orders);
});

/**
 * GET /api/orders/:id
 * Get order by ID
 * Returns 404 if not found
 */
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const order = getOrderById(id);

  if (!order) {
    console.log(`[${new Date().toISOString()}] Order not found. ID: ${id}`);
    return res.status(404).json({
      error: `Order with ID ${id} not found`
    });
  }

  res.status(200).json(order);
});

/**
 * PATCH /api/orders/:id/status
 * Update delivery status of an order
 * Validates status values
 */
router.patch('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = getValidStatuses();

  if (!validStatuses.includes(status)) {
    console.log(`[${new Date().toISOString()}] Invalid status: ${status}`);
    return res.status(400).json({
      error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
    });
  }

  const updatedOrder = updateOrderStatus(id, status);

  if (!updatedOrder) {
    return res.status(404).json({
      error: `Order with ID ${id} not found`
    });
  }

  res.status(200).json(updatedOrder);
});

/**
 * DELETE /api/orders/:id
 * Cancel an order
 * Cannot cancel if already delivered
 */
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const order = getOrderById(id);

  if (!order) {
    return res.status(404).json({
      error: `Order with ID ${id} not found`
    });
  }

  if (order.deliveryStatus === 'Delivered') {
    console.log(`[${new Date().toISOString()}] Attempted to cancel delivered order. ID: ${id}`);
    return res.status(400).json({
      error: 'Cannot cancel a delivered order'
    });
  }

  const cancelled = cancelOrder(id);

  if (!cancelled) {
    return res.status(404).json({
      error: `Order with ID ${id} not found`
    });
  }

  res.status(200).json({
    message: 'Order cancelled successfully'
  });
});

module.exports = router;
