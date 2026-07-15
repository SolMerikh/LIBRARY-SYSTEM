// ==========================
// HELPER FUNCTIONS
// ==========================

// Helper function to format PC number - removes duplicate "PC #" prefix
function formatPCNumber(pcNumber) {
  // Remove any existing "PC #" or "PC" prefix
  let num = pcNumber.toString().replace(/^(PC\s*#?\s*)/i, '');
  return `PC #${num}`;
}

// ==========================
// LOGIN / LOGOUT (keep)
// ==========================
function login() {
  const u = document.getElementById("username").value;
  const p = document.getElementById("password").value;

  if (u === "admin" && p === "admin") {
    window.location.href = "dashboard.php";
  } else {
    document.getElementById("loginError").innerText = "Invalid credentials";
  }
}

function logout() {
  window.location.href = "login.php";
}


// ==========================
// ADD STUDENT MODAL
// ==========================
function showAddStudentModal() {
  const modalHTML = `
    <div class="modal-overlay active" id="studentModal" onclick="closeStudentModal(event)">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2>Student Information</h2>
          <button class="modal-close" onclick="closeStudentModal()">✕</button>
        </div>
        <div class="modal-body">
          <form id="addStudentForm" onsubmit="event.preventDefault(); submitStudent();">
            <div class="form-row">
              <div class="form-label">Student No.:</div>
              <input type="text" class="form-input" id="modalStudentNo" placeholder="e.g. 2023022-S, 2023022-N, or 2023022-C" maxlength="11" required>
            </div>
            <div class="form-row">
              <div class="form-label">Name:</div>
              <input type="text" class="form-input" id="modalName" placeholder="Enter Name" required>
            </div>
            <div class="form-row">
              <div class="form-label">Year:</div>
              <select class="form-input" id="modalYear" name="year" required>
    <option value="" disabled selected>Select Year Level</option>
    <option value="1">1st Year</option>
    <option value="2">2nd Year</option>
    <option value="3">3rd Year</option>
    <option value="4">4th Year</option>
    <option value="5">Irregular</option>
</select>
            </div>
            <div class="form-row">
              <div class="form-label">Course:</div>
              <input type="text" class="form-input" id="modalCourse" placeholder="Enter Course" required>
            </div>
            <div class="modal-buttons">
              <button type="button" class="modal-btn back" onclick="closeStudentModal()">Back</button>
              <button type="submit" class="modal-btn save">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
  
  // Remove existing modal if any
  const existingModal = document.getElementById('studentModal');
  if (existingModal) {
    existingModal.remove();
  }
  
  // Add modal to body
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  document.getElementById('modalStudentNo').addEventListener('input', function () {
  // Check if user is typing a suffix (ends with - or -S/-N/-C)
  const suffixMatch = this.value.match(/^(\d+)(-(S|N|C)?)$/i);
  
  let digits = this.value.replace(/[^0-9]/g, '');  // extract digits only
  if (digits.length > 8) digits = digits.slice(0, 8); // cap at 8 digits

  // If they already typed a dash, let them finish typing the letter
  if (this.value.includes('-')) {
    const parts = this.value.split('-');
    const letterPart = parts[1].toUpperCase().replace(/[^SNC]/g, '').slice(0, 1);
    this.value = digits + (letterPart ? `-${letterPart}` : '-');
    return;
  }

  // Auto-append '-' once they hit 7+ digits
  this.value = digits.length >= 7 ? digits + '-' : digits;
});
}


function closeStudentModal(event) {
  // Close if clicking overlay, close button, or back button
  if (!event || event.target.classList.contains('modal-overlay') || event.target.classList.contains('modal-close')) {
    const modal = document.getElementById('studentModal');
    if (modal) {
      modal.classList.remove('active');
      setTimeout(() => modal.remove(), 300);
    }
  }
}

function submitStudent() {
  const studentNo = document.getElementById('modalStudentNo').value.trim();
  const name = document.getElementById('modalName').value.trim();
  const year = document.getElementById('modalYear').value.trim();
  const course = document.getElementById('modalCourse').value.trim();

  if (!studentNo || !name || !year || !course) {
    Swal.fire('Error', 'Please fill in all fields', 'error');
    return;
  }
  const studentNoPattern = /^\d{7,8}-(S|N|C)$/;
if (!studentNoPattern.test(studentNo)) {
  Swal.fire('Invalid Student Number', 'Student number must be 7-8 digits followed by "-S", "-N", or "-C"<br><b>Example: 2023022-S, 2023022-N, or 2023022-C</b>', 'error');
  return;
}
  const data = new URLSearchParams();
  data.append("studentNo", studentNo);
  data.append("name", name);
  data.append("year", year);
  data.append("course", course);

  fetch("api_add_student.php", {
    method: "POST",
    body: data
  })
  .then(res => res.json())
  .then(res => {
    if (res.status !== "ok") {
      Swal.fire("Error", "Student already exists", "error");
      return;
    }

    const s = res.student;
    document.getElementById("studentTable").insertAdjacentHTML("beforeend", `
      <tr>
        <td>${s.student_number}</td>
        <td>${s.name}</td>
        <td>${s.year}</td>
        <td>${s.course}</td>
        <td>${s.uses_count}</td>
      </tr>
    `);

    Swal.fire("Success", "Student added successfully", "success");
    closeStudentModal();
    renderStudentsWithPagination(); // Refresh the paginated list
  })
  .catch(err => {
    Swal.fire("Error", "Student already exists", "error");
    console.error(err);
  });
}


// ==========================
// ADD PC MODAL
// ==========================
function showAddPCModal() {
  const modalHTML = `
    <div class="modal-overlay active" id="pcAddModal" onclick="closePCAddModal(event)">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2>PC Information</h2>
          <button class="modal-close" onclick="closePCAddModal()">✕</button>
        </div>
        <div class="modal-body">
          <form id="addPCForm" onsubmit="event.preventDefault(); submitPC();">
            <div class="form-row">
              <div class="form-label">Computer No.:</div>
              <input type="text" class="form-input" id="modalPCNo" placeholder="Enter Computer No" required>
            </div>
            <div class="form-row">
              <div class="form-label">Processor:</div>
              <input type="text" class="form-input" id="modalCPU" placeholder="Enter Processor" required>
            </div>
            <div class="form-row">
              <div class="form-label">Ram:</div>
              <input type="text" class="form-input" id="modalRAM" placeholder="Enter Ram" required>
            </div>
            <div class="form-row">
              <div class="form-label">Storage:</div>
              <input type="text" class="form-input" id="modalStorage" placeholder="Enter Storage" required>
            </div>

            <div class="form-row">
              <div class="form-label">Mouse:</div>
              <input type="text" class="form-input" id="modalMouse" placeholder="Enter Mouse" required>
            </div>

            <div class="form-row">
              <div class="form-label">Keyboard:</div>
              <input type="text" class="form-input" id="modalKeyboard" placeholder="Enter Keyboard" required>
            </div>

            <div class="modal-buttons">
              <button type="button" class="modal-btn back" onclick="closePCAddModal()">Back</button>
              <button type="submit" class="modal-btn save">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
  
  // Remove existing modal if any
  const existingModal = document.getElementById('pcAddModal');
  if (existingModal) {
    existingModal.remove();
  }
  
  // Add modal to body
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function showUpdatePCModal(pc){

const modalHTML = `
<div class="modal-overlay active" id="updatePCModal" onclick="closeUpdatePCModal(event)">
<div class="modal-content" onclick="event.stopPropagation()">

<div class="modal-header">
<h2>Update PC</h2>
<button class="modal-close" onclick="closeUpdatePCModal()">✕</button>
</div>

<div class="modal-body">

<form onsubmit="event.preventDefault(); updatePC(${pc.id});">

<div class="form-row">
<div class="form-label">Computer No</div>
<input class="form-input" id="updatePCNo" value="${pc.computer_number}" required>
</div>

<div class="form-row">
<div class="form-label">CPU</div>
<input class="form-input" id="updateCPU" value="${pc.cpu}" required>
</div>

<div class="form-row">
<div class="form-label">RAM</div>
<input class="form-input" id="updateRAM" value="${pc.ram}" required>
</div>

<div class="form-row">
<div class="form-label">Storage</div>
<input class="form-input" id="updateStorage" value="${pc.storage}" required>
</div>

<div class="form-row">
<div class="form-label">Mouse</div>
<input class="form-input" id="updateMouse" value="${pc.mouse}">
</div>

<div class="form-row">
<div class="form-label">Keyboard</div>
<input class="form-input" id="updateKeyboard" value="${pc.keyboard}">
</div>

<div class="modal-buttons">
<button type="button" class="modal-btn back" onclick="closeUpdatePCModal()">Cancel</button>
<button type="submit" class="modal-btn save">Update</button>
</div>

</form>

</div>
</div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", modalHTML);

}

function closeUpdatePCModal(event){

if(!event || event.target.classList.contains("modal-overlay") || event.target.classList.contains("modal-close")){

const modal = document.getElementById("updatePCModal");

if(modal){
modal.remove();
}

}

}

function updatePC(id){

const data = new URLSearchParams();

data.append("id", id);
data.append("pcNo", document.getElementById("updatePCNo").value);
data.append("cpu", document.getElementById("updateCPU").value);
data.append("ram", document.getElementById("updateRAM").value);
data.append("storage", document.getElementById("updateStorage").value);
data.append("mouse", document.getElementById("updateMouse").value);
data.append("keyboard", document.getElementById("updateKeyboard").value);

fetch("api_update_pc.php",{
method:"POST",
body:data
})
.then(res=>res.text())
.then(res=>{

console.log("SERVER:",res);

const dataJSON = JSON.parse(res);

if(dataJSON.status==="ok"){

Swal.fire("Updated","PC updated successfully","success");

closeUpdatePCModal();
renderPCsWithPagination();
renderDashboard();

}else{

Swal.fire("Error",dataJSON.msg || "Update failed","error");

}

});

}

function closePCAddModal(event) {
  // Close if clicking overlay, close button, or back button
  if (!event || event.target.classList.contains('modal-overlay') || event.target.classList.contains('modal-close')) {
    const modal = document.getElementById('pcAddModal');
    if (modal) {
      modal.classList.remove('active');
      setTimeout(() => modal.remove(), 300);
    }
  }
}

function submitPC() {
  const pcNo = document.getElementById('modalPCNo').value.trim();
  const cpu = document.getElementById('modalCPU').value.trim();
  const ram = document.getElementById('modalRAM').value.trim();
  const storage = document.getElementById('modalStorage').value.trim();
  const mouse = document.getElementById('modalMouse').value.trim();
  const keyboard = document.getElementById('modalKeyboard').value.trim();

  if (!pcNo || !cpu || !ram || !storage || !mouse || !keyboard) {
    Swal.fire('Error', 'Please fill in all fields', 'error');
    return;
  }

  const data = new URLSearchParams();
  data.append("pcNo", pcNo);
  data.append("cpu", cpu);
  data.append("ram", ram);
  data.append("storage", storage);
  data.append("keyboard", keyboard);
  data.append("mouse", mouse);

  fetch("api_add_pc.php", {
    method: "POST",
    body: data
  })
  .then(res => res.json())
.then(data => {

if(data.status === "ok"){
Swal.fire("Success", data.message, "success");
closePCAddModal();
renderPCsWithPagination();
}else{
Swal.fire("Error", data.message, "error");
}
  })
  .catch(err => {
    Swal.fire("Error", "Failed to add PC", "error");
    console.error(err);
  });
}


// ==========================
// SHOW PC DETAILS MODAL
// ==========================
function showPCDetails(pc, sessionData) {
  const isUnavailable = pc.pc_status === "UNAVAILABLE";
  const inUse = sessionData && !isUnavailable;
  
  let statusText = isUnavailable ? 'Unavailable' : (inUse ? 'In Use' : 'Available');
  let statusClass = isUnavailable ? 'status-unavailable' : (inUse ? 'status-in-use' : 'status-available');
  
  let userInfo = '';
  let timeInfo = '';
  
  if (inUse && sessionData) {
    // Get login time - either from sessionData or calculate from current time
    let loginTime = sessionData.login_time || 'N/A';
    
    userInfo = `
      <div class="info-row">
        <div class="info-label">User:</div>
        <div class="info-value">${pc.pc_user}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Since:</div>
        <div class="info-value">${loginTime}</div>
      </div>
    `;
    
    let h = Math.floor(sessionData.remaining / 3600).toString().padStart(2, "0");
    let m = Math.floor((sessionData.remaining % 3600) / 60).toString().padStart(2, "0");
    let s = Math.floor(sessionData.remaining % 60).toString().padStart(2, "0");
    
    timeInfo = `
      <div class="info-row">
        <div class="info-label">Time Remaining:</div>
        <div class="info-value status-in-use">${h}:${m}:${s}</div>
      </div>
    `;
  }
  
  const modalHTML = `
    <div class="modal-overlay active" id="pcModal" onclick="closePCModal(event)">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2>${formatPCNumber(pc.computer_number)} Information</h2>
          <button class="modal-close" onclick="closePCModal()">✕</button>
        </div>
        <div class="modal-body">
          <div class="info-row">
            <div class="info-label">Status:</div>
            <div class="info-value ${statusClass}">${statusText}</div>
          </div>
          ${userInfo}
          <div class="info-row">
            <div class="info-label">Processor:</div>
            <div class="info-value">${pc.cpu}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Installed Ram:</div>
            <div class="info-value">${pc.ram}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Storage:</div>
            <div class="info-value">${pc.storage}</div>
          </div>
          ${timeInfo}
          ${isUnavailable ? `
          <div class="info-row">
            <div class="info-label">Reason:</div>
            <div class="info-value status-unavailable">${pc.reason_note || 'Under maintenance'}</div>
          </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
  
  // Remove existing modal if any
  const existingModal = document.getElementById('pcModal');
  if (existingModal) {
    existingModal.remove();
  }
  
  // Add modal to body
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closePCModal(event) {
  // Close if clicking overlay or close button
  if (!event || event.target.classList.contains('modal-overlay') || event.target.classList.contains('modal-close')) {
    const modal = document.getElementById('pcModal');
    if (modal) {
      modal.classList.remove('active');
      setTimeout(() => modal.remove(), 300);
    }
  }
}

// ==========================
// FREQUENT USERS MODAL
// ==========================
function showFrequentUsersModal(pcId, pcLabel) {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const modalHTML = `
    <div class="modal-overlay active" id="frequentUsersModal" onclick="closeFrequentUsersModal(event)">
      <div class="modal-content frequent-users-modal-content" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2>${pcLabel} — Most Frequent Users</h2>
          <button class="modal-close" onclick="closeFrequentUsersModal()">✕</button>
        </div>
        <div class="modal-body">
          <div class="frequent-users-filter">
            <select id="fuMonth">
              <option value="0">All Months</option>
              <option value="1">January</option>
              <option value="2">February</option>
              <option value="3">March</option>
              <option value="4">April</option>
              <option value="5">May</option>
              <option value="6">June</option>
              <option value="7">July</option>
              <option value="8">August</option>
              <option value="9">September</option>
              <option value="10">October</option>
              <option value="11">November</option>
              <option value="12">December</option>
            </select>
            <select id="fuYear">
              <option value="0">All Years</option>
            </select>
          </div>
          <div id="frequentUsersList" class="frequent-users-list">
            <p style="text-align:center;color:#999;">Loading...</p>
          </div>
        </div>
      </div>
    </div>
  `;

  const existing = document.getElementById('frequentUsersModal');
  if (existing) existing.remove();

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  // Populate year dropdown dynamically
  const yearSel = document.getElementById('fuYear');
  for (let y = currentYear; y >= currentYear - 5; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    yearSel.appendChild(opt);
  }

  // Default to All Months / All Years so full ranked list shows immediately
  document.getElementById('fuMonth').value = 0;
  document.getElementById('fuYear').value = 0;

  // Load data + bind filter changes
  loadFrequentUsers(pcId);

  document.getElementById('fuMonth').addEventListener('change', () => loadFrequentUsers(pcId));
  document.getElementById('fuYear').addEventListener('change', () => loadFrequentUsers(pcId));
}

function loadFrequentUsers(pcId) {
  const month = document.getElementById('fuMonth').value;
  const year  = document.getElementById('fuYear').value;
  const list  = document.getElementById('frequentUsersList');
  list.innerHTML = '<p style="text-align:center;color:#999;">Loading...</p>';

  fetch(`api_top_users_filtered.php?pc_id=${pcId}&month=${month}&year=${year}&limit=200`)
    .then(res => res.json())
    .then(data => {
      if (!data.length) {
        list.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">No session data for this period.</p>';
        return;
      }
      list.innerHTML = data.map((u, i) => `
        <div class="fu-row">
          <span class="fu-rank">#${i + 1}</span>
          <div class="fu-info">
            <span class="fu-name">${u.name}</span>
            <span class="fu-number">${u.student_number}</span>
          </div>
          <span class="fu-count">${u.sessions} session${u.sessions !== 1 ? 's' : ''}</span>
        </div>
      `).join('');
    })
    .catch(() => {
      list.innerHTML = '<p style="text-align:center;color:#d94a41;">Failed to load data.</p>';
    });
}

function closeFrequentUsersModal(event) {
  if (!event || event.target.classList.contains('modal-overlay') || event.target.classList.contains('modal-close')) {
    const modal = document.getElementById('frequentUsersModal');
    if (modal) {
      modal.classList.remove('active');
      setTimeout(() => modal.remove(), 300);
    }
  }
}


// ==========================
// NAVIGATION (keep)

let pcsLoading = false;


// =======================================
// DASHBOARD WITH SMOOTH LIVE COUNTDOWN
// =======================================
let sessionTimers = {}; // sessionId -> seconds

function renderDashboard() {
  fetch("api_get_pcs.php")
    .then(res => res.json())
    .then(pcs => {
      const container = document.getElementById("dashboardPCs");
      container.innerHTML = "";

      pcs.forEach(pc => {
        const inUse = pc.current_session_id !== null;
        const boxId = "pc" + pc.id;
        let box = document.getElementById(boxId);

        if (!box) {
          box = document.createElement("div");
          box.id = boxId;
          container.appendChild(box);
        }

        if (inUse) {
          fetch("session_remaining.php?id=" + pc.current_session_id)
            .then(res => res.json())
            .then(data => {
              sessionTimers[pc.current_session_id] = data.remaining;
              box.innerHTML = dashboardPCBox(pc, data);
            });
        } else {
          box.innerHTML = dashboardPCBox(pc, null);
        }
      });
    });
}

function dashboardPCBox(pc, sessionData) {
  const isUnavailable = pc.pc_status === "UNAVAILABLE";
  const inUse = sessionData && !isUnavailable;
  
  let statusClass = isUnavailable ? 'unavailable' : (inUse ? 'unavailable' : 'available');
  let statusText = isUnavailable ? 'Unavailable' : (inUse ? 'In Use' : 'Available');
  let statusBadgeClass = isUnavailable ? 'unavailable' : (inUse ? 'in-use' : 'available');
  
  let out = `
    <div class="pc-box ${statusClass}">
      <h3 style="margin: 0 0 12px 0;">${formatPCNumber(pc.computer_number)}</h3>
      <span class="status-badge ${statusBadgeClass}">Status: ${statusText}</span>
  `;

  if (isUnavailable) {
    out += `<p style="color:#d94a41; font-weight:600; margin-top:12px; font-size: 14px;">⚠️ ${pc.reason_note || 'Under maintenance'}</p>`;
  }

  if (inUse) {
    const sid = pc.current_session_id;

    let h = Math.floor(sessionData.remaining / 3600).toString().padStart(2, "0");
    let m = Math.floor((sessionData.remaining % 3600) / 60).toString().padStart(2, "0");
    let s = Math.floor(sessionData.remaining % 60).toString().padStart(2, "0");

    out += `
      <div style="margin-top: 12px;">
        <p style="margin: 8px 0;"><b>User:</b> ${pc.pc_name}</p>
        <p style="margin: 8px 0; font-size: 12px; color: #666;">${pc.pc_user}</p>
        <p style="margin: 12px 0 8px 0;"><b>Remaining Time:</b></p>
        <p style="font-size: 20px; font-weight: 700; color: #c41e3a; margin: 4px 0;"><span class="remaining" data-session="${sid}">
          ${h}:${m}:${s}
        </span></p>
      </div>
    `;

    if (Number(pc.extension_request) === 1 && pc.extension_status?.trim().toLowerCase() === "waiting") {
      out += `
        <div class="ext-box">
          <p>⏰ Extension Requested (+30 mins)</p>
          <button onclick="approveExt(${sid})">✓ Approve</button>
          <button onclick="denyExt(${sid})">✗ Deny</button>
        </div>
      `;
    } else if (pc.extension_status === "approved") {
      out += `<p style="color:#53b460; font-weight:600; margin-top:10px; font-size: 13px;">✓ Extension Approved</p>`;
    } else if (pc.extension_status === "denied") {
      out += `<p style="color:#d94a41; font-weight:600; margin-top:10px; font-size: 13px;">✗ Extension Denied</p>`;
    }
  }

  // Add Show Details + Frequent Users buttons at the bottom
  out += `
    <div style="flex-grow: 1;"></div>
    <button class="show-details-btn" onclick="showPCDetails(${JSON.stringify(pc).replace(/"/g, '&quot;')}, ${sessionData ? JSON.stringify(sessionData).replace(/"/g, '&quot;') : 'null'})">Show details ▼</button>
    <button class="frequent-users-btn" onclick="showFrequentUsersModal(${pc.id}, '${formatPCNumber(pc.computer_number)}')">Most Frequent Users ▼</button>
  `;

  out += `</div>`;
  return out;
}

// Smooth countdown (local) every 1 sec
setInterval(() => {
  document.querySelectorAll(".remaining").forEach(el => {
    const sid = el.dataset.session;
    let r = sessionTimers[sid];
    if (r > 0) {
      sessionTimers[sid] = --r;
      el.textContent =
        String(Math.floor(r / 3600)).padStart(2,"0") + ":" +
        String(Math.floor(r % 3600 / 60)).padStart(2,"0") + ":" +
        String(r % 60).padStart(2,"0");
    }
  });
}, 1000);



// ==========================
// ACTIONS: APPROVE / DENY EXT
// ==========================
function approveExt(id) {
  Swal.fire({
    icon: "question",
    title: "Approve extension?",
    text: "+30 minutes will be added",
    showCancelButton: true,
    confirmButtonText: "Approve",
  }).then(r => {
    if (r.isConfirmed) {
      fetch(`session_approve.php?id=${id}`)
        .then(r => r.json())
        .then(renderDashboard);
    }
  });
}

function denyExt(id) {
  Swal.fire({
    icon: "warning",
    title: "Deny extension?",
    showCancelButton: true,
    confirmButtonText: "Deny",
  }).then(r => {
    if (r.isConfirmed) {
      fetch(`session_deny.php?id=${id}`)
        .then(r => r.json())
        .then(renderDashboard);
    }
  });
}


// ==========================
// STUDENTS
// ==========================
function renderStudents() {
  renderStudentsWithPagination();
}


// ==========================
// PC MANAGEMENT
// ==========================
let currentPCPage = 1;
let pcsPerPage = 3;
let allPCs = [];

function renderPCsWithPagination() {
  if (pcsLoading) return;
  pcsLoading = true;

  fetch("api_get_pcs.php")
    .then(res => res.json())
    .then(pcs => {
      allPCs = pcs;
      displayPCPage(currentPCPage);
      updatePCPaginationBar();
    })
    .finally(() => pcsLoading = false);
}

function displayPCPage(pageNumber) {
  const startIndex = (pageNumber - 1) * pcsPerPage;
  const endIndex = startIndex + pcsPerPage;
  const pcsToShow = allPCs.slice(startIndex, endIndex);
  
  const el = document.getElementById("pcList");
  el.innerHTML = "";
  
  // Remove grid styling
  el.style.display = "block";
  el.style.gridTemplateColumns = "";
  el.style.gap = "";
  el.style.marginBottom = "0";

  pcsToShow.forEach(pc => {
    const id = "pc-mgmt-" + pc.id;
    const box = document.createElement("div");
    box.id = id;
    
    // Determine status and styling
    let statusClass = 'available';
    let statusText = 'Available';
    
    if (pc.pc_status === "UNAVAILABLE") {
      statusClass = 'unavailable';
      statusText = 'Unavailable';
    } else if (pc.status != 1) {
      statusClass = 'in-use';
      statusText = 'In Use';
    }
    
    box.className = `pc-card ${statusClass}`;
    
    box.innerHTML = `
      <div class="pc-card-left">
        <h3>${formatPCNumber(pc.computer_number)}</h3>
        <span class="status-badge-inline ${statusClass}">Status: ${statusText}</span>
        <button class="show-details-link" onclick="togglePCDetails('${id}')">Show details ▼</button>
        <div class="pc-details-expanded" id="${id}-details" style="display: none;">
          <p><b>CPU:</b> ${pc.cpu}</p>
          <p><b>RAM:</b> ${pc.ram}</p>
          <p><b>Storage:</b> ${pc.storage}</p>
          ${pc.pc_status === "UNAVAILABLE" ? `<p><b>Reason:</b> ${pc.reason_note || 'N/A'}</p>` : ''}
          ${pc.status != 1 && pc.pc_status !== "UNAVAILABLE" ? `<p><b>User:</b> ${pc.pc_user} - ${pc.pc_name}</p>` : ''}
        </div>
      </div>
      <div class="pc-card-actions">

      <button onclick='showUpdatePCModal(${JSON.stringify(pc)})'>
        Update
      </button>

      <button class="change-status-btn" data-id="${pc.id}">
        Change Status
      </button>

      <button class="kick-user-btn" ${pc.current_session_id === null ? 'disabled' : `onclick="confirmKickUser(${pc.current_session_id})"`}>
        Kick User
      </button>

      <button class="delete-pc-btn" onclick="deletePC(${pc.id})">
        Delete
      </button>
      <button 
      class="${pc.remote_command === 'LOCK' ? 'unlock-btn' : 'lock-btn'}"
      onclick="toggleLock(${pc.computer_number}, '${pc.remote_command}')">
      ${pc.remote_command === 'LOCK' ? 'Unlock' : 'Lock'}
      </button>
      </div>
    `;
    
    el.appendChild(box);
  });
}

function toggleLock(pc, state){

let action = (state === "LOCK") ? "unlock" : "lock";

fetch("pc_control.php?action=" + action + "&pc=" + pc)
.then(r=>r.text())
.then(res=>{
    console.log("PC CONTROL:",res);

    // refresh UI
    renderPCsWithPagination();
    renderDashboard();
});

}
function lockPC(pc){
fetch("pc_control.php?action=lock&pc="+pc)
.then(r=>r.text())
.then(res=>console.log("LOCK RESPONSE:",res));
}

function unlockPC(pc){
fetch("pc_control.php?action=unlock&pc="+pc)
.then(r=>r.text())
.then(res=>console.log("UNLOCK RESPONSE:",res));
}


function updatePCPaginationBar() {
  const totalPages = Math.ceil(allPCs.length / pcsPerPage);
  const paginationBar = document.getElementById('pcPaginationBar');
  
  console.log('updatePCPaginationBar called:', {
    totalPCs: allPCs.length,
    totalPages,
    currentPCPage,
    paginationBarFound: !!paginationBar
  });
  
  if (!paginationBar) {
    console.error('PC Pagination bar not found!');
    return;
  }
  
  let paginationHTML = `
    <button onclick="firstPCPage()" ${currentPCPage === 1 ? 'disabled' : ''}>««</button>
    <button onclick="prevPCPage()" ${currentPCPage === 1 ? 'disabled' : ''}>‹</button>
  `;
  
  // Show page numbers (max 5 pages visible at a time)
  let startPage = Math.max(1, currentPCPage - 2);
  let endPage = Math.min(totalPages, startPage + 4);
  
  if (endPage - startPage < 4) {
    startPage = Math.max(1, endPage - 4);
  }
  
  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `
      <button onclick="goToPCPage(${i})" class="${i === currentPCPage ? 'active' : ''}">${i}</button>
    `;
  }
  
  paginationHTML += `
    <button onclick="nextPCPage()" ${currentPCPage === totalPages ? 'disabled' : ''}>›</button>
    <button onclick="lastPCPage()" ${currentPCPage === totalPages ? 'disabled' : ''}>»»</button>
  `;
  
  paginationBar.innerHTML = paginationHTML;
}

function firstPCPage() {
  currentPCPage = 1;
  displayPCPage(currentPCPage);
  updatePCPaginationBar();
}

function prevPCPage() {
  if (currentPCPage > 1) {
    currentPCPage--;
    displayPCPage(currentPCPage);
    updatePCPaginationBar();
  }
}

function nextPCPage() {
  const totalPages = Math.ceil(allPCs.length / pcsPerPage);
  if (currentPCPage < totalPages) {
    currentPCPage++;
    displayPCPage(currentPCPage);
    updatePCPaginationBar();
  }
}

function lastPCPage() {
  const totalPages = Math.ceil(allPCs.length / pcsPerPage);
  currentPCPage = totalPages;
  displayPCPage(currentPCPage);
  updatePCPaginationBar();
}

function goToPCPage(pageNumber) {
  currentPCPage = pageNumber;
  displayPCPage(currentPCPage);
  updatePCPaginationBar();
}

function togglePCDetails(pcId) {
  const detailsDiv = document.getElementById(pcId + '-details');
  const button = document.querySelector(`#${pcId} .show-details-link`);
  
  if (detailsDiv.style.display === 'none') {
    detailsDiv.style.display = 'block';
    button.textContent = 'Show details ▲';
  } else {
    detailsDiv.style.display = 'none';
    button.textContent = 'Show details ▼';
  }
}

function renderPCs() {
  renderPCsWithPagination();
}

function showSection(id, btn) {

  document.querySelectorAll(".section")
    .forEach(s => s.classList.add("hidden"));

  document.getElementById(id).classList.remove("hidden");

  document.querySelectorAll(".sidebar button")
    .forEach(b => b.classList.remove("active"));

  if(btn) btn.classList.add("active");

  if(id === "reports"){
    renderReports();
  }

  if(id === "history"){
  renderHistory();
}
}


// ==========================
// ADD PC
// ==========================
function addPC() {
  const data = new URLSearchParams();
  data.append("pcNo", pcNo.value);
  data.append("cpu", cpu.value);
  data.append("ram", ram.value);
  data.append("storage", storage.value);

  fetch("api_add_pc.php", {
    method: "POST",
    body: data
  }).then(() => {
    renderDashboard();
    renderPCs();
  });
}
function deletePC(pcId){

  console.log("Deleting PC ID:", pcId);

  Swal.fire({
    title: "Delete this PC?",
    text: "This cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete"
  }).then(result => {

    if(!result.isConfirmed) return;

    fetch("api_delete_pc.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: "id=" + pcId
    })
    .then(res => res.text())
    .then(res => {

      console.log("Server response:", res);

      const data = JSON.parse(res);

      if(data.status === "ok"){
        Swal.fire("Deleted!", "PC removed successfully", "success");
        renderPCsWithPagination();
        renderDashboard();
      } else {
        Swal.fire("Error", data.message || "Failed to delete PC", "error");
      }

    });

  });

}



// ==========================
// FORCE END SESSION
// ==========================
function confirmKickUser(sessionId) {
  Swal.fire({
    title: "Kick User?",
    text: "This will forcibly end the current user's session on this PC.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Kick User",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#e53e3e"
  }).then((result) => {
    if (result.isConfirmed) {
      kickUser(sessionId);
    }
  });
}

function kickUser(sessionId) {
  fetch("api_kick_pc.php?id=" + sessionId)
    .then(res => res.json())
    .then(() => {
      renderDashboard();
      renderPCsWithPagination();   // ✅ force sync with pagination
    });
}



// ==========================
// INIT
// ==========================
document.addEventListener("DOMContentLoaded", () => {
  renderReports();
  renderDashboard(); 
  renderStudents();
  renderPCs();
  loadAdminProfile();

  // server sync every 3 seconds (was 500ms)
  // setInterval(renderDashboard, 1000);
  // light polling for real-time admin updates
setInterval(() => {
  renderDashboard();
  renderPCsWithPagination();
}, 3000); // every 3 seconds

document.addEventListener("click", function(e){
  if(e.target.classList.contains("change-status-btn")){
    const pcId = e.target.dataset.id;

    // find this PC in the allPCs array
    const pc = allPCs.find(p => p.id == pcId);
    if (!pc) return;

    const isOccupied = pc.current_session_id !== null;

    if(isOccupied){
      // ✅ Occupied → kick user first, then mark unavailable
      kickUser(pc.current_session_id).then(() => {
        // now mark PC as unavailable
        fetch("pc_set_status.php", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: `id=${pcId}&status=UNAVAILABLE&note=Occupied PC forcibly marked`
        }).then(() => renderPCsWithPagination());
      });
      return; // stop here
    }

    // get current status from the PC object
    const currentlyUnavailable = pc.pc_status === "UNAVAILABLE";

    if(currentlyUnavailable){
      // ❗ Unavailable → just mark Available instantly
      fetch("pc_set_status.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `id=${pcId}&status=OK&note=`
      }).then(() => renderPCsWithPagination());
    } else {
      // ✅ Available → ask for reason to mark Unavailable
      Swal.fire({
        title: "Set PC Unavailable",
        input: "text",
        inputLabel: "Reason (required)",
        inputValue: "",
        showCancelButton: true,
        confirmButtonText: "Set"
      }).then(r => {
        if(r.isConfirmed){
          const note = r.value || "No reason provided";
          fetch("pc_set_status.php", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `id=${pcId}&status=UNAVAILABLE&note=${encodeURIComponent(note)}`
          }).then(() => renderPCsWithPagination());
        }
      });
    }
  }
});



});

