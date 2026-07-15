let remaining = 3600;
let approvedAlertShown = false;
let totalAllowedSeconds = 3600;

// ANALOG CLOCK ANIMATION
function updateAnalogClock() {
  const now = new Date();
  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const hourDeg = (hours * 30) + (minutes * 0.5);
  const minuteDeg = minutes * 6;
  const secondDeg = seconds * 6;

  const hourHand = document.getElementById("hourHand");
  const minuteHand = document.getElementById("minuteHand");
  const secondHand = document.getElementById("secondHand");

  if (hourHand) hourHand.style.transform = `rotate(${hourDeg}deg)`;
  if (minuteHand) minuteHand.style.transform = `rotate(${minuteDeg}deg)`;
  if (secondHand) secondHand.style.transform = `rotate(${secondDeg}deg)`;
}

setInterval(updateAnalogClock, 1000);
updateAnalogClock();

// CLOCK
function updateTime() {
  const now = new Date();
  document.getElementById("currentTime").textContent =
    now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
setInterval(updateTime, 1000);
updateTime();

// SYNC SESSION STATE
function syncRemaining() {
  fetch("session_remaining.php?id=" + sessionId)
    .then(res => res.json())
    .then(data => {
      
      // Check if session is invalid or missing
      if (!data || data.error) {
        console.error("Session error:", data);
        return;
      }

      if (data.kicked) {
        Swal.fire({
          icon: "error",
          title: "Session Ended",
          text: "You have been logged out by the librarian",
          allowOutsideClick: false,
          allowEscapeKey: false
        }).then(() => window.location.href = "record.php");
        return;
      }

      remaining = data.remaining;
      
      // Prevent negative remaining time from showing
      if (remaining < 0) remaining = 0;
      
      const extStatus = data.extension_status;

      const h = Math.floor(remaining / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;

      const countdown = document.getElementById("timerDisplay");
      countdown.textContent =
        `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;

      // 🔥 Urgency states
      countdown.classList.remove("warning", "danger");
      if (remaining <= 300) countdown.classList.add("danger");
      else if (remaining <= 900) countdown.classList.add("warning");

      // 📊 Progress bar
      const percent = (remaining / totalAllowedSeconds) * 100;
      const bar = document.getElementById("progressFill");
      if (bar) bar.style.width = percent + "%";

      const extBox = document.getElementById("extStatus");

      if (extStatus === "waiting") {
        extBox.innerHTML = `<span style="color:#8b4513; font-weight:700;">Extension Requested</span>`;
      }
      else if (extStatus === "approved") {

        // 🔔 SweetAlert ONCE
        if (!approvedAlertShown) {
          approvedAlertShown = true;

          Swal.fire({
            icon: "success",
            title: "Extension Approved",
            text: "+30 minutes has been added to your time",
            timer: 2500,
            showConfirmButton: false
          });

          // update total allowed time
          totalAllowedSeconds += 1800;
        }

        // disable extend button
        const extendBtn = document.querySelector(".timer-btn.primary");
        if (extendBtn) extendBtn.disabled = true;

        // remove inline message
        extBox.innerHTML = "";
      }
      else if (extStatus === "denied") {
        extBox.innerHTML = `<span style="color:red;">Extension Denied</span>`;
      }
      else {
        extBox.innerHTML = "";
      }

      if (remaining <= 0) autoEndSession();
    })
    .catch(err => {
      console.error("Error syncing session:", err);
    });
}

setInterval(syncRemaining, 1000);

// Initial sync after a short delay to ensure page is loaded
setTimeout(syncRemaining, 500);

// ----------------------
// MANUAL END SESSION
// ----------------------
function showEndConfirmation() {
    Swal.fire({
        icon: "warning",
        title: "End Session?",
        text: "Your session will be logged.",
        showCancelButton: true,
        confirmButtonText: "End Session",
        cancelButtonText: "Cancel"
    }).then(result => {
        if (result.isConfirmed) {
            endSession();
        }
    });
}

function endSession() {
    fetch(`session_end.php?id=${sessionId}`)
        .then(res => res.json())
        .then(data => {
            if (data.status === "ok") {
                Swal.fire({
                    icon: "success",
                    title: "Session Ended",
                    text: "Your usage has been recorded.",
                    confirmButtonText: "OK"
                }).then(() => {
                    window.location.href = "record.php";
                });
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: `Session not found (ID: ${data.id})`
                });
            }
        })
        .catch(err => {
            Swal.fire({
                icon: "error",
                title: "Database Error",
                text: "Could not update session."
            });
            console.error(err);
        });
}

// ----------------------
// EXTEND SESSION
// ----------------------
function showExtendConfirmation() {
    Swal.fire({
        icon: "info",
        title: "Extend Session?",
        text: "30 minutes will be added.",
        showCancelButton: true,
        confirmButtonText: "Extend 30min",
        cancelButtonText: "Cancel"
    }).then(result => {
        if (result.isConfirmed) {
            remaining += 1800;
        }
    });
}

// ----------------------
// AUTO-END SESSION
// ----------------------
function autoEndSession() {
    Swal.fire({
        icon: "warning",
        title: "Time Expired",
        text: "Session ended automatically.",
        showConfirmButton: false,
        timer: 2000
    });

    setTimeout(() => {
        fetch(`session_end.php?id=${sessionId}`)
            .then(() => {
                window.location.href = "record.php";
            });
    }, 2000);
}
