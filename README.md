# 🏛 Jairo Toloza — Plataforma Web Abogado Penalista

Plataforma profesional completa con landing page de marketing, pasarela de pagos PayU Colombia, sistema de agendamiento de citas y panel de administración.

---

## 📁 Estructura del proyecto

```
jairo-toloza-legal/
├── index.html              ← Landing page (sitio público)
├── pago.html               ← Selección de servicio + pago PayU
├── agendar.html            ← Calendario de citas (post-pago)
├── confirmacion.html       ← Página de confirmación
├── css/
│   ├── main.css            ← Estilos públicos
│   └── admin.css           ← Estilos panel admin
├── js/
│   ├── config.js           ← ⚙️  CONFIGURACIÓN PRINCIPAL (editar aquí)
│   ├── main.js             ← Interacciones landing page
│   ├── payment.js          ← Integración PayU
│   ├── booking.js          ← Calendario y agendamiento
│   └── admin.js            ← Panel administrador
├── admin/
│   ├── login.html          ← Acceso administrador
│   └── dashboard.html      ← Panel completo de administración
├── api/
│   ├── signature.php       ← Firma PayU (lado servidor)
│   └── confirmation.php    ← IPN PayU (notificaciones de pago)
└── README.md               ← Este archivo
```

---

## 🚀 Puesta en marcha rápida (demo local)

1. Abra la carpeta en **Visual Studio Code**
2. Instale la extensión **Live Server** (botón derecho → "Open with Live Server")
3. Abra `index.html` en el navegador
4. Para el panel admin: vaya a `admin/login.html`
   - **Usuario:** `administrador`
   - **Contraseña:** `JT2024Admin!`

> Los pagos en modo demo simulan PayU localmente sin cobros reales.

---

## ⚙️ Configuración obligatoria antes de publicar

Edite el archivo **`js/config.js`** y cambie los siguientes valores:

### 1. Datos del sitio

```javascript
SITE: {
  URL:       'https://jairotoloza.com',   // ← Su dominio real
  EMAIL:     'contacto@jairotoloza.com',  // ← Su correo real
  PHONE:     '+57 300 123 4567',          // ← Su teléfono real
  WHATSAPP:  '573001234567',              // ← Su WhatsApp (cod. país sin +)
}
```

### 2. Credenciales PayU Colombia

```javascript
PAYU: {
  MERCHANT_ID: 'SU_MERCHANT_ID',   // ← Del panel PayU
  ACCOUNT_ID:  'SU_ACCOUNT_ID',    // ← Del panel PayU
  API_KEY:     'SU_API_KEY',       // ← Del panel PayU
  TEST_MODE:   false,               // ← Cambiar a false en producción
}
```

### 3. Precios (en pesos COP)

```javascript
SERVICIOS: {
  'consulta-presencial': { ..., amount: 180000 },
  'consulta-virtual':    { ..., amount: 120000 },
  'consulta-urgente':    { ..., amount: 300000 },
}
```

---

## 💳 Cómo activar PayU Colombia

1. **Registrarse** en [developers.payulatam.com](https://developers.payulatam.com)
2. Crear una cuenta de comercio en **PayU Colombia**
3. En el panel de PayU:
   - Ir a **Configuración → Configuración técnica**
   - Copiar **Merchant ID**, **Account ID** y **API Key**
4. Configurar en el panel de PayU:
   - **URL de respuesta:** `https://jairotoloza.com/agendar.html`
   - **URL de confirmación:** `https://jairotoloza.com/api/confirmation.php`
5. Pegar las credenciales en `js/config.js`
6. Cambiar `TEST_MODE: false`

### Métodos de pago aceptados (automático con PayU)
- Tarjetas Visa / Mastercard / American Express
- PSE (débito bancario en línea)
- Efectivo: Éxito, Baloto, Su Red, Vía Baloto

---

## 🔐 Panel de administración

**Acceso:** `https://jairotoloza.com/admin/login.html`

| Función | Descripción |
|---|---|
| Dashboard | Estadísticas del día, mes y totales |
| Citas | Ver, filtrar, completar y cancelar citas |
| Pagos | Registro de todos los pagos recibidos |
| Exportar CSV | Descargar citas en Excel |
| Configuración | Cambiar PayU, datos de contacto, contraseña |

**Cambiar contraseña de admin:**
1. Ingresar al panel → Configuración → Seguridad
2. Ingresar contraseña actual: `JT2024Admin!`
3. Asignar nueva contraseña segura

---

## 🌐 Despliegue en producción

### Opción A — Hosting compartido (ej: GoDaddy, Hostinger, SiteGround)
1. Subir todos los archivos por FTP al directorio `public_html/`
2. Asegurarse de que los archivos `.php` en `/api/` tengan permisos correctos
3. Configurar el dominio apuntando al servidor
4. Activar SSL (certificado HTTPS) — requerido por PayU

### Opción B — Netlify (gratis, fácil, solo frontend)
> ⚠️ Netlify no soporta PHP. Los archivos `/api/*.php` no funcionarán.
> Usar solo para demo/presentación sin pagos reales.
1. Crear cuenta en [netlify.com](https://netlify.com)
2. Arrastrar la carpeta del proyecto al dashboard de Netlify
3. El sitio estará en línea en segundos

### Opción C — Vercel + Backend PHP separado
1. Frontend en Vercel (gratis)
2. Backend PHP en servidor compartido separado
3. Actualizar URLs en `config.js` apuntando al servidor PHP

---

## 📱 SEO y marketing incluido

La landing page incluye:
- Meta tags optimizados para Google (SEO)
- Open Graph para redes sociales
- Keyword targeting: "abogado penalista Bogotá"
- Botón WhatsApp flotante
- Llamadas a la acción múltiples
- Testimonios de clientes (confidenciales)
- FAQ estructurado
- Proceso de 4 pasos visual
- Estadísticas de credibilidad con animación

---

## 🔧 Personalización

### Cambiar los horarios disponibles
En `js/config.js`:
```javascript
AGENDA: {
  DIAS_DISPONIBLES: [1,2,3,4,5],  // 1=Lun ... 5=Vie
  HORARIO_MANANA:   ['08:00','09:00','10:00','11:00'],
  HORARIO_TARDE:    ['14:00','15:00','16:00','17:00'],
  MAX_DIAS_ADELANTE: 60
}
```

### Cambiar el número de WhatsApp
En `js/config.js`:
```javascript
WHATSAPP: '573001234567'  // Sin + ni espacios
```

### Cambiar colores
En `css/main.css`, modifique las variables CSS:
```css
:root {
  --accent: #C0192F;  /* Color rojo principal */
  --gold:   #C9A44A;  /* Color dorado */
}
```

---

## 📞 Soporte técnico

Para modificaciones o soporte técnico del sitio, contactar al desarrollador que configuró la plataforma.

---

## ⚠️ Notas importantes

- **Contraseña por defecto:** `JT2024Admin!` — **Cámbiela antes de publicar**
- **API Key PayU:** En producción, use `api/signature.php` en lugar de exponerla en el JS
- **Base de datos:** El sistema actual usa `localStorage` del navegador. Para producción con múltiples dispositivos, conectar una base de datos MySQL o Firebase
- **HTTPS:** PayU requiere HTTPS obligatorio. No funciona en HTTP en producción
- **Correos:** La confirmación automática de citas requiere configurar SMTP en `api/confirmation.php`

---

*Desarrollado para Jairo Toloza — Abogado Penalista, Bogotá, Colombia*
