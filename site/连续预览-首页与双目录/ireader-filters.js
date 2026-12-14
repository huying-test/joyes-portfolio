const filterButtons=[...document.querySelectorAll('[data-filter]')];
const projectCards=[...document.querySelectorAll('.project-card')];
function selectAbility(key){
 let count=0;
 for(const card of projectCards){card.hidden=key!=='all'&&!card.dataset.abilities.split(' ').includes(key);if(!card.hidden)count++}
 for(const button of filterButtons)button.setAttribute('aria-pressed',String(button.dataset.filter===key));
 document.querySelector('.filter-status').textContent=`${count} 个项目`;
 document.querySelector('.project-grid').classList.toggle('many-projects',count>2);
 document.querySelector('.project-grid').setAttribute('data-count',String(count));
}
filterButtons.forEach(button=>button.addEventListener('click',()=>selectAbility(button.dataset.filter)));
const initialAbility=new URLSearchParams(location.search).get('ability');
selectAbility(filterButtons.some(b=>b.dataset.filter===initialAbility)?initialAbility:(document.body?.dataset?.defaultAbility||'brand'));
// The case header exposes projects by ability without leaving the current case.
const abilityButtons=[...document.querySelectorAll('[data-case-ability]')];
const caseMenu=document.querySelector('#ability-case-menu');
let menuOpener=null;
function closeCaseMenu(restoreFocus=false){caseMenu.hidden=true;abilityButtons.forEach(b=>b.setAttribute('aria-expanded','false'));if(restoreFocus)menuOpener?.focus()}
function syncCaseAbility(){
 const current=window.COMPANY_CASES.find(p=>p.id===location.hash.slice(1));
 abilityButtons.forEach(b=>{if(current?.abilities.includes(b.dataset.caseAbility))b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
 closeCaseMenu();
}
abilityButtons.forEach(button=>button.addEventListener('click',()=>{
 closeCaseMenu();
 const first=window.COMPANY_CASES.find(project=>project.abilities.includes(button.dataset.caseAbility));
 if(!first)return;
 if(location.hash==='#'+first.id){
  const frame=document.querySelector('#case-frame');
  if(frame?.contentWindow)frame.contentWindow.scrollTo({top:0,behavior:'instant'});
 }else location.hash=first.id;
}));
document.addEventListener('click',e=>{if(!e.target.closest('.case-ability-switcher'))closeCaseMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!caseMenu.hidden)closeCaseMenu(true)});
addEventListener('hashchange',syncCaseAbility);syncCaseAbility();
