const http = require('http');
const path = require('path');
const soap = require('soap');
const xml2js = require('xml2js');
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getValidStatuses
} = require('./services/orderService');

function parseFoodItemsXML(xmlString) {
  return new Promise((resolve) => {
    const parser = new xml2js.Parser({ explicitArray: true, trim: true });
    parser.parseString(xmlString, (err, result) => {
      if (err || !result || !result.items || !result.items.item) {
        return resolve([]);
      }
      const items = Array.isArray(result.items.item) ? result.items.item : [result.items.item];
      const foodItems = items.map(item => ({
        name: item.name ? (Array.isArray(item.name) ? item.name[0] : item.name) : '',
        qty: item.qty ? parseInt(Array.isArray(item.qty) ? item.qty[0] : item.qty) : 1,
        price: item.price ? parseFloat(Array.isArray(item.price) ? item.price[0] : item.price) : 0
      }));
      resolve(foodItems);
    });
  });
}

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

const serviceObject = {
  FoodDeliveryService: {
    FoodDeliveryPort: {
      PlaceOrder: async function(args, cb) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP PlaceOrder called`);
        const { customerName, restaurantName, foodItemsXML, totalAmount } = args;
        if (!customerName || !restaurantName || !foodItemsXML || totalAmount === undefined) {
          return cb({ Fault: { faultcode: 'Client', faultstring: 'Missing required fields' } });
        }
        if (restaurantName.includes('CLOSED')) {
          return cb({ Fault: { faultcode: 'Server', faultstring: 'Restaurant unavailable' } });
        }
        if (parseFloat(totalAmount) > 9999) {
          return cb({ Fault: { faultcode: 'Server', faultstring: 'Payment declined' } });
        }
        const foodItems = await parseFoodItemsXML(foodItemsXML);
        const newOrder = await createOrder({ customerName, restaurantName, foodItems, totalAmount: parseFloat(totalAmount) });
        cb(null, { orderId: newOrder.id, status: 'SUCCESS', message: 'Order placed successfully' });
      },

      GetOrderDetails: async function(args, cb) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP GetOrderDetails called`);
        const order = await getOrderById(args.orderId);
        if (!order) {
          return cb({ Fault: { faultcode: 'Client', faultstring: `Order with ID ${args.orderId} not found` } });
        }
        cb(null, { order: orderToXML(order) });
      },

      UpdateDeliveryStatus: async function(args, cb) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP UpdateDeliveryStatus called`);
        const validStatuses = getValidStatuses();
        if (!validStatuses.includes(args.newStatus)) {
          return cb({ Fault: { faultcode: 'Client', faultstring: 'Invalid status' } });
        }
        const updatedOrder = await updateOrderStatus(args.orderId, args.newStatus);
        if (!updatedOrder) {
          return cb({ Fault: { faultcode: 'Client', faultstring: 'Order not found' } });
        }
        cb(null, { success: true, message: `Status updated to ${args.newStatus}` });
      },

      CancelOrder: async function(args, cb) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] SOAP CancelOrder called`);
        const order = await getOrderById(args.orderId);
        if (!order) {
          return cb({ Fault: { faultcode: 'Client', faultstring: 'Order not found' } });
        }
        if (order.deliveryStatus === 'Delivered') {
          return cb({ Fault: { faultcode: 'Server', faultstring: 'Cannot cancel delivered order' } });
        }
        const cancelled = await cancelOrder(args.orderId);
        cb(null, { success: cancelled, message: cancelled ? 'Order cancelled' : 'Failed' });
      }
    }
  }
};

function startSoapServer(port = 8000) {
  const server = http.createServer((req, res) => res.end('404: Not Found: ' + req.url));
  const wsdlPath = path.join(__dirname, 'wsdl', 'FoodDelivery.wsdl');
  soap.listen(server, { path: '/soap/FoodDeliveryService', services: serviceObject, wsdl: wsdlPath });
  server.listen(port, () => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] SOAP server running on port ${port}`);
    console.log(`[${timestamp}] WSDL: http://localhost:${port}/soap/FoodDeliveryService?wsdl`);
  });
}

module.exports = { startSoapServer };
