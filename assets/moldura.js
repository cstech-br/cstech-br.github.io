// Não deixa outro site mostrar esta página dentro dele, que é como se monta um site falso.
(function () {
  try {
    if (self === top || top.location.origin === location.origin) return;
  } catch (e) { /* é de outro site: esconde */ }
  var s = document.createElement('style');
  s.textContent = 'body>*{display:none!important}body::before{content:"Por segurança, abra esta página direto em ' + location.host + '";display:block;padding:32px;font:18px/1.5 system-ui,sans-serif}';
  document.documentElement.appendChild(s);
})();
