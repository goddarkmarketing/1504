<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

$id = isset($_GET['id']) ? preg_replace('/[^a-zA-Z0-9_-]/', '', $_GET['id']) : '';
$action = isset($_GET['action']) ? $_GET['action'] : 'get';
$metric = isset($_GET['metric']) ? $_GET['metric'] : 'views';

if ($id === '') {
  http_response_code(400);
  echo json_encode(['error' => 'missing id']);
  exit;
}

if (!in_array($metric, ['views', 'shares'], true)) {
  $metric = 'views';
}

$dir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
$file = $dir . DIRECTORY_SEPARATOR . 'views.json';

if (!is_dir($dir)) {
  mkdir($dir, 0755, true);
}

$fp = fopen($file, 'c+');
if (!$fp) {
  http_response_code(500);
  echo json_encode(['error' => 'cannot open storage']);
  exit;
}

flock($fp, LOCK_EX);
rewind($fp);
$raw = stream_get_contents($fp);
$data = $raw ? json_decode($raw, true) : [];
if (!is_array($data)) {
  $data = [];
}

// Normalize legacy integer entries to {views, shares}
function normalize_entry($entry) {
  if (is_array($entry)) {
    return [
      'views' => isset($entry['views']) ? (int) $entry['views'] : 0,
      'shares' => isset($entry['shares']) ? (int) $entry['shares'] : 0,
    ];
  }
  return [
    'views' => (int) $entry,
    'shares' => 0,
  ];
}

$entry = normalize_entry(isset($data[$id]) ? $data[$id] : ['views' => 0, 'shares' => 0]);

if ($action === 'hit' || $action === 'up') {
  $entry[$metric] += 1;
  $data[$id] = $entry;
  ftruncate($fp, 0);
  rewind($fp);
  fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
  fflush($fp);
} else {
  $data[$id] = $entry;
}

flock($fp, LOCK_UN);
fclose($fp);

echo json_encode([
  'id' => $id,
  'views' => $entry['views'],
  'shares' => $entry['shares'],
  'count' => $entry[$metric],
]);
