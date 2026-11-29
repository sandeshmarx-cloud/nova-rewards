
// ==========================================
// NOVA REWARDS - COMPLETE APP.JS
// ==========================================

// INITIAL DATA
let balance = Number(localStorage.getItem("novaBalance")) || 0;
let coins = Number(localStorage.getItem("novaCoins")) || 0;


// ==========================================
// UPDATE BALANCE
// ==========================================

function updateBalance() {
  const elements = {
    balance: balance.toFixed(2),
    coins: coins,
    earnCoins: coins,
    walletCoins: coins,
    cashBalance: balance.toFixed(2),
    profileCoins: coins
  };

  Object.keys(elements).forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.innerText = elements[id];
    }
  });
}


// ==========================================
// SAVE DATA TO FIREBASE
// ==========================================

async function saveWalletData() {
  if (!window.novaSaveData) {
    throw new Error("Firebase is not ready. Please login again.");
  }

  await window.novaSaveData({
    coins: coins,
    balance: balance
  });
}


// ==========================================
// LOAD FIREBASE DATA
// ==========================================


window.novaApplyData = function(data) {
  if (!data) return;

  coins = Number(data.coins) || 0;
  balance = Number(data.balance) || 0;

  localStorage.setItem("novaCoins", coins);
  localStorage.setItem("novaBalance", balance);

  if (data.lastCheckin !== undefined) {
    localStorage.setItem(
      "novaCheckin",
      data.lastCheckin || ""
    );
  }

  // SHOW UNIQUE REFERRAL CODE
  const referralElement = document.getElementById("referralCode");

  if (referralElement && data.referralCode) {
    referralElement.innerText = data.referralCode;
  }

  updateBalance();
};



// ==========================================
// PAGE NAVIGATION
// ==========================================

function hideAllPages() {
  const pages = [
    "homePage",
    "earnPage",
    "walletPage",
    "profilePage"
  ];

  pages.forEach(id => {
    const page = document.getElementById(id);
    if (page) page.style.display = "none";
  });
}


// NAVIGATION ACTIVE STATE
function setActiveNav(index) {
  document.querySelectorAll(".navbar > div").forEach((item, i) => {
    item.classList.toggle("active", i === index);
  });
}


// ==========================================
// HOME PAGE
// ==========================================

function showHomePage() {
  hideAllPages();

  const page = document.getElementById("homePage");
  if (page) page.style.display = "block";

  setActiveNav(0);
  updateBalance();

  window.scrollTo({ top: 0, behavior: "smooth" });
}


// ==========================================
// EARN PAGE
// ==========================================

function showEarnPage() {
  hideAllPages();

  const page = document.getElementById("earnPage");
  if (page) page.style.display = "block";

  setActiveNav(1);
  updateBalance();

  window.scrollTo({ top: 0, behavior: "smooth" });
}


// ==========================================
// WALLET PAGE
// ==========================================

function showWalletPage() {
  hideAllPages();

  const page = document.getElementById("walletPage");
  if (page) page.style.display = "block";

  setActiveNav(2);
  updateBalance();
  showTransactions();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showWallet() {
  showWalletPage();
}


// ==========================================
// PROFILE PAGE
// ==========================================

function showProfilePage() {
  hideAllPages();

  const page = document.getElementById("profilePage");
  if (page) page.style.display = "block";

  setActiveNav(3);

  const fullName = document.getElementById("profileFullName");

  if (fullName) {
    fullName.innerText =
      localStorage.getItem("novaUser") || "NOVA USER";
  }

  updateBalance();

  window.scrollTo({ top: 0, behavior: "smooth" });
}


// ==========================================
// TASKS
// ==========================================

function openTask(taskName) {
  if (taskName === "Daily Check-in") {
    dailyCheckin();
  } else {
    alert(taskName + " coming soon!");
  }
}


// ==========================================
// DAILY CHECK-IN
// ==========================================

async function dailyCheckin() {
  const today = new Date().toDateString();

  if (localStorage.getItem("novaCheckin") === today) {
    alert("Already checked in today!");
    return;
  }

  const oldCoins = coins;

  coins += 10;

  localStorage.setItem("novaCoins", coins);
  localStorage.setItem("novaCheckin", today);

  updateBalance();

  try {
    if (!window.novaSaveData) {
      throw new Error("Firebase is not ready.");
    }

    await window.novaSaveData({
      coins: coins,
      balance: balance,
      lastCheckin: today
    });

    alert("Congratulations! 10 Coins Earned!");

  } catch (error) {
    coins = oldCoins;

    localStorage.setItem("novaCoins", coins);
    localStorage.setItem("novaCheckin", "");

    updateBalance();

    alert("Check-in save failed. Please try again.");
    console.error(error);
  }
}


// ==========================================
// CONVERT COINS INTO WALLET BALANCE
// ==========================================

async function convertCoins() {
  const message = document.getElementById("convertMessage");

  const convertibleCoins = Math.floor(coins / 100) * 100;

  if (convertibleCoins < 100) {
    message.innerText = "You need at least 100 coins to convert!";
    return;
  }

  const oldCoins = coins;
  const oldBalance = balance;

  const rupees = convertibleCoins / 100;

  coins -= convertibleCoins;
  balance += rupees;

  localStorage.setItem("novaCoins", coins);
  localStorage.setItem("novaBalance", balance);

  updateBalance();

  try {
    await saveWalletData();

    message.innerText =
      "Success! " + convertibleCoins +
      " coins converted into ₹" + rupees.toFixed(2);

  } catch (error) {
    coins = oldCoins;
    balance = oldBalance;

    localStorage.setItem("novaCoins", coins);
    localStorage.setItem("novaBalance", balance);

    updateBalance();

    message.innerText = "Conversion failed. Please try again.";
    console.error(error);
  }
}


// ==========================================
// REFERRAL
// ==========================================

function openReferral() {
  alert("Your referral code: NOVA2026");
}


function copyReferral() {
  const element = document.getElementById("referralCode");
  const message = document.getElementById("referralMessage");

  if (!element || !message) return;

  const code = element.innerText;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code)
      .then(() => {
        message.innerText = "✓ Referral code copied successfully!";
      })
      .catch(() => {
        message.innerText = "Please copy: " + code;
      });
  } else {
    message.innerText = "Please copy: " + code;
  }
}


