// 마이크로 탐사대 · 현미경 세포 사진전 저장소 (구글 Apps Script)
// 구글 시트에서 [확장 프로그램 → Apps Script]를 열고 이 내용을 붙여 넣은 뒤, 아래 암호를 바꾸고 웹 앱으로 배포합니다.
const CLASS_CODE = '바꿔주세요';          // 학생에게 알려 줄 수업 암호 (깃허브에는 적지 마세요)
const FOLDER_NAME = '현미경 세포 사진전';
const PAGE = 12;

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.action === 'teacher') return out(teacher(q));
    if (CLASS_CODE === '바꿔주세요') return out({ error: '선생님이 수업 암호를 아직 정하지 않았어요.' });
    if (String(q.code) !== CLASS_CODE) return out({ error: 'code' });
    if (q.action === 'list') return out(list(Number(q.offset) || 0, !!q.noimage));
    if (q.action === 'photos') return out(images(q.ids));
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      if (q.action === 'add') return out(add(q));
      if (q.action === 'comment') return out(comment(q));
    } finally { lock.releaseLock(); }
    return out({ error: '알 수 없는 요청이에요.' });
  } catch (err) {
    return out({ error: '저장소에서 문제가 생겼어요: ' + err.message });
  }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// 글자 수를 제한하고, 시트에서 수식으로 읽히지 않게 한다
function clean(v, n) { const s = String(v || '').trim().slice(0, n); return /^[=+\-@']/.test(s) ? ' ' + s : s; }

function sheet(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); }
  return sh;
}
const photos = () => sheet('사진', ['번호', '올린 때', '반', '이름', '제목', '설명', '파일ID']);
const comments = () => sheet('댓글', ['사진번호', '올린 때', '반', '이름', '댓글']);
const rows = sh => sh.getDataRange().getValues().slice(1);

function folder() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function add(q) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/.exec(String(q.image));
  if (!m || m[1].length > 1500000) return { error: '사진을 읽지 못했어요.' };
  if (!clean(q.title, 30)) return { error: '제목을 써 주세요.' };
  const id = Utilities.getUuid();
  const file = folder().createFile(Utilities.newBlob(Utilities.base64Decode(m[1]), 'image/jpeg', id + '.jpg'));
  photos().appendRow([id, new Date(), clean(q.cls, 2), clean(q.name, 10), clean(q.title, 30), clean(q.desc, 200), file.getId()]);
  return { ok: true };
}

function comment(q) {
  const text = clean(q.text, 100);
  if (!text) return { error: '댓글을 써 주세요.' };
  if (!rows(photos()).some(r => r[0] === q.id)) return { error: '지워진 사진이에요.' };
  comments().appendRow([q.id, new Date(), clean(q.cls, 2), clean(q.name, 10), text]);
  return { ok: true };
}

// 새 사진부터 PAGE장씩. 시트에서 행을 지우면 사진전에서도 사라진다
function list(offset, noimage) {
  const all = rows(photos()).reverse();
  const cm = rows(comments());
  const items = all.slice(offset, offset + PAGE).map(r => {
    const image = noimage ? '' : picture(r[6]);
    return { id: r[0], cls: String(r[2]), name: String(r[3]), title: String(r[4]), desc: String(r[5]), image: image,
      comments: cm.filter(c => c[0] === r[0]).map(c => ({ cls: String(c[2]), name: String(c[3]), text: String(c[4]) })) };
  });
  return { items: items, more: offset + PAGE < all.length };
}

function picture(fileId) {
  try { return 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(fileId).getBlob().getBytes()); } catch (e) { return ''; }
}

// 사진 번호로만 찾는다(시트에 없는 드라이브 파일은 보내지 않는다). 한 번에 3장까지
function images(ids) {
  const want = [].concat(ids || []).slice(0, 3), found = {};
  rows(photos()).forEach(r => { if (want.indexOf(r[0]) >= 0) found[r[0]] = picture(r[6]); });
  return { images: found };
}

// 함장(선생님) 비밀번호 확인. 번호는 [프로젝트 설정 → 스크립트 속성]의 TEACHER_PW에 둔다
function teacher(q) {
  const pw = PropertiesService.getScriptProperties().getProperty('TEACHER_PW');
  if (!pw) return { error: '선생님 비밀번호를 아직 정하지 않았어요.' };
  if (String(q.pw) === pw) return { ok: true };
  Utilities.sleep(1000);
  return { error: 'pw' };
}
