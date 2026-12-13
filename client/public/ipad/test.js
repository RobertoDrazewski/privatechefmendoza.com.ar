(function () {
  var out = document.getElementById('out');
  out.innerHTML = '';
  function row(ok, text) {
    var d = document.createElement('div');
    d.className = 'row ' + (ok === null ? 'wait' : ok ? 'ok' : 'no');
    d.appendChild(document.createTextNode((ok === null ? '… ' : ok ? 'SÍ · ' : 'NO · ') + text));
    out.appendChild(d);
    return d;
  }
  row(true, '2. El JavaScript corre');

  var sup = window.CSS && CSS.supports;
  row(!!window.Promise, 'Promise');
  row(!!window.fetch, 'fetch (si dice NO se usa otra forma, no es grave)');
  row(!!(sup && CSS.supports('display', 'grid')), 'CSS grid');
  row(!!(sup && CSS.supports('--a', '0')), 'Variables CSS');
  row(!('noModule' in document.createElement('script')), 'Navegador viejo (no entiende módulos): es lo esperado');

  // ¿Funciona el espacio "gap" dentro de flex?
  var f = document.createElement('div');
  f.style.cssText = 'display:flex;flex-direction:column;row-gap:10px;position:absolute;visibility:hidden';
  f.innerHTML = '<div style="height:1px"></div><div style="height:1px"></div>';
  document.body.appendChild(f);
  var gapOk = f.scrollHeight === 12;
  document.body.removeChild(f);
  row(gapOk, 'Espacio gap en flex');

  // ¿Llega al servidor, con certificado y todo?
  var net = row(null, 'Conexión con el servidor…');
  var x = new XMLHttpRequest();
  x.open('GET', '/api/availability?month=2027-03');
  x.onload = function () {
    var ok = x.status === 200;
    net.className = 'row ' + (ok ? 'ok' : 'no');
    net.firstChild.nodeValue = (ok ? 'SÍ · ' : 'NO · ') + 'Conexión con el servidor (código ' + x.status + ')';
  };
  x.onerror = function () {
    net.className = 'row no';
    net.firstChild.nodeValue = 'NO · Conexión con el servidor falló';
  };
  x.send();

  row(null, 'Pantalla: ' + window.innerWidth + ' × ' + window.innerHeight);
})();
