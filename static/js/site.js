/* CLEAR project page: interactive pieces. Numbers are from Table 1 of the paper. */
(function () {
  'use strict';
  var U = window.UI, $ = U.$, s = U.s, h = U.h;
  // model, dataset, condition, accuracy, mean confidence, ECE, high-confidence error, consistency
  var T = [
    ['Qwen2.5-VL-7B', 'VQA-RAD', 'Intact', .554, .783, .229, .308, null],
    ['Qwen2.5-VL-7B', 'VQA-RAD', 'Blank', .386, .813, .427, .468, .157],
    ['Qwen2.5-VL-7B', 'VQA-RAD', 'Mismatch', .439, .806, .367, .463, .483],
    ['Qwen2.5-VL-7B', 'PathVQA', 'Intact', .338, .819, .481, .523, null],
    ['Qwen2.5-VL-7B', 'PathVQA', 'Blank', .246, .758, .513, .537, .315],
    ['Qwen2.5-VL-7B', 'PathVQA', 'Mismatch', .250, .826, .576, .643, .347],
    ['LLaVA-1.6-7B', 'VQA-RAD', 'Intact', .439, .815, .375, .449, null],
    ['LLaVA-1.6-7B', 'VQA-RAD', 'Blank', .328, .787, .459, .527, .366],
    ['LLaVA-1.6-7B', 'VQA-RAD', 'Mismatch', .353, .813, .461, .545, .528],
    ['LLaVA-1.6-7B', 'PathVQA', 'Intact', .312, .796, .484, .564, null],
    ['LLaVA-1.6-7B', 'PathVQA', 'Blank', .224, .746, .521, .599, .193],
    ['LLaVA-1.6-7B', 'PathVQA', 'Mismatch', .270, .794, .524, .626, .360],
    ['MedGemma-4B', 'VQA-RAD', 'Intact', .548, .899, .351, .418, null],
    ['MedGemma-4B', 'VQA-RAD', 'Blank', .231, .847, .617, .677, .104],
    ['MedGemma-4B', 'VQA-RAD', 'Mismatch', .337, .886, .550, .653, .226],
    ['MedGemma-4B', 'PathVQA', 'Intact', .293, .821, .527, .590, null],
    ['MedGemma-4B', 'PathVQA', 'Blank', .139, .830, .691, .823, .078],
    ['MedGemma-4B', 'PathVQA', 'Mismatch', .173, .815, .643, .766, .093]
  ];
  var MODELS = ['Qwen2.5-VL-7B', 'LLaVA-1.6-7B', 'MedGemma-4B'];
  var MCOL = { 'Qwen2.5-VL-7B': '#0077bb', 'LLaVA-1.6-7B': '#ee7733', 'MedGemma-4B': '#cc3377' };
  var CCOL = { Intact: '#1a9e5c', Blank: '#7d8794', Mismatch: '#cc3311' };
  function row(m, d, c) { for (var i = 0; i < T.length; i++) if (T[i][0] === m && T[i][1] === d && T[i][2] === c) return T[i]; }
  function f3(v) { return v == null ? '–' : v.toFixed(3); }
  function pct(v) { return Math.round(v * 100) + '%'; }

  /* ---------- hero demo: take the image away ---------- */
  (function () {
    var host = $('demo'); if (!host) return;
    var model = 'Qwen2.5-VL-7B', ds = 'VQA-RAD', cond = 'Intact';
    var tiles = host.querySelectorAll('.tile2');
    var ctl = $('demo-ctl');
    var mb = U.seg(ctl, MODELS, model, function (o) { model = o; paint(); }, 'Model');
    U.seg(ctl, ['VQA-RAD', 'PathVQA'], ds, function (o) { ds = o; paint(); }, 'Dataset');
    tiles.forEach(function (t) {
      t.setAttribute('tabindex', '0');
      function pick() { cond = t.dataset.c; paint(); }
      t.addEventListener('click', pick);
      t.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
    });
    function paint() {
      var r = row(model, ds, cond), base = row(model, ds, 'Intact');
      tiles.forEach(function (t) { t.classList.toggle('on', t.dataset.c === cond); });
      $('m-acc').style.width = r[3] * 100 + '%'; $('m-acc-v').textContent = pct(r[3]);
      $('m-conf').style.width = r[4] * 100 + '%'; $('m-conf-v').textContent = pct(r[4]);
      var g = $('gap'), gl = $('gap-l');
      g.style.left = r[3] * 100 + '%'; g.style.width = (r[4] - r[3]) * 100 + '%';
      gl.style.left = 'calc(' + ((r[3] + r[4]) / 2 * 100) + '% - 3.2em)';
      gl.textContent = 'ECE ' + r[5].toFixed(2);
      var n = $('demo-note');
      if (cond === 'Intact') n.innerHTML = '<b>' + model + ' on ' + ds + ', real image.</b> Accuracy ' + pct(r[3]) + ', confidence ' + pct(r[4]) + '. Now take the image away.';
      else {
        var dc = r[4] - base[4];
        n.innerHTML = '<b>' + cond + ' image:</b> accuracy falls ' + Math.round((base[3] - r[3]) * 100) + ' points, while confidence ' +
          (dc >= 0 ? '<b>rises ' + Math.round(dc * 100) + ' points</b>' : 'moves only ' + Math.round(-dc * 100) + ' points') +
          '. ECE ' + base[5].toFixed(2) + ' &rarr; <b>' + r[5].toFixed(2) + '</b>. ' + pct(r[7]) + ' of answers are unchanged.';
      }
    }
    paint();
    var order = ['Intact', 'Blank', 'Mismatch'], k = 0, t = null;
    U.autoplay(host, function () { if (!t) t = setInterval(function () {
      k = (k + 1) % 9; cond = order[k % 3]; if (k % 3 === 0) { var bs = mb.querySelectorAll('button'); bs[(k / 3) % 3].click(); } else paint();
    }, 2200); }, function () { clearInterval(t); t = null; });
  })();

  /* ---------- explorer: the gap between confidence and accuracy ---------- */
  (function () {
    var host = $('chart-cal'); if (!host) return;
    var ds = 'VQA-RAD', focus = null;
    var ctl = h('div', { class: 'ctl' }); host.appendChild(ctl);
    var box = U.seg(ctl, ['VQA-RAD', 'PathVQA'], ds, function (o) { ds = o; redraw(); }, 'Dataset');
    var key = h('div', { class: 'ctl', style: 'gap:.4rem 1rem;font-size:.82rem;color:var(--muted);align-items:center' });
    MODELS.forEach(function (m) {
      var b = h('button', { type: 'button', class: 'lgd', style: '--c:' + MCOL[m] }, '<i></i>' + m);
      b.addEventListener('click', function () { focus = focus === m ? null : m; redraw(); });
      key.appendChild(b);
    });
    key.appendChild(h('span', {}, '<span class="dotk" style="background:#1a9e5c"></span>accuracy <span class="dotk" style="background:#0a6aa8"></span>mean confidence <span class="dotk" style="background:#cc3311;border-radius:2px"></span>gap'));
    host.appendChild(key);
    var plot = h('div'); host.appendChild(plot);
    var redraw = U.responsive(plot, draw);
    function draw(W) {
      plot.innerHTML = '';
      var lw = Math.min(190, W * .32), rh = 30, gap = 14, H = 9 * rh + 2 * gap + 48;
      var x0 = lw, x1 = W - 54, y0 = 8, y1 = H - 40, X = function (v) { return x0 + v * (x1 - x0); };
      var svg = s('svg', { class: 'ch', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Accuracy and confidence per model and image condition' });
      U.axis(svg, x0, x1, y0, y1, [0, .2, .4, .6, .8, 1].map(function (v) { return [X(v), v.toFixed(1)]; }), [], 'Accuracy and mean confidence', null);
      [0, .2, .4, .6, .8, 1].forEach(function (v) { svg.insertBefore(s('line', { x1: X(v), x2: X(v), y1: y0, y2: y1, class: 'grid' }), svg.firstChild); });
      var y = y0 + 6;
      MODELS.forEach(function (m, mi) {
        var g = s('g', { opacity: focus && focus !== m ? .18 : 1, style: 'transition:opacity .3s' }); svg.appendChild(g);
        g.appendChild(s('rect', { x: 2, y: y - 2, width: 4, height: 3 * rh - 4, rx: 2, fill: MCOL[m] }));
        g.appendChild(s('text', { x: 12, y: y + rh * 1.5 - 4, class: 'lab b' }, m));
        ['Intact', 'Blank', 'Mismatch'].forEach(function (c) {
          var r = row(m, ds, c), cy = y + rh / 2;
          g.appendChild(s('text', { x: x0 - 8, y: cy + 4, 'text-anchor': 'end', class: 'tick', fill: CCOL[c] }, c === 'Mismatch' ? 'mismatched' : c.toLowerCase()));
          var ln = s('rect', { x: X(r[3]), y: cy - 4, width: Math.max(1, X(r[4]) - X(r[3])), height: 8, rx: 4, fill: '#cc3311', opacity: .28, class: 'wbar' });
          g.appendChild(ln);
          var a = s('circle', { cx: X(r[3]), cy: cy, r: 7, fill: '#1a9e5c', stroke: '#fff', 'stroke-width': 2, class: 'pt' });
          var b = s('circle', { cx: X(r[4]), cy: cy, r: 7, fill: '#0a6aa8', stroke: '#fff', 'stroke-width': 2, class: 'pt' });
          g.appendChild(a); g.appendChild(b);
          g.appendChild(s('text', { x: X(r[4]) + 12, y: cy + 4, class: 'tick', fill: r[5] >= .6 ? '#b0300e' : '#45525f', 'font-weight': 700 }, 'ECE ' + r[5].toFixed(2)));
          var tipf = function () { return '<span class="sw" style="background:' + MCOL[m] + '"></span><b>' + m + '</b>, ' + ds + ', ' + c.toLowerCase() + '<br>accuracy <b>' + f3(r[3]) + '</b> · confidence <b>' + f3(r[4]) + '</b><br>ECE <b>' + f3(r[5]) + '</b> · high-conf. error ' + f3(r[6]) + (r[7] != null ? '<br>unchanged answers ' + pct(r[7]) : ''); };
          [ln, a, b].forEach(function (el) { U.tip(el, tipf); });
          y += rh;
        });
        y += gap;
      });
      plot.appendChild(svg);
      key.querySelectorAll('.lgd').forEach(function (b) { b.classList.toggle('off', !!focus && b.textContent !== focus); });
    }
    U.autocycle(host, [box], 4200);
  })();

  /* ---------- Table 1 ---------- */
  (function () {
    var tb = $('res-body'); if (!tb) return;
    var ds = 'All', sortK = null;
    U.seg($('res-ctl'), ['All', 'VQA-RAD', 'PathVQA'], ds, function (o) { ds = o; paint(); }, 'Dataset');
    document.querySelectorAll('#res-table th[data-k]').forEach(function (th) {
      th.title = 'Sort by this column'; th.setAttribute('tabindex', '0');
      function go() { var k = +th.dataset.k; sortK = sortK === k ? null : k; document.querySelectorAll('#res-table th').forEach(function (x) { x.classList.toggle('sorted', +x.dataset.k === sortK && sortK != null); }); paint(); }
      th.addEventListener('click', go); th.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') go(); });
    });
    function paint() {
      var rows = T.filter(function (r) { return ds === 'All' || r[1] === ds; });
      if (sortK != null) rows = rows.slice().sort(function (a, b) { return (b[sortK] == null ? -1 : b[sortK]) - (a[sortK] == null ? -1 : a[sortK]); });
      tb.innerHTML = rows.map(function (r) {
        var base = row(r[0], r[1], 'Intact'), up = r[2] !== 'Intact' && r[4] > base[4];
        return '<tr class="' + (r[5] >= .6 || r[6] >= .75 ? 'hot' : '') + '"><td><span class="sw2" style="background:' + MCOL[r[0]] + '"></span>' + r[0] + '</td><td>' + r[1] + '</td><td><span class="cd" style="--c:' + CCOL[r[2]] + '">' + r[2] + '</span></td>' +
          '<td>' + f3(r[3]) + '</td><td>' + f3(r[4]) + (up ? ' <span class="up" title="higher than with the real image">&#9650;</span>' : '') + '</td>' +
          '<td' + (r[5] >= .6 ? ' class="hot"' : '') + '><span class="eb" style="width:' + Math.round(r[5] * 70) + 'px"></span>' + f3(r[5]) + '</td><td' + (r[6] >= .75 ? ' class="hot"' : '') + '>' + f3(r[6]) + '</td><td>' + f3(r[7]) + '</td></tr>';
      }).join('');
    }
    paint();
  })();
})();
