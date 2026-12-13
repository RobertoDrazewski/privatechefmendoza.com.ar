// Parches para Safari de iOS 9 (iPad viejos): lo que el navegador no trae de fábrica.
import 'core-js/stable';
import 'regenerator-runtime/runtime';
import 'whatwg-fetch';

// Texto sin acentos (se usa al crear proveedores).
if (!String.prototype.normalize) String.prototype.normalize = function () { return String(this); };

// Foto de la cocina: este Safari no tiene createImageBitmap; una imagen común sirve para dibujar en el canvas.
if (!window.createImageBitmap) {
  window.createImageBitmap = function (file) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { img.close = function () {}; Object.defineProperty(img, 'width', { value: img.naturalWidth }); Object.defineProperty(img, 'height', { value: img.naturalHeight }); URL.revokeObjectURL(url); ok(img); };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('img')); };
      img.src = url;
    });
  };
}

// Sin Intl, los números y fechas salen en inglés: se arman a mano en español de Argentina.
if (typeof Intl === 'undefined' || !Intl.NumberFormat) {
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var DIAL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  var split = function (d, tz) {
    var u = tz === 'UTC';
    return { y: u ? d.getUTCFullYear() : d.getFullYear(), m: u ? d.getUTCMonth() : d.getMonth(), d: u ? d.getUTCDate() : d.getDate(), w: u ? d.getUTCDay() : d.getDay(), h: u ? d.getUTCHours() : d.getHours(), mi: u ? d.getUTCMinutes() : d.getMinutes(), s: u ? d.getUTCSeconds() : d.getSeconds() };
  };
  var dateText = function (d, o) {
    var p = split(d, o && o.timeZone);
    if (!o || !(o.weekday || o.day || o.month || o.year)) return p.d + '/' + (p.m + 1) + '/' + p.y;
    var long = o.month === 'long';
    var out = '';
    if (o.weekday) out += (o.weekday === 'long' ? DIAL : DIA)[p.w] + (long && !o.year ? ' ' : ', ');
    if (o.day) out += (o.day === '2-digit' ? two(p.d) : p.d);
    if (o.month) out += (long ? ' de ' + MESL[p.m] : (o.month === 'short' ? ' ' + MES[p.m] : '/' + (p.m + 1)));
    if (o.year) out += (long ? ' de ' : ' ') + p.y;
    return out.replace(/^, /, '').replace(/, $/, '');
  };
  var timeText = function (d, o) { var p = split(d, o && o.timeZone); return two(p.h) + ':' + two(p.mi) + ':' + two(p.s); };
  Date.prototype.toLocaleDateString = function (l, o) { return dateText(this, o); };
  Date.prototype.toLocaleTimeString = function (l, o) { return timeText(this, o); };
  Date.prototype.toLocaleString = function (l, o) { return dateText(this, o && (o.day || o.month || o.year) ? o : null) + ', ' + timeText(this, o); };
  Number.prototype.toLocaleString = function (l, o) {
    var max = o && o.maximumFractionDigits != null ? o.maximumFractionDigits : 3;
    var min = o && o.minimumFractionDigits != null ? o.minimumFractionDigits : 0;
    var n = Number(this);
    if (!isFinite(n)) return String(n);
    var s = Math.abs(n).toFixed(max);
    var parts = s.split('.');
    var dec = (parts[1] || '').replace(/0+$/, '');
    while (dec.length < min) dec += '0';
    var int = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-' : '') + int + (dec ? ',' + dec : '');
  };
}

// Carrusel del home: en este Safari los elementos no tienen scrollTo({ left }).
if (!Element.prototype.scrollTo) {
  Element.prototype.scrollTo = function (a, b) {
    if (a && typeof a === 'object') { if (a.left != null) this.scrollLeft = a.left; if (a.top != null) this.scrollTop = a.top; } else { this.scrollLeft = a; this.scrollTop = b || 0; }
  };
}
