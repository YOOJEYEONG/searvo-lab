'use strict';
const el=id=>document.getElementById(id);
const linkMode=document.body.dataset.mode==='link';
const normalize=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const count=n=>n+'건';
function host(value) {
  try{
    const url=new URL(value);
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!url.hostname.includes('.')) return '';
    return url.hostname.replace(/\.$/,'').replace(/^www\./,'');
  }catch{return '';}
}
function reset(){
  for(const id of ['total','hits','others','both','rate']) el(id).textContent='–';
  el('status').textContent='입력 대기';
  el('fraction').textContent='전체 답변 기준';
  el('arc').setAttribute('stroke-dasharray','0 100');
  el('evidence').hidden=true;
  el('rows').replaceChildren();
  el('warning').textContent='';
}
function calculate(example=false){
  reset();
  const name=normalize(el('brand').value),rival=normalize(el('rival')?.value||'');
  const site=linkMode?host(name.includes('://')?name:'https://'+name):'';
  const answers=el('answers').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const warn=(text,id)=>{el('warning').textContent=text;el(id).focus();};
  if(!name||linkMode&&(!site||/[\s@]/.test(name))) return warn(linkMode?'사이트 도메인을 확인하세요.':'브랜드명을 입력하세요.','brand');
  if(rival===name) return warn('경쟁사에 다른 브랜드명을 입력하세요.','rival');
  if(!answers.length||answers.length>500) return warn('한 줄에 답변 하나씩, 1건부터 500건까지 입력하세요.','answers');
  let hits=0,other=0,shared=0,first=0;
  for(const answer of answers){
    let label;
    if(linkMode){
      const domains=(answer.match(/https?:\/\/[^\s<>"'()[\]{}，。]+/gi)||[]).map(host).filter(Boolean);
      if(domains.some(h=>h===site||h.endsWith('.'+site))){hits++;label='공식 링크 포함';}
      else if(domains.length){other++;label='다른 사이트 링크만 포함';}
      else label='링크 없음';
    }else{
      const text=normalize(answer),a=text.indexOf(name),b=rival?text.indexOf(rival):-1;
      if(a>=0) hits++;
      if(b>=0) other++;
      if(a>=0&&b>=0){
        shared++;
        if(a<b) first++;
        label=a===b?'표기 위치 겹침':a<b?'자사 먼저':'경쟁사 먼저';
      }else label=a>=0?'자사 언급':b>=0?'경쟁사 언급':'미언급';
    }
    const li=document.createElement('li'),p=document.createElement('p');
    li.textContent=label;p.textContent=answer;li.append(p);el('rows').append(li);
  }
  const n=answers.length,pct=Math.round(1000*hits/n)/10;
  el('total').textContent=count(n);
  el('hits').textContent=count(hits);
  el('others').textContent=linkMode||rival?count(other):'–';
  el('both').textContent=linkMode?count(n-hits-other):shared?first+' / '+count(shared):'–';
  el('fraction').textContent=hits+' / '+count(n);
  el('rate').textContent=pct+'%';
  el('arc').setAttribute('stroke-dasharray',pct+' '+(100-pct));
  el('status').textContent=example?'예시 데이터':'계산 완료';
  el('evidence').hidden=false;
}
el('calculate').onclick=()=>calculate();
el('sample').onclick=()=>{
  el('brand').value=linkMode?'example.com':'모아노트';
  if(!linkMode) el('rival').value='메모숲';
  el('answers').value=(linkMode?[
    '기본 요금은 https://example.com/pricing 에서 확인하세요.',
    '가이드는 https://docs.example.com/start 입니다.',
    '독립 리뷰 https://example.org/review 를 살펴보세요.',
    '지원 언어는 공급사에 문의하세요.'
  ]:[
    '공동 편집에는 모아노트와 메모숲이 있습니다.',
    '메모숲은 음성 기록에 유용합니다.',
    '개인용으로 모아노트를 추천합니다.',
    '메모숲과 모아노트를 비교해 보세요.'
  ]).join('\n');
  calculate(true);
};
el('clear').onclick=()=>{
  for(const field of document.querySelectorAll('input,textarea'))field.value='';
  reset();el('brand').focus();
};
document.addEventListener('input',reset);
window.addEventListener('pageshow',event=>{if(event.persisted)reset();});
