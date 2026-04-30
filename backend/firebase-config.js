const admin = require("firebase-admin");
const path = require("path");

let firestore;

function initFirebase() {
  if (admin.apps.length) return admin.firestore();

  try {
    const serviceAccountPath = path.join(__dirname, "service-account-key.json");
    const serviceAccount = require(serviceAccountPath);
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log("Firebase initialized with service account file");
  } catch (err) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
    console.log("Firebase initialized with default credentials");
  }

  firestore = admin.firestore();
  firestore.settings({ ignoreUndefinedProperties: true });
  return firestore;
}

const db = initFirebase();
module.exports = { admin, firestore: db };