/* JitakuTV — サイト内検索（静的インデックス版） */
(function () {
  'use strict';

  var input = document.getElementById('srch-q');
  var clear = document.getElementById('srch-clear');
  var status = document.getElementById('srch-status');
  var list = document.getElementById('srch-results');
  if (!input || !list) return;

  var INDEX = null;
  var MAX_PAGES = 10;

  function norm(s) {
    return (s || '').toString().toLowerCase().normalize('NFKC');
  }

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function load(cb) {
    if (INDEX) return cb(INDEX);
    if (window.__SRCH_INDEX) { INDEX = window.__SRCH_INDEX; return cb(INDEX); }
    fetch('assets/search-index.js', { cache: 'no-cache' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var i = t.indexOf('=');
        INDEX = JSON.parse(t.slice(i + 1).replace(/;\s*$/, ''));
        cb(INDEX);
      })
      .catch(function () {
        status.textContent = '検索インデックスを読み込めませんでした。時間をおいて再度お試しください。';
      });
  }

  function snippet(text, terms) {
    var t = norm(text);
    var at = -1, hit = '';
    for (var i = 0; i < terms.length; i++) {
      var p = t.indexOf(terms[i]);
      if (p >= 0) { at = p; hit = terms[i]; break; }
    }
    if (at < 0) return esc(text.slice(0, 120)) + (text.length > 120 ? '…' : '');
    var start = Math.max(0, at - 34);
    var end = Math.min(text.length, at + hit.length + 80);
    var raw = text.slice(start, end);
    var out = esc(raw);
    for (var j = 0; j < terms.length; j++) {
      if (!terms[j]) continue;
      var re = new RegExp('(' + terms[j].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    }
    return (start > 0 ? '…' : '') + out + (end < text.length ? '…' : '');
  }

  function search(q) {
    var terms = norm(q).split(/[\s\u3000]+/).filter(Boolean);
    list.innerHTML = '';
    if (!terms.length) {
      status.textContent = '';
      clear.hidden = true;
      return;
    }
    clear.hidden = false;

    load(function (data) {
      var results = [];
      data.forEach(function (page) {
        var pt = norm(page.t + ' ' + page.l);
        var pageText = norm(page.t + ' ' + page.b.map(function (b) { return b.h + ' ' + b.x; }).join(' '));
        // 全キーワードがページ内に存在すること（AND）
        var all = terms.every(function (t) { return pageText.indexOf(t) >= 0; });
        if (!all) return;

        var hits = [];
        var score = 0;
        page.b.forEach(function (b) {
          var h = norm(b.h), x = norm(b.x);
          var s = 0;
          terms.forEach(function (t) {
            if (h.indexOf(t) >= 0) s += 7;
            if (x.indexOf(t) >= 0) s += 2;
          });
          if (s > 0) {
            hits.push({ h: b.h, x: b.x, s: s });
            score += s;
          }
        });
        terms.forEach(function (t) { if (pt.indexOf(t) >= 0) score += 5; });
        if (score <= 0) return;
        hits.sort(function (a, b) { return b.s - a.s; });
        results.push({ page: page, hits: hits.slice(0, 3), score: score });
      });

      results.sort(function (a, b) { return b.score - a.score; });
      results = results.slice(0, MAX_PAGES);

      if (!results.length) {
        status.textContent = '「' + q + '」に一致する情報は見つかりませんでした。別のキーワードでお試しください。';
        return;
      }
      status.textContent = '「' + q + '」の検索結果：' + results.length + 'ページ';

      results.forEach(function (r) {
        var wrap = document.createElement('article');
        wrap.className = 'srch-item';
        var html = '<div class="srch-item-head">' +
          '<span class="srch-cat">' + esc(r.page.l) + '</span>' +
          '<h2><a href="' + esc(r.page.u) + '">' + esc(r.page.t) + '</a></h2>' +
          '</div><ul class="srch-hits">';
        r.hits.forEach(function (h) {
          html += '<li>' +
            (h.h ? '<h3>' + esc(h.h) + '</h3>' : '') +
            '<p>' + snippet((h.h ? h.h + ' ' : '') + h.x, terms) + '</p>' +
            '</li>';
        });
        html += '</ul>';
        if (r.hits.length) {
          html += '<a class="srch-more" href="' + esc(r.page.u) + '">このページを見る →</a>';
        }
        wrap.innerHTML = html;
        list.appendChild(wrap);
      });
    });
  }

  var timer = null;
  function debounced() {
    clearTimeout(timer);
    timer = setTimeout(function () { search(input.value.trim()); }, 140);
  }

  input.addEventListener('input', debounced);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); search(input.value.trim()); }
  });
  clear.addEventListener('click', function () {
    input.value = '';
    input.focus();
    search('');
  });
  Array.prototype.forEach.call(document.querySelectorAll('.srch-tag'), function (b) {
    b.addEventListener('click', function () {
      input.value = b.getAttribute('data-q');
      input.focus();
      search(input.value);
    });
  });

  // ?q= 初期表示
  var q0 = new URLSearchParams(location.search).get('q') || '';
  if (q0) {
    input.value = q0;
    search(q0);
  }
  input.focus();
})();