// ==========================
// PAGINATION FUNCTIONS
// ==========================
let currentPage = 1;
let studentsPerPage = 7;
let allStudents = [];
let filteredStudents = [];
function renderStudentsWithPagination() {
  fetch("api_get_students.php")
    .then(res => res.json())
    .then(students => {
      allStudents = students;
      filteredStudents = students; // keep a filtered copy
      displayPage(currentPage);
      updatePaginationBar();
    })
    .catch(err => console.error('Error loading students:', err));
}

function filterStudents() {
  const q = document.getElementById("studentSearch").value.toLowerCase().trim();
  filteredStudents = allStudents.filter(s =>
    s.student_number.toString().toLowerCase().includes(q) ||
    s.name.toLowerCase().includes(q)
  );
  currentPage = 1;
  displayPage(currentPage);
  updatePaginationBar();
}

function displayPage(pageNumber) {
  const startIndex = (pageNumber - 1) * studentsPerPage;
  const endIndex = startIndex + studentsPerPage;
  const studentsToShow = filteredStudents.slice(startIndex, endIndex);

  const t = document.getElementById("studentTable");
  t.innerHTML = "";

  studentsToShow.forEach(s => {
    t.innerHTML += `<tr>
      <td>${s.student_number}</td>
      <td>${s.name}</td>
      <!-- <td>${s.year}</td> -->
      <td>${s.course}</td>
      <td>${s.uses_count}</td>
    </tr>`;
  });
}

