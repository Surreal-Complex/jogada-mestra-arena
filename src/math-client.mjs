import katex from 'katex';
// Render only math delimited by $, $$, \( ... \) or \[ ... \].
// All other input is inserted as text, never as HTML.
export function mathSegments(value){
 const text=String(value),out=[];let plain='',i=0;
 const flush=()=>{if(plain){out.push({text:plain,math:false});plain=''}};
 while(i<text.length){
  if(text.startsWith('\\$',i)){plain+='$';i+=2;continue}
  let open=text.startsWith('$$',i)?'$$':text.startsWith('\\[',i)?'\\[':text.startsWith('\\(',i)?'\\(':text[i]==='$'?'$':null;
  if(!open){plain+=text[i++];continue}
  const close=open==='\\['?'\\]':open==='\\('?'\\)':open;let end=i+open.length;
  while((end=text.indexOf(close,end))!==-1){let slashes=0;for(let j=end-1;j>=0&&text[j]==='\\';j--)slashes++;if(slashes%2===0)break;end+=close.length}
  if(end===-1){plain+=text[i++];continue}
  flush();out.push({text:text.slice(i+open.length,end),math:true,display:open==='$$'||open==='\\['});i=end+close.length;
 }
 flush();return out;
}
export function renderMathText(target,value){
 target.replaceChildren();let errors=0;
 for(const part of mathSegments(value)){
  if(!part.math){target.append(document.createTextNode(part.text));continue}
  const node=document.createElement(part.display?'div':'span');node.className=part.display?'math-block':'math-inline';
  try{katex.render(part.text,node,{output:'mathml',displayMode:part.display,throwOnError:true,trust:false,strict:'ignore',maxExpand:200,maxSize:10,macros:{}})}
  catch{errors++;node.classList.add('math-invalid');node.textContent=part.text;node.title='Fórmula incompleta ou comando não suportado. Revise o código LaTeX.'}
  target.append(node);
 }
 return errors;
}
export function mountMathNotebook(){
 const notebook=document.querySelector('.notebook');if(!notebook)return;
 const help=document.createElement('details');help.className='math-guide';
 help.innerHTML='<summary>Como escrever fórmulas em LaTeX</summary><p>Escreva texto normalmente. Use <code>$...$</code> ou <code>\\(...\\)</code> para fórmulas na frase; <code>$$...$$</code> ou <code>\\[...\\]</code> para destacar uma fórmula.</p><p>Exemplos: <code>$\\frac{a}{b}$</code>, <code>$2^{n}-1$</code>, <code>$n \\equiv 1 \\pmod{4}$</code> e <code>$$\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}$$</code>.</p><p>A prévia formata a escrita matemática; não calcula nem corrige o raciocínio. O código original é salvo, entregue ao professor e exportado. Use comandos matemáticos, sem preâmbulo ou documento completo do LaTeX.</p>';
 notebook.querySelector('h2').after(help);
 for(const [id,title] of [['reason','Raciocínio'],['strategy','Estratégias']]){
  const input=notebook.querySelector('#'+id);if(!input)continue;
  input.spellcheck=false;const controls=document.createElement('div');controls.className='math-tools';controls.setAttribute('role','group');controls.setAttribute('aria-label','Inserir fórmula em '+title);
  const samples=[['Fração',String.raw`$\frac{a}{b}$`],['Potência','$2^{n}$'],['Raiz',String.raw`$\sqrt{x}$`],['Congruência',String.raw`$n \equiv 1 \pmod{4}$`],['Somatório',String.raw`$$\sum_{k=1}^{n} k$$`]];
  const label=document.createElement('p');label.className='math-preview-label';label.textContent='Prévia — '+title;
  const preview=document.createElement('div');preview.className='math-preview';preview.id=id+'-preview';preview.setAttribute('aria-label','Prévia matemática de '+title);
  const status=document.createElement('p');status.className='math-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  let timer;const update=()=>{const errors=renderMathText(preview,input.value);if(!input.value)preview.textContent='Seu texto e suas fórmulas aparecerão aqui.';status.textContent=errors?'Há fórmula incompleta ou não suportada. Seu texto original continua preservado.':''};
  for(const [name,code] of samples){const button=document.createElement('button');button.type='button';button.textContent=name;button.addEventListener('click',()=>{input.focus();input.setRangeText(code,input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input',{bubbles:true}));clearTimeout(timer);update()});controls.append(button)}
  input.before(controls);input.after(label,preview,status);input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(update,200)});update();
 }
}
export function renderSubmittedMath(root){root?.querySelectorAll('[data-math-text]').forEach(node=>{const source=node.textContent;renderMathText(node,source)})}
