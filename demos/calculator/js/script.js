// A two-operand calculator: operations are evaluated from left to right.
let current = '0', stored = null, operator = null, waiting = false, finished = false, expression = '';
let history = [];
const result = document.querySelector('#result');
const expressionEl = document.querySelector('#expression');
const symbols = {'+':'+','-':'−','*':'×','/':'÷'};
function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
history = load('gk-calculator-history', []);
if (!Array.isArray(history)) history = [];
function format(n) { return Number.isFinite(n) ? String(Number(n.toPrecision(12))) : 'Error'; }
function calculate(a,b,op) { switch(op) {case '+': return a+b; case '-': return a-b; case '*': return a*b; case '/': return b===0 ? NaN : a/b; default: return b;} }
function render() { result.textContent=current; expressionEl.textContent=expression; }
function reset() { current='0'; stored=null; operator=null; waiting=false; finished=false; expression=''; }
function record(a,op,b,value) { history.unshift({label:`${a} ${symbols[op]} ${b} = ${value}`,value}); history=history.slice(0,30); save('gk-calculator-history',history); renderHistory(); }
function handle(key) {
 if(key==='AC'){reset();render();return;}
 if(current==='Error') { if (/^\d$/.test(key)||key==='.') reset(); else return; }
 if(/^\d$/.test(key)||key==='.') {
  if(finished){reset();} if(waiting){current='0';waiting=false;}
  if(key==='.') { if(!current.includes('.') && !current.includes('e')) current+='.'; }
  else if(current.replace(/[^0-9]/g,'').length<12) current=current==='0'?key:current+key;
 } else if(key==='Backspace') { if(!waiting&&!finished) current=current.slice(0,-1); if(!current||current==='-')current='0'; }
 else if(key==='sign'||key==='%') { if(waiting){current='0';waiting=false;} if(finished){expression='';finished=false;} current=format(key==='sign'?-Number(current):Number(current)/100); }
 else if(Object.hasOwn(symbols,key)) {
  if(operator&&!waiting){const value=format(calculate(stored,Number(current),operator)); if(value==='Error'){reset();current=value;render();return;} record(stored,operator,current,value); current=value;}
  stored=Number(current);operator=key;waiting=true;finished=false;expression=`${current} ${symbols[key]}`;
 } else if(key==='='&&operator&&!waiting){const a=stored,b=Number(current),op=operator; expression=`${a} ${symbols[op]} ${b} =`;current=format(calculate(a,b,op)); if(current!=='Error')record(a,op,b,current);stored=null;operator=null;waiting=false;finished=true;}
 render();
}
function renderHistory(){const list=document.querySelector('#history-list');list.replaceChildren();if(!history.length){const li=document.createElement('li');li.textContent='No calculations yet.';list.append(li);return;}for(const entry of history){const li=document.createElement('li');const button=document.createElement('button');button.textContent=entry.label;button.addEventListener('click',()=>{reset();current=entry.value;finished=true;render();});li.append(button);list.append(li);}}
function setTheme(theme){document.documentElement.dataset.theme=theme;document.querySelector('#theme').textContent=theme==='dark'?'☀':'☾';save('gk-calculator-theme',theme);}
setTheme(load('gk-calculator-theme','dark')==='light'?'light':'dark');renderHistory();
document.querySelector('.keys').addEventListener('click',e=>{const button=e.target.closest('[data-key]');if(button)handle(button.dataset.key);});
document.querySelector('#theme').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
document.querySelector('#history-toggle').addEventListener('click',()=>{const panel=document.querySelector('#history');panel.hidden=!panel.hidden;document.querySelector('#history-toggle').setAttribute('aria-expanded',String(!panel.hidden));});
document.querySelector('#clear-history').addEventListener('click',()=>{history=[];save('gk-calculator-history',history);renderHistory();});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Enter'&&e.target.tagName==='BUTTON')return;const key=({Enter:'=',Escape:'AC',Delete:'AC'})[e.key]||e.key;if(/^[0-9.+*/%=-]$/.test(key)||key==='Backspace'||key==='AC'){e.preventDefault();handle(key);}});