function updatePaginationBar() {
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
  const paginationBar = document.querySelector('#students .pagination-bar');
  
  console.log('updatePaginationBar called:', {
    totalStudents: allStudents.length,
    totalPages,
    currentPage,
    paginationBarFound: !!paginationBar
  });
  
  if (!paginationBar) {
    console.error('Pagination bar not found!');
    return;
  }
  
  let paginationHTML = `
    <button onclick="firstPage()" ${currentPage === 1 ? 'disabled' : ''}>««</button>
    <button onclick="prevPage()" ${currentPage === 1 ? 'disabled' : ''}>‹</button>
  `;
  
  // Show page numbers (max 5 pages visible at a time)
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, startPage + 4);
  
  if (endPage - startPage < 4) {
    startPage = Math.max(1, endPage - 4);
  }
  
  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `
      <button onclick="goToPage(${i})" class="${i === currentPage ? 'active' : ''}">${i}</button>
    `;
  }
  
  paginationHTML += `
    <button onclick="nextPage()" ${currentPage === totalPages ? 'disabled' : ''}>›</button>
    <button onclick="lastPage()" ${currentPage === totalPages ? 'disabled' : ''}>»»</button>
  `;
  
  paginationBar.innerHTML = paginationHTML;
}

function firstPage() {
  currentPage = 1;
  displayPage(currentPage);
  updatePaginationBar();
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    displayPage(currentPage);
    updatePaginationBar();
  }
}

