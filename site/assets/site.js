// Jylkat – lille script: kort ved klik, formularer uden sideskift, datoer på julefrokost-siderne.
(function () {
  // Kort hentes først fra Google, når man klikker (ingen cookies før).
  document.querySelectorAll('.map[data-map]').forEach(function (box) {
    var b = box.querySelector('button');
    if (!b) return;
    b.addEventListener('click', function () {
      box.innerHTML = '<iframe loading="lazy" title="' + box.dataset.title + '" src="' + box.dataset.map + '"></iframe>';
      box.style.padding = '0';
    });
  });

  // Julefrokost: skjul datoer der er overstået, og lad datoknapperne udfylde "Ønsket dato".
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var now = new Date();
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()); // lokal dato, ikke UTC
  document.querySelectorAll('[data-iso]').forEach(function (el) {
    if (el.dataset.iso < today) el.remove();
  });
  document.querySelectorAll('[data-date]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.querySelector('select[name="preferred_date"]');
      if (sel) sel.value = a.dataset.date;
    });
  });

  // Bordbestilling: ikke datoer i fortiden.
  var d = document.querySelector('input[type="date"][name="date"]');
  if (d) {
    d.min = today;
    // Lukkede perioder (fx vinterpausen) kan ikke vælges, og i dag kan man ikke vælge et tidspunkt, der er gået.
    var closed = [];
    try { closed = JSON.parse(d.dataset.closed || '[]'); } catch (x) {}
    var tsel = d.form.querySelector('select[name="time"]');
    var cnote = d.form.querySelector('[data-closed-note]');
    var checkDate = function () {
      var v = d.value, msg = '';
      closed.forEach(function (p) { if (v && v >= p.from && v <= p.to) msg = p.msg; });
      d.setCustomValidity(msg);
      if (cnote) { cnote.textContent = msg; cnote.hidden = !msg; }
      if (tsel) {
        var n = new Date(), hm = pad(n.getHours()) + ':' + pad(n.getMinutes());
        Array.prototype.forEach.call(tsel.options, function (o) { o.disabled = !!o.value && v === today && o.value <= hm; });
        if (tsel.selectedIndex > 0 && tsel.options[tsel.selectedIndex].disabled) tsel.value = '';
      }
    };
    d.addEventListener('change', checkDate);
    d.addEventListener('input', checkDate);
  }

  // Bordbestilling: krydset "kun drinks eller musikbingo" viser forklaringen. Knap og tak-tekst er de samme som altid (vi sender en bekræftelse).
  var dc = document.querySelector('input[type="checkbox"][name="drinks_only"]');
  if (dc) {
    var dnote = dc.form.querySelector('[data-drinks-note]');
    dc.addEventListener('change', function () { dnote.hidden = !dc.checked; });
  }

  // Formularerne sendes som mail til Zendesk (samme sted og samme opbygning som før): hos Cloudflare via Postbud, på one.com via send.php.
  document.querySelectorAll('form[data-ajax]').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = f.querySelector('[data-ok]'), err = f.querySelector('[data-err]'), btn = f.querySelector('button[type="submit"]');
      ok.hidden = true; err.hidden = true;
      if (!/jylkat-bar\.dk$/.test(location.hostname)) {
        err.textContent = 'Testversion: formularen sender ikke.'; err.hidden = false; return;
      }
      if (f.querySelector('[name="_hp_company"]').value) { ok.hidden = false; return; } // robot
      if (!f.reportValidity()) return;
      btn.disabled = true;
      fetch(f.getAttribute('action') || '/send.php', { method: 'POST', body: new FormData(f), headers: { 'X-Requested-With': 'fetch' }, cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok) {
            f.querySelectorAll('input:not([type=hidden]),textarea,select').forEach(function (x) { if (x.type === 'radio') x.checked = false; else if (x.type !== 'checkbox') x.value = ''; });
            ok.hidden = false; ok.scrollIntoView({ block: 'center', behavior: 'smooth' });
          } else { err.hidden = false; }
        })
        .catch(function () { err.hidden = false; })
        .finally(function () { btn.disabled = false; });
    });
  });
})();
