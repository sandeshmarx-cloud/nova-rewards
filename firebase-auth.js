
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyDNLa9kpuyraadN1UPExi-eUHgUg4vMP-U",
  authDomain: "myearningapp-dd019.firebaseapp.com",
  projectId: "myearningapp-dd019",
  storageBucket: "myearningapp-dd019.firebasestorage.app",
  messagingSenderId: "721073353829",
  appId: "1:721073353829:web:407c2b12f172388fc8c28c",
  measurementId: "G-7VLSE9M304"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
// AUTO LOAD USER DATA ON PAGE REFRESH
onAuthStateChanged(auth, async function(user) {
  if (!user) return;

  try {
    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      const savedData = userDoc.data();

      if (window.novaApplyData) {
        window.novaApplyData(savedData);
      }

      localStorage.setItem(
        "novaUser",
        savedData.name || user.displayName || "NOVA USER"
      );
    }
  } catch (error) {
    console.error("User data loading failed:", error);
  }
});
// SAVE USER DATA
window.novaSaveData = async function(data) {
  const user = auth.currentUser;
  if (!user) return;

  await setDoc(
    doc(db, "users", user.uid),
    data,
    { merge: true }
  );
};

// LOAD USER DATA
window.novaLoadData = async function() {
  const user = auth.currentUser;
  if (!user) return null;

  const snapshot = await getDoc(
    doc(db, "users", user.uid)
  );

  return snapshot.exists() ? snapshot.data() : null;
};

// SIGNUP
window.signup = async function() {
  const name = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!name || !email || !password) {
    alert("Please fill all fields!");
    return;
  }

  if (password.length < 6) {
    alert("Password must be at least 6 characters!");
    return;
  }

  try {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });
const referredBy = localStorage.getItem("novaPendingReferral") || "";
    const userData = {
      name: name,
      email: email,
      coins: 0,
      balance: 0,
      lastCheckin: "",
      referralCode: "NOVA" + result.user.uid.slice(0, 6).toUpperCase(),
      referredBy: referredBy || ""
    };

    await setDoc(
      doc(db, "users", result.user.uid),
      userData
    );
localStorage.removeItem("novaPendingReferral");
    localStorage.setItem("novaUser", name);
    localStorage.setItem("novaCheckin", "");

    if (window.novaApplyData) {
      window.novaApplyData(userData);
    }

    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("profileName").innerText =
      name.charAt(0).toUpperCase();

    alert("Welcome to NOVA, " + name + "!");

  } catch (error) {
    alert("Signup failed: " + error.message);
  }
};

// LOGIN
window.login = async function() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    alert("Please enter email and password!");
    return;
  }

  try {
    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

   
const name = result.user.displayName || "NOVA USER";

const userRef = doc(db, "users", result.user.uid);
const userDoc = await getDoc(userRef);

let savedData;

if (userDoc.exists()) {
  savedData = userDoc.data();

  // OLD USERS: Create referral code if missing
  if (!savedData.referralCode) {
    savedData.referralCode =
      "NOVA" + result.user.uid.slice(0, 6).toUpperCase();

    await setDoc(userRef, {
      referralCode: savedData.referralCode
    }, { merge: true });
  }

} else {
  savedData = {
    name: name,
    email: email,
    coins: 0,
    balance: 0,
    lastCheckin: "",
    referralCode:
      "NOVA" + result.user.uid.slice(0, 6).toUpperCase()
  };

  await setDoc(userRef, savedData);
}


    // PRESERVE OLD COINS IF FIRESTORE HAS ZERO
    const oldCoins =
      Number(localStorage.getItem("novaCoins")) || 0;

    const oldBalance =
      Number(localStorage.getItem("novaBalance")) || 0;

    if (
      Number(savedData.coins || 0) === 0 &&
      oldCoins > 0
    ) {
      savedData.coins = oldCoins;
      savedData.balance = oldBalance;

      await setDoc(userRef, savedData, {
        merge: true
      });
    }

    // LOAD DAILY CHECK-IN DATE
    localStorage.setItem(
      "novaCheckin",
      savedData.lastCheckin || ""
    );

    // LOAD COINS AND BALANCE
    if (window.novaApplyData) {
      window.novaApplyData(savedData);
    }

    localStorage.setItem("novaUser", name);

    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("profileName").innerText =
      name.charAt(0).toUpperCase();

    alert("Welcome back, " + name + "!");

  } catch (error) {
    alert("Login failed: " + error.message);
  }
};

// FORGOT PASSWORD
window.resetPassword = async function() {
  const email = document.getElementById("email").value.trim();

  if (!email) {
    alert("Please enter your registered email!");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    alert("Password reset link sent! Check your email.");

  } catch (error) {
    alert("Error: " + error.message);
  }
};