function nextPage() {
  const totalPages = Math.ceil(allStudents.length / studentsPerPage);
  if (currentPage < totalPages) {
    currentPage++;
    displayPage(currentPage);
    updatePaginationBar();
  }
}

function lastPage() {
  const totalPages = Math.ceil(allStudents.length / studentsPerPage);
  currentPage = totalPages;
  displayPage(currentPage);
  updatePaginationBar();
}

function goToPage(pageNumber) {
  currentPage = pageNumber;
  displayPage(currentPage);
  updatePaginationBar();
}

function showStudentOptions() {
    document.getElementById("studentOptionModal").classList.remove("hidden");
}

function closeStudentOptions() {
    document.getElementById("studentOptionModal").classList.add("hidden");
}

function openSingleStudent() {
    closeStudentOptions();
    showAddStudentModal(); // your existing modal
}


// ==========================
// STUDENT OPTION MODAL
// ==========================

function showStudentOptionModal(){

const modalHTML = `
<div class="modal-overlay active" id="studentOptionModal" onclick="closeStudentOptionModal(event)">
<div class="modal-content small" onclick="event.stopPropagation()">

<div class="modal-header">
<h2>Add Student</h2>
<button class="modal-close" onclick="closeStudentOptionModal()">✕</button>
</div>

<div class="modal-body option-body">

<button class="modal-btn save" onclick="openSingleStudent()">Add Student</button>

<button class="modal-btn back" onclick="openBulkStudent()">Bulk Record</button>

</div>

</div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", modalHTML);

}

function closeStudentOptionModal(event){

if(!event || event.target.classList.contains("modal-overlay") || event.target.classList.contains("modal-close")){

const modal = document.getElementById("studentOptionModal");

if(modal){
modal.remove();
}

}

}

function openSingleStudent(){

closeStudentOptionModal();

showAddStudentModal(); // your existing modal

}

function openBulkStudent(){

closeStudentOptionModal();

showBulkStudentModal();

}

// ==========================
// BULK STUDENT MODAL
// ==========================

function showBulkStudentModal(){

const modalHTML = `
<div class="modal-overlay active" id="bulkStudentModal" onclick="closeBulkStudentModal(event)">
<div class="modal-content" onclick="event.stopPropagation()">

<div class="modal-header">
<h2>Bulk Student Upload</h2>
<button class="modal-close" onclick="closeBulkStudentModal()">✕</button>
</div>

<div class="modal-body">

<p style="margin-bottom:15px">
Upload CSV file with columns:<br>
<b>StudentNo, Name, Year, Course</b>
</p>

<input type="file" id="bulkStudentFile" accept=".csv,.xlsx,.xls">

<div class="modal-buttons">

<button class="modal-btn back" onclick="closeBulkStudentModal()">Back</button>

<button class="modal-btn save" onclick="uploadBulkStudents()">Upload</button>

</div>

</div>
</div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", modalHTML);

}

