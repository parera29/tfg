/* Página de contacto: asunto precargado y mapa */
(function () {
  var map = { tasacion: 'Tasación', venta: 'Venta de mi vehículo', garantia: 'Garantía', financiacion: 'Financiación', prueba: 'Prueba de vehículo' };
  var a = map[UI.qs('asunto')];
  if (a) document.getElementById('cf-asunto').value = a;

  var box = document.getElementById('mapBox');
  function placeholder(extra) {
    box.innerHTML = '<div class="map-placeholder"><span class="pin">' + UI.icon('pin') + '</span><h3>Ubicación del concesionario</h3>' +
      '<p>Dirección: ' + UI.tbc(SITE.ADDRESS) + '</p>' + (extra || '') + '</div>';
  }
  function render() {
    if (!SITE.MAP_EMBED_URL) {
      placeholder('<p class="small">Mapa preparado para insertar la ubicación real (variable <code>MAP_EMBED_URL</code> en <code>js/config.js</code>).</p>');
    } else {
      box.innerHTML = '<iframe src="' + UI.esc(SITE.MAP_EMBED_URL) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Mapa de ubicación de ' + UI.esc(SITE.NAME) + '" allowfullscreen></iframe>';
    }
  }
  render();
})();
