import firebase from "firebase/compat/app";
import "firebase/compat/firestore";

// Config comes from REACT_APP_FIREBASE_* env vars (see .env.example).
// If unset, fall back to an empty-result stub so the app still runs locally.
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.REACT_APP_FIREBASE_DATABASE_URL,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

let exported;
if (firebaseConfig.apiKey) {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  exported = firebase;
} else {
  const emptySnapshot = { forEach: () => {} };
  const query = {
    orderBy: () => query,
    get: () => Promise.resolve(emptySnapshot),
    add: () => Promise.resolve({ id: "" }),
  };
  exported = {
    firestore: () => ({
      collection: () => query,
    }),
  };
}

export default exported;
