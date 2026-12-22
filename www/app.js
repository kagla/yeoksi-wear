// 문의를 화면 이동 없이 보낸다. 실패하면 쓴 내용이 그대로 남는다.
(function () {
  var form = document.getElementById('form'), say = document.getElementById('say'), done = document.getElementById('done');
  if (!form || !window.fetch || !window.AbortController) return;
  var button = form.querySelector('button'), label = button.textContent, busy = false;

  // 같은 문의를 다시 눌러도 메일이 두 통 가지 않게 하는 표. 내용을 고치면 새로 만든다.
  function newToken() {
    var bytes = crypto.getRandomValues(new Uint8Array(16));
    form.elements.token.value = Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  newToken();
  form.addEventListener('input', function () { if (!busy) newToken(); });

  function fail(message) {
    say.textContent = message + ' 쓰신 내용은 그대로 있습니다.';
    say.hidden = false;
    say.scrollIntoView({ block: 'nearest' });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (busy) return;
    var body = new FormData(form), stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, 80000);
    busy = true; button.disabled = true; button.textContent = '보내는 중입니다'; say.hidden = true;
    form.querySelectorAll('input,textarea,select').forEach(function (el) { el.disabled = true; });
    fetch(form.getAttribute('action'), { method: 'POST', body: body, headers: { Accept: 'application/json' }, signal: stop.signal })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.ok !== true || !data.number) { fail(data.message || '보내지 못했습니다.'); return; }
        document.getElementById('number').textContent = data.number;
        form.reset(); newToken(); form.hidden = true; done.hidden = false; done.focus();
      })
      .catch(function () { fail('접수됐는지 확인하지 못했습니다. 다시 보내기를 눌러주세요. 이미 접수됐다면 두 번 가지 않습니다.'); })
      .finally(function () {
        clearTimeout(timer); busy = false; button.disabled = false; button.textContent = say.hidden ? label : '다시 보내기';
        form.querySelectorAll('input,textarea,select').forEach(function (el) { el.disabled = false; });
      });
  });
  document.getElementById('again').addEventListener('click', function () { done.hidden = true; form.hidden = false; form.elements.name.focus(); });
})();

// 옷 고르기. 글자를 먼저 보여준 뒤에 3D를 불러오고, 문제가 생기면 사진으로 바꾼다.
(function () {
  var KINDS = ['코트', '셔츠', '원피스', '바지'], ORDER = [2, 0, 1, 3];   // ORDER 는 3D 장면에 있는 옷의 번호
  // [이름, 색, 그 위에 놓이는 글자색]
  var DYES = [['쪽', '#2b4a7a', '#fff'], ['소금', '#e9e4d9', '#22252a'], ['먹', '#33353b', '#fff'], ['이끼', '#59613f', '#fff'], ['벽돌', '#a3472f', '#fff'], ['겨자', '#d0a040', '#22252a']];
  var FITS = [['딱 맞게', -2.5], ['보통', 0], ['넉넉하게', 4]];   // 가슴이나 허리 단면에 더하는 cm
  // 1호 치수와 한 호수마다 커지는 만큼. [어깨 또는 밑위], [단면], [총길이]
  var SIZE = { '코트': [[41, 1.5], [52, 2.5], [97, 4]], '셔츠': [[40, 1.5], [48, 2.5], [64, 2]], '원피스': [[36, 1], [44, 2.5], [108, 4]], '바지': [[27, 0.7], [33, 2.5], [93, 3.5]] }, UPTO = [155, 162, 169, 177];
  var root = document.documentElement, $ = function (id) { return document.getElementById(id); }, canvas = $('cv'), message = document.querySelector('[name=message]'), scene = null, kind = 0, dye = 0, fit = 1, filled = '';
  function size() { var cm = Number($('tall').value), n = 0; while (n < 4 && cm > UPTO[n]) n++; return n; }
  function part(name, i, n) { return SIZE[name][i][0] + SIZE[name][i][1] * n + (i === 1 ? FITS[fit][1] : 0); }
  function press(id, now) { $(id).querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === now)); }); }
  function draw() {
    var name = KINDS[kind], n = size(), pants = name === '바지';
    press('kind-of', kind); press('dye', dye); press('fit', fit); $('hue').textContent = DYES[dye][0]; $('cm').textContent = $('tall').value + 'cm';
    document.querySelector('.top').style.setProperty('--dye', DYES[dye][1]); document.querySelector('.top').style.setProperty('--on', DYES[dye][2]);
    $('fits').textContent = (n + 1) + '호가 어울립니다. ' + (pants ? '허리' : '가슴') + ' ' + part(name, 1, n) + 'cm, 총길이 ' + part(name, 2, n) + 'cm'; 
    $('tname').textContent = name; $('c1').textContent = pants ? '밑위' : '어깨'; $('c2').textContent = pants ? '허리 단면' : '가슴 단면';
    $('rows').querySelectorAll('tr').forEach(function (tr, i) { tr.className = i === n ? 'mine' : ''; tr.querySelectorAll('td').forEach(function (td, j) { if (j) td.textContent = part(name, j - 1, i); }); });
    if (scene) scene.set(ORDER[kind], DYES[dye][1], Number($('tall').value), fit);
  }
  function button(id, text, click) { var b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', function () { click(); draw(); }); if (text) b.textContent = text; $(id).appendChild(b); return b; }
  KINDS.forEach(function (k, i) { button('kind-of', k, function () { kind = i; }); });
  DYES.forEach(function (d, i) { var b = button('dye', '', function () { dye = i; }); b.style.background = d[1]; b.setAttribute('aria-label', d[0]); });
  FITS.forEach(function (f, i) { button('fit', f[0], function () { fit = i; }); });
  $('tall').addEventListener('input', draw);
  $('book').addEventListener('click', function () {
    var text = '고른 옷: ' + KINDS[kind] + ', ' + DYES[dye][0] + ', ' + (size() + 1) + '호, 품은 ' + FITS[fit][0] + ' (키 ' + $('tall').value + 'cm)\n오실 날이나 궁금한 것: ';
    if (!message.value || message.value === filled) { message.value = filled = text; message.dispatchEvent(new Event('input', { bubbles: true })); }
    $('ask').scrollIntoView();
  });
  // 미리 채운 글의 빈칸을 적지 않으면 보내지 않는다.
  function check() { message.setCustomValidity(/오실 날이나 궁금한 것:\s*$/.test(message.value) ? '오실 날이나 궁금한 것 뒤에 이어서 적어 주세요.' : ''); }
  message.addEventListener('input', check); message.form.addEventListener('reset', function () { setTimeout(check); });
  function flat() { scene = null; root.classList.remove('d3'); draw(); }
  $('dock').hidden = false; draw();   // 고르는 칸은 3D가 없어도 쓸 수 있다.
  if (!root.classList.contains('d3')) return;
  function load() {
    var font = document.fonts ? Promise.race([document.fonts.load('800 40px "Nanum Myeongjo"', '무늬없음').catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })]) : null;
    Promise.all([import('./scene.js'), font]).then(function (all) { return all[0].start(canvas, { still: matchMedia('(prefers-reduced-motion: reduce)').matches, onLost: flat, name: '무늬없음', cover: function () { return $('cloth').getBoundingClientRect().right - canvas.getBoundingClientRect().left; } }); }).then(function (s) { scene = s; draw(); canvas.classList.add('on'); }).catch(flat);
  }
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
})();

