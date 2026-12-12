/* v40: shared accessibility enhancement for legacy dynamically rendered screens. */
const fdA11yNames={projectNewName:'Project name',clName:'Session name',clLocation:'Location',clCamera:'Camera',clLens:'Lens',member:'Member name or clip reference',clip:'Clip reference',take:'Take notes'};
let fdA11ySeq=0,fdA11yRoute=typeof fdRouteKey==='function'?fdRouteKey():'';
function fdAccessibleName(el){return el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.labels?.length;}
function fdEnhanceAccessibility(root=document){
 for(const el of root.querySelectorAll('input:not([type=hidden]),select,textarea,progress')){
  if(fdAccessibleName(el))continue;
  const prev=el.previousElementSibling;
  if(prev?.tagName==='LABEL'&&!prev.htmlFor&&!prev.querySelector('input,select,textarea')){if(!el.id)el.id='fd-control-'+(++fdA11ySeq);prev.htmlFor=el.id;continue;}
  const name=fdA11yNames[el.id]||el.getAttribute('placeholder')||el.getAttribute('title')||(el.tagName==='PROGRESS'?'Completion progress':'');
  if(name)el.setAttribute('aria-label',name);
 }
 for(const el of root.querySelectorAll('button')){if(!el.textContent.trim()&&!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')&&el.title)el.setAttribute('aria-label',el.title);for(const svg of el.querySelectorAll('svg'))svg.setAttribute('aria-hidden','true');}
 for(const d of root.querySelectorAll('dialog:not([aria-label]):not([aria-labelledby])')){let h=d.querySelector('h1,h2,h3');if(h){if(!h.id)h.id='fd-dialog-title-'+(++fdA11ySeq);d.setAttribute('aria-labelledby',h.id);}}
}
function fdFocusPage(){const h=document.querySelector('#app h1')||document.getElementById('app');h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}
const fdA11yRender=render;render=function(){const active=document.activeElement,oldId=active?.id,oldNav=active?.getAttribute('data-fd-nav');fdA11yRender();fdEnhanceAccessibility();let next=fdRouteKey();if(next!==fdA11yRoute){fdA11yRoute=next;if(!document.querySelector('dialog[open]'))fdFocusPage();}else if(active&&!active.isConnected&&!document.querySelector('dialog[open]')){let replacement=oldId&&document.getElementById(oldId);if(!replacement&&oldNav)replacement=[...document.querySelectorAll('[data-fd-nav]')].find(b=>b.dataset.fdNav===oldNav);if(replacement)replacement.focus({preventScroll:true});}};
const fdA11yObserver=new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length))fdEnhanceAccessibility();});fdA11yObserver.observe(document.body,{childList:true,subtree:true});fdEnhanceAccessibility();
document.getElementById('fdSkip').addEventListener('click',e=>{e.preventDefault();fdFocusPage();document.getElementById('app').scrollIntoView({block:'start'});});
