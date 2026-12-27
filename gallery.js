// 현미경 세포 사진전 — config.js의 GALLERY_URL(구글 Apps Script 웹 앱)에 올리고 함께 본다
window.GALLERY = (function () {
  const CODEKEY = 'micro-tamsa.gallery-code';
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const who = p => esc((p.cls ? p.cls + '반 ' : '') + p.name);

  async function call(url, body) {
    let data;
    try { // text/plain으로 보내야 Apps Script가 다른 주소의 요청을 받는다
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
      data = await r.json();
    } catch (e) { throw new Error('연결하지 못했어요. 잠시 뒤 다시 해 보세요.'); }
    if (data.error) throw new Error(data.error);
    return data;
  }

  // 긴 변 900px JPEG로 줄인다
  function shrink(file) {
    return new Promise((ok, no) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .75)); };
      img.onerror = () => { URL.revokeObjectURL(u); no(new Error('이 파일은 열 수 없어요. 사진(JPG, PNG)을 골라 주세요.')); };
      img.src = u;
    });
  }

  function mount(box, { url, user, preview, toast }) {
    if (!url) { box.innerHTML = '<div class="fb info">사진전은 아직 준비 중이에요. 선생님 안내를 기다려 주세요.</div>'; return; }
    let code = '', offset = 0, image = '';
    try { code = localStorage.getItem(CODEKEY) || ''; } catch (e) {}
    const q = s => box.querySelector(s);

    function gate(msg) {
      box.innerHTML = `<div class="gal-row"><input class="gal-in" id="gcode" placeholder="수업 암호" maxlength="20" autocomplete="off"><button class="btn" id="genter" type="button">사진전 들어가기</button></div>${msg ? `<div class="fb no">${esc(msg)}</div>` : ''}`;
      q('#genter').onclick = () => { code = q('#gcode').value.trim(); if (code) room(); };
    }

    async function room() {
      box.innerHTML = '<p class="tiny">사진전을 여는 중…</p>';
      let first;
      try { first = await call(url, { action: 'list', code, offset: 0 }); }
      catch (e) { if (box.isConnected) gate(e.message === 'code' ? '수업 암호가 달라요.' : e.message); return; }
      if (!box.isConnected) return;
      try { localStorage.setItem(CODEKEY, code); } catch (e) {}
      box.innerHTML = `<h3>내 사진 올리기</h3><div class="gal-form">
        <label class="btn ghost">사진 고르기<input type="file" id="gfile" accept="image/*" hidden></label>
        <img id="gprev" alt="고른 사진" hidden>
        <input class="gal-in" id="gtitle" maxlength="30" placeholder="제목 (예: 핵이 또렷한 내 상피세포)">
        <textarea id="gdesc" maxlength="200" placeholder="설명: 어떤 특징이 보이나요?"></textarea>
        <button class="btn" id="gup" type="button">올리기</button></div>
        <div class="gal-head"><h3>친구들의 사진</h3><button class="btn ghost" id="gre" type="button">새로 고침</button></div>
        <div class="gal" id="glist"></div><p><button class="btn ghost" id="gmore" type="button">더 보기</button></p>`;
      q('#gfile').onchange = async e => { const f = e.target.files[0]; if (!f) return;
        try { image = await shrink(f); q('#gprev').src = image; q('#gprev').hidden = false; } catch (err) { image = ''; q('#gprev').hidden = true; toast(err.message); } };
      q('#gup').onclick = async () => { const title = q('#gtitle').value.trim(), b = q('#gup');
        if (preview) return toast('미리보기에서는 올라가지 않아요');
        if (!image) return toast('사진을 골라 주세요');
        if (!title) return toast('제목을 써 주세요');
        b.disabled = true; b.textContent = '올리는 중…';
        try { await call(url, { action: 'add', code, cls: user.cls, name: user.name, title, desc: q('#gdesc').value.trim(), image }); toast('사진을 올렸어요'); if (box.isConnected) room(); }
        catch (e) { toast(e.message); b.disabled = false; b.textContent = '올리기'; } };
      q('#gre').onclick = room;
      q('#gmore').onclick = async () => { const b = q('#gmore'); b.disabled = true;
        try { const d = await call(url, { action: 'list', code, offset }); if (box.isConnected) add(d); } catch (e) { toast(e.message); }
        b.disabled = false; };
      offset = 0; image = ''; add(first);
    }

    function add(data) {
      const list = q('#glist');
      if (!offset && !data.items.length) list.innerHTML = '<p class="tiny">아직 올라온 사진이 없어요. 첫 번째 주인공이 되어 보세요!</p>';
      offset += data.items.length; q('#gmore').hidden = !data.more;
      data.items.forEach(p => {
        const el = document.createElement('figure');
        const line = c => `<li><b>${who(c)}</b> ${esc(c.text)}</li>`;
        el.innerHTML = `${/^data:image\/jpeg;base64,/.test(p.image) ? `<img src="${esc(p.image)}" alt="${esc(p.title)}">` : ''}
          <figcaption><b>${esc(p.title)}</b><span>${who(p)}</span><p>${esc(p.desc)}</p><ul>${p.comments.map(line).join('')}</ul>
          <div class="gal-row"><input class="gal-in" maxlength="100" placeholder="감상평"><button class="pill" type="button">남기기</button></div></figcaption>`;
        const input = el.querySelector('input'), send = el.querySelector('button');
        send.onclick = async () => { const text = input.value.trim(); if (!text) return;
          if (preview) return toast('미리보기에서는 올라가지 않아요');
          send.disabled = true;
          try { await call(url, { action: 'comment', code, id: p.id, cls: user.cls, name: user.name, text }); el.querySelector('ul').insertAdjacentHTML('beforeend', line({ cls: user.cls, name: user.name, text })); input.value = ''; }
          catch (e) { toast(e.message); }
          send.disabled = false; };
        list.append(el);
      });
    }

    code ? room() : gate();
  }
  return { mount };
})();