function shareReferral() {
  const element = document.getElementById("referralCode");
  if (!element) return;

  const code = element.innerText;

  const message =
    "Join NOVA REWARDS! ✨\nMy referral code: " + code;

  if (navigator.share) {
    navigator.share({
      title: "NOVA REWARDS",
      text: message
    }).catch(error => console.log(error));

  } else {
    window.open(
      "https://wa.me/?text=" + encodeURIComponent(message),
      "_blank"
    );
  }
}


// ==========================================
// REFERRAL STATS
// ==========================================

function updateReferralStats() {
  const referrals =
    Number(localStorage.getItem("novaReferrals")) || 0;

  const rewards =
    Number(localStorage.getItem("novaReferralRewards")) || 0;

  const total = document.getElementById("totalReferrals");
  const reward = document.getElementById("referralRewards");

  if (total) total.innerText = referrals;
  if (reward) reward.innerText = rewards;
}


// ==========================================
// WITHDRAWAL REQUEST - DEMO ONLY
// ==========================================

async function requestWithdrawal() {
  const upi = document.getElementById("upiId").value.trim();

  const amount = Number(
    document.getElementById("withdrawAmount").value
  );

  const message = document.getElementById("withdrawMessage");

  if (!/^[\w.-]+@[\w.-]+$/.test(upi)) {
    message.innerText = "Please enter a valid UPI ID!";
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    message.innerText = "Enter a valid withdrawal amount!";
    return;
  }

  if (amount > balance) {
    message.innerText = "Insufficient demo balance!";
    return;
  }

  const oldBalance = balance;

  balance -= amount;

  localStorage.setItem("novaBalance", balance);
  updateBalance();

  try {
    await saveWalletData();

    const transactions = JSON.parse(
      localStorage.getItem("novaTransactions") || "[]"
    );

    transactions.unshift({
      amount: amount,
      upi: upi,
      status: "Demo Request",
      date: new Date().toLocaleString()
    });

    localStorage.setItem(
      "novaTransactions",
      JSON.stringify(transactions)
    );

    message.innerText = "Demo request saved successfully!";

    document.getElementById("upiId").value = "";
    document.getElementById("withdrawAmount").value = "";

    showTransactions();

  } catch (error) {
    balance = oldBalance;

    localStorage.setItem("novaBalance", balance);
    updateBalance();

    message.innerText = "Firebase save failed. Please try again.";

    console.error(error);
  }
}


// ==========================================
// TRANSACTION HISTORY
// ==========================================

function showTransactions() {
  const history = document.getElementById("transactionHistory");

  if (!history) return;

  const transactions = JSON.parse(
    localStorage.getItem("novaTransactions") || "[]"
  );

  history.innerHTML = "";

  if (transactions.length === 0) {
    history.innerText = "No transactions yet.";
    return;
  }

  transactions.forEach(item => {
    const entry = document.createElement("div");

    entry.style.padding = "15px 0";
    entry.style.borderBottom = "1px solid #51452e";

    const title = document.createElement("h3");
    title.innerText = "₹" + Number(item.amount).toFixed(2);
    title.style.color = "#f5d995";

    const status = document.createElement("p");
    status.innerText = "◈ " + item.status;

    const date = document.createElement("small");
    date.innerText = item.date;

    const upi = document.createElement("small");
    upi.innerText = "UPI: " + item.upi;

    entry.appendChild(title);
    entry.appendChild(status);
    entry.appendChild(date);
    entry.appendChild(upi);

    history.appendChild(entry);
  });
}


// ==========================================
// LOGOUT
// ==========================================

function logout() {
  localStorage.removeItem("novaUser");
  location.reload();
}


// ==========================================
// WEBSITE START
// ==========================================

window.addEventListener("load", function() {
  const user = localStorage.getItem("novaUser");

  if (user) {
    const loginScreen = document.getElementById("loginScreen");
    const profileName = document.getElementById("profileName");

    if (loginScreen) loginScreen.style.display = "none";

    if (profileName) {
      profileName.innerText = user.charAt(0).toUpperCase();
    }
  }

  updateBalance();
  updateReferralStats();
  showTransactions();
  showHomePage();
});

function copyReferralLink() {
  const code = document.getElementById("referralCode").innerText;

  const link = window.location.href.split("?")[0] +
    "?ref=" + encodeURIComponent(code);

  const message = document.getElementById("referralLinkMessage");

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(link)
      .then(() => {
        message.innerText = "Referral link copied successfully!";
      })
      .catch(() => {
        message.innerText = link;
      });
  } else {
    message.innerText = link;
  }
}
// ==========================================
// NOVA REFERRAL SYSTEM - FREE DEMO
// ==========================================

// SAVE REFERRAL CODE FROM LINK
(function() {
  const params = new URLSearchParams(window.location.search);
  const refCode = params.get("ref");

  if (refCode && !localStorage.getItem("novaUser")) {
    localStorage.setItem("novaPendingReferral", refCode);
  }
})();

// GET PENDING REFERRAL CODE
function getPendingReferral() {
  return localStorage.getItem("novaPendingReferral") || "";
}

// CLEAR REFERRAL CODE
function clearPendingReferral() {
  localStorage.removeItem("novaPendingReferral");
}
