<?php
require "db.php";

$student_number = $_POST["studentNo"] ?? '';
$name  = $_POST["name"] ?? '';
$year  = $_POST["year"] ?? '';
$course = $_POST["course"] ?? '';

if (!$student_number || !$name || !$year || !$course) {
    echo json_encode(["status" => "error"]);
    exit;
}

$stmt = $conn->prepare(
  "INSERT INTO students (student_number, name, year, course, uses_count)
   VALUES (?, ?, ?, ?, 0)"
);
$stmt->bind_param("ssss", $student_number, $name, $year, $course);
$stmt->execute();

/* 👇 send back the new row */
echo json_encode([
  "status" => "ok",
  "student" => [
    "student_number" => $student_number,
    "name" => $name,
    "year" => $year,
    "course" => $course,
    "uses_count" => 0
  ]
]);