function closeBulkStudentModal(event){

if(!event || event.target.classList.contains("modal-overlay") || event.target.classList.contains("modal-close")){

const modal = document.getElementById("bulkStudentModal");

if(modal){
modal.remove();
}

}

}

function uploadBulkStudents(){

const fileInput = document.getElementById("bulkStudentFile");

if(!fileInput || fileInput.files.length === 0){
Swal.fire("Error","Please select a file","error");
return;
}

const file = fileInput.files[0];
const ext = file.name.split(".").pop().toLowerCase();

/* CSV file */
if(ext === "csv"){
sendCSV(file);
return;
}

/* Excel file */
if(ext === "xlsx" || ext === "xls"){

const reader = new FileReader();

reader.onload = function(e){

const data = new Uint8Array(e.target.result);
const workbook = XLSX.read(data,{type:"array"});

const sheet = workbook.Sheets[workbook.SheetNames[0]];
const csv = XLSX.utils.sheet_to_csv(sheet);

const blob = new Blob([csv],{type:"text/csv"});
sendCSV(blob);

};

reader.readAsArrayBuffer(file);
return;
}

Swal.fire("Error","Unsupported file format","error");

}

function sendCSV(file){

const formData = new FormData();
formData.append("file",file);

fetch("api_bulk_students.php",{
method:"POST",
body:formData
})
.then(res=>res.json())
.then(data=>{

if(data.errors && data.errors.length > 0){

let list = "<ul style='text-align:left'>";

data.errors.forEach(e=>{
list += `<li><b>${e.name}</b> - ${e.reason}</li>`;
});

list += "</ul>";

Swal.fire({
icon:"warning",
title:"Some students were skipped",
html:`${data.inserted} students added successfully.<br><br>${list}`
});

}else{

Swal.fire("Success",data.inserted+" students added","success");

}

closeBulkStudentModal();
renderStudentsWithPagination();

})
.catch(err=>{
console.error(err);
Swal.fire("Error","Upload failed","error");
});

}





