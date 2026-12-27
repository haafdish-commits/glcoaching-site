const copy=JSON.parse(document.querySelector('#page-copy').textContent);
let language=document.documentElement.lang==='sv'?'sv':'fi';
const pageFile=location.pathname.split('/').pop()||'index.html';
const pageRoot=language==='sv'?'../':'';
function localizedHref(file,next=language){return pageRoot+(next==='sv'?'sv/':'')+file;}
// Older shared ?lang= links still reach their static language page.
const legacyLanguage=new URLSearchParams(location.search).get('lang');
if(['fi','sv'].includes(legacyLanguage)&&legacyLanguage!==language&&location.protocol!=='file:'){const u=new URL(localizedHref(pageFile,legacyLanguage),location.href);new URLSearchParams(location.search).forEach((value,key)=>{if(key!=='lang')u.searchParams.set(key,value)});location.replace(u.href);}
const form=document.querySelector('#contact-details'),format=document.querySelector('#format'),age=document.querySelector('#age'),dialog=document.querySelector('#contact-dialog');
let sending=false;
function setLanguage(next){language=next;const i=language==='fi'?1:0;document.documentElement.lang=language;document.title=copy.title[i];document.querySelector('#description').content=copy.description[i];document.querySelectorAll('[data-copy]').forEach(el=>{if(copy[el.dataset.copy])el.textContent=copy[el.dataset.copy][i].replaceAll('&amp;','&')});document.querySelectorAll('[data-service-link]').forEach(a=>a.href=localizedHref(a.dataset.serviceLink));document.querySelectorAll('[data-course-link],[data-courses-link]').forEach(a=>a.href=localizedHref('kurssit.html'));document.querySelectorAll('[data-contact-link]').forEach(a=>a.href='#intresse');document.querySelector('.nav').setAttribute('aria-label',copy.navigation[i]);document.querySelector('.lang').setAttribute('aria-label',copy.languages[i]);}
// Language selectors are crawlable anchors, not script-only buttons.
if(form&&format&&age){
// Field errors in the page language (native bubbles follow the browser's language instead).
const requiredFields=[...form.querySelectorAll('[required]')];
const messageField=document.querySelector('#contact-message'),messageHint=document.querySelector('#message-hint');
// A field is described by its visible hint and its current error, if any.
function describe(field){const ids=[field===messageField&&messageHint&&!messageHint.hidden?'message-hint':'',field.getAttribute?.('aria-invalid')?field.id+'-error':''].filter(Boolean).join(' ');if(ids)field.setAttribute('aria-describedby',ids);else field.removeAttribute('aria-describedby');}
function checkField(field){const i=language==='fi'?1:0;const valid=field.validity.valid&&!(field.required&&!field.value.trim());let note=document.getElementById(field.id+'-error');
 if(valid){field.removeAttribute('aria-invalid');note?.remove();describe(field);return true;}
 if(!note){note=document.createElement('span');note.id=field.id+'-error';note.className='field-error';field.after(note);}
 note.textContent=copy[field.type==='email'&&field.value.trim()?'fieldEmail':'fieldRequired'][i];field.setAttribute('aria-invalid','true');describe(field);return false;}
requiredFields.forEach(field=>field.addEventListener('input',()=>{if(field.hasAttribute('aria-invalid'))checkField(field)}));
function ageVisibility(){
 const isMental=document.body.dataset.page==='nuoren-urheilijan-arki';
 const isGroup=['wellbeingGroupTraining','wellbeingTeamTraining'].includes(format.value);
 const outside=format.value==='outsideSport';
 if(messageHint){messageHint.hidden=!outside;describe(messageField);}
 const hide=outside||(isMental?isGroup:!['smallGroup','privateTraining','friendTraining','tailoredTraining'].includes(format.value));
 age.hidden=hide;age.disabled=hide;document.querySelector('label[for="age"]').hidden=hide;
 const group=document.querySelector('#group-name');if(group){group.hidden=!isGroup;group.disabled=!isGroup;document.querySelector('label[for="group-name"]').hidden=!isGroup;}
}
format.addEventListener('change',ageVisibility);
const defaults={'jalkapallovalmennus.html':'smallGroup','nuoren-urheilijan-arki.html':'wellbeingTraining','valmentajien-kehittaminen.html':'coachTraining','raataloity-valmennus.html':'tailoredTraining','kurssit.html':'smallGroup'};
const requested=new URLSearchParams(location.search).get('service')||document.body.dataset.defaultService||defaults[location.pathname.split('/').pop()];if([...format.options].some(o=>o.value===requested))format.value=requested;
document.querySelectorAll('[data-format]').forEach(a=>a.addEventListener('click',()=>{format.value=a.dataset.format;ageVisibility()}));
document.querySelector('#close-success').addEventListener('click',()=>dialog.close());
form.addEventListener('submit',async e=>{e.preventDefault();if(sending)return;const invalid=requiredFields.filter(field=>!checkField(field));if(invalid.length){invalid[0].focus();return;}const status=document.querySelector('#send-status'),button=form.querySelector('[type="submit"]');const t=k=>copy[k][language==='fi'?1:0];document.querySelector('#message-subject').value=(language==='fi'?'Yhteydenotto: ':'Kontakt: ')+format.selectedOptions[0].textContent;const payload=new FormData(form);payload.set('valmennusmuoto',format.selectedOptions[0].textContent);if(!age.disabled&&age.value){payload.set(age.tagName==='SELECT'?'ikaryhma':'ika',age.tagName==='SELECT'?age.selectedOptions[0].textContent:age.value);}else{payload.delete('ikaryhma');payload.delete('ika');}sending=true;button.disabled=true;button.textContent=t('sending');status.textContent=t('sending');form.setAttribute('aria-busy','true');try{const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:payload});if(!response.ok){status.textContent=t('sendError');return;}status.textContent='';form.reset();requiredFields.forEach(field=>{field.removeAttribute('aria-invalid');document.getElementById(field.id+'-error')?.remove()});if([...format.options].some(o=>o.value===requested))format.value=requested;ageVisibility();dialog.showModal();document.querySelector('#close-success').focus();}catch{status.textContent=t('sendUnconfirmed');}finally{sending=false;button.disabled=false;button.textContent=t('continueEmail');form.removeAttribute('aria-busy');}});
ageVisibility();
}
setLanguage(language);

const menuButton=document.querySelector('.menu-toggle'),mainNavigation=document.querySelector('#main-navigation');
function closeMenu(){menuButton.setAttribute('aria-expanded','false');mainNavigation.classList.remove('is-open');}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));mainNavigation.classList.toggle('is-open',open);});
mainNavigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){closeMenu();menuButton.focus();}});
// Close the open menu when tapping outside the header.
const header=document.querySelector('.top');
document.addEventListener('click',event=>{if(menuButton.getAttribute('aria-expanded')==='true'&&!header.contains(event.target))closeMenu();});
// Separate the sticky header from the content once the page has scrolled.
function markScrolled(){header?.classList?.toggle('is-scrolled',(globalThis.scrollY||0)>4);}
document.addEventListener('scroll',markScrolled,{passive:true});markScrolled();
