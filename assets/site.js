/* RyskFlow site: minimal template renderer (sc-for, sc-if, {{ }}), with DOM morphing so transitions keep running. */
(function () {
  function get(ctx, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, ctx);
  }
  var ONLY = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  function interp(str, ctx) {
    return str.replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (_, p) { var v = get(ctx, p); return v == null ? '' : String(v); });
  }
  function build(src, ctx, out) {
    src.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(interp(n.nodeValue, ctx))); return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName.toLowerCase();
      var kids = n.content ? n.content : n;
      if (tag === 'sc-for') {
        var m = ONLY.exec(n.getAttribute('list')); var list = m ? get(ctx, m[1]) : [];
        var as = n.getAttribute('as');
        (list || []).forEach(function (item) { var c = Object.create(ctx); c[as] = item; build(kids, c, out); });
        return;
      }
      if (tag === 'sc-if') {
        var mv = ONLY.exec(n.getAttribute('value')); if (mv && get(ctx, mv[1])) build(kids, ctx, out);
        return;
      }
      var el = document.createElement(n.tagName);
      if (n.namespaceURI === 'http://www.w3.org/2000/svg') el = document.createElementNS(n.namespaceURI, n.tagName);
      for (var i = 0; i < n.attributes.length; i++) {
        var a = n.attributes[i];
        if (/^on/i.test(a.name)) { var mf = ONLY.exec(a.value); if (mf) el._click = get(ctx, mf[1]); continue; }
        if (/^hint-/.test(a.name)) continue;
        el.setAttribute(a.name, interp(a.value, ctx));
      }
      build(kids, ctx, el);
      out.appendChild(el);
    });
  }
  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.parentNode.replaceChild(b, a); return; }
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    var i;
    for (i = a.attributes.length - 1; i >= 0; i--) { var n = a.attributes[i].name; if (!b.hasAttribute(n)) a.removeAttribute(n); }
    for (i = 0; i < b.attributes.length; i++) { var at = b.attributes[i]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
    a._click = b._click;
    var ac = Array.prototype.slice.call(a.childNodes), bc = Array.prototype.slice.call(b.childNodes);
    for (i = 0; i < bc.length; i++) { if (i < ac.length) morph(ac[i], bc[i]); else a.appendChild(bc[i]); }
    for (i = bc.length; i < ac.length; i++) a.removeChild(ac[i]);
  }
  window.DCLogic = function () { this.props = {}; this.state = undefined; };
  window.DCLogic.prototype.setState = function (o) { this.state = Object.assign({}, this.state || {}, o); this._render(); };
  window.dcMount = function (Component, tplId, rootId) {
    var tpl = document.getElementById(tplId).content, root = document.getElementById(rootId);
    var c = new Component();
    c._render = function () {
      var frag = document.createElement('div'); build(tpl, c.renderVals(), frag);
      if (!root.firstChild) { while (frag.firstChild) root.appendChild(frag.firstChild); }
      else morph(root, (function () { var r = root.cloneNode(false); while (frag.firstChild) r.appendChild(frag.firstChild); return r; })());
    };
    root.addEventListener('click', function (e) { var t = e.target; while (t && t !== root) { if (t._click) { t._click(e); return; } t = t.parentNode; } });
    c._render();
    if (c.componentDidMount) c.componentDidMount();
  };
})();
