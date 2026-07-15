<?php
$pc = $_GET['pc'] ?? '';
?>

<!DOCTYPE html>

<html>
<head>

<meta charset="UTF-8">
<title>UCC Library</title>

<link rel="stylesheet" href="record.css">

<style>

body{
display:flex;
justify-content:center;
align-items:center;
height:100vh;
}

.lock-container{
text-align:center;
background:rgba(255,255,255,0.9);
padding:60px 80px;
border-radius:12px;
box-shadow:0 10px 30px rgba(0,0,0,0.2);
}

.lock-logo{
width:130px;
margin-bottom:20px;
}

.lock-title{
font-size:42px;
font-weight:700;
color:#c41e3a;
margin-bottom:10px;
}

.lock-text{
font-size:18px;
color:#333;
}

.pc-number{
margin-top:15px;
font-weight:600;
color:#555;
}

</style>

</head>

<body>

<div class="lock-container">

<img src="ucc lib logo.png" class="lock-logo">

<div class="lock-title">
COMPUTER LOCKED
</div>

<div class="lock-text">
Please see the librarian to unlock this computer
</div>

<?php if($pc){ ?>

<div class="pc-number">
PC #<?php echo htmlspecialchars($pc); ?>
</div>

<?php } ?>

</div>

</body>
</html>
