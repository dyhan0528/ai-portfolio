// 다운로드 현황 페이지. https://wonchon-english.vercel.app/api/wonchon-count
// 숫자는 방문 기록 서버(axolve.kr)가 집계해 돌려준다(IP 원문·쿠키 없음, 하루 단위 방문자 해시).
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  let s = null, err = '';
  try {
    const r = await fetch('https://axolve.kr/api/me?stats=wonchon', { signal: AbortSignal.timeout(15000) });
    s = r.ok ? await r.json() : null;
    if (!s) err = '집계 서버 응답 오류 (HTTP ' + r.status + ')';
  } catch (e) {
    err = '집계 서버에 연결하지 못했습니다.';
  }
  const n = (v) => Number(v || 0).toLocaleString('ko-KR');
  const body = s
    ? `<dl>
<div><dt>받아간 사람</dt><dd>${n(s.people)}<span>명</span></dd></div>
<div><dt>다운로드</dt><dd>${n(s.downloads)}<span>회</span></dd></div>
<div><dt>사이트 방문</dt><dd>${n(s.visitors)}<span>명</span></dd></div>
</dl>
<p class="note">집계 기간 ${s.since} ~ ${s.until}. 사람 수는 하루 단위 방문자 기준이라 여러 날에 걸쳐 받은 사람은 날마다 1명씩 셉니다.</p>`
    : `<p class="note">${err}</p>`;
  res.status(200).end(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>원촌중 영어 문제집 다운로드 현황</title>
<style>body{font-family:Pretendard,system-ui,sans-serif;margin:0;padding:40px 20px;background:#111;color:#eee}h1{font-size:18px;font-weight:600;margin:0 0 24px}dl{display:grid;gap:16px;max-width:420px;margin:0}dl div{background:#1c1c1c;border-radius:12px;padding:18px 20px}dt{font-size:13px;color:#999;margin-bottom:6px}dd{margin:0;font-size:36px;font-weight:700}dd span{font-size:14px;font-weight:400;color:#999;margin-left:4px}.note{font-size:13px;color:#888;max-width:420px;line-height:1.6}</style></head>
<body><h1>원촌중 영어 문제집 다운로드 현황</h1>${body}</body></html>`);
}
