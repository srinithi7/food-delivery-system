const admin = require('firebase-admin');
const path = require('path');

let firestore;

/**
 * Initialize Firebase Admin SDK
 */
function initFirebase() {
  if (admin.apps.length) return admin.firestore();

  try {
    // Try loading service account key from file (local dev)
    const serviceAccountPath = path.join(__dirname, 'service-account-key.json');
    const serviceAccount = require(serviceAccountPath);
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log(`[${new Date().toISOString()}] Firebase initialized with service account file`);
  } catch (err) {
    // Fall back to environment variables (production)
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
    console.log(`[${new Date().toISOString()}] Firebase initialized with default credentials`);
  }

  firestore = admin.firestore();
  return firestore;
}

const db = initFirebase();
module.exports = { admin: admin, firestore: db };
