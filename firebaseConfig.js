// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";

import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getDatabase } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from "react-native";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAwTfZrlypCWYw6XdneQso6PyIsOvnYslY",
  authDomain: "redanimaltabascov1.firebaseapp.com",
  databaseURL: "https://redanimaltabascov1-default-rtdb.firebaseio.com",
  projectId: "redanimaltabascov1",
  storageBucket: "redanimaltabascov1.firebasestorage.app",
  messagingSenderId: "454067766682",
  appId: "1:454067766682:web:2ed195a55f9e4886ae2623",
  measurementId: "G-15Y2JV7CTN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

let auth;

if (Platform.OS === 'web') {
  // En web, getAuth usa localStorage por defecto y la sesión persiste
  auth = getAuth(app);
} else {
  // En Android/iOS, usamos AsyncStorage para persistir la sesión
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

export { auth };
export const db = getDatabase(app);