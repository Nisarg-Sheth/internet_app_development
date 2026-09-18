// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from 'firebase/firestore'

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDrTSXpGJErtvHz2129DkrP-liAOK0DJbw",
  authDomain: "fit5032-1.firebaseapp.com",
  projectId: "fit5032-1",
  storageBucket: "fit5032-1.firebasestorage.app",
  messagingSenderId: "943184633703",
  appId: "1:943184633703:web:18196736368c3b96e299c2"
};

export const app = initializeApp(firebaseConfig)
const db = getFirestore()

export default db