// ==========================
// HISTORY
// ==========================
let historyData = [];
let filteredHistory = [];
let currentHistoryPage = 1;
let historyPerPage = 10;

function renderHistory() {
  fetch("api_get_history.php")
    .then(res => res.json())
    .then(data => {
      historyData = data;
      filteredHistory = data;
      displayHistoryPage(1);
      updateHistoryPagination();
    });
}

function displayHistoryPage(page) {
  currentHistoryPage = page;

  const start = (page - 1) * historyPerPage;
  const end = start + historyPerPage;
  const rows = filteredHistory.slice(start, end);

  const tbody = document.getElementById("historyTable");
  tbody.innerHTML = "";

  rows.forEach(r => {
    tbody.innerHTML += `
      <tr>
        <td>PC ${r.computer_number}</td>
        <td>${r.name}</td>
        <td>${r.login_time}</td>
        <td>${r.logout_time}</td>
        <td>${r.duration_time}</td>
      </tr>
    `;
  });
}

function updateHistoryPagination() {
  const totalPages = Math.ceil(filteredHistory.length / historyPerPage);
  const bar = document.getElementById("historyPagination");

  let html = "";

  for (let i = 1; i <= totalPages; i++) {
    html += `<button onclick="displayHistoryPage(${i})" class="${i === currentHistoryPage ? 'active' : ''}">${i}</button>`;
  }

  bar.innerHTML = html;
}

