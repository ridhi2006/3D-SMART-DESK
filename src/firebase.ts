// src/firebase.ts
import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  serverTimestamp,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  runTransaction,
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
  type DocumentReference,
} from "firebase/firestore";

// ⛳️ PASTE YOUR FIREBASE CONFIG FROM CONSOLE
const firebaseConfig = {
  apiKey: "AIzaSyC5JaDJOdeiJ9d-dKOu8Mn7sHH80fF1iIg",
  authDomain: "smartdesk-app.firebaseapp.com",
  projectId: "smartdesk-app",
  appId: "1:1033740268690:web:8ffe40747f7423f9e1a24b",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/** Ensure a signed-in user (Google popup; fallback anonymous) and a profile doc. */
export async function ensureUser(): Promise<User> {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) {
          try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
          } catch {
            await signInAnonymously(auth);
          }
          return; // onAuthStateChanged will fire again
        }

        const uref = doc(db, "users", user.uid);
        const snap = await getDoc(uref);
        if (!snap.exists()) {
          await setDoc(uref, {
            uid: user.uid,
            email: user.email ?? null,
            displayName: user.displayName ?? "Player",
            photoURL: user.photoURL ?? null,
            xp: 0,
            level: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          // keep profile fresh
          await updateDoc(uref, {
            email: user.email ?? null,
            displayName: user.displayName ?? "Player",
            photoURL: user.photoURL ?? null,
            updatedAt: serverTimestamp(),
          });
        }
        resolve(user);
      } catch (e) {
        reject(e);
      }
    });
  });
}

// re-export handy Firestore APIs (used in Achievements.tsx)
export {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  runTransaction,
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
};
