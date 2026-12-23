/* 訂房詢問小表單：外國客人點選後，打開官方 LINE，並預先填好一段中文訊息。
   用法：<div class="req" data-lang="en"></div> 或 data-lang="ja"，再載入本檔。
   房型與可住人數若有變動，只要改下面 ROOMS 一處。 */
(function () {
  var LINE_ID = '@935wchxa';
  // Web3Forms 表單代碼：把詢問轉寄到民宿主人的信箱（代碼本來就會公開在網頁上，不是密碼）
  var FORM_KEY = 'fa376bf4-b22c-48b6-9765-1dcaa1e5b9ee';
  var ROOMS = [
    { zh: '不指定', max: 4, en: 'Any room', ja: '指定なし' },
    { zh: '稻香居', max: 2, short: 'Rice Room', en: 'Rice Room (稻香居) · up to 2', ja: 'Rice Room（稻香居）・最大2名' },
    { zh: '海舍', max: 3, short: 'Sea Room', en: 'Sea Room (海舍) · up to 3', ja: 'Sea Room（海舍）・最大3名' },
    { zh: '觀星閣', max: 4, short: 'Star Room', en: 'Star Room (觀星閣) · up to 4', ja: 'Star Room（觀星閣）・最大4名' }
  ];
  var T = {
    en: {
      title: 'Send a booking request',
      intro: 'Choose below, then send it on LINE or by email. On LINE, a message in Chinese is written for us automatically; just tap send. Without LINE, send by email and we will reply to your email.',
      date: 'Check-in date', nights: 'Nights', guests: 'Guests', room: 'Room',
      dinner: 'Dinner at Liberation (18:00)', dNo: 'No dinner', dYes: 'Yes, regular', dVegG: 'Yes, vegetarian (with onion/garlic)', dVeg: 'Yes, vegetarian (no onion/garlic)',
      dinnerNote: 'Please book dinner at least 1 day ahead (regular), 5 days (vegetarian with onion/garlic) or 2 weeks (vegetarian without).',
      name: 'Your name', note: 'Message (optional, any language)',
      age: 'All guests are 13 or older', send: 'Send on LINE',
      email: 'Your email (needed if you send by email)', sendMail: 'No LINE? Send by email',
      errEmail: 'Please enter your email so we can reply.', sending: 'Sending…',
      sent: 'Thank you! Your request has been sent. We will reply to your email. Please check your spam folder too.',
      failed: 'Sorry, sending failed. Please try again, or contact us on LINE @935wchxa.',
      copy: 'On a computer? Copy the message and send it to @935wchxa on LINE', copied: 'Copied',
      errDate: 'Please choose a check-in date.', errAge: 'We only host guests aged 13 and over.',
      errRoom: function (r, m) { return r + ' fits up to ' + m + ' guests.'; },
      pay: 'Booking is confirmed only after we reply. Guests from abroad pay in cash (TWD) at the B&B.',
      lang: '英文'
    },
    ja: {
      title: '予約リクエストを送る',
      intro: '下の項目を選んで、LINEまたはメールで送ってください。LINEの場合は民宿あての中国語メッセージが自動で入力されるので、そのまま送信してください。LINEがない場合はメールで送れます。お返事はメールでお送りします。',
      date: 'チェックイン日', nights: '泊数', guests: '人数', room: 'お部屋',
      dinner: 'Liberation の夕食（18:00）', dNo: '夕食なし', dYes: 'あり（通常）', dVegG: 'あり（ベジタリアン・五葷可）', dVeg: 'あり（ベジタリアン・五葷不可）',
      dinnerNote: '夕食のご予約は、通常は前日まで、ベジタリアン（五葷可）は5日前まで、五葷不可は2週間前までにお願いします。',
      name: 'お名前', note: 'メッセージ（任意・日本語でOK）',
      age: '宿泊者は全員13歳以上です', send: 'LINEで送る',
      email: 'メールアドレス（メールで送る場合は必須）', sendMail: 'LINEがない場合：メールで送る',
      errEmail: 'お返事のため、メールアドレスを入力してください。', sending: '送信中…',
      sent: 'ありがとうございます。リクエストを送信しました。メールでお返事します。迷惑メールフォルダもご確認ください。',
      failed: '送信できませんでした。もう一度お試しいただくか、LINE @935wchxa までご連絡ください。',
      copy: 'パソコンの場合：メッセージをコピーして LINE @935wchxa に送信', copied: 'コピーしました',
      errDate: 'チェックイン日を選んでください。', errAge: '13歳以上の方のみご宿泊いただけます。',
      errRoom: function (r, m) { return r + ' は最大' + m + '名までです。'; },
      pay: '民宿からの返信をもって予約確定となります。海外からのお客様は、現地にて台湾ドルの現金でお支払いください。',
      lang: '日文'
    }
  };

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function field(label, input) {
    var w = el('label', { 'class': 'req-f' });
    w.appendChild(el('span', null, label));
    w.appendChild(input);
    return w;
  }
  function select(opts) {
    var s = el('select');
    opts.forEach(function (o) { s.appendChild(el('option', { value: o[0] }, o[1])); });
    return s;
  }

  document.querySelectorAll('.req').forEach(function (box) {
    var L = T[box.getAttribute('data-lang')] || T.en;
    box.appendChild(el('h3', null, L.title));
    box.appendChild(el('p', { 'class': 'req-intro' }, L.intro));

    var date = el('input', { type: 'date' });
    var t = new Date(); t.setDate(t.getDate() + 1);
    date.min = t.toISOString().slice(0, 10);
    var nights = select([1, 2, 3, 4, 5, 6, 7].map(function (n) { return [n, n]; }));
    var guests = select([1, 2, 3, 4].map(function (n) { return [n, n]; }));
    guests.value = '2';
    var room = select(ROOMS.map(function (r, i) { return [i, r[box.getAttribute('data-lang')] || r.en]; }));
    var dinner = select([['no', L.dNo], ['yes', L.dYes], ['vegg', L.dVegG], ['veg', L.dVeg]]);
    var name = el('input', { type: 'text', autocomplete: 'name' });
    var note = el('textarea', { rows: '2' });
    var mail = el('input', { type: 'email', autocomplete: 'email' });
    var trap = el('input', { type: 'checkbox', name: 'botcheck', tabindex: '-1', style: 'display:none', 'aria-hidden': 'true' });
    var age = el('input', { type: 'checkbox' });

    var grid = el('div', { 'class': 'req-grid' });
    [field(L.date, date), field(L.nights, nights), field(L.guests, guests), field(L.room, room)]
      .forEach(function (f) { grid.appendChild(f); });
    box.appendChild(grid);
    box.appendChild(field(L.dinner, dinner));
    box.appendChild(el('p', { 'class': 'req-small' }, L.dinnerNote));
    box.appendChild(field(L.name, name));
    box.appendChild(field(L.email, mail));
    box.appendChild(field(L.note, note));
    box.appendChild(trap);
    var ageL = el('label', { 'class': 'req-age' });
    ageL.appendChild(age); ageL.appendChild(document.createTextNode(' ' + L.age));
    box.appendChild(ageL);
    var err = el('p', { 'class': 'req-err', role: 'alert' });
    box.appendChild(err);
    var send = el('a', { 'class': 'btn dark req-send', href: '#' }, L.send);
    var copy = el('button', { type: 'button', 'class': 'req-copy' }, L.copy);
    var sendMail = el('button', { type: 'button', 'class': 'btn req-send req-mail' }, L.sendMail);
    var status = el('p', { 'class': 'req-status', role: 'status' });
    box.appendChild(send); box.appendChild(sendMail); box.appendChild(status); box.appendChild(copy);
    box.appendChild(el('p', { 'class': 'req-small' }, L.pay));

    function build() {
      err.textContent = '';
      if (!date.value) { err.textContent = L.errDate; return null; }
      if (!age.checked) { err.textContent = L.errAge; return null; }
      var r = ROOMS[+room.value];
      if (+guests.value > r.max) { err.textContent = L.errRoom(r.short || r.en, r.max); return null; }
      var d = { no: '不需要', yes: '需要（葷食）', vegg: '需要（素食，吃五辛）', veg: '需要（素食，不吃五辛）' }[dinner.value];
      var lines = [
        'Booking request / 予約リクエスト',
        '【官網' + L.lang + '頁 訂房詢問】',
        '入住日期：' + date.value,
        '住宿晚數：' + nights.value + ' 晚',
        '人數：' + guests.value + ' 人（皆 13 歲以上）',
        '房型：' + r.zh,
        '晚餐：' + d,
        '姓名：' + (name.value.trim() || '（未填）')
      ];
      if (mail.value.trim()) lines.push('客人 email：' + mail.value.trim());
      if (note.value.trim()) lines.push('客人留言：' + note.value.trim());
      return lines.join('\n');
    }
    send.addEventListener('click', function (e) {
      e.preventDefault();
      var msg = build(); if (!msg) return;
      location.href = 'https://line.me/R/oaMessage/' + encodeURIComponent(LINE_ID) + '/?' + encodeURIComponent(msg);
    });
    sendMail.addEventListener('click', function () {
      var msg = build(); if (!msg) return;
      var em = mail.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { err.textContent = L.errEmail; mail.focus(); return; }
      if (trap.checked) return;
      sendMail.disabled = true; status.textContent = L.sending;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: FORM_KEY,
          subject: '官網訂房詢問（' + L.lang + '頁）' + date.value + ' ' + guests.value + '人',
          from_name: (name.value.trim() || 'Guest') + '（官網' + L.lang + '頁）',
          email: em,
          name: name.value.trim(),
          message: msg,
          botcheck: false
        })
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.success) { status.textContent = L.sent; sendMail.style.display = 'none'; }
        else { status.textContent = L.failed; sendMail.disabled = false; }
      }).catch(function () { status.textContent = L.failed; sendMail.disabled = false; });
    });
    copy.addEventListener('click', function () {
      var msg = build(); if (!msg) return;
      try { navigator.clipboard.writeText(msg).then(function () { copy.textContent = L.copied; }); }
      catch (e) { window.prompt('', msg); }
    });
  });
})();
