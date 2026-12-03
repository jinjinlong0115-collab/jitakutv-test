
/* ── 言語別メッセージ ── */
var I18N = (function () {
  var lang = (document.documentElement.lang || 'ja').toLowerCase();
  if (lang === 'zh-hant' || lang === 'zh') return {
    ok: '已送出。我們將於 2 個工作日內與您聯絡。',
    sending: '傳送中…',
    err: '傳送失敗，請稍後再試。'
  };
  if (lang === 'en') return {
    ok: 'Sent. We will get back to you within 2 business days.',
    sending: 'Sending…',
    err: 'Failed to send. Please try again later.'
  };
  return {
    ok: '送信しました。内容を確認のうえ、担当者より2営業日以内にご連絡いたします。',
    sending: '送信中…',
    err: '通信エラーが発生しました。時間をおいてお試しください。'
  };
})();


(function () {
  'use strict';

  /* ── モバイルメニュー ── */
  var mb = document.querySelector('.menu-btn');
  var nav = document.getElementById('gnav');
  if (mb && nav) {
    function closeMenu(focus) { nav.classList.remove('open'); mb.setAttribute('aria-expanded','false'); if(focus) mb.focus(); }
    mb.addEventListener('click', function(){ var open=!nav.classList.contains('open'); nav.classList.toggle('open',open); mb.setAttribute('aria-expanded',String(open)); if(open) nav.querySelector('a').focus(); });
    nav.addEventListener('click',function(e){if(e.target.closest('a')) closeMenu(false);});
    document.addEventListener('keydown',function(e){
      if(!nav.classList.contains('open')) return;
      if(e.key==='Escape'){ e.preventDefault();closeMenu(true); }
      if(e.key==='Tab') { var links=[...nav.querySelectorAll('a')], first=links[0],last=links[links.length-1];
        if(!e.shiftKey&&document.activeElement===last){e.preventDefault();mb.focus();}
        else if(e.shiftKey&&document.activeElement===first){e.preventDefault();mb.focus();}
        else if(document.activeElement===mb){e.preventDefault();(e.shiftKey?last:first).focus();}
      }
    });
    document.addEventListener('click',function(e){if(!e.target.closest('.hdr'))closeMenu(false);});
    window.matchMedia('(min-width:1041px)').addEventListener('change',function(e){if(e.matches)closeMenu(false);});
  }

  /* ── ナビのドロップダウン（クリック/ホバー/キーボード） ── */
  var drops = document.querySelectorAll('[data-drop]');
  Array.prototype.forEach.call(drops, function (d) {
    var btn = d.querySelector('.nav-drop-btn');
    var sub = d.querySelector('.nav-sub');
    var wide = window.matchMedia('(min-width:1041px)');
    if (!btn || !sub) return;
    function setOpen(on) {
      d.classList.toggle('open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    function close(focusBtn) {
      if (!d.classList.contains('open')) return;
      setOpen(false);
      if (focusBtn) btn.focus();
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      /* デスクトップはホバーで開くので、クリックは「開く」専用。
         （従来はトグルだったため、ホバーで開いた直後のクリックで閉じてしまっていた） */
      if (wide.matches) { setOpen(true); return; }
      setOpen(!d.classList.contains('open'));
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); setOpen(true);
        var first = sub.querySelector('a');
        if (first) first.focus();
      } else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
    });
    d.addEventListener('mouseenter', function () { if (wide.matches) setOpen(true); });
    d.addEventListener('mouseleave', function () { if (wide.matches) setOpen(false); });
    d.addEventListener('focusout', function (e) {
      if (wide.matches && !d.contains(e.relatedTarget)) setOpen(false);
    });
    sub.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (!d.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close(d.contains(document.activeElement));
    });
  });

  /* ── 下部バー：主操作が画面外・フッターが視界内・フォーム入力中は隠す ── */
  var mob = document.getElementById('mob');
  var anchor = document.querySelector('.js-mob-anchor');
  if (mob) {
    var anchorOut = false, footerIn = false, formFocus = false;
    var sync = function () {
      mob.classList.toggle('on', anchorOut && !footerIn && !formFocus);
    };
    if (anchor && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { anchorOut = !e.isIntersecting; });
        sync();
      }, { rootMargin: '-70px 0px 0px 0px' }).observe(anchor);
    }
    var foot = document.querySelector('.footer');
    if (foot && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { footerIn = e.isIntersecting; });
        sync();
      }, { rootMargin: '0px 0px -20px 0px' }).observe(foot);
    }
    var cf = document.getElementById('cform');
    if (cf) {
      cf.addEventListener('focusin', function () { formFocus = true; sync(); });
      cf.addEventListener('focusout', function () { setTimeout(function () { formFocus = false; sync(); }, 120); });
    }
  }

  /* ── チャンネル検索・分類 ── */
  var tools = document.getElementById('chan-tools');
  if (tools) {
    var q = document.getElementById('chan-q');
    var catBtns = tools.querySelectorAll('.chan-cats button');
    var groups = document.querySelectorAll('.chan-groups');
    var list = document.getElementById('chan-list');
    var empty = document.getElementById('chan-empty');
    var count = document.getElementById('chan-count');
    var clear = document.getElementById('chan-clear');
    var chips = document.querySelectorAll('.chan-group .chips li');
    var cat = 'all', CATNAME = { ter: '地上波', bs: 'BS', cs: 'CS' };

    function render() {
      var term = (q.value || '').trim().toLowerCase();
      var active = term.length > 0 || cat !== 'all';
      if (!active) {
        groups.forEach(function (g) { g.style.display = ''; });
        groups.forEach(function (g) { g.classList.remove('filtered'); });
        chips.forEach(function (li) { li.style.display = ''; });
        list.classList.remove('on');
        list.replaceChildren();
        empty.classList.remove('on');
        clear.classList.remove('on');
        count.textContent = '全66チャンネル';
        return;
      }
      groups.forEach(function (g) { g.style.display = 'none'; });
      groups.forEach(function (g) { g.classList.add('filtered'); });
      list.classList.add('on');
      clear.classList.add('on');
      var hits = [];
      chips.forEach(function (li) {
        var name = li.getAttribute('data-name');
        var c = li.getAttribute('data-cat');
        var ok = (term === '' || name.toLowerCase().indexOf(term) !== -1) && (cat === 'all' || c === cat);
        if (ok) hits.push(li);
      });
      list.innerHTML = hits.map(function (li) {
        var plan = li.getAttribute('data-plan');
        return '<li class="chan-row"><span>' + li.textContent + '</span>' +
          '<span class="meta"><b>' + CATNAME[li.getAttribute('data-cat')] + '</b>' +
          '<span>' + (plan === 'B' ? 'Bプランのみ' : 'A・Bプラン') + '</span></span></li>';
      }).join('');
      empty.classList.toggle('on', hits.length === 0);
      count.textContent = hits.length + '件のチャンネル';
      list.style.display = hits.length ? 'grid' : 'none';
    }
    q.addEventListener('input', render);
    catBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        catBtns.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        cat = b.getAttribute('data-cat');
        render();
      });
    });
    clear.addEventListener('click', function () {
      q.value = '';
      cat = 'all';
      catBtns.forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-cat') === 'all'); });
      render();
    });
    render();
  }

  /* ── FAQ：ブロック内の分類フィルタ ── */
  document.querySelectorAll('.faq-block').forEach(function (block) {
    var btns = block.querySelectorAll('.filter button');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var f = b.getAttribute('data-filter');
        block.querySelectorAll('details[data-cat]').forEach(function (d) {
          d.style.display = (f === 'all' || d.getAttribute('data-cat') === f) ? '' : 'none';
        });
      });
    });
  });

  /* ── 操作デモ ── */
  var demo = document.getElementById('app-demo');
  if (demo) {
    var FEATURES = [
      { msg: '地上波・BS・CSの66チャンネルを、放送と同じ時間に視聴できます。番組表をたどって、観たい番組を選べます。',
        phone: 'assets/video/phoneLive.mp4?v=20261127v1', box: 'https://www.rakulink.com/cospatv/boxLive.mp4' },
      { msg: '放送後2週間の番組を、日付やチャンネルから探して再生できます。',
        phone: 'assets/video/phoneCatchUp.mp4?v=20261127v1', box: 'https://www.rakulink.com/cospatv/boxCatchUp.mp4' },
      { msg: 'よく観る番組を登録しておくと、アプリを開いてすぐに再生できます。',
        phone: 'assets/video/phoneMyVideo.mp4?v=20261127v1', box: 'https://www.rakulink.com/cospatv/boxMyVideo.mp4' },
      { msg: '見逃しや録画した番組を、0.5〜2.0倍速で再生できます。',
        phone: 'assets/video/phoneSpeed.mp4?v=20261127v1', box: 'https://www.rakulink.com/cospatv/boxSpeed.mp4' },
      { msg: '番組を録画予約して端末に保存すると、オフラインでも視聴できます。',
        phone: 'assets/video/phoneDownload.mp4?v=20261127v1', box: 'https://www.rakulink.com/cospatv/boxDownload.mp4' }
    ];
    var vid = document.getElementById('demo-video');
    var dmsg = document.getElementById('demo-msg');
    var panel = document.getElementById('ad-panel');
    var failure = document.getElementById('demo-error');
    var retry = document.getElementById('demo-retry');
    var tabs = Array.prototype.slice.call(demo.querySelectorAll('.ad-list button'));
    var devs = Array.prototype.slice.call(demo.querySelectorAll('.ad-dev button'));
    var i = 0, dev = 'phone', autoRetried = 0;
    var devLabel = function () { return dev === 'phone' ? 'スマホ版' : 'TV Box版'; };
    function paint(scroll) {
      tabs.forEach(function (t, k) {
        t.classList.toggle('on', k === i);
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        t.tabIndex = k === i ? 0 : -1;
      });
      devs.forEach(function (b) {
        var on = b.getAttribute('data-dev') === dev;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      demo.setAttribute('data-device', dev);
      dmsg.textContent = FEATURES[i].msg;
      // 説明文は選択中の行の右側に置く
      var hostLi = tabs[i].parentNode;
      if (hostLi && hostLi.tagName === 'LI') {
        tabs.forEach(function (t) { t.parentNode.classList.remove('has-cap'); });
        hostLi.classList.add('has-cap');
        if (dmsg.parentNode !== hostLi) { hostLi.appendChild(dmsg); }
      }
      var name = tabs[i].textContent.replace(/[›\s]+$/, '');
      panel.setAttribute('aria-label', '選択中：' + name + '（' + devLabel() + '）');
      vid.setAttribute('aria-label', devLabel() + '：' + name + 'の操作動画');
      var src = FEATURES[i][dev];
      failure.hidden = true;
      autoRetried = 0;
      if (vid.getAttribute('src') !== src) {
        vid.pause();
        try { vid.currentTime = 0; } catch (e) {}
        vid.src = src;
        vid.load();
      }
      if (scroll && tabs[i].scrollIntoView) {
        tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }
    }
    function playVideo() {
      var p = vid.play();
      if (!p || typeof p.catch !== 'function') { return; }
      p.catch(function () {
        // まだ読み込みが終わっていない／自動再生がブロックされた場合のフォールバック
        var once = function () {
          vid.removeEventListener('loadeddata', once);
          vid.removeEventListener('canplay', once);
          var q = vid.play();
          if (q && typeof q.catch === 'function') {
            q.catch(function () {
              vid.muted = true;
              var r = vid.play();
              if (r && typeof r.catch === 'function') { r.catch(function () {}); }
            });
          }
        };
        vid.addEventListener('loadeddata', once);
        vid.addEventListener('canplay', once);
        if (vid.readyState >= 2) { once(); }
      });
    }
    var LAST_KEY = 'nlinkv-demo-last';
    function saveLast() { try { localStorage.setItem(LAST_KEY, String(i)); } catch (e) {} }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () {
        i = k; paint(true); saveLast();
        vid.muted = false;                 // クリックは操作ジェスチャーなので音ありでも再生可
        playVideo();
      });
      t.addEventListener('keydown', function (e) {
        var n = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i + tabs.length - 1) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n < 0) return;
        e.preventDefault(); i = n; paint(true); saveLast(); playVideo(); tabs[i].focus();
      });
    });
    devs.forEach(function (b) {
      b.addEventListener('click', function () { dev = b.getAttribute('data-dev'); vid.pause(); paint(false); });
    });


    /* エラー時はまず一度だけ静かに再読み込みし、それでも駄目なときだけ案内を出す。
       読み込みが完了して再生が始まったら案内は必ず引っ込める（src 差し替え時の
       一過性の error で案内が残るのを防ぐ）。 */
    function hideFailure() { failure.hidden = true; }
    vid.addEventListener('playing', hideFailure);
    vid.addEventListener('canplay', hideFailure);
    vid.addEventListener('error', function () {
      if (autoRetried < 1) {
        autoRetried += 1;
        setTimeout(function () { try { vid.load(); playVideo(); } catch (e) {} }, 400);
        return;
      }
      failure.hidden = false;
    });
    retry.addEventListener('click', function () { failure.hidden = true; vid.load(); playVideo(); });

    // 前回選んだ機能を復元（初回は 0＝ライブで見る）
    try {
      var savedIdx = parseInt(localStorage.getItem(LAST_KEY), 10);
      if (!isNaN(savedIdx) && savedIdx >= 0 && savedIdx < tabs.length) { i = savedIdx; }
    } catch (e) {}

    paint(false);

    // ページを開いたら自動再生（音は出さない／クリックで解除）
    vid.muted = true;
    var autoStarted = false;
    function autoplay() {
      if (autoStarted) return;
      autoStarted = true;
      playVideo();
    }
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { autoplay(); io.disconnect(); } });
      }, { threshold: 0.35 });
      io.observe(demo);
    }
    setTimeout(autoplay, 700);
  }

  /* ── お問い合わせ：プラン引き継ぎ・入力補助・検証 ── */
  var form = document.getElementById('cform');
  if (!form) return;
  var params = new URLSearchParams(location.search);
  var pick = document.getElementById('pick');
  var pickSel = document.getElementById('pick-plan');
  var planField = document.getElementById('f-plan');
  var kindSel = form.querySelector('[name="kind"]');
  var want = params.get('plan');
  var kind = params.get('kind');
  if (kind && kindSel) { kindSel.value = kind; }
  if (want && pick && pickSel) {
    var label = { A: 'Aプラン（36ch・HKD 280/月）', B: 'Bプラン（66ch・HKD 380/月）', APP: 'アプリプラン（USD）' }[want] || '';
    if (label) {
      pick.classList.add('on');
      pickSel.value = want;
      planField.value = label;
      var pl = document.getElementById('pick-label');
      if (pl) pl.textContent = ({ A: 'Aプラン', B: 'Bプラン', APP: 'アプリプラン' })[want] || label;
    }
  }
  if (pickSel) {
    pickSel.addEventListener('change', function () {
      var v = pickSel.value;
      var lb = ({ A: 'Aプラン（36ch・HKD 280/月）', B: 'Bプラン（66ch・HKD 380/月）', APP: 'アプリプラン（USD）' })[v] || '';
      planField.value = lb;
      var pl = document.getElementById('pick-label');
      if (pl) pl.textContent = ({ A: 'Aプラン', B: 'Bプラン', APP: 'アプリプラン' })[v] || lb;
    });
  }

  var moreBtn = document.getElementById('more-toggle');
  var moreFields = document.getElementById('more-fields');
  if (moreBtn && moreFields) {
    moreBtn.addEventListener('click', function () {
      var on = moreFields.classList.toggle('on');
      moreBtn.textContent = on ? '任意項目を閉じる' : '任意項目を入力する（フリガナ・電話番号・ご住所）';
      moreBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }

  var msg = document.getElementById('fmsg');
  var btn = document.getElementById('fbtn');
  var EMAIL_RE = /^[\w.+\-]+@[\w\-]+(?:\.[\w\-]+)+$/;

  function setErr(name, text) {
    var f = form.querySelector('[name="' + name + '"]');
    if (!f) return;
    var wrap = f.closest('.field');
    var m = wrap.querySelector('.field-msg');
    if (text) {
      wrap.classList.add('err'); if (m) m.textContent = text; f.setAttribute('aria-invalid', 'true');
    } else {
      wrap.classList.remove('err'); if (m) m.textContent = ''; f.removeAttribute('aria-invalid');
    }
  }
  ['name', 'email', 'kind', 'message', 'kana', 'phone', 'address'].forEach(function (n) {
    var f = form.querySelector('[name="' + n + '"]');
    if (!f) return;
    f.addEventListener('blur', function (e) {
      if ((e.target.value || '').trim()) validateOne(e);   // 空欄のままタブ移動ではエラーを出さない
    });
    f.addEventListener('input', function () { if (f.closest('.field').classList.contains('err')) validateOne({ target: f }); });
  });
  function validateOne(e) {
    var f = e.target;
    var v = (f.value || '').trim();
    if (f.name === 'name') setErr('name', v ? '' : 'お名前をご入力ください。');
    if (f.name === 'email') setErr('email', EMAIL_RE.test(v) ? '' : 'メールアドレスの形式をご確認ください。');
    if (f.name === 'kind') setErr('kind', v ? '' : 'お問い合わせ種別をお選びください。');
    if (f.name === 'message') setErr('message', v.length >= 5 ? '' : 'お問い合わせ内容をご入力ください（5文字以上）。');
    if (f.name === 'kana') {
      /* ローマ字（半角英字）で受け付ける。ひらがな・カタカナは不可 */
      var hasKana = /[\u3040-\u309F\u30A0-\u30FF]/.test(v);
      var hasLatin = /[A-Za-z]/.test(v);
      /* 任意項目：未入力ならエラーにしない */
      setErr('kana', !v ? '' : (hasKana || !hasLatin ? 'ローマ字（半角英字）でご入力ください。' : ''));
    }
    if (f.name === 'phone') {
      var digits = v.replace(/[^0-9]/g, '');
      setErr('phone', !v ? '' : (digits.length >= 6 ? '' : '電話番号をご確認ください（数字6桁以上）。'));
    }
    if (f.name === 'address') setErr('address', '');   /* 任意項目 */
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ['name', 'email', 'kind', 'message', 'kana', 'phone', 'address'].forEach(function (n) {
      var f = form.querySelector('[name="' + n + '"]');
      if (f) validateOne({ target: f });
    });
    if (form.querySelector('.field.err')) {
      var first = form.querySelector('.field.err');
      first.scrollIntoView({ block: 'center', behavior: 'smooth' });
      var inp = first.querySelector('input,select,textarea');
      if (inp) inp.focus();
      return;
    }
    var hp = document.getElementById('f-website');
    var data = {
      website: hp ? hp.value : '',
      name: document.getElementById('f-name').value.trim(),
      kana: document.getElementById('f-kana').value.trim(),
      email: document.getElementById('f-email').value.trim(),
      phone: document.getElementById('f-phone').value.trim(),
      address: document.getElementById('f-addr').value.trim(),
      kind: document.getElementById('f-kind').value,
      message: (planField.value ? '【ご希望プラン】' + planField.value + '\n' : '') + document.getElementById('f-msg').value.trim()
    };
    /* ── 送信手段：サーバー(/api/contact)を優先し、不遡時のみ Web3Forms に切り替える ── */
    function sendViaWeb3() {
      if (data.website) return Promise.resolve(true);   /* スパム対策（ダミー欄に入力あり）*/
      return fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: '76855a13-5469-4dcf-84c9-0e662b588626',
          subject: '【JitakuTV香港】お問い合わせ：' + (data.kind || '種別未選択') + '（' + (data.name || '') + '）',
          from_name: 'JitakuTV香港 サイトフォーム',
          replyto: data.email || '',
          name: data.name, kana: data.kana, email: data.email,
          phone: data.phone, address: data.address,
          kind: data.kind, message: data.message
        })
      }).then(function (r) { return r.json(); })
        .then(function (j) { return !!(j && j.success); })
        .catch(function () { return false; });
    }

    function finish(ok, errText) {
      if (ok) {
        form.reset();
        if (pick) pick.classList.remove('on');
        msg.className = 'formmsg ok';
        msg.textContent = I18N.ok;
      } else {
        msg.className = 'formmsg err';
        msg.textContent = errText || I18N.err;
      }
      msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = I18N.sending;
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      if (res.ok && res.j && res.j.ok) {
        finish(true);
      } else if (res.j && res.j.error) {
        /* サーバーが返した検証エラー（入力不備・連続エラーなど）はそのまま表示 */
        finish(false, res.j.error);
      } else {
        /* /api/contact が存在しない（GitHub Pages）→ Web3Forms で送信 */
        sendViaWeb3().then(function (ok) { finish(ok); });
      }
    }).catch(function () {
      /* ネットワーク不遡→ Web3Forms に切り替え */
      sendViaWeb3().then(function (ok) { finish(ok); });
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = label;
    });
  });
})();


/* ── PWA：Service Worker 登録（https または localhost のみ） ── */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var ok = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!ok) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js?v=20261127r2').catch(function () {});
  });
})();