// 엑셀 파일이나 구글 시트에 적은 가격과 소식을 보여준다. 읽지 못하면 index.html 에 적힌 내용이 그대로 남는다.
(function () {
  if (!window.fetch) return;
  var last = '';
  // 시트에 적힌 글은 태그로 해석하지 않고 글자로만 넣는다.
  function add(parent, tag, text, name) {
    var el = document.createElement(tag);
    if (text) el.textContent = text;
    if (name) el.className = name;
    parent.appendChild(el);
    return el;
  }
  function drawMenu(items) {
    var box = document.getElementById('ct'), groups = {}; box.textContent = '';
    items.forEach(function (item) {
      var name = item.group || '옷', list = groups['$' + name];
      if (!list) { var one = add(box, 'article'); add(one, 'h3', name); list = groups['$' + name] = add(one, 'ul'); }
      var li = add(list, 'li'), price = item.soldout ? '다 팔렸습니다' : /^[\d,]+$/.test(item.price) ? Number(item.price.replace(/,/g, '')).toLocaleString('ko-KR') + '원' : item.price;
      add(li, 'b', item.name); add(li, 'span', item.text, 'd'); add(li, 'span', price, 'p');
    });
  }
  function drawNews(items) {
    var section = document.getElementById('news'), box = section.querySelector('.two > div'), notice = document.getElementById('notice'), top = null;
    box.textContent = ''; section.hidden = !items.length;
    document.querySelector('header nav a[href="#news"]').hidden = !items.length;
    items.forEach(function (item) {
      var one = add(box, 'details'), head = add(one, 'summary', item.title);
      if (item.date) add(head, 'span', item.date);
      if (item.text) add(one, 'p', item.text);
      if (item.top && !top) top = { title: item.title, one: one };
    });
    notice.hidden = !top;
    if (top) { notice.textContent = top.title; notice.onclick = function () { top.one.open = true; }; }
  }
  function draw(data) {
    var now = JSON.stringify([data.menu, data.news]);
    if (now !== last) { last = now; if (data.menu) drawMenu(data.menu); if (data.news) drawNews(data.news); }
    return data;
  }
  function read(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(draw); }
  // 읽어 둔 내용을 먼저 보여준다. 구글 시트를 쓰고 1분이 지난 것이면 시트를 다시 읽는다.
  read('content.php').then(function (data) { if (data.more) return read('content.php?refresh=1'); }).catch(function () {});
})();
