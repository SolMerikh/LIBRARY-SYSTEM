<?php
include "db.php";

$pc = $_GET['pc'] ?? null;

if(!$pc){
    exit;
}

$stmt = $conn->prepare("
SELECT remote_command 
FROM computer 
WHERE computer_number=?
");

$stmt->bind_param("s",$pc);
$stmt->execute();

$result = $stmt->get_result();
$row = $result->fetch_assoc();

echo $row['remote_command'] ?? "NONE";
?>