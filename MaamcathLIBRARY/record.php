<?php
session_start();

if(!isset($_SESSION['pc'])){
    die("PC not identified.");
}

$pcNumber = $_SESSION['pc'];
?>
<!DOCTYPE HTML>
<html lang="en">
<head>
  <title>Record</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta charset="utf-8">
  <link rel="stylesheet" type="text/css" href="record.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
  <link href='https://fonts.googleapis.com/css?family=Titillium+Web:400,300,600' rel='stylesheet' type='text/css'>  
  <script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
  <link rel="stylesheet" href="https://use.fontawesome.com/releases/v5.15.1/css/all.css">
</head>
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<body class="body">
	
<div class="login-page">
    <div class="form">
      <!-- Logo -->
      <div class="logo-container">
        <img src="ucc lib logo.png" alt="UCC Library Logo" class="logo">
      </div>

      <!-- form will not submit traditionally, JS will intercept -->
      <form id="recordForm" method="POST">
        <input type="text" id="studentNo" name="studentNo" placeholder="Student number" required />
        <br>

        <!-- <select id="computerNo" name="computerNo" required>
          <option value="" disabled selected>Select Computer</option>
        </select> -->

        <input type="hidden" name="pcNumber" value="<?php echo $_GET['pc'] ?? ''; ?>">

        <br>

        <div id="studentPreview" class="student-preview" style="display:none;">
          <h4>Student Information</h4>
          <p><strong>Name:</strong> <span id="pName"></span></p>
          <p><strong>Course:</strong> <span id="pCourse"></span></p>
          <p><strong>Year:</strong> <span id="pYear"></span></p>

          <!-- Confirm student before showing modal -->
          <button type="button" id="confirmStudentBtn">Confirm & Proceed</button>
        </div>

        <!-- pressing enter triggers lookup -->
        <button type="submit">Login</button>
      </form>
    </div>
  </div>


<script src="terms.js"></script>
<script>
fetch("api_get_pcs.php")
  .then(res => res.json())
  .then(pcs => {
    const select = document.getElementById("computerNo");
    pcs.forEach(pc => {
      if (pc.status == 1) { // only available PCs
        const opt = document.createElement("option");
        opt.value = pc.computer_number;
        opt.textContent = "Computer " + pc.computer_number;
        select.appendChild(opt);
      }
    });
  });

</script>

</body>
</html>
