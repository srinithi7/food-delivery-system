const http = require('http');
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getValidStatuses
} = require('./services/orderService');

const PORT = process.env.SOAP_PORT || 8000;

/**
 * Parse SOAP XML and extract operation + arguments
 */
function parseSOAPRequest(body) {
  const xml2js = require('xml2js');
  return new Promise((resolve, reject) => {
    const parser = new xml2js.Parser({ explicitArray: false, trim: true });
    parser.parseString(body, (err, result) => {
      if (err) return reject(err);
      
      try {
        const body = result['soapenv:Envelope']['soapenv:Body'];
        const operation = Object.keys(body)[0];
        const args = body[operation];
        resolve({ operation, args });
      } catch (e) {
        reject(e);
      }
    });
  });
}

/**
 * Build SOAP response XML
 */
function buildSOAPResponse(result) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
  <soapenv:Body>
    ${result}
  </soapenv:Body>
</soapenv:Envelope>`;
}

/**
 * Build SOAP fault XML
 */
function buildSOAPFault(code, message) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
  <soapenv:Body>
    <soapenv:Fault>
      <faultcode>${code}</faultcode>
      <faultstring>${message}</faultstring>
    </soapenv:Fault>
  </soapenv:Body>
</soapenv:Envelope>`;
}

function startSoapServer(port = PORT) {
  const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, SOAPAction');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      return res.end();
    }
    
    if (req.method !== 'POST') {
      res.writeHead(200, { 'Content-Type': 'text/xml' });
      return res.end(buildSOAPResponse('<GetWSDL><![CDATA[WSDL at /soap/FoodDeliveryService?wsdl]]></GetWSDL>'));
    }

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const { operation, args } = await parseSOAPRequest(body);
        console.log(`[${new Date().toISOString()}] SOAP ${operation} called`);
        
        let result;
        
        switch (operation) {
          case 'tns:PlaceOrderRequest':
          case 'PlaceOrderRequest': {
            const { customerName, restaurantName, foodItemsXML, totalAmount } = args;
            if (!customerName || !restaurantName || !foodItemsXML || totalAmount === undefined) {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Client', 'Missing required fields'));
            }
            if (restaurantName.includes('CLOSED')) {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Server', 'Restaurant unavailable'));
            }
            if (parseFloat(totalAmount) > 9999) {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Server', 'Payment declined'));
            }
            
            const xml2js = require('xml2js');
            const foodItems = await new Promise((resolve) => {
              const parser = new xml2js.Parser({ explicitArray: true, trim: true });
              parser.parseString(foodItemsXML, (err, result) => {
                if (err || !result || !result.items || !result.items.item) return resolve([]);
                const items = Array.isArray(result.items.item) ? result.items.item : [result.items.item];
                resolve(items.map(item => ({
                  name: item.name ? (Array.isArray(item.name) ? item.name[0] : item.name) : '',
                  qty: item.qty ? parseInt(Array.isArray(item.qty) ? item.qty[0] : item.qty) : 1,
                  price: item.price ? parseFloat(Array.isArray(item.price) ? item.price[0] : item.price) : 0
                })));
              });
            });
            
            const newOrder = await createOrder({ customerName, restaurantName, foodItems, totalAmount: parseFloat(totalAmount) });
            result = `<PlaceOrderResponse><orderId>${newOrder.id}</orderId><status>SUCCESS</status><message>Order placed</message></PlaceOrderResponse>`;
            break;
          }
          
          case 'tns:GetOrderDetailsRequest':
          case 'GetOrderDetailsRequest': {
            const order = await getOrderById(args.orderId);
            if (!order) {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Client', `Order ${args.orderId} not found`));
            }
            const foodItemsXML = order.foodItems.map(item =>
              `<item><name>${item.name}</name><qty>${item.qty}</qty><price>${item.price}</price></item>`
            ).join('');
            result = `<GetOrderDetailsResponse><order><id>${order.id}</id><customerName>${order.customerName}</customerName><restaurantName>${order.restaurantName}</restaurantName><foodItems>${foodItemsXML}</foodItems><totalAmount>${order.totalAmount}</totalAmount><deliveryStatus>${order.deliveryStatus}</deliveryStatus><createdAt>${order.createdAt}</createdAt><updatedAt>${order.updatedAt}</updatedAt></order></GetOrderDetailsResponse>`;
            break;
          }
          
          case 'tns:UpdateDeliveryStatusRequest':
          case 'UpdateDeliveryStatusRequest': {
            const validStatuses = getValidStatuses();
            if (!validStatuses.includes(args.newStatus)) {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Client', 'Invalid status'));
            }
            const updatedOrder = await updateOrderStatus(args.orderId, args.newStatus);
            if (!updatedOrder) {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Client', `Order ${args.orderId} not found`));
            }
            result = `<UpdateDeliveryStatusResponse><success>true</success><message>Status updated to ${args.newStatus}</message></UpdateDeliveryStatusResponse>`;
            break;
          }
          
          case 'tns:CancelOrderRequest':
          case 'CancelOrderRequest': {
            const order = await getOrderById(args.orderId);
            if (!order) {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Client', `Order ${args.orderId} not found`));
            }
            if (order.deliveryStatus === 'Delivered') {
              res.writeHead(500, { 'Content-Type': 'text/xml' });
              return res.end(buildSOAPFault('SOAP-ENV:Server', 'Cannot cancel delivered order'));
            }
            const cancelled = await cancelOrder(args.orderId);
            result = `<CancelOrderResponse><success>${cancelled}</success><message>${cancelled ? 'Order cancelled' : 'Failed'}</message></CancelOrderResponse>`;
            break;
          }
          
          default:
            res.writeHead(400, { 'Content-Type': 'text/xml' });
            return res.end(buildSOAPFault('SOAP-ENV:Client', 'Unknown operation'));
        }
        
        res.writeHead(200, { 'Content-Type': 'text/xml' });
        res.end(buildSOAPResponse(result));
        
      } catch (err) {
        console.error('SOAP Error:', err);
        res.writeHead(500, { 'Content-Type': 'text/xml' });
        res.end(buildSOAPFault('SOAP-ENV:Server', err.message));
      }
    });
  });

  server.listen(port, () => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] SOAP server running on port ${port}`);
  });
}

module.exports = { startSoapServer };
