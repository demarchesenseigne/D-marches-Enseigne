'use strict';
const one = (sel, scope=document) => scope.querySelector(sel);
const all = (sel, scope=document) => [...scope.querySelectorAll(sel)];
const {faces, tax} = JSON.parse(one('#data').textContent);
const mobileMenu=one('#menuBtn'), locale=one('.locale'), menu=one('#menu'), languages=one('#langs');
function switchMenu(button,show){
  button.setAttribute('aria-expanded',String(show));
  if(button===locale) languages.hidden=!show;
  else menu.classList.toggle('open',show);
}
for (const btn of [mobileMenu,locale]) {
  btn.addEventListener('click',()=>switchMenu(btn,btn.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!btn.contains(e.target)) switchMenu(btn,false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && btn.getAttribute('aria-expanded')==='true'){
      switchMenu(btn,false);btn.focus();
    }
  });
}
one('header').addEventListener('focusout',e=>{
  if(!one('.languages').contains(e.relatedTarget)) switchMenu(locale,false);
  if(!menu.contains(e.relatedTarget)&&!mobileMenu.contains(e.relatedTarget))switchMenu(mobileMenu,false);
});
matchMedia('(min-width:941px)').addEventListener('change',()=>switchMenu(mobileMenu,false));
const pricing=document.body.classList.contains('pricing');
const nav=all('header nav a'), jumps=all('.jumps a');
const sticky=one('.categories');
const permits=all('.permit');
const inquiry=document.body.classList.contains('inquiry');
const areas=inquiry?[]:pricing?jumps.map(a=>one(a.hash)):['accueil','prestations','commande','faq','contact'].map(id=>document.getElementById(id));
function active(items,index){
  if(items[index]?.getAttribute('aria-current'))return;
  items.forEach((a,i)=>{
    a.classList.toggle('current',i===index);
    if(i===index) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
function trackSection(){
  if(inquiry)return;
  const top=one('header').offsetHeight+(sticky?.offsetHeight||0)+Math.min(90,innerHeight*.15)
  const index=Math.max(0,areas.findLastIndex(a=>a.getBoundingClientRect().top<=top));
  active(pricing?jumps:nav,index);
}
window.addEventListener('scroll',trackSection,{passive:true});
window.addEventListener('resize',trackSection);
window.addEventListener('pageshow',trackSection);
trackSection();
all('#langs a').forEach(a=>a.addEventListener('click',()=>{
  if(inquiry)return;
  if(pricing){
    const cur=one('.jumps a[aria-current]');
    const closest=permits.filter(el=>el.getBoundingClientRect().top<innerHeight*.5).at(-1);
    if(cur===jumps[0]&&closest) a.hash=closest.id;
    else if(scrollY>100) a.hash=cur.hash;
  }else{
    const index=nav.findIndex(a=>a.classList.contains('current'));
    if(index>0) a.hash=areas[index].id;
  }
}));
const slider=one('.elevation input');
if(slider){
function reveal(){
  slider.parentNode.style.setProperty('--pct',slider.value+'%');
  slider.setAttribute('aria-valuetext',Math.round(slider.value)+' %');
}
slider.addEventListener('input',reveal);
slider.addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();
    slider.value=Number(slider.value)+(e.key==='ArrowRight'?4:-4);
    reveal();
  }
});
slider.addEventListener('dblclick',()=>{slider.value=52;reveal()});
reveal();
}
// Keep each project's two prices and the matching quote choices in sync.
for(const article of permits){
  const [base,filed,extra]=article.dataset.prices.split(',').map(Number);
  let count=1;
  const nicePrice=n=>String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1\u202f')+'\u00a0€';
  all('[data-step]',article).forEach(button=>button.addEventListener('click',()=>{
    count=Math.max(1,count+Number(button.dataset.step));
    one('[data-step="-1"]',article).disabled=count===1;
    const label=faces[+(count!==1)].replace('#',count);
    one('output',article).textContent=label;
    all('.offer',article).forEach((el,j)=>{
      const amount=nicePrice((j?filed:base)+(count-1)*extra);
      one('.amount strong',el).textContent=amount;
      const btn=one('.rate-btn',el);
      const url=new URL(btn.href);
      url.searchParams.set('facades',count);
      btn.href=url.href;
      btn.setAttribute('aria-label',[btn.textContent,one('h2',article).textContent,one('h3',el).textContent,label,amount+' '+tax].join(' · '));
    })
  }));
}
