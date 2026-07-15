<?php
require "db.php";

$q = $conn->query("SELECT * FROM students ORDER BY name ASC");

$list = [];
while ($row = $q->fetch_assoc()) {
    $list[] = $row;
}

echo json_encode($list);
?>
