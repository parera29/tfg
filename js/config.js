/* ==========================================================================
   CONFIGURACIÓN DEL SITIO — Gabriel Automoción
   --------------------------------------------------------------------------
   Este es el ÚNICO archivo que hay que editar para poner los datos reales.
   Los campos vacíos ('') se muestran en la web como "[DATO A CONFIRMAR]".
   No se ha inventado ningún dato de contacto ni empresarial.
   ========================================================================== */
window.SITE = {
  NAME: 'Gabriel Automoción',

  // Muestra una franja superior indicando que es una web de demostración.
  // Poner a false cuando la web pase a producción con datos reales.
  DEMO_MODE: true,

  // WhatsApp en formato internacional, SOLO dígitos, sin "+" ni espacios.
  WHATSAPP_NUMBER: '34641387920',

  // Teléfono para el botón "Llamar" (formato internacional, ej. +34XXXXXXXXX)
  PHONE: '+34641387920',
  PHONE_DISPLAY: '641 38 79 20',   // Cómo se muestra en pantalla

  // El concesionario no tiene correo electrónico: vacío = no se muestra en la web.
  EMAIL: '',
  ADDRESS: 'Carretera de Valencia, km 8,7, 50410 Zaragoza',

  // Horario en una línea (menú móvil y panel de administración)
  SCHEDULE: 'L y V 9:00–13:30 / 15:30–19:00 · M a J 9:30–13:30 / 15:30–19:00 · S 9:30–13:30',
  // Horario detallado por día (pie de página y página de contacto): [día, horas]
  SCHEDULE_LINES: [
    ['Lunes',     '9:00–13:30 · 15:30–19:00'],
    ['Martes',    '9:30–13:30 · 15:30–19:00'],
    ['Miércoles', '9:30–13:30 · 15:30–19:00'],
    ['Jueves',    '9:30–13:30 · 15:30–19:00'],
    ['Viernes',   '9:00–13:30 · 15:30–19:00'],
    ['Sábado',    '9:30–13:30'],
    ['Domingo',   'Cerrado']
  ],

  // URL "Insertar mapa" de Google Maps (src del iframe). Vacío = marcador de posición.
  MAP_EMBED_URL: 'https://www.google.com/maps?q=Gabriel+Automoci%C3%B3n,+Carretera+de+Valencia+km+8,7,+50410+Zaragoza&hl=es&z=15&output=embed',
  // Enlace "Cómo llegar" (abre Google Maps con la ruta hasta el concesionario)
  MAPS_URL: 'https://www.google.com/maps/dir/?api=1&destination=Gabriel+Automoci%C3%B3n,+Carretera+de+Valencia+km+8,7,+50410+Zaragoza',

  SOCIAL: {
    instagram: 'https://www.instagram.com/gabrielautomocionzgz/',
    facebook: ''       // DATO A CONFIRMAR (enlace a la página de Facebook)
  },

  // Datos para los textos legales (Aviso legal / Privacidad / Cookies)
  LEGAL: {
    OWNER: '',         // Razón social o nombre del titular — DATO A CONFIRMAR
    NIF: '',           // NIF / CIF — DATO A CONFIRMAR
    ADDRESS: '',       // Domicilio social — DATO A CONFIRMAR
    REGISTRY: '',      // Datos registrales (si aplica) — DATO A CONFIRMAR
    EMAIL: '',         // Email para ejercer derechos RGPD — DATO A CONFIRMAR
    DOMAIN: '',        // Dominio de la web — DATO A CONFIRMAR
    UPDATED: ''        // Fecha de última actualización de los textos — DATO A CONFIRMAR
  },

  // Calculadora de financiación: valores INICIALES de ejemplo (el usuario los modifica).
  // No representan condiciones reales de ninguna entidad.
  FINANCE: {
    DEFAULT_RATE: 7.5,           // % TIN orientativo de ejemplo
    DEFAULT_TERM: 60,            // meses
    TERMS: [12, 24, 36, 48, 60, 72, 84, 96]
  },

  // Contraseña del panel de administración en MODO DEMO (sin servidor).
  // Con el servidor Node se usa la variable de entorno ADMIN_PASSWORD.
  ADMIN_DEMO_PASSWORD: 'demo'
};

window.TBC = 'DATO A CONFIRMAR';
