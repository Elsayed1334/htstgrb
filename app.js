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
  updateStreak();setupNotif();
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
  acts.innerHTML='<button class="act'+(fav?' faved':'')+'">'+(fav?'⭐':'☆')+'</button><button class="act">📋 مشاركة</button><button class="act">🖼️ صورة</button>';
  d.append(acts);
  const btn=document.createElement('button');btn.className='r-show';btn.textContent='👀 عرض الإجابة';
  btn.onclick=()=>{
    btn.remove();
    const a=document.createElement('div');a.className='r-a';a.textContent='💡 '+r.a;
    d.append(a);
  };
  d.append(btn);
  const [fv,sh,im]=acts.querySelectorAll('.act');
  im.onclick=()=>shareRiddleImage(r);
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

/* سلسلة الأيام المتتالية 🔥 */
function dayKey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function updateStreak(){
  try{
    const today=new Date();
    const y=new Date(today);y.setDate(y.getDate()-1);
    let st=load('ht_streak',{count:0,last:''});
    const tk=dayKey(today);
    if(st.last!==tk){st.count=(st.last===dayKey(y))?st.count+1:1;st.last=tk;save('ht_streak',st)}
    const el=$('#streakBadge');
    if(el&&st.count>0){el.textContent='🔥 '+st.count+(st.count===1?' يوم':' أيام');el.hidden=false}
  }catch(e){}
}

/* إشعار لغز اليوم 🔔 */
async function setupNotif(){
  const btn=$('#notifBtn');if(!btn)return;
  if(!('Notification'in window)||!('serviceWorker'in navigator)){btn.hidden=true;return}
  const refresh=()=>{btn.textContent=Notification.permission==='granted'?'🔔 إشعار لغز اليوم: مفعّل ✅':'🔔 فعّل إشعار لغز اليوم'};
  refresh();
  const registerSync=async()=>{
    try{
      const reg=await navigator.serviceWorker.ready;
      if('periodicSync'in reg){
        const stt=await navigator.permissions.query({name:'periodic-background-sync'});
        if(stt.state==='granted')await reg.periodicSync.register('ht-daily-riddle',{minInterval:24*60*60*1000});
      }
    }catch(e){}
  };
  if(Notification.permission==='granted')registerSync();
  btn.onclick=async()=>{
    if(Notification.permission==='granted'){toast('الإشعار مفعّل بالفعل ✅');return}
    const p=await Notification.requestPermission();
    if(p==='granted'){await registerSync();toast('تم التفعيل، هيوصلك لغز كل يوم 🔔')}
    else toast('لم يتم السماح بالإشعارات من المتصفح');
    refresh();
  };
}

/* مشاركة اللغز كصورة 🖼️ */
function wrapText(g,text,cx,y,maxW,lh){
  const words=String(text).split(/\s+/);
  let line='',yy=y;
  for(const w of words){
    const test=line?line+' '+w:w;
    if(g.measureText(test).width>maxW&&line){g.fillText(line,cx,yy);line=w;yy+=lh}
    else line=test;
  }
  if(line)g.fillText(line,cx,yy);
  return yy;
}
function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
async function shareRiddleImage(r){
  try{
    await document.fonts.ready;
    const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const g=cv.getContext('2d');
    const grad=g.createLinearGradient(0,0,W,H);
    grad.addColorStop(0,'#312e81');grad.addColorStop(.55,'#4338ca');grad.addColorStop(1,'#7c3aed');
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    g.fillStyle='rgba(250,204,21,.14)';
    g.beginPath();g.arc(W-90,120,230,0,7);g.fill();
    g.beginPath();g.arc(90,H-140,270,0,7);g.fill();
    g.textAlign='center';
    g.fillStyle='#facc15';g.font='700 46px Cairo';
    g.fillText('🧩 جاوب لو تقدر — '+r.l,W/2,170);
    g.fillStyle='#ffffff';g.font='700 64px Cairo';
    wrapText(g,r.q,W/2,420,W-220,92);
    g.fillStyle='#c7d2fe';g.font='400 46px Cairo';
    g.fillText('الإجابة داخل التطبيق 👀',W/2,H-350);
    g.fillStyle='#facc15';roundRect(g,(W-640)/2,H-250,640,110,26);g.fill();
    g.fillStyle='#312e81';g.font='700 52px Cairo';
    g.fillText('تطبيق هتستغرب 🤯',W/2,H-176);
    g.fillStyle='#e0e7ff';g.font='400 36px Cairo';
    g.fillText('elsayed1334.github.io/htstgrb',W/2,H-80);
    const blob=await new Promise(res=>cv.toBlob(res,'image/png'));
    if(!blob)throw 0;
    const file=new File([blob],'htstgrb-riddle.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){/* المستخدم أغلق نافذة المشاركة */}return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='لغز-هتستغرب.png';a.click();
    toast('نزلت الصورة، شاركها أين تحب 🖼️');
  }catch(e){toast('تعذر إنشاء الصورة')}
}

/* PWA */
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
boot();
