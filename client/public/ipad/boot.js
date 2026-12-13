// Si algo falla al arrancar en este iPad, se muestra el error en pantalla en vez de dejarla vacía.
window.onerror = function (msg, src, line) {
  var box = document.getElementById('boot-error');
  if (!box) { box = document.createElement('div'); box.id = 'boot-error'; document.body.appendChild(box); }
  box.appendChild(document.createTextNode('Error: ' + msg + ' (' + String(src).split('/').pop() + ':' + line + ')'));
  box.appendChild(document.createElement('br'));
};
