<?php
session_start();
require 'db.php';
if (!isset($_SESSION['admin_id'])) {
    header('Location: login.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>UCC Library PC System</title>
  <link rel="stylesheet" href="dashboard.css">
  <link href='https://fonts.googleapis.com/css?family=Roboto:400,500,600,700' rel='stylesheet' type='text/css'>
  <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>
<body>

<div class="layout">

  <!-- SIDEBAR -->
  <aside class="sidebar">
    <div class="sidebar-logo">
      <img src="ucc lib logo.png" alt="UCC Library Logo">
      <h2>UCC LIBRARY<br>PC SYSTEM</h2>
    </div>

    <div class="admin-chip" onclick="showSection('profile', document.querySelector('.profile-nav-btn')); loadAdminProfile()">
      <div class="admin-chip-avatar"><?php echo strtoupper(substr($_SESSION['admin_name'], 0, 1)); ?></div>
      <div class="admin-chip-info">
        <span class="admin-chip-name"><?php echo htmlspecialchars($_SESSION['admin_name']); ?></span>
        <span class="admin-chip-sub">Administrator</span>
      </div>
    </div>

    <button onclick="showSection('reports', this)" class="active">Dashboard</button>
    <button onclick="showSection('dashboard', this)">Computer Overview</button>
    <button onclick="showSection('pcs', this)">Computer Management</button>
    <button onclick="showSection('students', this)">Students</button>
    <button onclick="showSection('history', this)">History</button>
    <button class="profile-nav-btn" onclick="showSection('profile', this); loadAdminProfile()">My Profile</button>
    <button class="logout" onclick="window.location.href='logout.php'">Log Out</button>
  </aside>

  <!-- MAIN CONTENT -->
  <main class="content">

    <!-- DASHBOARD -->
<section id="dashboard" class="section hidden">
  <h2>PC Overview</h2>
  <div id="dashboardPCs"></div>
</section>

    <!-- STUDENTS -->
    <section id="students" class="section hidden">
      <h2>Students</h2>
      
      <div class="students-top-bar">
    <button class="add-student-btn" onclick="showStudentOptionModal()">Add New Student</button>
    <input type="text" id="studentSearch" class="student-search-input" placeholder="Search by Student No or Name..." oninput="filterStudents()">
  </div>
  <div class="table-card">
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student No</th>
                <th>Name</th>
                <!-- <th>Year</th> -->
                <th>Course</th>
                <th>Total Uses</th>
              </tr>
            </thead>
            <tbody id="studentTable">
              <!-- Students will be loaded by JavaScript with pagination -->
            </tbody>
          </table>
        </div>
        
        <!-- Pagination Bar (populated by JavaScript) -->
        <div class="pagination-bar"></div>
      </div>
    </section>

    <!-- HISTORY -->
<section id="history" class="section hidden">
  <h2>History</h2>

  <!-- CONTROLS -->
  <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:15px;">
    
    <input type="text" id="historySearch"
      placeholder="Search PC, Student..."
      style="padding:10px; width:220px;"
      onkeyup="filterHistory()">

    <input type="date" id="fromDate" onchange="filterHistory()">
    <input type="date" id="toDate" onchange="filterHistory()">

    <button onclick="showExportModal()">Export</button>

  </div>

  <div class="table-card">
    <div class="table-wrapper">
      <table id="historyFullTable">
        <thead>
          <tr>
            <th>PC</th>
            <th>Student</th>
            <th>Login Time</th>
            <th>Logout Time</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody id="historyTable"></tbody>
      </table>
    </div>

    <div class="pagination-bar" id="historyPagination"></div>
  </div>
</section>

    <!-- PCS -->
    <section id="pcs" class="section hidden">
      <h2>PC Management</h2>
      <button class="add-student-btn" onclick="showAddPCModal()">Add New PC</button>
      <div class="table-card">
        <div class="table-wrapper">
          <div id="pcList"></div>
        </div>
        
        <!-- Pagination Bar (populated by JavaScript) -->
        <div class="pagination-bar" id="pcPaginationBar"></div>
      </div>
    </section>

    <!-- REPORTS -->
    <section id="reports" class="section">
      <h2>Reports</h2>
      
      <div class="reports-grid">
        <!-- Stats Card -->
        <div class="report-card stats-card">
          <div class="stat-item">
            <span class="stat-label">Unavailable PC</span>
            <span class="stat-value" id="unavailablePC">-</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Working PC</span>
            <span class="stat-value" id="workingPC">-</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Total PC</span>
            <span class="stat-value" id="totalPC">-</span>
          </div>
          
        </div>
        
        <!-- Active PC Pie Chart -->
        <div class="report-card chart-card">
          <h3>Active PC</h3>
          <canvas id="activePCChart"></canvas>
          <div class="chart-percentage" id="activePercentage">0%</div>
        </div>
        
        <!-- Most Used PC Bar Chart -->
        <div class="report-card chart-card full-width">
          <h3>Most Used PC</h3>
          <canvas id="mostUsedPCChart"></canvas>
        </div>

        <!-- Most Frequent Users per PC -->
        <div class="report-card chart-card full-width">
          <h3>Most Frequent Users per PC</h3>
          <div id="topUsersPerPC" class="top-users-grid"></div>
        </div>
      </div>
    </section>

    <!-- PROFILE -->
    <section id="profile" class="section hidden">
      <h2>My Profile</h2>
      <div class="profile-grid">

        <!-- Profile Info Card -->
        <div class="profile-card">
          <div class="profile-avatar" id="profileAvatar"></div>
          <div class="profile-card-name" id="profileCardName">—</div>
          <div class="profile-card-sub" id="profileCardSub">Administrator</div>
          <div class="profile-card-gmail" id="profileCardGmail">—</div>
        </div>

        <!-- Edit Profile Card -->
        <div class="profile-form-card">
          <h3>Edit Profile</h3>
          <div class="profile-field">
            <label>Name</label>
            <input type="text" id="profileName" placeholder="Full name">
          </div>
          <div class="profile-field">
            <label>Username</label>
            <input type="text" id="profileUsername" placeholder="Username">
          </div>
          <div class="profile-field">
            <label>Gmail</label>
            <input type="email" id="profileGmail" placeholder="Gmail address">
          </div>
          <button class="profile-save-btn" onclick="saveAdminProfile()">Save Changes</button>
        </div>

        <!-- Change Password Card -->
        <div class="profile-form-card">
          <h3>Change Password</h3>
          <div class="profile-field">
            <label>Current Password</label>
            <input type="password" id="currentPassword" placeholder="Current password">
          </div>
          <div class="profile-field">
            <label>New Password</label>
            <input type="password" id="newPassword" placeholder="New password (min 8 chars)">
          </div>
          <div class="profile-field">
            <label>Confirm New Password</label>
            <input type="password" id="confirmPassword" placeholder="Confirm new password">
          </div>
          <button class="profile-save-btn" onclick="changeAdminPassword()">Change Password</button>
        </div>

      </div>
    </section>

  </main>

</div>




<!-- STUDENT OPTION MODAL -->
<div id="studentOptionModal" class="modal hidden">
  <div class="modal-content">

    <div class="modal-header">
      <h2>Add Student</h2>
      <button class="modal-close" onclick="closeStudentOptions()">✕</button>
    </div>

    <div class="modal-body option-body">
      <button class="option-btn" onclick="openSingleStudent()">Add Student</button>
      <button class="option-btn" onclick="openBulkStudent()">Bulk Record</button>
    </div>

  </div>
</div>
<!-- Modal will be inserted here dynamically -->

<script src="https://cdn.jsdelivr.net/npm/xlsx/dist/xlsx.full.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script src="dashboard.js"></script>
</body>
</html>