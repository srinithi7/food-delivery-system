import { useState } from 'react';
import './SoapDemo.css';

const SOAP_URL = 'http://localhost:8000/soap/FoodDeliveryService';

const SOAP_TEMPLATES = {
  PlaceOrder: `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
                  xmlns:wsdl="http://www.fooddelivery.com/wsdl">
   <soapenv:Header/>
   <soapenv:Body>
      <wsdl:PlaceOrderRequest>
         <wsdl:customerName>John Doe</wsdl:customerName>
         <wsdl:restaurantName>Pizza Palace</wsdl:restaurantName>
         <wsdl:foodItemsXML>&lt;items&gt;&lt;item&gt;&lt;name&gt;Margherita Pizza&lt;/name&gt;&lt;qty&gt;1&lt;/qty&gt;&lt;price&gt;12.99&lt;/price&gt;&lt;/item&gt;&lt;/items&gt;</wsdl:foodItemsXML>
         <wsdl:totalAmount>12.99</wsdl:totalAmount>
      </wsdl:PlaceOrderRequest>
   </soapenv:Body>
</soapenv:Envelope>`,

  GetOrderDetails: `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
                  xmlns:wsdl="http://www.fooddelivery.com/wsdl">
   <soapenv:Header/>
   <soapenv:Body>
      <wsdl:GetOrderDetailsRequest>
         <wsdl:orderId>ORDER_ID_HERE</wsdl:orderId>
      </wsdl:GetOrderDetailsRequest>
   </soapenv:Body>
</soapenv:Envelope>`,

  UpdateDeliveryStatus: `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
                  xmlns:wsdl="http://www.fooddelivery.com/wsdl">
   <soapenv:Header/>
   <soapenv:Body>
      <wsdl:UpdateDeliveryStatusRequest>
         <wsdl:orderId>ORDER_ID_HERE</wsdl:orderId>
         <wsdl:newStatus>Preparing</wsdl:newStatus>
      </wsdl:UpdateDeliveryStatusRequest>
   </soapenv:Body>
</soapenv:Envelope>`,

  CancelOrder: `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
                  xmlns:wsdl="http://www.fooddelivery.com/wsdl">
   <soapenv:Header/>
   <soapenv:Body>
      <wsdl:CancelOrderRequest>
         <wsdl:orderId>ORDER_ID_HERE</wsdl:orderId>
      </wsdl:CancelOrderRequest>
   </soapenv:Body>
</soapenv:Envelope>`
};

function SoapDemo() {
  const [requestXml, setRequestXml] = useState(SOAP_TEMPLATES.PlaceOrder);
  const [responseXml, setResponseXml] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillTemplate = (operation) => {
    setRequestXml(SOAP_TEMPLATES[operation]);
    setResponseXml('');
    setError('');
  };

  const sendRequest = async () => {
    setLoading(true);
    setError('');
    setResponseXml('');

    try {
      const response = await fetch(SOAP_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': `http://www.fooddelivery.com/wsdl/${getOperationFromXml(requestXml)}`
        },
        body: requestXml
      });

      const text = await response.text();
      setResponseXml(text);
    } catch (err) {
      setError('Failed to send SOAP request: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getOperationFromXml = (xml) => {
    if (xml.includes('PlaceOrderRequest')) return 'PlaceOrder';
    if (xml.includes('GetOrderDetailsRequest')) return 'GetOrderDetails';
    if (xml.includes('UpdateDeliveryStatusRequest')) return 'UpdateDeliveryStatus';
    if (xml.includes('CancelOrderRequest')) return 'CancelOrder';
    return 'Unknown';
  };

  const formatXml = (xml) => {
    const PADDING = ' '.repeat(2);
    const reg = /(>)(<)(\/*)/g;
    let formatted = xml.replace(reg, '$1\n$2$3');
    let pad = 0;
    return formatted.split('\n').map(node => {
      let indent = 0;
      if (node.match(/.+<\/\w[^>]*>$/)) {
        indent = 0;
      } else if (node.match(/^<\/\w/)) {
        if (pad !== 0) pad -= 1;
      } else if (node.match(/^<\w[^>]*[^\/]>.*$/)) {
        indent = 1;
      } else {
        indent = 0;
      }
      const padding = PADDING.repeat(pad);
      pad += indent;
      return padding + node;
    }).join('\n');
  };

  return (
    <div className="soap-demo">
      <div className="container">
        <h1 className="page-title">SOAP Service Demo</h1>
        <p className="page-subtitle">Test the SOAP endpoints with custom XML requests</p>

        <div className="soap-operations">
          <button className="op-btn" onClick={() => fillTemplate('PlaceOrder')}>
            Place Order
          </button>
          <button className="op-btn" onClick={() => fillTemplate('GetOrderDetails')}>
            Get Details
          </button>
          <button className="op-btn" onClick={() => fillTemplate('UpdateDeliveryStatus')}>
            Update Status
          </button>
          <button className="op-btn" onClick={() => fillTemplate('CancelOrder')}>
            Cancel Order
          </button>
        </div>

        <div className="soap-layout">
          <div className="soap-panel">
            <div className="panel-header">
              <h3>SOAP Request</h3>
            </div>
            <textarea
              className="xml-editor"
              value={requestXml}
              onChange={(e) => setRequestXml(e.target.value)}
              spellCheck="false"
            />
            <button 
              className="btn btn-primary send-btn" 
              onClick={sendRequest}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Sending...
                </>
              ) : (
                'Send Request →'
              )}
            </button>
          </div>

          <div className="soap-panel">
            <div className="panel-header">
              <h3>SOAP Response</h3>
            </div>
            {error ? (
              <div className="error-box">{error}</div>
            ) : responseXml ? (
              <pre className="xml-response">
                {formatXml(responseXml)}
              </pre>
            ) : (
              <div className="empty-response">Send a request to see the response</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SoapDemo;
