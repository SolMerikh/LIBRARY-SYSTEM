<?php
session_start();

$pc = $_GET['pc'] ?? null;

if(!$pc){
    die("No PC ID");
}

// store PC globally
$_SESSION['pc'] = $pc;

// redirect to main page
header("Location: record.php");
exit;
?>
