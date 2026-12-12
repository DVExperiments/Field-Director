/* Application-owned messages. Confirmations are asynchronous and default to cancel. */
const fdMessageQueue=[];let fdMessageOpen=false;
function fdAlert(message,field){fdEnqueue({kind:'notice',message:String(message),field});}
function fdConfirm(message){return new Promise(resolve=>fdEnqueue({kind:'confirm',message:String(message),resolve}));}
function fdPrompt(message){return new Promise(resolve=>fdEnqueue({kind:'prompt',message:String(message),resolve}));}
function fdEnqueue(item){fdMessageQueue.push(item);if(document.body)fdNextMessage();else document.addEventListener('DOMContentLoaded',fdNextMessage,{once:true});}
function fdNextMessage(){if(fdMessageOpen||!fdMessageQueue.length)return;fdMessageOpen=true;const item=fdMessageQueue.shift(),previous=document.activeElement;
 const dialog=document.createElement('dialog');dialog.className='fd-message';dialog.setAttribute('aria-labelledby','fd-message-title');dialog.setAttribute('aria-describedby','fd-message-text');
 const form=document.createElement('form');form.className='fd-message-form';form.noValidate=true;const kicker=document.createElement('small');kicker.className='fd-message-kicker';kicker.textContent='FIELD / DIRECTOR';
 const title=document.createElement('h2');title.id='fd-message-title';const success=/^(Caption copied\.|\d+ catalogue records imported\.)$/.test(item.message);const destructive=/^(Permanently delete|Delete|Remove|Clear|Replace)/i.test(item.message);title.textContent=item.kind==='prompt'?'New scene':item.kind==='confirm'?(destructive?'Confirm change':'Confirm action'):success?'Completed':'Notice';
 const text=document.createElement('p');text.id='fd-message-text';text.textContent=item.message;form.append(kicker,title,text);let input;
 if(item.kind==='prompt'){const label=document.createElement('label');label.textContent='Scene name';input=document.createElement('input');input.type='text';input.required=true;input.maxLength=200;input.placeholder='Enter scene name';label.append(input);form.append(label);}
 const actions=document.createElement('div');actions.className='fd-message-actions';let finished=false;
 function finish(value){if(finished)return;finished=true;dialog.close();dialog.remove();fdMessageOpen=false;const field=item.field&&document.getElementById(item.field);if(field)field.focus();else if(previous?.isConnected)previous.focus();item.resolve?.(value);queueMicrotask(fdNextMessage);}
 if(item.kind!=='notice'){const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.addEventListener('click',()=>finish(item.kind==='prompt'?null:false));actions.append(cancel);}
 const ok=document.createElement('button');ok.type='submit';ok.className='primary';ok.textContent=item.kind==='prompt'?'Add scene':item.kind==='notice'?'OK':destructive?'Confirm change':'Continue';actions.append(ok);form.append(actions);dialog.append(form);document.body.append(dialog);
 form.addEventListener('submit',e=>{e.preventDefault();if(input&&!input.value.trim()){text.textContent='Enter a scene name to continue.';input.focus();return;}finish(input?input.value.trim():true);});if(input)input.addEventListener('input',()=>input.setCustomValidity(''));
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish(item.kind==='prompt'?null:false);});dialog.showModal();(input||actions.firstElementChild).focus();
}
