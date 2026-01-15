import { initializeApp, FirebaseApp } from 'firebase/app';
// @ts-ignore
import { initializeAuth, getReactNativePersistence, getAuth, inMemoryPersistence, Auth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

console.log("FIREBASE_CONFIG: Loading...");

const firebaseConfig = {
    apiKey: "AIzaSyD9L4zRXZkvwOM1Qh4SusY31AsHH621hfQ",
    authDomain: "genzcam-001.firebaseapp.com",
    projectId: "genzcam-001",
    storageBucket: "genzcam-001.firebasestorage.app",
    messagingSenderId: "47220811366",
    appId: "1:47220811366:web:e861cc515c94bed93eafa7",
    measurementId: "G-33WM6NBFG5"
};

let app!: FirebaseApp;
let auth!: Auth;
let db!: Firestore;
let storage!: FirebaseStorage;

try {
    app = initializeApp(firebaseConfig);
    console.log("FIREBASE_CONFIG: App Initialized");

    try {
        // Try to initialize with Native persistence
        // @ts-ignore
        auth = initializeAuth(app, {
            persistence: getReactNativePersistence(AsyncStorage)
        });
        console.log("FIREBASE_CONFIG: Auth Initialized with persistence");
    } catch (authError) {
        console.warn("FIREBASE_CONFIG: Failed to init auth with persistence, falling back to basic init or in-memory", authError);
        try {
            // Fallback to in-memory if available, or just getAuth which might default differently
            // @ts-ignore
            auth = initializeAuth(app, { persistence: inMemoryPersistence });
            console.log("FIREBASE_CONFIG: Auth Initialized with in-memory persistence");
        } catch (fallbackError) {
            console.error("FIREBASE_CONFIG: Fallback auth init failed, trying getAuth", fallbackError);
            auth = getAuth(app);
        }
    }

    db = getFirestore(app);
    console.log("FIREBASE_CONFIG: DB Initialized");
    storage = getStorage(app);
    console.log("FIREBASE_CONFIG: Storage Initialized");

} catch (e) {
    console.error("FIREBASE_CONFIG: CRITICAL ERROR", e);
}

export { auth, db, storage };
export default app;
