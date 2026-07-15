<?php
session_start();
require 'db.php';

header('Content-Type: application/json');

// Get the PC ID from the request
$pcId = isset($_POST['pc_id']) ? intval($_POST['pc_id']) : 0;

if ($pcId <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid PC ID']);
    exit;
}

try {
    // Increment the usage_count for the specified PC
    $stmt = $pdo->prepare("UPDATE pcs SET usage_count = usage_count + 1 WHERE id = ?");
    $stmt->execute([$pcId]);
    
    // Get the updated count
    $stmt = $pdo->prepare("SELECT usage_count FROM pcs WHERE id = ?");
    $stmt->execute([$pcId]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'status' => 'ok',
        'message' => 'Usage count incremented',
        'usage_count' => $result['usage_count']
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>