/* ==========================================================================
   API de Gabriel Automoción en Vercel
   --------------------------------------------------------------------------
   Vercel no tiene disco permanente, así que aquí se guarda todo en servicios
   de almacenamiento que se añaden desde la pestaña "Storage" del proyecto:
   - Upstash for Redis → stock de vehículos y solicitudes (privado).
   - Vercel Blob (público) → fotos de los vehículos.
   Variables de entorno (Vercel las crea solas al conectar el almacenamiento,
   salvo ADMIN_PASSWORD, que hay que añadir a mano):
     ADMIN_PASSWORD                            Contraseña del panel
     KV_REST_API_URL / KV_REST_API_TOKEN       (o UPSTASH_REDIS_REST_URL / _TOKEN)
     BLOB_READ_WRITE_TOKEN  (o BLOB_STORE_ID, en los almacenes Blob nuevos sin token)
     LEAD_WEBHOOK_URL                          (opcional) aviso por cada solicitud
   Si falta el almacenamiento, /api/health responde ok:false y la web sigue
   funcionando en modo demostración (cambios solo en el navegador).
   Todas las rutas /api/* llegan aquí por la reescritura de vercel.json.
   ========================================================================== */
'use strict';
const crypto = require('crypto');
const api = require('../lib/api');

const REDIS_URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN || '';
// Los almacenes Blob nuevos se conectan sin token: Vercel pone BLOB_STORE_ID y la
// función se identifica sola (OIDC). La librería @vercel/blob lo resuelve si no se
// le pasa token.
const BLOB_STORE_ID = process.env.BLOB_STORE_ID || '';
const BLOB_AUTH = BLOB_TOKEN ? { token: BLOB_TOKEN } : {};
const PREFIX = 'ga:';
const CFG = {
  adminPassword: process.env.ADMIN_PASSWORD || '',
  authSecret: process.env.AUTH_SECRET || '',
  leadWebhookUrl: process.env.LEAD_WEBHOOK_URL || ''
};

/* ---------------- Upstash Redis (API REST, sin dependencias) ---------------- */
async function redis(commands) {
  const res = await fetch(REDIS_URL + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands)
  });
  if (!res.ok) throw new Error('Redis respondió ' + res.status);
  const out = await res.json();
  return out.map((r) => { if (r.error) throw new Error('Redis: ' + r.error); return r.result; });
}
async function getJson(key) {
  const [v] = await redis([['GET', PREFIX + key]]);
  if (v == null) return null;
  try { return JSON.parse(v); } catch (e) { return null; }
}
async function setJson(key, value) { await redis([['SET', PREFIX + key, JSON.stringify(value)]]); }

/* ---------------- almacén Vercel ---------------- */
let blob = null;
let blobAccess = null; // 'public' | 'private', se averigua con la primera foto
const PRIVATE_PREFIX = '/api/foto/';
function blobLib() { if (!blob) blob = require('@vercel/blob'); return blob; }

const vercelStore = {
  name: 'vercel',
  getVehicles: () => getJson('vehicles'),
  setVehicles: (list) => setJson('vehicles', list),
  getLeads: () => getJson('leads'),
  setLeads: (list) => setJson('leads', list),
  async savePhoto(buf, ext, contentType) {
    const name = 'fotos/' + Date.now().toString(36) + '-' + crypto.randomBytes(6).toString('hex') + '.' + ext;
    const opts = Object.assign({ contentType, addRandomSuffix: false }, BLOB_AUTH);
    // El almacén Blob puede ser público o privado (se elige al crearlo en Vercel y no
    // se puede cambiar). Si es privado, las fotos se sirven a través de /api/foto/….
    if (blobAccess !== 'private') {
      try {
        const r = await blobLib().put(name, buf, Object.assign({ access: 'public' }, opts));
        blobAccess = 'public';
        return r.url;
      } catch (e) {
        if (blobAccess === 'public') { console.error('Blob:', e.message); throw api.httpError(500, 'No se ha podido guardar la foto. Inténtalo de nuevo.'); }
        console.warn('Blob público no disponible, probando como privado:', e.message);
      }
    }
    try {
      await blobLib().put(name, buf, Object.assign({ access: 'private' }, opts));
      blobAccess = 'private';
      return PRIVATE_PREFIX + name;
    } catch (e) {
      console.error('Blob:', e.message);
      throw api.httpError(500, 'No se ha podido guardar la foto. Inténtalo de nuevo.');
    }
  },
  ownsPhoto(url) { return /^https:\/\/[\w.-]+\.blob\.vercel-storage\.com\//.test(url) || url.startsWith(PRIVATE_PREFIX); },
  async deletePhotos(urls) {
    await blobLib().del(urls.map((u) => (u.startsWith(PRIVATE_PREFIX) ? u.slice(PRIVATE_PREFIX.length) : u)), BLOB_AUTH);
  },
  async rateLimit(key, max, windowMs) {
    const k = PREFIX + 'rl:' + key;
    const [n] = await redis([['INCR', k], ['PEXPIRE', k, String(windowMs), 'NX']]);
    return n <= max;
  }
};

/* ---------------- manejador ---------------- */
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  // La reescritura de vercel.json pasa la ruta original en ?__p=…
  let path = url.searchParams.get('__p');
  url.searchParams.delete('__p');
  if (path == null) path = url.pathname.replace(/^\/api(\/router)?/, '');

  const blobOk = !!(BLOB_TOKEN || BLOB_STORE_ID);
  const ready = !!(REDIS_URL && REDIS_TOKEN && blobOk);
  if (!ready) {
    // Sin almacenamiento la web cae al modo demostración del navegador.
    const missing = [!(REDIS_URL && REDIS_TOKEN) && 'Upstash Redis', !blobOk && 'Vercel Blob'].filter(Boolean);
    return send(res, path.replace(/^\/+/, '') === 'health' ? 200 : 503,
      { ok: false, error: 'Falta conectar el almacenamiento en Vercel: ' + missing.join(' y ') + '.' });
  }

  // Fotos de un almacén Blob privado: se leen con el token y se sirven desde aquí.
  const foto = /^\/?foto\/(fotos\/[\w.-]+)$/.exec(path);
  if (foto && (req.method === 'GET' || req.method === 'HEAD')) {
    try {
      const r = await blobLib().get(foto[1], Object.assign({ access: 'private' }, BLOB_AUTH));
      if (!r || r.statusCode !== 200) return send(res, 404, { error: 'Foto no encontrada' });
      const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
      res.statusCode = 200;
      res.setHeader('Content-Type', r.blob.contentType || 'image/jpeg');
      // El nombre de cada foto es único: se puede guardar en caché mucho tiempo.
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.end(req.method === 'HEAD' ? undefined : buf);
    } catch (e) {
      console.error('Leyendo foto:', e.message);
      return send(res, 500, { error: 'No se ha podido leer la foto' });
    }
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { return send(res, 400, { error: 'JSON no válido' }); } }
  if (!body || typeof body !== 'object' || Buffer.isBuffer(body)) body = {};

  const r = await api.run({
    method: req.method, path, query: url.searchParams, headers: req.headers, body,
    ip: String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'anon'
  }, vercelStore, CFG);
  send(res, r.status, r.body);
};
