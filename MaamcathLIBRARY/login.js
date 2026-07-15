// ---------- NAV ----------
function showSection(id, btn) {
  document.querySelectorAll(".section").forEach(s => s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");

  document.querySelectorAll(".sidebar button").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

function logout() {
  window.location.href = "login.php";
}
