<?php
/**
 * JAIRO TOLOZA ABOGADO PENALISTA
 * api/confirmation.php — Notificación IPN de PayU (Confirmation URL)
 *
 * PayU llama a este endpoint cuando un pago se procesa.
 * Registra el pago y puede enviar correos de confirmación.
 *
 * CONFIGURAR:
 */
$API_KEY     = 'TU_API_KEY_PAYU_AQUI';   // ← Reemplazar
$MERCHANT_ID = 'TU_MERCHANT_ID_AQUI';    // ← Reemplazar

// Log directory (crear con permisos de escritura)
$logFile = __DIR__ . '/../logs/payu_ipn.log';
@mkdir(dirname($logFile), 0755, true);

function logIPN($msg) {
    global $logFile;
    $ts = date('Y-m-d H:i:s');
    @file_put_contents($logFile, "[$ts] $msg\n", FILE_APPEND);
}

// Recibir parámetros de PayU
$merchantId      = $_POST['merchant_id']       ?? '';
$referenceCode   = $_POST['reference_sale']    ?? '';
$amount          = $_POST['value']             ?? '';
$currency        = $_POST['currency']          ?? 'COP';
$transactionState= $_POST['state_pol']         ?? '';
$networkCode     = $_POST['response_code_pol'] ?? '';
$trazabilityCode = $_POST['trazability_code']  ?? '';
$signFromPayU    = $_POST['sign']              ?? '';
$buyerEmail      = $_POST['buyer_email']       ?? '';
$lapPaymentMethod= $_POST['lap_payment_method_type'] ?? '';

logIPN("IPN recibido - ref: $referenceCode | state: $transactionState | amount: $amount");

// Verificar firma: MD5(apiKey~merchantId~referenceCode~roundedAmount~currency~transactionState)
$roundedAmount = number_format((float)$amount, 1, '.', '');
$mySignature   = md5("{$API_KEY}~{$merchantId}~{$referenceCode}~{$roundedAmount}~{$currency}~{$transactionState}");

if ($mySignature !== $signFromPayU) {
    logIPN("ERROR: Firma inválida para ref $referenceCode. Esperada: $mySignature | Recibida: $signFromPayU");
    http_response_code(401);
    echo 'Firma inválida';
    exit;
}

logIPN("Firma válida - ref: $referenceCode");

// Estado del pago
// 4 = APPROVED, 6 = DECLINED, 104 = ERROR, 7 = PENDING
$statusMap = [
    '4'   => 'APPROVED',
    '6'   => 'DECLINED',
    '104' => 'ERROR',
    '7'   => 'PENDING',
    '5'   => 'EXPIRED',
];
$status = $statusMap[$transactionState] ?? 'UNKNOWN';
logIPN("Pago $status - ref: $referenceCode | comprador: $buyerEmail | monto: $amount $currency");

if ($transactionState === '4') {
    // ✅ PAGO APROBADO
    // Aquí puede:
    // 1. Guardar en base de datos
    // 2. Enviar correo de confirmación al cliente
    // 3. Notificar a Jairo por correo/WhatsApp

    // Ejemplo: enviar correo (requiere configurar SMTP)
    /*
    $to      = $buyerEmail;
    $subject = "Consulta confirmada - Jairo Toloza Abogado";
    $body    = "Su pago ha sido confirmado. Referencia: $referenceCode. Proceda a agendar su cita.";
    $headers = "From: noreply@jairotoloza.com";
    mail($to, $subject, $body, $headers);
    */

    logIPN("✅ Pago aprobado y procesado - ref: $referenceCode");
}

// PayU espera respuesta 200
http_response_code(200);
echo 'OK';
