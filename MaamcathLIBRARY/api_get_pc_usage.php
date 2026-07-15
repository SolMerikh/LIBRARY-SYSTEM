<?php
header('Content-Type: application/json');
require 'db.php';

// Get PC usage count from sessions table
$query = "
    SELECT 
        c.id,
        c.computer_number,
        COUNT(s.id) as usage_count
    FROM computer c
    LEFT JOIN sessions s ON s.computer_id = c.id
    GROUP BY c.id, c.computer_number
    ORDER BY usage_count DESC, c.computer_number ASC
";

$result = $conn->query($query);

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = [
        'computer_id' => $row['id'],
        'computer_number' => $row['computer_number'],
        'usage_count' => (int)$row['usage_count']
    ];
}

echo json_encode($data);
