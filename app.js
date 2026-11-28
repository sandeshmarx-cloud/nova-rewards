
let balance = Number(localStorage.getItem("novaBalance")) || 0;
let coins = Number(localStorage.getItem("novaCoins")) || 0;

// UPDATE BALANCE
function updateBalance() {
  document.getElementById("balance").innerText = balance.toFixed(2);
  document.getElementById("coins").innerText = coins;
  document.getElementById("earnCoins").innerText = coins;
  document.getElementById("walletCoins").innerText = coins;
  document.getElementById("cashBalance").innerText = balance.toFixed(2);
}

// HIDE ALL PAGES
function hideAllPages() {
  document.querySelector(".welcome").style.display = "none";
  document.querySelector(".stats").style.display = "none";
  document.querySelector("main > .wallet").style.display = "none";

  document.querySelectorAll("main > .section").forEach(section => {
    section.style.display = "none";
  });

  document.getElementById("walletPage").style.display = "none";
  document.getElementById("profilePage").style.display = "none";
}

// HOME
function showHomePage() {
  hideAllPages();

  document.querySelector(".welcome").style.display = "block";
  document.querySelector(".stats").style.display = "grid";
  document.querySelector("main > .wallet").style.display = "block";

  document.querySelectorAll("main > .section").forEach(section => {
    if (section.id !== "earnPage") {
      section.style.display = "block";
    }
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// EARN
function showEarnPage() {
  hideAllPages();
  document.getElementById("earnPage").style.display = "block";
  updateBalance();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// WALLET
function showWalletPage() {
  hideAllPages();
  document.getElementById("walletPage").style.display = "block";
  updateBalance();
  showTransactions();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showWallet() {
  showWalletPage();
}

// TASKS
function openTask(taskName) {
  if (taskName === "Daily Check-in") {
    dailyCheckin();
  } else {
    alert(taskName + " coming soon!");
  }
}

// DAILY CHECK-IN
function dailyCheckin() {
  const today = new Date().toDateString();

  if (localStorage.getItem("novaCheckin") === today) {
    alert("Already checked in today!");
    return;
  }

  coins += 10;

  localStorage.setItem("novaCoins", coins);
  localStorage.setItem("novaCheckin", today);

  updateBalance();
  alert("Congratulations! 10 Coins Earned!");
}

// REFERRAL
function openReferral() {
  alert("Your referral code: NOVA2026");
}

// SIGNUP
function signup() {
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

  localStorage.setItem("novaUser", name);

  document.getElementById("loginScreen").style.display = "none";
  document.getElementById("profileName").innerText =
    name.charAt(0).toUpperCase();

  alert("Welcome to NOVA, " + name + "!");
}

// LOGOUT
function logout() {
  localStorage.removeItem("novaUser");
  location.reload();
}

// WITHDRAWAL REQUEST - DEMO ONLY
function requestWithdrawal() {
  const upi = document.getElementById("upiId").value.trim();
  const amount = Number(document.getElementById("withdrawAmount").value);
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

  const transactions = JSON.parse(
    localStorage.getItem("novaTransactions") || "[]"
  );

  transactions.unshift({
    amount: amount,
    upi: upi,
    status: "Demo Request",
    date: new Date().toLocaleString()
  });

  localStorage.setItem("novaTransactions", JSON.stringify(transactions));

  balance -= amount;
  localStorage.setItem("novaBalance", balance);

  updateBalance();

  message.innerText = "Demo request saved successfully!";

  document.getElementById("upiId").value = "";
  document.getElementById("withdrawAmount").value = "";

  showTransactions();
}

// TRANSACTION HISTORY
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

// WEBSITE START
window.onload = function() {
  const user = localStorage.getItem("novaUser");

  if (user) {
    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("profileName").innerText =
      user.charAt(0).toUpperCase();
  }

  updateBalance();
  showTransactions();
  showHomePage();
};
// COPY REFERRAL CODE
function copyReferral() {
  const code = document.getElementById("referralCode").innerText;

  navigator.clipboard.writeText(code).then(() => {
    document.getElementById("referralMessage").innerText =
      "✓ Referral code copied successfully!";
  }).catch(() => {
    document.getElementById("referralMessage").innerText =
      "Please copy: " + code;
  });
}// SHARE REFERRAL
function shareReferral() {
  const code = document.getElementById("referralCode").innerText;

  const message = "Join NOVA REWARDS! ✨\nMy referral code: " + code;

  if (navigator.share) {
    navigator.share({
      title: "NOVA REWARDS",
      text: message
    });
  } else {
    window.open(
      "https://wa.me/?text=" + encodeURIComponent(message),
      "_blank"
    );
  }
}// REFERRAL STATS
function updateReferralStats() {
  const referrals = Number(localStorage.getItem("novaReferrals")) || 0;
  const rewards = Number(localStorage.getItem("novaReferralRewards")) || 0;

  document.getElementById("totalReferrals").innerText = referrals;
  document.getElementById("referralRewards").innerText = rewards;
}

window.addEventListener("load", updateReferralStats);// PROFILE PAGE
function showProfilePage() {
  hideAllPages();

  document.getElementById("profilePage").style.display = "block";
  document.getElementById("profileFullName").innerText =
    localStorage.getItem("novaUser") || "NOVA USER";
  document.getElementById("profileCoins").innerText = coins;

  window.scrollTo({ top: 0, behavior: "smooth" });
}