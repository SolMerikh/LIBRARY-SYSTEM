<?php
header('Content-Type: application/json');
require 'db.php';

$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 5;

// Get ALL PCs, left-joining session data so PCs with no history still appear
$allPCsQuery = "SELECT id, computer_number FROM computer ORDER BY computer_number ASC";
$allPCsResult = $conn->query($allPCsQuery);
$allPCs = [];
while ($row = $allPCsResult->fetch_assoc()) {
    $allPCs[] = $row;
}

// Get session counts grouped by PC and student
$query = "
    SELECT 
        c.computer_number,
        st.name AS student_name,
        COUNT(s.id) AS session_count
    FROM sessions s
    JOIN computer c ON c.id = s.computer_id
    JOIN students st ON st.id = s.student_id
    WHERE s.logout_time IS NOT NULL
    GROUP BY c.computer_number, st.id, st.name
    ORDER BY c.computer_number ASC, session_count DESC
";

$result = $conn->query($query);

$grouped = [];
while ($row = $result->fetch_assoc()) {
    $pc = 'PC ' . $row['computer_number'];
    if (!isset($grouped[$pc])) {
        $grouped[$pc] = [];
    }
    if (count($grouped[$pc]) < $limit) {
        $grouped[$pc][] = [
            'name' => $row['student_name'],
            'sessions' => (int)$row['session_count']
        ];
    }
}

// Fill in PCs that had no sessions so they still appear
foreach ($allPCs as $pc) {
    $key = 'PC ' . $pc['computer_number'];
    if (!isset($grouped[$key])) {
        $grouped[$key] = [];
    }
}

// Sort by PC number
uksort($grouped, function($a, $b) {
    return (int)filter_var($a, FILTER_SANITIZE_NUMBER_INT)
         - (int)filter_var($b, FILTER_SANITIZE_NUMBER_INT);
});

echo json_encode($grouped);
?>
