<?php
include "db.php";

$pc = $_GET['pc'] ?? null;
$action = $_GET['action'] ?? null;

if(!$pc || !$action){
    exit("missing data");
}

if($action === "lock"){
    $command = "LOCK";
}
elseif($action === "unlock"){
    $command = "UNLOCK";
}
else{
    exit("invalid action");
}

$stmt = $conn->prepare("
UPDATE computer
SET remote_command = ?
WHERE computer_number = ?
");

$stmt->bind_param("si",$command,$pc);
$stmt->execute();

if($stmt->affected_rows > 0){
    echo "ok";
}else{
    echo "no row updated";
}
?>