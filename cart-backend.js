// cart-backend.js: Firebase backend for the shared shopping cart
// Setup: npm install firebase, then paste your config values below.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp,
  increment, deleteField, onSnapshot, query, orderBy,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBt0ltWiWtesrYQTWPH09UzbAe2eoAkgnE",
  authDomain: "shopping-cart-14.firebaseapp.com",
  projectId: "shopping-cart-14",
  storageBucket: "shopping-cart-14.firebasestorage.app",
  messagingSenderId: "479238435945",
  appId: "1:479238435945:web:3efe778eb80a33aea75ef8"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Local cache keeps the list working offline and syncs when back online.
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

// ---------- Users ----------
// Everyone gets an anonymous account automatically. No password.
export function ensureUser() {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      try {
        resolve(user ?? (await signInAnonymously(auth)).user);
      } catch (err) {
        reject(err);
      }
    }, reject);
  });
}

// ---------- Carts ----------
// The cart ID is random and hard to guess, so it doubles as the invite code.
export async function createCart(name, ownerName) {
  const user = await ensureUser();
  const ref = doc(collection(db, "carts"));
  await setDoc(ref, {
    name,
    ownerUid: user.uid,
    members: { [user.uid]: { name: ownerName, role: "owner" } },
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function joinCart(cartId, yourName) {
  const user = await ensureUser();
  const ref = doc(db, "carts", cartId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Cart not found. Check the invite link.");
  if (snap.data().members[user.uid]) return cartId; // already a member
  await updateDoc(ref, { [`members.${user.uid}`]: { name: yourName, role: "editor" } });
  return cartId;
}

export function watchCart(cartId, callback) {
  return onSnapshot(doc(db, "carts", cartId), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

export function inviteLink(cartId) {
  return `${location.origin}${location.pathname}?cart=${cartId}`;
}

// Call on page load: if the URL has ?cart=..., join that cart.
export function cartIdFromUrl() {
  return new URLSearchParams(location.search).get("cart");
}

// ---------- Items ----------
// Item ID = its name, so "Milk" and " milk " become one item.
const itemKey = (name) => name.trim().toLowerCase().replace(/[\/\s]+/g, "-");

// Adding an existing item adds 1 to its quantity and marks it as needed again.
export async function addItem(cartId, rawName) {
  const user = await ensureUser();
  const name = rawName.trim();
  if (!name) return;
  await setDoc(doc(db, "carts", cartId, "items", itemKey(name)), {
    name,
    qty: increment(1),
    checked: false,
    addedBy: user.uid,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

// For + and −. increment() works offline and counts every tap from every phone.
// (Transactions would not work offline, so avoid them here.)
// Keep the − button disabled at 1; use deleteItem to remove an item.
export function changeQty(cartId, itemId, delta) {
  return updateDoc(doc(db, "carts", cartId, "items", itemId), {
    qty: increment(delta),
    updatedAt: serverTimestamp(),
  });
}

export async function setChecked(cartId, itemId, checked) {
  const user = await ensureUser();
  await updateDoc(doc(db, "carts", cartId, "items", itemId), {
    checked,
    checkedBy: checked ? user.uid : deleteField(),
    updatedAt: serverTimestamp(),
  });
}

// Returns the deleted item so the UI can offer "Undo".
export async function deleteItem(cartId, itemId) {
  const ref = doc(db, "carts", cartId, "items", itemId);
  const snap = await getDoc(ref);
  await deleteDoc(ref);
  return snap.exists() ? { id: itemId, data: snap.data() } : null;
}

export async function undoDelete(cartId, deleted) {
  if (deleted) await setDoc(doc(db, "carts", cartId, "items", deleted.id), deleted.data);
}

// Live list. Fires on every change from anyone, and tells you if you are viewing cached data.
export function watchItems(cartId, callback) {
  const q = query(collection(db, "carts", cartId, "items"), orderBy("name"));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(items, { fromCache: snap.metadata.fromCache });
  });
}