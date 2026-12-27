import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Firebase project config (public; data is protected by the database rules)
const firebaseConfig = {
  apiKey: 'AIzaSyDy6Ut41oCOKpatdCMiaMsSw4SCypSqERk',
  authDomain: 'receptu-knyga-fb114.firebaseapp.com',
  databaseURL: 'https://receptu-knyga-fb114-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'receptu-knyga-fb114',
  storageBucket: 'receptu-knyga-fb114.firebasestorage.app',
  messagingSenderId: '817456047328',
  appId: '1:817456047328:web:02d93f04aa937b67bb1c85'
};

const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);
// Firebase Realtime Database
export const db = getDatabase(app);
