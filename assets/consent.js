(function () {
  var KEY = "fv-consent";
  var VERSION = 1;
  var CADUCA_MS = 365 * 24 * 60 * 60 * 1000;

  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!d || d.v !== VERSION || !d.t || Date.now() - d.t > CADUCA_MS) return null;
      return d;
    } catch (e) { return null; }
  }

  var estado = leer();

  function guardar(analitica) {
    var antes = estado;
    estado = { v: VERSION, t: Date.now(), a: !!analitica };
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch (e) {}
    if (antes && antes.a && !estado.a) {
      borrarRastros();
      location.reload();
      return;
    }
    aplicar();
  }

  function borrarRastros() {
    var nombres = document.cookie.split(";").map(function (c) { return c.split("=")[0].trim(); });
    var dominios = ["", "; domain=" + location.hostname, "; domain=." + location.hostname.replace(/^www\./, "")];
    nombres.forEach(function (n) {
      if (/^ph_/.test(n)) {
        dominios.forEach(function (d) { document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; });
      }
    });
    try {
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var k = localStorage.key(i);
        if (/^ph_|__ph_/.test(k)) localStorage.removeItem(k);
      }
    } catch (e) {}
  }

  function aplicar() {
    if (estado && estado.a && typeof window.fvStartAnalytics === "function") window.fvStartAnalytics();
  }

  window.FVConsent = {
    analytics: function () { return !!(estado && estado.a); },
    decidido: function () { return !!estado; },
    open: function () { abrir(true); }
  };

  aplicar();

  var tinta = "hsl(196 42% 9%)", fondo = "hsl(190 44% 97%)", linea = "hsl(189 32% 82%)", gris = "hsl(196 14% 40%)";
  var css =
    ".fvc{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:" + fondo + ";color:" + tinta + ";border-top:1px solid " + linea + ";" +
    "box-shadow:0 -12px 32px -24px rgba(8,22,28,.35);font-family:inherit;font-size:15px;line-height:1.5}" +
    ".fvc__in{max-width:1200px;margin:0 auto;padding:20px 24px;display:flex;flex-wrap:wrap;align-items:center;gap:16px 32px}" +
    ".fvc__txt{flex:1 1 420px;margin:0}" +
    ".fvc__txt a{color:inherit;text-decoration:underline;text-underline-offset:3px}" +
    ".fvc__btns{display:flex;flex-wrap:wrap;gap:10px}" +
    ".fvc__b{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:10px 22px;border-radius:6px;cursor:pointer;" +
    "border:1.5px solid " + tinta + ";background:" + tinta + ";color:" + fondo + ";transition:opacity .2s ease,transform .16s cubic-bezier(.23,1,.32,1)}" +
    ".fvc__b:hover{opacity:.88}" +
    ".fvc__b--sec{background:transparent;color:" + tinta + "}" +
    ".fvc__b:active{transform:scale(.97)}.fvc__b:focus-visible,.fvc__op input:focus-visible{outline:2px solid hsl(189 100% 40%);outline-offset:2px}" +
    ".fvc__ops{flex:1 1 100%;display:none;margin:0;padding:0;border:0}" +
    ".fvc--conf .fvc__ops{display:block}" +
    ".fvc__op{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid " + linea + "}" +
    ".fvc__op input{width:20px;height:20px;margin:2px 0 0;accent-color:" + tinta + ";flex:none}" +
    ".fvc__op span{display:block}.fvc__op small{display:block;color:" + gris + ";font-size:14px}" +
    ".fvc__guardar{display:none}.fvc--conf .fvc__guardar{display:inline-block}.fvc--conf .fvc__conf{display:none}" +
    "@media(max-width:640px){.fvc__in{padding:16px}.fvc__btns{width:100%}.fvc__b{flex:1 1 0;padding:10px 12px}}" +
    "@media(prefers-reduced-motion:reduce){.fvc__b{transition:none}}";

  var caja = null;

  function construir() {
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    caja = document.createElement("div");
    caja.className = "fvc";
    caja.setAttribute("role", "region");
    caja.setAttribute("aria-label", "Preferencias de cookies");
    caja.innerHTML =
      '<div class="fvc__in">' +
      '<p class="fvc__txt">Esta web usa cookies de analítica solo si das permiso. ' +
      'Puedes aceptarlas, rechazarlas o elegir. <a href="/politica-cookies">Política de cookies</a></p>' +
      '<fieldset class="fvc__ops"><legend class="fvc__txt" style="padding:0 0 8px">Elige qué cookies aceptas</legend>' +
      '<label class="fvc__op"><input type="checkbox" checked disabled><span>Necesarias<small>Guardan tu elección sobre las cookies. Siempre activas.</small></span></label>' +
      '<label class="fvc__op"><input type="checkbox" data-fvc="a"><span>Analítica<small>PostHog. Cuenta visitas y qué páginas se usan más.</small></span></label>' +
      "</fieldset>" +
      '<div class="fvc__btns">' +
      '<button type="button" class="fvc__b" data-fvc-act="rechazar">Rechazar</button>' +
      '<button type="button" class="fvc__b fvc__b--sec fvc__conf" data-fvc-act="configurar">Configurar</button>' +
      '<button type="button" class="fvc__b fvc__b--sec fvc__guardar" data-fvc-act="guardar">Guardar selección</button>' +
      '<button type="button" class="fvc__b" data-fvc-act="aceptar">Aceptar</button>' +
      "</div></div>";
    document.body.appendChild(caja);

    caja.addEventListener("click", function (e) {
      var b = e.target.closest("[data-fvc-act]");
      if (!b) return;
      var act = b.getAttribute("data-fvc-act");
      if (act === "configurar") { caja.classList.add("fvc--conf"); var c = caja.querySelector("[data-fvc]"); if (c) c.focus(); return; }
      if (act === "aceptar") guardar(true);
      else if (act === "rechazar") guardar(false);
      else if (act === "guardar") guardar(caja.querySelector('[data-fvc="a"]').checked);
      cerrar();
    });
  }

  function abrir(configurar) {
    if (!document.body) return;
    if (!caja) construir();
    caja.querySelector('[data-fvc="a"]').checked = !!(estado && estado.a);
    caja.classList.toggle("fvc--conf", !!configurar);
    caja.style.display = "";
    if (configurar) { var c = caja.querySelector("[data-fvc]"); if (c) c.focus(); }
  }

  function cerrar() { if (caja) caja.style.display = "none"; }

  function iniciar() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-fv-cookies]");
      if (!a) return;
      e.preventDefault();
      abrir(true);
    });
    if (!estado) abrir(false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