function filterHistory() {
  const q = document.getElementById("historySearch").value.toLowerCase();

  filteredHistory = historyData.filter(r =>
    r.computer_number.toString().includes(q) ||
    r.name.toLowerCase().includes(q) ||
    (r.login_time && r.login_time.toLowerCase().includes(q)) ||
    (r.logout_time && r.logout_time.toLowerCase().includes(q))
  );

  displayHistoryPage(1);
  updateHistoryPagination();
}

// DATE + SEARCH FILTER
function filterHistory() {
  const q = document.getElementById("historySearch").value.toLowerCase();
  const from = document.getElementById("fromDate").value;
  const to = document.getElementById("toDate").value;

  filteredHistory = historyData.filter(r => {

    const matchSearch =
      r.name.toLowerCase().includes(q) ||
      r.computer_number.toString().includes(q);

    const date = r.login_time.split(" ")[0];

    const matchDate =
      (!from || date >= from) &&
      (!to || date <= to);

    return matchSearch && matchDate;
  });

  displayHistoryPage(1);
  updateHistoryPagination();
}


// PRINT
function printHistory(){
  const content = document.getElementById("historyFullTable").outerHTML;
  const win = window.open("", "", "width=900,height=700");
  win.document.write(content);
  win.print();
}


// MODAL
function showExportModal(){

const existing = document.getElementById("exportModal");
if(existing) existing.remove();

const modalHTML = `
<div class="modal-overlay active" id="exportModal" onclick="closeExportModal(event)">
<div class="modal-content small" onclick="event.stopPropagation()">

<div class="modal-header">
<h2>Export History</h2>
<button class="modal-close" onclick="closeExportModal()">✕</button>
</div>

<div class="modal-body option-body" id="exportStep">

<p style="margin-bottom:10px;">Select Format:</p>

<button class="modal-btn save" onclick="showExportOptions('excel')">Excel</button>
<button class="modal-btn save" onclick="showExportOptions('pdf')">PDF</button>

</div>

</div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function showExportOptions(type){

const container = document.getElementById("exportStep");

container.innerHTML = `
<p style="margin-bottom:10px;">Select Range:</p>

<button class="modal-btn save" onclick="handleExport('${type}','day')">Today</button>
<button class="modal-btn save" onclick="handleExport('${type}','week')">Last 7 Days</button>
<button class="modal-btn save" onclick="handleExport('${type}','month')">This Month</button>
<button class="modal-btn save" onclick="handleExport('${type}','all')">All</button>


`;
}

function handleExport(type, range){

if(type === "excel"){
  exportExcel(range);
}

if(type === "pdf"){
  exportPDF(range);
}

closeExportModal();
}

function closeExportModal(event){

if(!event || event.target.classList.contains("modal-overlay") || event.target.classList.contains("modal-close")){

const modal = document.getElementById("exportModal");

if(modal){
modal.remove();
}

}
}

function getFilteredExportData(range){
  const now = new Date();

  return historyData.filter(r => {
    const date = new Date(r.login_time);

    if(range === "day"){
      return date.toDateString() === now.toDateString();
    }

    if(range === "week"){
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      return date >= weekAgo;
    }

    if(range === "month"){
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }

    return true; // all
  });
}

// EXPORT EXCEL
function exportPDF(range){

  const data = getFilteredExportData(range);

  if(data.length === 0){
    Swal.fire("No Data","Nothing to export","info");
    return;
  }

  let html = `
  <html>
  <head>
    <title>History Report</title>
    <style>
      body { font-family: Arial; padding:20px; }
      h2 { text-align:center; }
      table { width:100%; border-collapse: collapse; margin-top:20px; }
      th, td { border:1px solid #000; padding:8px; text-align:center; }
      th { background:#f2f2f2; }
    </style>
  </head>
  <body>

  <h2>Session History Report</h2>

  <table>
    <tr>
      <th>PC</th>
      <th>Student</th>
      <th>Login</th>
      <th>Logout</th>
      <th>Duration</th>
    </tr>
  `;

  data.forEach(r=>{
    html += `
      <tr>
        <td>PC ${r.computer_number}</td>
        <td>${r.name}</td>
        <td>${r.login_time}</td>
        <td>${r.logout_time}</td>
        <td>${r.duration_time}</td>
      </tr>
    `;
  });

  html += `
  </table>

  </body>
  </html>
  `;

  const win = window.open("", "_blank");

  win.document.open();
  win.document.write(html);
  win.document.close();

  // ✅ IMPORTANT FIX (WAIT BEFORE PRINT)
  win.onload = function(){
    win.focus();
    win.print();
  };
}


// EXPORT PDF (simple print-based)
function exportExcel(range){

  const data = getFilteredExportData(range);

  if(data.length === 0){
    Swal.fire("No Data","Nothing to export","info");
    return;
  }

  const formatted = data.map(r => ({
    PC: "PC " + r.computer_number,
    Student: r.name,
    Login: r.login_time,
    Logout: r.logout_time,
    Duration: r.duration_time
  }));

  const ws = XLSX.utils.json_to_sheet(formatted);
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, ws, "History");

  XLSX.writeFile(wb, "history.xlsx");
}



// ==========================
// REPORTS
// ==========================
let activePCChart = null;
let mostUsedPCChart = null;

function renderReports() {
  console.log('renderReports called');
  
  fetch("api_get_pcs.php")
    .then(res => res.json())
    .then(pcs => {
      console.log('PCs loaded for reports:', pcs.length);
      
      // Calculate stats
      const totalPC = pcs.length;
      const unavailablePC = pcs.filter(pc => pc.pc_status === "UNAVAILABLE").length;
      const availablePC = pcs.filter(pc => pc.pc_status !== "UNAVAILABLE" && pc.status == 1).length;
      const inUsePC = pcs.filter(pc => pc.status != 1 && pc.pc_status !== "UNAVAILABLE").length;
      const workingPC = availablePC + inUsePC;
      
      console.log('Stats:', { totalPC, unavailablePC, workingPC, inUsePC });
      
      // Update stats
      const unavailableEl = document.getElementById('unavailablePC');
      const workingEl = document.getElementById('workingPC');
      const totalEl = document.getElementById('totalPC');
      
      if (unavailableEl) unavailableEl.textContent = unavailablePC;
      if (workingEl) workingEl.textContent = workingPC;
      if (totalEl) totalEl.textContent = totalPC;
      
      // Calculate active percentage
      const activePercentage = totalPC > 0 ? Math.round((inUsePC / totalPC) * 100) : 0;
      const percentEl = document.getElementById('activePercentage');
      if (percentEl) percentEl.textContent = activePercentage + '%';
      
      // Create pie chart for Active PC
      const pieCtx = document.getElementById('activePCChart');
      if (!pieCtx) {
        console.error('activePCChart canvas not found');
        return;
      }
      
      if (activePCChart) {
        activePCChart.destroy();
      }
      activePCChart = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: ['Active', 'Inactive'],
          datasets: [{
            data: [inUsePC, totalPC - inUsePC],
            backgroundColor: ['#53b460', '#e0e0e0'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              enabled: true
            }
          },
          cutout: '70%'
        }
      });
      
      // Get actual PC usage data from database
      return fetch("api_get_pc_usage.php");
    })
    .then(res => res.json())
    .then(usageData => {
      const barCtx = document.getElementById('mostUsedPCChart');
      if (mostUsedPCChart) {
        mostUsedPCChart.destroy();
      }
      
      // Sort by usage count and take top 10
      const sortedData = usageData.sort((a, b) => b.usage_count - a.usage_count).slice(0, 10);
      
      // If no data, show message
      if (sortedData.length === 0) {
        if (barCtx) {
          const ctx = barCtx.getContext('2d');
          ctx.font = '16px Roboto';
          ctx.fillStyle = '#666';
          ctx.textAlign = 'center';
          ctx.fillText('No usage data available yet', barCtx.width / 2, barCtx.height / 2);
        }
        return;
      }
      
      const labels = sortedData.map(pc => 'PC ' + pc.computer_number);
      const data = sortedData.map(pc => pc.usage_count);
      
      mostUsedPCChart = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Usage Count',
            data: data,
            backgroundColor: '#4c9aff',
            borderRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1,
                precision: 0
              }
            }
          }
        }
      });
    })
    .catch(err => {
      console.error('Error loading reports:', err);
    });

  renderTopUsersPerPC();
}

// ==========================
// TOP USERS PER PC
// ==========================
function renderTopUsersPerPC() {
  fetch("api_top_users_per_pc.php?limit=5")
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('topUsersPerPC');
      if (!container) return;

      const pcs = Object.keys(data);

      if (pcs.length === 0) {
        container.innerHTML = '<p style="color:#888;text-align:center;padding:20px;">No session history available yet.</p>';
        return;
      }

      container.innerHTML = pcs.map(pc => {
        const users = data[pc];
        const rows = users.length > 0
          ? users.map((u, i) => `
              <div class="top-user-row">
                <span class="top-user-rank">#${i + 1}</span>
                <span class="top-user-name">${u.name}</span>
                <span class="top-user-count">${u.sessions} session${u.sessions !== 1 ? "s" : ""}</span>
              </div>
            `).join("")
          : `<div class="top-user-empty">No usage data yet</div>`;

        return `
          <div class="top-users-pc-card">
            <div class="top-users-pc-label">${pc}</div>
            ${rows}
          </div>
        `;
      }).join('');
    })
    .catch(err => console.error('Error loading top users per PC:', err));
}


// ==========================
// ADMIN PROFILE
// ==========================
function loadAdminProfile() {
  fetch('api_get_admin.php')
    .then(res => res.json())
    .then(data => {
      if (!data.success) return;
      const a = data.admin;

      document.getElementById('profileName').value     = a.name;
      document.getElementById('profileUsername').value = a.username;
      document.getElementById('profileGmail').value    = a.gmail;

      document.getElementById('profileCardName').textContent  = a.name;
      document.getElementById('profileCardSub').textContent   = '@' + a.username;
      document.getElementById('profileCardGmail').textContent = a.gmail;
      document.getElementById('profileAvatar').textContent    = a.name.charAt(0).toUpperCase();
    });
}

function saveAdminProfile() {
  const name     = document.getElementById('profileName').value.trim();
  const username = document.getElementById('profileUsername').value.trim();
  const gmail    = document.getElementById('profileGmail').value.trim();

  if (!name || !username || !gmail) {
    Swal.fire({ icon: 'warning', title: 'Missing Fields', text: 'Please fill in all fields.', confirmButtonColor: '#6b2424' });
    return;
  }

  fetch('api_update_admin.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'update_profile', name, username, gmail })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      Swal.fire({ icon: 'success', title: 'Profile Updated', text: data.message, confirmButtonColor: '#6b2424' });
      // Update the sidebar chip
      document.querySelector('.admin-chip-name').textContent = name;
      document.querySelector('.admin-chip-avatar').textContent = name.charAt(0).toUpperCase();
      loadAdminProfile();
    } else {
      Swal.fire({ icon: 'error', title: 'Error', text: data.message, confirmButtonColor: '#6b2424' });
    }
  });
}

function changeAdminPassword() {
  const currentPassword = document.getElementById('currentPassword').value.trim();
  const newPassword     = document.getElementById('newPassword').value.trim();
  const confirmPassword = document.getElementById('confirmPassword').value.trim();

  if (!currentPassword || !newPassword || !confirmPassword) {
    Swal.fire({ icon: 'warning', title: 'Missing Fields', text: 'Please fill in all password fields.', confirmButtonColor: '#6b2424' });
    return;
  }

  if (newPassword !== confirmPassword) {
    Swal.fire({ icon: 'error', title: 'Mismatch', text: 'New passwords do not match.', confirmButtonColor: '#6b2424' });
    return;
  }

  if (newPassword.length < 8) {
    Swal.fire({ icon: 'warning', title: 'Too Short', text: 'New password must be at least 8 characters.', confirmButtonColor: '#6b2424' });
    return;
  }

  fetch('api_update_admin.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'change_password', currentPassword, newPassword })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      Swal.fire({ icon: 'success', title: 'Password Changed', text: data.message, confirmButtonColor: '#6b2424' });
      document.getElementById('currentPassword').value = '';
      document.getElementById('newPassword').value     = '';
      document.getElementById('confirmPassword').value = '';
    } else {
      Swal.fire({ icon: 'error', title: 'Error', text: data.message, confirmButtonColor: '#6b2424' });
    }
  });
}
