const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const orderRoutes = require('./routes/orders');
const { startSoapServer } = require('./soapServer');

const app = express();
const REST_PORT = process.env.REST_PORT || 5000;
const SOAP_PORT = process.env.SOAP_PORT || 8000;

// CORS configuration for frontend on port 5173
const corsOptions = {
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type']
};
app.use(cors(corsOptions));

// Body parser middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

/**
 * Middleware to log all incoming requests with timestamps
 */
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Incoming Request: ${req.method} ${req.url}`);
  next();
});

/**
 * Health check endpoint
 * @route GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'Healthy',
    timestamp: new Date().toISOString(),
    service: 'Food Delivery REST API'
  });
});

// Mount order routes
app.use('/api/orders', orderRoutes);

/**
 * 404 handler for undefined REST routes
 */
app.use((req, res) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] 404 Not Found: ${req.method} ${req.url}`);
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start REST server
app.listen(REST_PORT, () => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] REST API server running on port ${REST_PORT}`);
});

// Start SOAP server
startSoapServer(SOAP_PORT);
