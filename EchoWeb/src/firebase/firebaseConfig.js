import { initializeApp } from "firebase/app";

import {
  getAuth
} from "firebase/auth";

import {
  getDatabase
} from "firebase/database";

const firebaseConfig = {

  apiKey: "AIzaSyAqtK_r3GzMwPDePDKD5N9g9wFkKW-hplw",

  authDomain: "colorgridapp.firebaseapp.com",

  databaseURL:
  "https://colorgridapp-default-rtdb.asia-southeast1.firebasedatabase.app",

  projectId: "colorgridapp",

  storageBucket:
  "colorgridapp.firebasestorage.app",

  messagingSenderId:
  "79096680922",

  appId:
  "1:79096680922:web:e989b710e7239ffeecf0e3"

};

const app =
initializeApp(
firebaseConfig
);

export const auth =
getAuth(app);

export const db =
getDatabase(app);

export default app;