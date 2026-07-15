<?php
require "db.php";
header("Content-Type: application/json");
if(!isset($_FILES["file"])){
echo json_encode(["status"=>"error"]);
exit;
}

$file = $_FILES["file"]["tmp_name"];

$handle = fopen($file,"r");

/* skip header */
fgetcsv($handle);

$inserted = 0;
$errors = [];

while(($row = fgetcsv($handle,1000,",")) !== FALSE){

if(count($row) < 4) continue;

$student_number = trim(preg_replace('/^\xEF\xBB\xBF/', '', $row[0] ?? ''));
$name = trim($row[1] ?? '');
$year = trim($row[2] ?? '');
$course = trim($row[3] ?? '');

if(!$student_number || !$name){

$errors[]=[
"name"=>$name ?: "Unknown",
"reason"=>"Missing required fields"
];

continue;
}

$check=$conn->prepare("SELECT student_number FROM students WHERE student_number=?");
$check->bind_param("s",$student_number);
$check->execute();
$result=$check->get_result();

if($result->num_rows>0){

$errors[]=[
"name"=>$name,
"reason"=>"Student number already exists"
];

continue;
}

$stmt=$conn->prepare(
"INSERT INTO students (student_number,name,year,course,uses_count)
VALUES (?,?,?,?,0)"
);

$stmt->bind_param("ssss",$student_number,$name,$year,$course);
$stmt->execute();

$inserted++;

}

fclose($handle);

echo json_encode([
"status"=>"ok",
"inserted"=>$inserted,
"errors"=>$errors
]);