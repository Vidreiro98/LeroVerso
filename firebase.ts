// firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBKOcZrugOn2Q4YT2p_MlHXkAqmZYr0Pas",
  authDomain: "leroversobd.firebaseapp.com",
  projectId: "leroversobd",
  storageBucket: "leroversobd.appspot.com",
  messagingSenderId: "118633261030",
  appId: "1:118633261030:android:f8f04f5f6ca1b9c117d827"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;