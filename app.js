/* هتستغرب — معلومات مفاجئة وألغاز */
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,1800)}
function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}

let FACTS=[],RIDDLES=[];
let favF=load('ht_fav_f',[]),favR=load('ht_fav_r',[]);
let selCat='الكل',selLvl='الكل';
const CATS=['الكل','علوم','كيمياء','فيزياء','رياضيات','تكنولوجيا','طب','جسم الإنسان','طبيعة وحيوان','فضاء','جغرافيا','حضارات وتاريخ','شخصيات تاريخية','اختراعات واكتشافات','أرقام وغرائب'];
const LVLS=['الكل','سهل','وسط','صعب'];

async function boot(){
  [FACTS,RIDDLES]=await Promise.all([
    fetch('data/facts.json').then(r=>r.json()),
    fetch('data/riddles.json').then(r=>r.json())
  ]);
  renderDaily();renderFactCats();renderFacts();renderRiddleLvls();renderRiddles();renderFavs();
}

/* الرئيسية */
function dayIdx(n){const d=new Date();const x=d.getFullYear()*372+d.getMonth()*31+d.getDate();return x%n}
function renderDaily(){
  const f=FACTS[dayIdx(FACTS.length)];
  $('#dailyFact').textContent=f.t;$('#dailyCat').textContent='من قسم: '+f.c;
  const r=RIDDLES[dayIdx(RIDDLES.length)];
  $('#dailyRiddle').replaceWith(riddleCard(r,RIDDLES.indexOf(r),'dailyRiddle'));
}

/* الحقائق */
function renderFactCats(){
  const w=$('#factCats');w.innerHTML='';
  CATS.forEach(c=>{
    const b=document.createElement('button');b.className='chip'+(c===selCat?' sel':'');b.textContent=c;
    b.onclick=()=>{selCat=c;renderFactCats();renderFacts()};
    w.append(b);
  });
}
function factCard(f,i){
  const d=document.createElement('div');d.className='card fact';
  const fav=favF.includes(i);
  d.innerHTML='<span class="fact-cat">'+esc(f.c)+'</span><div class="fact-txt">'+esc(f.t)+'</div>'+
    '<div class="row-actions">'+
    '<button class="act'+(fav?' faved':'')+'">'+(fav?'⭐':'☆')+'</button>'+
    '<button class="act">📋 مشاركة</button></div>';
  const [fv,sh]=d.querySelectorAll('.act');
  fv.onclick=()=>{favF=fav?favF.filter(x=>x!==i):[...favF,i];save('ht_fav_f',favF);renderFacts();renderFavs();toast(fav?'أُزيلت من المفضلة':'أُضيفت للمفضلة ⭐')};
  sh.onclick=()=>share('معلومة هتستغربها 🤯\n\n'+f.t+'\n\n— من تطبيق هتستغرب');
  return d;
}
function renderFacts(){
  const w=$('#factList');w.innerHTML='';
  const list=FACTS.map((f,i)=>({f,i})).filter(x=>selCat==='الكل'||x.f.c===selCat);
  if(!list.length){w.innerHTML='<div class="empty">لا توجد حقائق في هذا القسم</div>';return}
  list.forEach(x=>w.append(factCard(x.f,x.i)));
}
$('#factShuffle').onclick=()=>{
  const pool=FACTS.map((f,i)=>({f,i})).filter(x=>selCat==='الكل'||x.f.c===selCat);
  const x=pool[Math.floor(Math.random()*pool.length)];
  const w=$('#factList');w.innerHTML='';w.append(factCard(x.f,x.i));
};

/* الألغاز */
function renderRiddleLvls(){
  const w=$('#riddleLevels');w.innerHTML='';
  LVLS.forEach(l=>{
    const b=document.createElement('button');b.className='chip'+(l===selLvl?' sel':'');b.textContent=l;
    b.onclick=()=>{selLvl=l;renderRiddleLvls();renderRiddles()};
    w.append(b);
  });
}
function riddleCard(r,i,id){
  const d=document.createElement('div');d.className='card riddle';
  if(id)d.id=id;
  const fav=favR.includes(i);
  d.innerHTML='<span class="r-lvl l-'+r.l+'">'+r.l+'</span><div class="r-q">'+esc(r.q)+'</div>';
  const acts=document.createElement('div');acts.className='row-actions';
  acts.innerHTML='<button class="act'+(fav?' faved':'')+'">'+(fav?'⭐':'☆')+'</button><button class="act">📋 مشاركة</button>';
  d.append(acts);
  const btn=document.createElement('button');btn.className='r-show';btn.textContent='👀 عرض الإجابة';
  btn.onclick=()=>{
    btn.remove();
    const a=document.createElement('div');a.className='r-a';a.textContent='💡 '+r.a;
    d.append(a);
  };
  d.append(btn);
  const [fv,sh]=acts.querySelectorAll('.act');
  fv.onclick=()=>{favR=fav?favR.filter(x=>x!==i):[...favR,i];save('ht_fav_r',favR);renderRiddles();renderFavs();toast(fav?'أُزيل من المفضلة':'أُضيف للمفضلة ⭐')};
  sh.onclick=()=>share('لغز: جاوب لو تقدر 🧩\n\n'+r.q+'\n\nالإجابة: '+r.a+'\n\n— من تطبيق هتستغرب');
  return d;
}
function renderRiddles(){
  const w=$('#riddleList');w.innerHTML='';
  const list=RIDDLES.map((r,i)=>({r,i})).filter(x=>selLvl==='الكل'||x.r.l===selLvl);
  list.forEach(x=>w.append(riddleCard(x.r,x.i)));
}
$('#riddleShuffle').onclick=()=>{
  const pool=RIDDLES.map((r,i)=>({r,i})).filter(x=>selLvl==='الكل'||x.r.l===selLvl);
  const x=pool[Math.floor(Math.random()*pool.length)];
  const w=$('#riddleList');w.innerHTML='';w.append(riddleCard(x.r,x.i));
};

/* المفضلة */
function renderFavs(){
  const w=$('#favList');w.innerHTML='';
  if(!favF.length&&!favR.length){w.innerHTML='<div class="empty">لا توجد عناصر مفضلة بعد.<br>اضغط ⭐ على أي معلومة أو لغز لحفظه هنا.</div>';return}
  if(favF.length){
    const h=document.createElement('div');h.className='sec-title';h.textContent='حقائق';w.append(h);
    favF.forEach(i=>{if(FACTS[i])w.append(factCard(FACTS[i],i))});
  }
  if(favR.length){
    const h=document.createElement('div');h.className='sec-title';h.textContent='ألغاز';w.append(h);
    favR.forEach(i=>{if(RIDDLES[i])w.append(riddleCard(RIDDLES[i],i))});
  }
}

/* مشاركة */
function share(text){
  if(navigator.share){navigator.share({text}).catch(()=>{});return}
  (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject())
    .then(()=>toast('نُسخ النص، شاركه أين تحب 📋'))
    .catch(()=>{prompt('انسخ النص:',text)});
}

/* التنقل */
$$('.bn-btn').forEach(b=>b.onclick=()=>{
  $$('.bn-btn').forEach(x=>x.classList.toggle('active',x===b));
  $$('.view').forEach(v=>v.classList.remove('active'));
  $('#'+b.dataset.v).classList.add('active');
});
$$('.menu-b').forEach(b=>b.onclick=()=>{
  const t=b.dataset.go;
  $$('.bn-btn').forEach(x=>x.classList.toggle('active',x.dataset.v===t));
  $$('.view').forEach(v=>v.classList.remove('active'));
  $('#'+t).classList.add('active');
});

/* PWA */
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
boot();
