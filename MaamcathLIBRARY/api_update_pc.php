<?php
require "db.php";
header("Content-Type: application/json");

$id = $_POST['id'] ?? null;
$pcNo = $_POST['pcNo'] ?? '';
$cpu = $_POST['cpu'] ?? '';
$ram = $_POST['ram'] ?? '';
$storage = $_POST['storage'] ?? '';
$mouse = $_POST['mouse'] ?? '';
$keyboard = $_POST['keyboard'] ?? '';

if(!$id){
    echo json_encode(["status"=>"error","message"=>"Missing ID"]);
    exit;
}

$stmt = $conn->prepare("
UPDATE computer
SET computer_number=?, cpu=?, ram=?, storage=?, mouse=?, keyboard=?
WHERE id=?
");

$stmt->bind_param("ssssssi",$pcNo,$cpu,$ram,$storage,$mouse,$keyboard,$id);

if($stmt->execute()){
    echo json_encode(["status"=>"ok"]);
}else{
    echo json_encode([
        "status"=>"error",
        "message"=>$stmt->error
    ]);
}