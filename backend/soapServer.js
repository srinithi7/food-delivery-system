const http = require('http');
const path = require('path');
const soap = require('strong-soap').soap;
const xml = require('strong-soap').xml;
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getValidStatuses
} = require('./services/orderService');

/**
 * Parse XML string to JavaScript object
 * @param {string} xmlString - XML string to parse
 * @returns {Array} Array of food items
 */
function parseFoodItemsXML(xmlString) {
  const xml2js = require('xml2js');
  let foodItems = [];
  
  try {
    const parser = new xml2js.Parser({ explicitArray: true, trim: true });
    parser.parseString(xmlString, (err, result) => {
      if (err) {
        console.error(`[${new Date().toISOString()}] XML parsing error:`, err);
        return;
      }
      
      if (result && result.items && result.items.item) {
        const items = Array.isArray(result.items.item) ? result.items.item : [result.items.item];
        foodItems = items.map(item => ({
          name: item.name ? (Array.isArray(item.name) ? item.name[0] : item.name) : '',
          qty: item.qty ? parseInt(Array.isArray(item.qty) ? item.qty[0] : item.qty) : 1,
          price: item.price ? parseFloat(Array.isArray(item.price) ? item.price[0] : item.price) : 0
        }));
      }
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error parsing food items XML:`, error);
  }
  
  return foodItems;
}

/**
 * Convert order object to XML string
 * @param {Object} order - Order object
 * @returns {string} XML string representation
 */
function orderToXML(order) {
  const foodItemsXML = order.foodItems.map(item => 
    `<item><name>${item.name}</name><qty>${item.qty}</qty><price>${item.price}</price></item>`
  ).join('');
  
  return `<order>
    <id>${order.id}</id>
    <customerName>${order.customerName}</customerName>
    <restaurantName>${order.restaurantName}</restaurantName>
    <foodItems>${foodItemsXML}</foodItems>
    <totalAmount>${order.totalAmount}</totalAmount>
    <deliveryStatus>${order.deliveryStatus}</deliveryStatus>
    <createdAt>${order.createdAt}</createdAt>
    <updatedAt>${order.updatedAt}</updatedAt>
  </order>`;
}

/**
 * SOAP Service Implementation
 */
const serviceObject = {
  FoodDeliveryService: {
    FoodDeliveryPort: {
      /**
       * PlaceOrder operation
       * @param {Object} args - SOAP request arguments
       * @param {string} args.customerName - Customer name
       * @param {string} args.restaurantName - Restaurant name
       * @param {string} args.foodItemsXML - XML string of food items
       * @param {number} args.totalAmount - Total amount
       * @returns {Object} Response with orderId, status, message
       */
      PlaceOrder: function(args, cb, soapHeader) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP PlaceOrder called`);
        
        const { customerName, restaurantName, foodItemsXML, totalAmount } = args;
        
        // Validate required fields
        if (!customerName || !restaurantName || !foodItemsXML || totalAmount === undefined) {
          return cb({
            code: 'INVALID_INPUT',
            message: 'Missing required fields'
          });
        }
        
        // Simulate restaurant unavailable
        if (restaurantName.includes('CLOSED')) {
          return cb({
            code: 'RESTAURANT_UNAVAILABLE',
            message: 'Restaurant is currently unavailable'
          });
        }
        
        // Simulate payment failure
        if (parseFloat(totalAmount) > 9999) {
          return cb({
            code: 'PAYMENT_DECLINED',
            message: 'Payment declined'
          });
        }
        
        const foodItems = parseFoodItemsXML(foodItemsXML);
        const newOrder = createOrder({
          customerName,
          restaurantName,
          foodItems,
          totalAmount: parseFloat(totalAmount)
        });
        
        cb(null, {
          orderId: newOrder.id,
          status: 'SUCCESS',
          message: 'Order placed successfully'
        });
      },
      
      /**
       * GetOrderDetails operation
       * @param {Object} args - SOAP request arguments
       * @param {string} args.orderId - Order ID
       * @returns {Object} Response with order XML or fault
       */
      GetOrderDetails: function(args, cb, soapHeader) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP GetOrderDetails called for ID: ${args.orderId}`);
        
        const order = getOrderById(args.orderId);
        
        if (!order) {
          return cb({
            code: 'ORDER_NOT_FOUND',
            message: `Order with ID ${args.orderId} not found`
          });
        }
        
        cb(null, {
          order: orderToXML(order)
        });
      },
      
      /**
       * UpdateDeliveryStatus operation
       * @param {Object} args - SOAP request arguments
       * @param {string} args.orderId - Order ID
       * @param {string} args.newStatus - New delivery status
       * @returns {Object} Response with success boolean and message
       */
      UpdateDeliveryStatus: function(args, cb, soapHeader) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP UpdateDeliveryStatus called for ID: ${args.orderId}, new status: ${args.newStatus}`);
        
        const validStatuses = getValidStatuses();
        
        if (!validStatuses.includes(args.newStatus)) {
          return cb({
            code: 'INVALID_STATUS',
            message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
          });
        }
        
        const updatedOrder = updateOrderStatus(args.orderId, args.newStatus);
        
        if (!updatedOrder) {
          return cb({
            code: 'ORDER_NOT_FOUND',
            message: `Order with ID ${args.orderId} not found`
          });
        }
        
        cb(null, {
          success: true,
          message: `Order status updated to ${args.newStatus}`
        });
      },
      
      /**
       * CancelOrder operation
       * @param {Object} args - SOAP request arguments
       * @param {string} args.orderId - Order ID
       * @returns {Object} Response with success boolean and message
       */
      CancelOrder: function(args, cb, soapHeader) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP CancelOrder called for ID: ${args.orderId}`);
        
        const order = getOrderById(args.orderId);
        
        if (!order) {
          return cb({
            code: 'ORDER_NOT_FOUND',
            message: `Order with ID ${args.orderId} not found`
          });
        }
        
        if (order.deliveryStatus === 'Delivered') {
          return cb({
            code: 'CANNOT_CANCEL',
            message: 'Cannot cancel a delivered order'
          });
        }
        
        const cancelled = cancelOrder(args.orderId);
        
        cb(null, {
          success: cancelled,
          message: cancelled ? 'Order cancelled successfully' : 'Failed to cancel order'
        });
      }
    }
  }
};

/**
 * Start SOAP server
 * @param {number} port - Port to run SOAP server on
 */
function startSoapServer(port = 8000) {
  const server = http.createServer((request, response) => {
    response.end('404: Not Found: ' + request.url);
  });
  
  const wsdlPath = path.join(__dirname, 'wsdl', 'FoodDelivery.wsdl');
  
  soap.listen(server, { path: '/soap/FoodDeliveryService', services: serviceObject, wsdl: wsdlPath });
  
  server.listen(port, () => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] SOAP server running on port ${port}`);
    console.log(`[${timestamp}] WSDL available at: http://localhost:${port}/soap/FoodDeliveryService?wsdl`);
  });
}

module.exports = { startSoapServer };
