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

if ($id === '') {
  http_response_code(400);
  echo json_encode(['error' => 'missing id']);
  exit;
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

$count = isset($data[$id]) ? (int) $data[$id] : 0;

if ($action === 'hit' || $action === 'up') {
  $count += 1;
  $data[$id] = $count;
  ftruncate($fp, 0);
  rewind($fp);
  fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
  fflush($fp);
}

flock($fp, LOCK_UN);
fclose($fp);

echo json_encode(['id' => $id, 'count' => $count]);
