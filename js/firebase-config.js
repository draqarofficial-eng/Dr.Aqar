import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

export const firebaseConfig = {
    apiKey: "AIzaSyAoaFutENHAt84Y4FrNWz4eYpL5VU_hI8U",
    authDomain: "dr-aqar.firebaseapp.com",
    projectId: "dr-aqar",
    storageBucket: "dr-aqar.firebasestorage.app",
    messagingSenderId: "298374049057",
    appId: "1:298374049057:web:f32dac5d27783936602260",
    measurementId: "G-XZ2C9DE1P5"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);