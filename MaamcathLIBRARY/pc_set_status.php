<?php
require 'db.php';

$id = $_POST['id'] ?? null;
$status = $_POST['status'] ?? "OK";
$note = $_POST['note'] ?? null;

if(!$id) exit;

$stmt = $conn->prepare("
  UPDATE computer
  SET pc_status = ?, reason_note = ?
  WHERE id = ?
");
$stmt->bind_param("ssi", $status, $note, $id);
$stmt->execute();

echo json_encode(["status"=>"ok"]);
