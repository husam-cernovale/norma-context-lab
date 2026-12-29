import {prepare,verifyClaims} from './norma.mjs';
import {example} from './examples.mjs';
const $=id=>document.getElementById(id);
let result=null,blocks=[],pinned=new Set();
function parse(){return $('sources').value.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map((x,i)=>{let m=x.match(/^\[([^\]\n]+)\]\s*/);return {id:m?m[1]:'S'+(i+1),text:m?x.slice(m[0].length):x}})}
function sample(){ $('question').value=example.question;$('protected').value=example.protectedText;$('budget').value=example.budget;$('sources').value=example.blocks.map(b=>'['+b.id+'] '+b.text).join('\n\n');$('claimText').value=JSON.stringify([{text:'Damaged-order reports are due within 48 hours.',source_id:'P01',quote:'A damaged order must be reported within 48 hours of delivery.'}],null,2);pinned.clear();run()}
function node(tag,txt,cls){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e}
function invalidate(){result=null;$('status').textContent='Input changed. Analyze again before using the output.';$('status').className='status notice';$('approve').checked=false;$('approve').disabled=true;$('copy').disabled=true;$('export').disabled=true;$('check').disabled=true;$('claimResults').replaceChildren();$('output').textContent='Analyze to rebuild the prepared context.';for(let id of ['before','after','saving','retained'])$(id).textContent='—';$('rows').replaceChildren()}
function run(){
 try{
  blocks=parse();pinned=new Set([...pinned].filter(id=>blocks.some(b=>b.id===id)));
  result=prepare({question:$('question').value,protectedText:$('protected').value,blocks,budget:Number($('budget').value),pinned:[...pinned]});
  $('error').textContent='';$('before').textContent=result.fullTokens.toLocaleString();$('after').textContent=result.compactTokens.toLocaleString();$('saving').textContent=result.fraction.toFixed(1)+'%';$('retained').textContent=result.rows.filter(x=>x.selected).length+' / '+result.rows.length;
  $('status').textContent=result.reason;$('status').className='status '+(result.mode==='review'?'notice':'');
  $('review').textContent=result.mode==='candidate'?'Check every omitted source: lexical relevance can miss synonyms, exceptions and cross-reference dependencies.':'No evidence is omitted. Review the question and constraints.';
  $('approve').checked=false;$('approve').disabled=false;$('copy').disabled=true;$('export').disabled=true;$('check').disabled=false;
  $('output').textContent=result.prompt;$('claimResults').replaceChildren();
  const rows=$('rows');rows.replaceChildren();
  for(const r of result.rows){const d=node('section',undefined,'row');const line=node('div',undefined,'rowtop');
   const a=node('span',r.id,'sourceid');const badge=node('span',r.selected?'RETAINED':'OMITTED',r.selected?'pill retained':'pill');line.append(a,badge);
   const pin=node('label',undefined,'pin');const box=document.createElement('input');box.type='checkbox';box.checked=pinned.has(r.id);box.addEventListener('change',()=>{if(box.checked)pinned.add(r.id);else pinned.delete(r.id);run()});pin.append(box,document.createTextNode(' Keep'));line.append(pin);d.append(line,node('p',r.text),node('small',r.reason));rows.append(d)}
 }catch(e){invalidate();$('error').textContent=e.message}
}
$('analyze').onclick=run;$('sample').onclick=sample;
for(let id of ['question','protected','budget','sources'])$(id).addEventListener('input',invalidate);
$('approve').onchange=()=>{$('copy').disabled=!$('approve').checked||!result;$('export').disabled=$('copy').disabled}
$('copy').onclick=async()=>{if(!result||!$('approve').checked)return;try{await navigator.clipboard.writeText(result.prompt);$('status').textContent='Prepared prompt copied.'}catch{const r=document.createRange();r.selectNodeContents($('output'));getSelection().removeAllRanges();getSelection().addRange(r);$('status').textContent='Clipboard unavailable. Selected the prompt for manual copy.'}}
$('export').onclick=()=>{if(!result||!$('approve').checked)return;const a=node('a');let url=URL.createObjectURL(new Blob([result.prompt],{type:'application/json'}));a.href=url;a.download='norma-prepared-context.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('check').onclick=()=>{try{if(!result)throw Error('Analyze first.');let claims=JSON.parse($('claimText').value);let items=verifyClaims(claims,result);let d=$('claimResults');d.replaceChildren();for(let x of items)d.append(node('p',(x.ok?'✓ ':'× ')+'Claim '+x.index+' · '+x.reason,x.ok?'pass':'fail'));if(!items.length)d.append(node('p','No claims supplied.'));}catch(e){$('claimResults').textContent=e.message}}
sample()
