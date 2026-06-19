// ===================================================
// CONFIGURACIÓN JAIRO TOLOZA ABOGADO PENALISTA
// ===================================================
// ⚠️  EDITE ESTE ARCHIVO ANTES DE PUBLICAR EL SITIO
// ===================================================

const CONFIG = {

  // ---- PAYÚ LATAM (pasarela de pagos Colombia) ----
  PAYU: {
    MERCHANT_ID: '508029',       // ← Reemplazar con su Merchant ID de PayU
    ACCOUNT_ID:  '512321',       // ← Reemplazar con su Account ID de PayU
    API_KEY:     '4Vj8eK4rloUd272L48hsrarnUA', // ← ⚠️  En producción mover al backend PHP
    TEST_MODE:   true,           // ← Cambiar a false en producción
    CURRENCY:    'COP',
    // URLs de PayU
    get CHECKOUT_URL() {
      return this.TEST_MODE
        ? 'https://sandbox.checkout.payulatam.com/ppp-web-gateway-payu/'
        : 'https://checkout.payulatam.com/ppp-web-gateway-payu/';
    }
  },

  // ---- INFORMACIÓN DEL SITIO ----
  SITE: {
    URL:         'https://jairotoloza.com',   // ← Su dominio real
    NAME:        'Jairo Toloza | Abogado Penalista',
    DESCRIPTION: 'Defensa penal especializada en Bogotá y Colombia',
    EMAIL:       'contacto@jairotoloza.com',  // ← Su correo real
    PHONE:       '+57 300 123 4567',          // ← Su teléfono real
    WHATSAPP:    '573001234567',              // ← Su WhatsApp (con código 57)
    ADDRESS:     'Bogotá, Colombia',
    // Red social (dejar vacío '' para ocultar)
    FACEBOOK:    '#',
    INSTAGRAM:   '#',
    LINKEDIN:    '#',
    // Tarjeta profesional
    TARJETA_PROF: 'T.P. No. [XXXXX] C.S.J.'
  },

  // ---- PRECIOS (en pesos COP) ----
  SERVICIOS: {
    'consulta-presencial': {
      label:       'Consulta Presencial',
      description: '45 minutos en oficina · Bogotá',
      amount:      180000,
      duration:    45,
      icon:        'fa-handshake'
    },
    'consulta-virtual': {
      label:       'Consulta Virtual',
      description: '45 minutos por videollamada',
      amount:      120000,
      duration:    45,
      icon:        'fa-video'
    },
    'consulta-urgente': {
      label:       'Consulta Urgente',
      description: 'Atención prioritaria 24/7 · Capturas y urgencias',
      amount:      300000,
      duration:    60,
      icon:        'fa-bolt'
    }
  },

  // ---- DISPONIBILIDAD ----
  AGENDA: {
    DIAS_DISPONIBLES: [1, 2, 3, 4, 5],           // 1=Lun ... 5=Vie (0=Dom, 6=Sáb)
    HORARIO_MANANA:   ['08:00','09:00','10:00','11:00'],
    HORARIO_TARDE:    ['14:00','15:00','16:00','17:00'],
    MAX_DIAS_ADELANTE: 60                          // Máximo días hacia el futuro
  },

  // ---- ADMINISTRADOR ----
  ADMIN: {
    USERNAME: 'administrador',
    // Contraseña por defecto (cambiar en configuración del panel admin):
    DEFAULT_PASS: 'JT2024Admin!',
    // Clave de sesión en sessionStorage
    SESSION_KEY: 'jt_admin_session'
  }
};

// No modificar debajo de esta línea
if (typeof module !== 'undefined') module.exports = CONFIG;
