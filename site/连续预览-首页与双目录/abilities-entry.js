const portfolio=window.ABILITY_PORTFOLIO;
const params=new URLSearchParams(location.search);
const requested=params.get('ability');
const skill=portfolio.skills.find(s=>s.id===requested)||portfolio.skills[0];
window.COMPANY_CASES=portfolio.projects.filter(p=>p.abilities.includes(skill.id));
window.COMPANY_TITLE=skill.name+' · Joye’s portfolio';
const nextSkill=portfolio.skills[portfolio.skills.indexOf(skill)+1];
const nextCase=nextSkill&&portfolio.projects.find(p=>p.abilities.includes(nextSkill.id));
window.COMPANY_NEXT_ENTRY=nextCase?'abilities.html?ability='+nextSkill.id+'#'+nextCase.id:null;
const previousSkill=portfolio.skills[portfolio.skills.indexOf(skill)-1];
const previousCase=previousSkill&&portfolio.projects.filter(p=>p.abilities.includes(previousSkill.id)).at(-1);
window.COMPANY_PREVIOUS_ENTRY=previousCase?'abilities.html?ability='+previousSkill.id+'&edge=end#'+previousCase.id:null;
window.COMPANY_START_AT_END=params.get('edge')==='end';
document.body.dataset.ability=skill.id;
const topNav=document.querySelector('.ability-navigation');
for(const item of portfolio.skills){
 const first=portfolio.projects.find(p=>p.abilities.includes(item.id));
 const a=document.createElement('a');a.href='abilities.html?ability='+item.id+'#'+first.id;a.textContent=item.name;a.dataset.abilityLink=item.id;
 if(item.id===skill.id)a.setAttribute('aria-current','page');
 topNav.append(a);
}
const rail=document.querySelector('.rail');
window.COMPANY_CASES.forEach((item,index)=>{const a=document.createElement('a');a.href='#'+item.id;a.dataset.case=item.id;a.textContent=String(index+1).padStart(2,'0');a.title=item.company+' · '+item.name;a.setAttribute('aria-label',a.title);rail.append(a)});
const selected=window.COMPANY_CASES.find(p=>location.hash==='#'+p.id);
if(!selected||window.COMPANY_START_AT_END)history.replaceState(null,'',location.pathname+'?ability='+skill.id+'#'+(selected||window.COMPANY_CASES[0]).id);
// A deliberate chapter divider gives the next capability a clear introduction.
window.ON_CAPABILITY_END=onBack=>{
 if(!nextSkill||!nextCase)return;
 const colors={brand:'#ff79cb',marketing:'#2fd2c3',content:'#62c8ff',account:'#ead66a',creator:'#ff9b7a'};
 const section=document.createElement('section');section.className='capability-transition';section.style.setProperty('--chapter-color',colors[nextSkill.id]);section.setAttribute('aria-labelledby','next-capability-title');
 const ordinal=document.createElement('p');ordinal.className='chapter-number';ordinal.textContent='下一项能力 · '+String(portfolio.skills.indexOf(nextSkill)+1).padStart(2,'0')+' / 05';
 const en=document.createElement('p');en.className='chapter-english';en.textContent=nextSkill.en;
 const heading=document.createElement('h1');heading.id='next-capability-title';heading.textContent=nextSkill.name;
 const count=document.createElement('p');count.className='chapter-count';count.textContent=skill.name+'已结束，接下来是'+nextSkill.name+'的 '+portfolio.projects.filter(p=>p.abilities.includes(nextSkill.id)).length+' 个项目';
 const link=document.createElement('a');link.href=window.COMPANY_NEXT_ENTRY;link.className='chapter-continue';link.textContent='向下继续 ↓';
 section.append(ordinal,en,heading,count,link);section.tabIndex=-1;document.body.append(section);section.focus({preventScroll:true});
 const entered=performance.now();let lastWheel=entered,touchY=null,wheelAmount=0,gestureArmed=false;
 const clean=()=>{document.removeEventListener('wheel',wheel);document.removeEventListener('keydown',key);document.removeEventListener('touchstart',touchStart);document.removeEventListener('touchmove',touchMove);removeEventListener('hashchange',back);section.remove()};
 const forward=()=>{clean();location.href=window.COMPANY_NEXT_ENTRY};
 const back=()=>{clean();onBack();document.querySelector('#case-frame')?.focus({preventScroll:true})};
 const wheel=e=>{const now=performance.now(),fresh=now-lastWheel>180;lastWheel=now;e.preventDefault();if(now-entered<80)return;if(fresh){gestureArmed=true;wheelAmount=0}if(!gestureArmed)return;wheelAmount+=e.deltaY;if(wheelAmount>0)forward();else if(wheelAmount<0)back()};
 const key=e=>{if(['ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();if(performance.now()-entered>500)forward()}else if(['Escape','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();back()}};
 const touchStart=e=>{touchY=e.touches[0]?.clientY};
 const touchMove=e=>{if(touchY==null||!e.touches[0])return;const delta=touchY-e.touches[0].clientY;if(Math.abs(delta)>70&&performance.now()-entered>500){e.preventDefault();delta>0?forward():back()}};
 document.addEventListener('wheel',wheel,{passive:false});document.addEventListener('keydown',key);document.addEventListener('touchstart',touchStart,{passive:true});document.addEventListener('touchmove',touchMove,{passive:false});addEventListener('hashchange',back,{once:true});
 link.addEventListener('click',e=>{e.preventDefault();forward()});
};
