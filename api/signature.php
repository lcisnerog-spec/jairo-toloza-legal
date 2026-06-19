<?php
/**
 * JAIRO TOLOZA ABOGADO PENALISTA
 * api/signature.php — Cómputo seguro de firma PayU (servidor)
 *
 * Este archivo debe existir en el servidor para que el API Key
 * nunca quede expuesto en el JavaScript del navegador (producción).
 *
 * CONFIGURAR antes de publicar:
 */
$API_KEY     = 'TU_API_KEY_PAYU_AQUI';   // ← Reemplazar
$MERCHANT_ID = 'TU_MERCHANT_ID_AQUI';    // ← Reemplazar

// CORS (ajustar al dominio real)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = ['https://jairotoloza.com', 'http://localhost'];
if (in_array($origin, $allowed)) {
    header("Access-Control-Allow-Origin: $origin");
}
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }
if ($_SERVER['REQUEST_METHOD'] !== 'POST')    { http_response_code(405); echo json_encode(['error'=>'Method Not Allowed']); exit; }

$referenceCode = trim($_POST['referenceCode'] ?? '');
$amount        = trim($_POST['amount'] ?? '');
$currency      = trim($_POST['currency'] ?? 'COP');

if (!$referenceCode || !$amount) {
    http_response_code(400);
    echo json_encode(['error' => 'Faltan parámetros: referenceCode y amount son requeridos']);
    exit;
}

// Validar amount (solo números y punto)
if (!preg_match('/^\d+(\.\d{1,2})?$/', $amount)) {
    http_response_code(400);
    echo json_encode(['error' => 'Formato de amount inválido']);
    exit;
}

// Firma PayU: MD5(apiKey~merchantId~referenceCode~amount~currency)
$signatureStr = "{$API_KEY}~{$MERCHANT_ID}~{$referenceCode}~{$amount}~{$currency}";
$signature    = md5($signatureStr);

echo json_encode([
    'signature'     => $signature,
    'merchantId'    => $MERCHANT_ID,
    'referenceCode' => $referenceCode,
    'amount'        => $amount,
    'currency'      => $currency
]);
