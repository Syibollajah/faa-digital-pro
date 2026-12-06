
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// GANTI NILAI DI BAWAH DENGAN KONFIGURASI DARI FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyAfHXOSclZ6GscMfNXU2dxJm7ONuRv-qaA",
  authDomain: "faa-digital-pro.firebaseapp.com",
  projectId: "faa-digital-pro",
  storageBucket: "faa-digital-pro.firebasestorage.app",
  messagingSenderId: "775793446346",
  appId: "1:775793446346:web:65d4a4742280175e551333",
};

// UID admin akan diisi setelah akun admin dibuat
export const ADMIN_UID = "eD3wbBTPXAa22Qc60ZeMfepIG4k2";

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
};
