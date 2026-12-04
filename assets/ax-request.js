'use strict';
const el = id => document.getElementById(id);
const text = id => el(id).value.trim();
const selected = id => el(id).selectedOptions[0].textContent.trim();
const params = new URLSearchParams(location.search);
const course=params.get('course') || params.get(';course');
const matchingSector=new Map([['genai','기업'],['public','공공기관·지자체'],['agent','정부부처']]);
const prefill={course,sector:params.get('sector') || matchingSector.get(course)};
for (const id of ['sector','course']) {
  const incoming=prefill[id];
  if (incoming && Array.from(el(id).options).some(o => o.value === incoming)) el(id).value=incoming;
}
let prepared = '';
for (const id of ['org','goal']) el(id).addEventListener('input',()=>el(id).setCustomValidity(''));
el('request-form').addEventListener('input', () => {
  prepared=''; el('preview').hidden=true; el('status').textContent='';
});
el('request-form').addEventListener('submit', ev => {
  ev.preventDefault();
  for (const id of ['org','goal']) {
    if (!text(id)) { el(id).setCustomValidity('공백이 아닌 내용을 입력해 주세요.'); el(id).reportValidity(); return; }
  }
  const values = [
    ['기관 유형',text('sector')],['기관·부서',text('org')],['회신 이메일',text('reply')],
    ['관심 분야',selected('course')],['대상 및 인원',text('audience')],['희망 일정 및 시간',text('timing')],
    ['진행 방식',text('format')],['지역 또는 장소',text('place')],['교육 목표 또는 업무',text('goal')]
  ];
  prepared = 'Aliospec AI·AX 교육 및 컨설팅 요청서\r\n\r\n' + values.map(([k,v])=>k+': '+(v||'협의 필요')).join('\r\n');
  el('body').value=prepared;
  const subjectOnly='mailto:seohj@gachon.ac.kr?subject='+encodeURIComponent('[Aliospec] AI·AX 교육 및 컨설팅 요청');
  const complete=subjectOnly+'&body='+encodeURIComponent(prepared);
  const tooLong=complete.length>1800;
  el('mail').href=tooLong?subjectOnly:complete;
  el('mail-help').querySelector('span')?.remove();
  const hint=document.createElement('span');
  hint.textContent=tooLong?' · 내용이 길어 메일에 자동으로 들어가지 않습니다. 본문을 복사해 붙여넣으세요.':' · 메일 앱이 열리지 않으면 본문을 복사해 사용하시는 메일에서 보내세요.';
  el('mail-help').append(hint);
  el('status').textContent='';
  el('preview').hidden=false;
  el('preview-title').focus();
});
el('copy').addEventListener('click', async () => {
  if (!prepared) return;
  try {
    await navigator.clipboard.writeText(prepared);
    el('status').textContent='본문을 복사했습니다.';
  } catch {
    el('body').focus();
    el('body').select();
    el('status').textContent='본문을 선택했습니다. 기기의 복사 기능을 사용하세요.';
  }
});
el('save').addEventListener('click', () => {
  if (!prepared) return;
  const url=URL.createObjectURL(new Blob(['\uFEFF',prepared],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url; a.download='Aliospec_AI-AX_출강요청서.txt';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
});