/* Pé de Python. Desenvolvido por Giovanna Pellegrini Penteado Braga */
{
/* um .zip feito na hora, para o kit */
const enc=new TextEncoder;
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[n]=c}return b=>{let c=-1;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^c>>>8;return~c>>>0}})();
function zip(arqs){const P=[],C=[];let at=0;for(const[nome,cont]of arqs){const n=enc.encode(nome),d=typeof cont==='string'?enc.encode(cont):cont,crc=CRC(d),h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(12,33,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,2048,true);c.setUint16(14,33,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,n.length,true);c.setUint32(42,at,true);P.push(new Uint8Array(h.buffer),n,d);C.push(new Uint8Array(c.buffer),n);at+=30+n.length+d.length}
 const f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,arqs.length,true);f.setUint16(10,arqs.length,true);f.setUint32(12,C.reduce((a,x)=>a+x.length,0),true);f.setUint32(16,at,true);const T=[...P,...C,new Uint8Array(f.buffer)],out=new Uint8Array(T.reduce((a,x)=>a+x.length,0));let o=0;for(const x of T){out.set(x,o);o+=x.length}return out}
const $=s=>document.querySelector(s),espera=ms=>new Promise(r=>setTimeout(r,ms)),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FIXO=new Set(['style','list','form']);
const E=(t,q,...f)=>{const e=document.createElement(t);for(const k in q||{}){const v=q[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&!FIXO.has(k))e[k]=v;else e.setAttribute(k,v===true?'':v)}e.append(...f.flat(3).filter(x=>x!=null&&x!==false));return e};
/* desenha() só recebe figuras prontas de arte.js. O que a pessoa digita entra na página com textContent. */
const NS='http://www.w3.org/2000/svg',desenha=(no,h)=>{no.innerHTML=h;return no};
const svg=(h,v='-32 -32 64 64')=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',v);s.setAttribute('aria-hidden','true');return desenha(s,h)};
const mem={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let tA=0;function avisa(t,acao,f){const a=$('#aviso');clearTimeout(tA);a.replaceChildren(E('span',{textContent:t}),...(acao?[E('button',{type:'button',textContent:acao,onclick(){a.classList.remove('on');f()}})]:[]));const q=$('#barra').parentNode.getBoundingClientRect(),h=q.height?Math.max(0,innerHeight-q.top):0;a.style.bottom=(h>innerHeight*.6?0:h)+14+'px';a.onclick=()=>a.classList.remove('on');a.classList.add('on');tA=setTimeout(()=>a.classList.remove('on'),acao?7000:3000)}
async function baixar(nome,dados){const a=E('a',{href:URL.createObjectURL(new Blob([dados])),download:nome});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
async function copiar(t,ok){try{await navigator.clipboard.writeText(t);avisa(ok)}catch{const a=E('textarea',{value:t,style:'position:fixed;opacity:0'});document.body.append(a);a.select();let f=false;try{f=document.execCommand('copy')}catch{}a.remove();avisa(f?ok:'Não consegui copiar neste navegador.')}}
/* os sons são feitos na hora, com notas curtas */
let ctxS=null;
function som(t){
 if(!S.som||corrida?.instante)return;
 try{
  ctxS??=new(window.AudioContext||window.webkitAudioContext);if(ctxS.state==='suspended')ctxS.resume();const c=ctxS,a=c.currentTime+.01;
  const nota=(f,d=0,l=.18,v=.13,o='triangle')=>{const n=c.createOscillator(),g=c.createGain();n.type=o;n.frequency.value=f;g.gain.setValueAtTime(0,a+d);g.gain.linearRampToValueAtTime(v,a+d+.008);g.gain.exponentialRampToValueAtTime(.0008,a+d+l);n.connect(g).connect(c.destination);n.start(a+d);n.stop(a+d+l+.02);return n};
  const sopro=(l,f,v,d=0)=>{const b=c.createBuffer(1,c.sampleRate*l,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const n=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();n.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;n.connect(q).connect(g).connect(c.destination);n.start(a+d)};
  ({passo:()=>nota(190,0,.06,.05,'sine'),planta:()=>{nota(160,0,.12,.16,'sine').frequency.exponentialRampToValueAtTime(90,a+.1);nota(520,.12,.1,.06)},agua:()=>{sopro(.42,2600,.09);[880,1100,990].forEach((f,i)=>nota(f,.05+i*.1,.09,.03,'sine'))},noite:()=>[587,494,392].forEach((f,i)=>nota(f,i*.17,.5,.07,'sine')),colhe:()=>[523,659,784].forEach((f,i)=>nota(f,i*.07,.2,.1)),pop:()=>{nota(420,0,.09,.12,'sine').frequency.exponentialRampToValueAtTime(760,a+.07)},madeira:()=>{nota(240,0,.07,.15,'square');nota(180,.11,.09,.13,'square')},moeda:()=>[988,1319].forEach((f,i)=>nota(f,i*.08,.28,.08)),fogo:()=>{for(let i=0;i<9;i++)sopro(.05,900+Math.random()*1400,.2,i*.09+Math.random()*.05)},galo:()=>[392,523,659,784,1047].forEach((f,i)=>nota(f,i*.11,.6,.09)),festa:()=>[392,494,587,784,587,784,988].forEach((f,i)=>nota(f,i*.115,.42,.1)),ops:()=>{nota(294,0,.16,.1);nota(233,.13,.24,.1)},toque:()=>nota(660,0,.05,.05,'sine'),miau:()=>{const n=nota(620,0,.34,.1,'sawtooth');n.frequency.linearRampToValueAtTime(880,a+.12);n.frequency.linearRampToValueAtTime(480,a+.33)}})[t]?.()
 }catch{}
}
/* ================= O PYTHON DA FAZENDA =================
   Um Python pequeno, feito para quem está começando: roda aqui
   mesmo, sem internet, e dá as mesmas respostas e os mesmos erros
   do Python de verdade. Cada yield é uma pausa: é assim que a Leia
   aparece trabalhando linha por linha. */
const Py=(()=>{

/* ---------- erros: a mensagem original e uma explicação em português ---------- */
class Erro extends Error{
 constructor(tipo,msg='',dica='',linha=0){super(msg);Object.assign(this,{tipo,msg,dica,linha})}
}
const falha=(tipo,msg,dica)=>{throw new Erro(tipo,msg,dica)};
const foraDoTreino=x=>falha('Treino','',`${x} existe no Python de verdade, mas não funciona aqui na fazenda.`);

/* ---------- 1. separar o script em pedacinhos ---------- */
const RESERVADAS=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const SINAIS='**= //= >>= <<= ... ** // == != <= >= -> += -= *= /= %= &= |= ^= := << >> + - * / % & | ^ ~ < > = ( ) [ ] { } , : . ; @'.split(' ');
const FECHA={')':'(',']':'[','}':'{'},ESCAPE={n:'\n',t:'\t',r:'\r','\\':'\\',"'":"'",'"':'"',0:'\0'};

function fichas(fonte,l0){
 const s=fonte.replace(/\r\n?/g,'\n').replace(/\u00a0/g,' ')+'\n',F=[],abertos=[],niveis=[0];
 let i=0,l=l0||1,inicio=!l0;
 const erro=(msg,dica,linha=l,tipo='SyntaxError')=>{throw new Erro(tipo,msg,dica,linha)};
 const poe=(t,v,x)=>F.push({t,v,l,...x});

 function lerTexto(pre,asp){
  const cru=/r/i.test(pre),ef=/f/i.test(pre),li=l,P=[];let t='';
  i+=pre.length+asp.length;
  for(;;){
   const c=s[i];
   if(c===undefined||c==='\n'&&asp.length===1)erro(asp.length===3?`unterminated triple-quoted string literal (detected at line ${l-1})`:`unterminated string literal (detected at line ${li})`,'Faltou fechar as aspas.',li);
   if(s.startsWith(asp,i)){i+=asp.length;break}
   if(c==='\\'&&!cru){
    const d=s[i+1];
    if(d==='\n'){i+=2;l++;continue}
    if(d in ESCAPE){t+=ESCAPE[d];i+=2;continue}
    const h=/^\\(?:x([\da-fA-F]{2})|u([\da-fA-F]{4})|U([\da-fA-F]{8}))/.exec(s.slice(i,i+10));
    if(h){t+=String.fromCodePoint(parseInt(h[1]||h[2]||h[3],16));i+=h[0].length;continue}
    if('xuUN'.includes(d))erro(`(unicode error) 'unicodeescape' codec can't decode bytes in position ${t.length}-${t.length+1}: truncated \\UXXXXXXXX escape`,'Caminho do Windows precisa de um r antes das aspas: r"C:\\Users\\...". Assim a barra não vira código.',li);
    t+=c;i++;continue
   }
   if(ef&&(c==='{'||c==='}')){
    if(s[i+1]===c){t+=c;i+=2;continue}
    if(c==='}')erro("f-string: single '}' is not allowed",'Tem uma chave } sobrando no f"...".');
    let j=i+1,p=0;
    for(;;j++){
     const d=s[j];
     if(d===undefined||d==='\n'&&asp.length===1){j=-1;break}
     if(d==='"'||d==="'"){
      const a=s.startsWith(d.repeat(3),j)?d.repeat(3):d;let k=j+a.length;
      while(k<s.length&&!s.startsWith(a,k)&&!(a.length===1&&s[k]==='\n'))k+=s[k]==='\\'?2:1;
      if(!s.startsWith(a,k)){j=-1;break}
      j=k+a.length-1;continue
     }
     if('([{'.includes(d))p++;
     else if(!p&&(d==='}'||d===':'||d==='!'&&s[j+1]!=='='))break;
     else if(')]}'.includes(d))p--;
    }
    if(j<0)erro("f-string: expecting '}'",'Faltou fechar a chave } no f"...".',li);
    const x=s.slice(i+1,j);let conv='',spec='';
    if(!x.trim())erro("f-string: valid expression required before '}'",'As chaves do f"..." estão vazias. Coloque uma variável dentro.');
    if(s[j]==='!'){conv=s[j+1];j+=2}
    if(s[j]===':'){const a=++j;while(s[j]!=='}'&&s[j]!=='\n'&&j<s.length)j++;spec=s.slice(a,j)}
    if(s[j]!=='}')erro("f-string: expecting '}'",'Faltou fechar a chave } no f"...".',li);
    P.push(t,{x,conv,spec,l});t='';i=j+1;continue
   }
   if(c==='\n')l++;
   t+=c;i++;
  }
  P.push(t);F.push({t:'txt',v:ef?null:t,partes:ef?P:null,l:li});
 }

 try{
  while(i<s.length){
   if(inicio&&!abertos.length){
    let c=0,j=i;
    while(s[j]===' '||s[j]==='\t'){c+=s[j]==='\t'?8-c%8:1;j++}
    if(s[j]==='#')while(s[j]!=='\n')j++;
    if(s[j]==='\n'){i=j+1;l++;continue}
    i=j;inicio=false;
    if(c>niveis.at(-1)){niveis.push(c);poe('entra')}
    while(c<niveis.at(-1)){niveis.pop();poe('sai')}
    if(c!==niveis.at(-1))erro('unindent does not match any outer indentation level','O começo desta linha não combina com as de cima. Use sempre 4 espaços.',l,'IndentationError');
   }
   const c=s[i];
   if(c==='\n'){if(!abertos.length&&!l0){poe('nl');inicio=true}i++;l++;continue}
   if(c===' '||c==='\t'){i++;continue}
   if(c==='#'){while(s[i]!=='\n')i++;continue}
   if(c==='\\'&&s[i+1]==='\n'){i+=2;l++;continue}
   let m=/^([rRbBuUfF]{0,2})("""|'''|"|')/.exec(s.slice(i,i+5));
   if(m){lerTexto(m[1],m[2]);continue}
   if(/\d/.test(c)||c==='.'&&/\d/.test(s[i+1])){
    m=/^(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?/.exec(s.slice(i,i+60))[0];
    if(/[\p{L}_]/u.test(s[i+m.length]))erro('invalid decimal literal','Nome de variável não pode começar com número.');
    if(/^0\d/.test(m)&&!/[.eE]/.test(m))erro('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers','Número não começa com zero. Se é um código, coloque entre aspas.');
    const n=+m.replace(/_/g,'');poe('num',/[.eE]/.test(m)?new Dec(n):n);i+=m.length;continue
   }
   m=/^[\p{L}_][\p{L}\p{M}\p{N}_]*/u.exec(s.slice(i,i+120));
   if(m){poe(RESERVADAS.has(m[0])?'pal':'nome',m[0]);i+=m[0].length;continue}
   const o=SINAIS.find(x=>s.startsWith(x,i));
   if(!o){
    const u=String.fromCodePoint(s.codePointAt(i));
    if(u.codePointAt(0)<128)erro('invalid syntax',`O Python não usa o sinal ${u} aqui.`);
    erro(`invalid character '${u}' (U+${u.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')})`,/[“”‘’´]/.test(u)?'Essas aspas são curvas. No código, use as aspas retas: "':`O sinal ${u} não existe no Python.`);
   }
   if('([{'.includes(o))abertos.push({c:o,l});
   else if(FECHA[o]){
    const a=abertos.pop();
    if(!a)erro(`unmatched '${o}'`,`Tem um ${o} sobrando nesta linha.`);
    if(a.c!==FECHA[o])erro(`closing parenthesis '${o}' does not match opening parenthesis '${a.c}'${a.l!==l?` on line ${a.l}`:''}`,`Abriu com ${a.c} e fechou com ${o}. Eles precisam ser um par.`);
   }
   poe('op',o);i+=o.length;
  }
  if(abertos.length){const a=abertos.at(-1);F.aberto=new Erro('SyntaxError',`'${a.c}' was never closed`,`O ${a.c} desta linha não foi fechado.`,a.l)}
  while(niveis.length>1){niveis.pop();poe('sai')}
  poe('fim');
 }catch(e){if(!(e instanceof Erro))throw e;F.push({t:'erro',e,l:e.linha})}
 return F
}

/* ---------- 2. entender as frases do script ---------- */
const TRADUZ={se:'if','senão':'else',senao:'else','senãose':'elif',enquanto:'while',para:'for',repita:'for',defina:'def','função':'def',funcao:'def',retorne:'return',importe:'import',pare:'break',continue:'continue','não':'not',nao:'not',e:'and',ou:'or'};
const BLOCO={for:"'for' statement",while:"'while' statement",if:"'if' statement",elif:"'elif' statement",else:"'else' statement",try:"'try' statement",except:"'except' statement",finally:"'finally' statement",with:"'with' statement",def:'function definition'};
const FORCA=[['|'],['^'],['&'],['<<','>>'],['+','-'],['*','/','//','%','@']];

function analisa(fonte,l0){
 const F=fichas(fonte,l0);let p=0,naChave=false;
 const at=()=>{const f=F[p];if(f.t==='erro')throw f.e;return f};
 const e=v=>{const f=at();return(f.t==='op'||f.t==='pal')&&f.v===v};
 const come=v=>e(v)?F[p++]:null;
 const erro=(msg='invalid syntax',dica='O Python não entendeu esta linha. Confira as aspas, os parênteses e o dois-pontos.',l=F[p].l,tipo='SyntaxError')=>{
  if(F.aberto&&F.aberto.linha<=l)throw F.aberto;
  throw new Erro(tipo,msg,dica,l)
 };
 const exige=(v,msg,dica)=>come(v)||erro(msg,dica);
 const nomeAqui=dica=>at().t==='nome'?F[p++].v:erro('invalid syntax',dica||'Aqui precisa de um nome.');
 const pontos=()=>{let n=nomeAqui();while(come('.'))n+='.'+nomeAqui();return n};
 const TROCA='Um = guarda um valor. Para comparar, use ==.';

 function corpo(q,l){
  if(!come(':')){
   if(e('='))erro("invalid syntax. Maybe you meant '==' or ':=' instead of '='?",TROCA);
   if(q==='else'||q==='try'||q==='finally')erro("expected ':'",at().t==='nl'?`Faltou o dois-pontos (:) depois do ${q}.`:q==='else'?'O else não faz pergunta: ele é só else: e cuida do resto.':`Depois do ${q} vem só o dois-pontos.`);
   if(at().t==='nl')erro("expected ':'",`Faltou o dois-pontos (:) no fim da linha do ${q}.`);
   erro('invalid syntax',undefined);
  }
  if(at().t!=='nl')return simples();
  p++;
  if(at().t!=='entra')erro(`expected an indented block after ${BLOCO[q]} on line ${l}`,`O que fica dentro do ${q} precisa começar 4 espaços para a direita.`,at().l,'IndentationError');
  p++;const L=[];
  while(at().t!=='sai'&&at().t!=='fim')L.push(...instrucao());
  if(at().t==='sai')p++;
  return L
 }
 function se(q,l){
  const t=teste(),c=corpo(q,l),f=at();
  if(e('elif')){p++;return{k:'if',t,c,s:[se('elif',f.l)],l}}
  return{k:'if',t,c,s:e('else')?(p++,corpo('else',f.l)):[],l}
 }
 function alvos(){ // o que vem entre o for e o in
  const um=()=>{if(come('(')){const x=alvos();exige(')');return x}const f=at(),COMO='Depois do for vem um nome e a palavra in: for vez in range(6):';if(f.t==='txt'||f.t==='num')erro('cannot assign to literal',COMO);const v=nomeAqui(COMO);if(e('('))erro('cannot assign to function call',COMO);return{k:'nome',v,l:f.l}};
  const L=[um()];let v=false;
  while(come(',')){v=true;if(e('in')||e(')'))break;L.push(um())}
  return v?{k:'tupla',v:L}:L[0]
 }
 function instrucao(){
  const f=at(),l=f.l;
  if(f.t==='entra')erro('unexpected indent','Esta linha está mais para a direita do que deveria.',l,'IndentationError');
  if(f.t==='pal')switch(f.v){
   case'if':p++;return[se('if',l)];
   case'for':{
    p++;const alvo=alvos();exige('in','invalid syntax','O for precisa do in: for vez in range(6):');
    const it=testes(),c=corpo('for',l);
    return[{k:'for',alvo,it,c,s:e('else')?(p++,corpo('else',l)):[],l}]
   }
   case'while':{p++;const t=teste(),c=corpo('while',l);return[{k:'while',t,c,s:e('else')?(p++,corpo('else',l)):[],l}]}
   case'try':{
    p++;const c=corpo('try',l),ex=[];
    while(e('except')){const le=F[p++].l;let tipo=null,como='';if(!e(':')&&at().t!=='nl'){tipo=testes();if(come('as'))como=nomeAqui()}ex.push({tipo,como,c:corpo('except',le),l:le})}
    const s=e('else')?(p++,corpo('else',l)):[],f=e('finally')?(p++,corpo('finally',l)):null;
    if(!ex.length&&!f)erro("expected 'except' or 'finally' block",'Todo try precisa de um except embaixo, na mesma direção.');
    return[{k:'try',c,ex,s,f,l}]
   }
   case'with':{p++;const v=teste(),como=come('as')?nomeAqui():'';return[{k:'with',v,como,c:corpo('with',l),l}]}
   case'def':{
    p++;const nome=nomeAqui('Depois do def vem o nome da função.');exige('(',"expected '('",'Depois do nome da função vêm os parênteses.');
    const pars=[];
    while(!e(')')){const n=nomeAqui();if(come(':'))teste();pars.push({n,d:come('=')?teste():null});if(!come(','))break}
    exige(')');if(come('->'))teste();
    return[{k:'def',nome,pars,c:corpo('def',l),l}]
   }
   case'class':case'async':case'yield':case'await':throw new Erro('Treino','',`${f.v} existe no Python de verdade, mas não funciona aqui na fazenda.`,l);
   case'else':case'elif':case'except':case'finally':erro('invalid syntax',`Este ${f.v} está solto. Ele precisa ficar embaixo do ${f.v==='else'||f.v==='elif'?'if':'try'}, na mesma direção.`);
  }
  return simples()
 }
 function simples(){
  const L=[pequena()];
  while(come(';')){if(at().t==='nl')break;L.push(pequena())}
  if(at().t==='nl')p++;
  else if(at().t!=='fim'){
   const u=L.at(-1);
   if(u.k==='expr'&&u.v.k==='nome'&&u.v.v==='print')erro("Missing parentheses in call to 'print'. Did you mean print(...)?",'O print precisa de parênteses: print("oi")');
   if(u.k==='expr'&&u.v.k==='nome'&&TRADUZ[u.v.v])erro('invalid syntax',`O Python fala inglês: ${u.v.v} é ${TRADUZ[u.v.v]}.`);
   if(at().t==='nome'&&TRADUZ[at().v])erro('invalid syntax',`O Python fala inglês: ${at().v} é ${TRADUZ[at().v]}.`);
   if(u.k==='expr'&&u.v.k==='nome'&&at().t==='nome')erro('invalid syntax','Duas palavras soltas. Se é um texto, ele precisa ficar entre aspas.');
   erro();
  }
  return L
 }
 function alvoOk(x){
  if(x.k==='nome'||x.k==='at'||x.k==='idx')return;
  if(x.k==='tupla'||x.k==='lista')return x.v.forEach(alvoOk);
  erro(`cannot assign to ${x.k==='chama'?'function call':x.k==='num'||x.k==='txt'?'literal':x.k==='const'?String(x.v===null?'None':x.v?'True':'False'):'expression'} here. Maybe you meant '==' instead of '='?`,'Do lado esquerdo do = vai o nome da variável.');
 }
 function pequena(){
  const f=at(),l=f.l;
  if(f.t==='pal')switch(f.v){
   case'import':{p++;const L=[];do{const n=pontos();L.push({n,como:come('as')?nomeAqui('Depois do as vem o apelido: import random as sorteio'):''})}while(come(','));return{k:'import',L,l}}
   case'from':{
    p++;const mod=pontos();exige('import','invalid syntax','Depois do from vem o import: from fazenda import *');
    if(come('*'))return{k:'from',mod,L:null,l};
    const par=come('('),L=[];
    do{if(par&&e(')'))break;const n=nomeAqui();L.push({n,como:come('as')?nomeAqui():''})}while(come(','));
    if(par)exige(')');return{k:'from',mod,L,l}
   }
   case'pass':case'break':case'continue':p++;return{k:f.v,l};
   case'return':p++;return{k:'return',v:fimExpr()?null:testes(),l};
   case'raise':p++;return{k:'raise',v:fimExpr()?null:teste(),l};
   case'del':p++;return{k:'del',v:testes(),l};
   case'global':case'nonlocal':{p++;const L=[nomeAqui()];while(come(','))L.push(nomeAqui());return{k:'global',L,l}}
   case'assert':{p++;const t=teste();return{k:'assert',t,m:come(',')?teste():null,l}}
  }
  const x=testes();
  if(x.k==='nome'&&e(':')){p++;teste();if(!e('='))return{k:'pass',l}}
  const o=at();
  if(o.t==='op'&&/^(\+|-|\*|\/|\/\/|%|\*\*|&|\||\^)=$/.test(o.v)){p++;alvoOk(x);return{k:'aug',alvo:x,op:o.v.slice(0,-1),v:testes(),l}}
  if(e('=')){const L=[x];while(come('='))L.push(testes());const v=L.pop();L.forEach(alvoOk);return{k:'atrib',L,v,l}}
  return{k:'expr',v:x,l}
 }
 const fimExpr=()=>{const f=at();return f.t==='nl'||f.t==='fim'||f.t==='op'&&/^([=)\]}:;]|.+=)$/.test(f.v)};
 const estrela=()=>{const l=at().l;return come('*')?{k:'estrela',v:bin(0),l}:teste()};
 function testes(){const l=at().l,x=estrela();if(!e(','))return x;const L=[x];while(come(',')){if(fimExpr())break;L.push(estrela())}return{k:'tupla',v:L,l}}
 function teste(){
  const l=at().l;
  if(come('lambda')){const pars=[];while(!e(':')){const n=nomeAqui();pars.push({n,d:come('=')?teste():null});if(!come(','))break}exige(':');return{k:'lambda',pars,v:teste(),l}}
  const x=ou();
  if(e('if')){p++;const t=ou();exige('else',"expected 'else' after 'if' expression",'Numa linha só, o if precisa do else: a if x else b');return{k:'tern',t,a:x,b:teste(),l}}
  return x
 }
 function ou(){let a=eE();while(e('or')){const l=F[p++].l;a={k:'ou',a,b:eE(),l}}return a}
 function eE(){let a=nao();while(e('and')){const l=F[p++].l;a={k:'e',a,b:nao(),l}}return a}
 function nao(){const l=at().l;return come('not')?{k:'nao',a:nao(),l}:compara()}
 function compara(){
  const l=at().l,a=bin(0),O=[],L=[];
  for(;;){
   const f=at();let o=null;
   if(f.t==='op'&&/^(==|!=|<=|>=|<|>)$/.test(f.v)){p++;o=f.v}
   else if(come('in'))o='in';
   else if(e('not')&&F[p+1].v==='in'){p+=2;o='not in'}
   else if(come('is'))o=come('not')?'is not':'is';
   if(!o)break;O.push(o);L.push(bin(0));
  }
  return O.length?{k:'comp',a,O,L,l}:a
 }
 function bin(n){
  if(n===FORCA.length)return unario();
  let a=bin(n+1);
  while(at().t==='op'&&FORCA[n].includes(at().v)){const o=F[p++];a={k:'bin',op:o.v,a,b:bin(n+1),l:o.l}}
  return a
 }
 function unario(){const f=at();if(f.t==='op'&&'+-~'.includes(f.v)){p++;return{k:'un',op:f.v,a:unario(),l:f.l}}const a=primario();return e('**')?{k:'bin',op:'**',a,l:F[p++].l,b:unario()}:a}
 function filtrosFor(){const L=[];while(e('for')){p++;const alvo=alvos();exige('in');const it=ou(),C=[];while(come('if'))C.push(ou());L.push({alvo,it,C})}return L}
 function primario(){
  let x=atomo();
  for(;;){
   const f=at();
   if(f.t!=='op')return x;
   if(f.v==='('){
    p++;const A=[],K=[];
    while(!e(')')){
     const l=at().l;
     if(come('**'))K.push({n:null,v:teste()});
     else if(come('*'))A.push({k:'estrela',v:teste(),l});
     else if(at().t==='nome'&&F[p+1].t==='op'&&F[p+1].v==='='){const n=F[p].v;p+=2;K.push({n,v:teste()})}
     else{
      let v=teste();
      if(e('for'))v={k:'compr',t:'gen',v,F:filtrosFor(),l};
      if(e('='))erro('expression cannot contain assignment, perhaps you meant "=="?',TROCA);
      if(K.length)erro('positional argument follows keyword argument','Os valores com nome, como sep="-", ficam por último.');
      A.push(v);
     }
     if(!come(',')&&!e(')'))erro('invalid syntax. Perhaps you forgot a comma?',A.at(-1)?.k==='nome'&&at().t==='nome'?'Um texto precisa ficar entre aspas: print("Bom dia").':'Faltou uma vírgula entre os valores.');
    }
    p++;x={k:'chama',f:x,A,K,l:f.l};
   }else if(f.v==='['){
    p++;
    if(e(']'))erro('invalid syntax','Os colchetes estão vazios. Dentro deles vai a posição ou o nome do que você quer.');
    const um=()=>{
     const l=at().l,le=()=>e(':')||e(',')||e(']')?null:teste();const a=le();
     if(!e(':'))return a;
     p++;const b=le();return{k:'fatia',a,b,c:come(':')?le():null,l}
    };
    const L=[um()];let v=false;
    while(come(',')){v=true;if(e(']'))break;L.push(um())}
    if(e('=')){const u=L.at(-1);erro(`cannot assign to ${u?.k==='idx'?'subscript':u?.k==='at'?'attribute':u?.k==='chama'?'function call':'expression'} here. Maybe you meant '==' instead of '='?`,TROCA)}
    exige(']','invalid syntax. Perhaps you forgot a comma?','Confira o que está dentro dos colchetes.');
    x={k:'idx',o:x,i:v?{k:'tupla',v:L}:L[0],l:f.l};
   }else if(f.v==='.'){p++;if(at().t!=='nome')erro('invalid syntax','Depois do ponto vem o nome do comando.');x={k:'at',o:x,n:F[p++].v,l:f.l}}
   else return x;
  }
 }
 function atomo(){
  const f=at(),l=f.l;
  if(f.t==='nome'){p++;return{k:'nome',v:f.v,l}}
  if(f.t==='num'){p++;return{k:'num',v:f.v,l}}
  if(f.t==='txt'){
   const P=[];let ef=false;
   while(at().t==='txt'){const g=F[p++];if(g.partes){ef=true;for(const x of g.partes)P.push(typeof x==='string'?x:{...x,x:analisa(x.x,x.l).expr})}else P.push(g.v)}
   if((at().t==='num'||at().t==='nome')&&!naChave&&F.aberto===undefined&&dentro())erro('invalid syntax. Perhaps you forgot a comma?','Faltou uma vírgula ou um + depois do texto.');
   return ef?{k:'ftxt',P,l}:{k:'txt',v:P.join(''),l}
  }
  if(f.t==='pal'&&(f.v==='True'||f.v==='False'||f.v==='None')){p++;return{k:'const',v:f.v==='None'?null:f.v==='True',l}}
  if(f.t==='op'){
   if(f.v==='('){
    p++;if(come(')'))return{k:'tupla',v:[],l};
    let x=testes();if(e('for'))x={k:'compr',t:'gen',v:x,F:filtrosFor(),l};
    if(e('='))erro("invalid syntax. Maybe you meant '==' or ':=' instead of '='?",TROCA);
    exige(')','invalid syntax. Perhaps you forgot a comma?','Confira o que está dentro dos parênteses.');
    return x.k==='nome'||x.k==='tupla'?x:{...x,par:true}
   }
   if(f.v==='['){
    p++;const L=[];
    while(!e(']')){const v=estrela();if(!L.length&&e('for')){const G=filtrosFor();exige(']');return{k:'compr',t:'lista',v,F:G,l}}L.push(v);if(!come(',')&&!e(']'))erro('invalid syntax. Perhaps you forgot a comma?','Faltou uma vírgula entre os itens da lista.')}
    p++;return{k:'lista',v:L,l}
   }
   if(f.v==='{'){
    p++;const L=[];let dic=true;
    while(!e('}')){
     naChave=true;const c=teste();naChave=false;
     if(!L.length&&!e(':'))dic=false;
     if(dic&&!e(':'))erro("':' expected after dictionary key",'No dicionário, cada nome leva dois-pontos: {"Nome": "Ana"}');
     const v=dic?(p++,teste()):null;
     if(!L.length&&e('for')){const G=filtrosFor();exige('}');return{k:'compr',t:dic?'dic':'conj',v:c,v2:v,F:G,l}}
     L.push([c,v]);if(!come(',')&&!e('}'))erro('invalid syntax. Perhaps you forgot a comma?','Faltou uma vírgula entre os itens.');
    }
    p++;return dic?{k:'dic',L,l}:{k:'conj',v:L.map(x=>x[0]),l}
   }
  }
  if(f.t==='nl'||f.t==='fim')erro('invalid syntax','A linha terminou antes da hora.',l);
  if(f.t==='pal')erro('invalid syntax',`${f.v} é uma palavra reservada do Python e não cabe aqui.`);
  erro()
 }
 const dentro=()=>{let n=0;for(let i=p-1;i>=0&&F[i].t!=='nl';i--){if(F[i].t==='op'){if('([{'.includes(F[i].v))n++;else if(FECHA[F[i].v])n--}}return n>0};

 if(l0){const expr=testes();if(at().t!=='fim')erro('f-string: invalid syntax','Confira o que está dentro das chaves do f"...".');return{expr}}
 const L=[];
 while(at().t!=='fim')L.push(...instrucao());
 if(F.aberto)throw F.aberto;
 return L
}


/* ---------- 3. valores: número, texto, lista, dicionário ---------- */
class Dec{constructor(n){this.n=n}}                       // número com vírgula (o float)
class Dic{
 static tipo='dict';
 constructor(P=[]){this.m=new Map;for(const[k,v]of P)this.poe(k,v)}
 tem(k){return this.m.has(marca(k))}pega(k){return this.m.get(marca(k))?.[1]}poe(k,v){const c=marca(k);this.m.set(c,[this.m.has(c)?this.m.get(c)[0]:k,v])}
 tira(k){return this.m.delete(marca(k))}pares(){return[...this.m.values()]}
}
class Conj{static tipo='set';constructor(L=[]){this.d=new Dic(L.map(x=>[x,true]))}itens(){return this.d.pares().map(x=>x[0])}}
class Faixa{static tipo='range';constructor(a,b,p){Object.assign(this,{a,b,p})}lista(){const L=[];for(let i=this.a;this.p>0?i<this.b:i>this.b;i+=this.p)L.push(i);return L}}
class Fatia{static tipo='slice';constructor(a,b,c){Object.assign(this,{a,b,c})}}
class Fila{static tipo='iterator';constructor(it){this.it=it}}     // enumerate, zip, iterrows: um de cada vez
class Nativa{static tipo='builtin_function_or_method';constructor(nome,f){this.nome=nome;this.f=f}}
class Funcao{static tipo='function';constructor(nome,pars,corpo,amb,expr){Object.assign(this,{nome,pars,corpo,amb,expr})}}
class Tipo{static tipo='type';constructor(nome,f){this.nome=nome;this.f=f}}
class Modulo{static tipo='module';constructor(nome,tem){this.nome=nome;this.tem=Object.setPrototypeOf(tem,null)}}
class Excecao{constructor(er){this.er=er}texto(){return this.er.tipo==='KeyError'&&this.er.chave!==undefined?repr(this.er.chave):this.er.msg}}

const nu=v=>v instanceof Dec?v.n:v===true?1:v===false?0:v;
const eNum=v=>typeof v==='number'||typeof v==='boolean'||v instanceof Dec,eInt=v=>typeof v==='number'||typeof v==='boolean';
const tupla=v=>Object.assign(v,{tp:true});
const tipoDe=v=>v===null?'NoneType':typeof v==='string'?'str':typeof v==='boolean'?'bool':typeof v==='number'?'int':v instanceof Dec?'float':Array.isArray(v)?(v.tp?'tuple':'list'):v instanceof Excecao?v.er.tipo:v?.daRoca?'function':v?.constructor?.tipo||'object';
const IDS=new WeakMap;let quantos=0;
const marca=k=>eNum(k)?'n'+nu(k):typeof k==='string'?'s'+k:k===null?'0':k.tp?`(${k.map(marca)})`:Array.isArray(k)||k instanceof Dic||k instanceof Conj?falha('TypeError',`unhashable type: '${tipoDe(k)}'`,'Dentro dos colchetes vai um nome só, como em precos["milho"], e não a lista ou o dicionário inteiro.'):(IDS.has(k)||IDS.set(k,++quantos),'o'+IDS.get(k));

/* como cada valor aparece escrito */
const numTexto=n=>{if(Number.isNaN(n))return'nan';if(!Number.isFinite(n))return n<0?'-inf':'inf';const a=Math.abs(n);if(a&&(a<1e-4||a>=1e16)){const[m,e]=n.toExponential().split('e');return m+'e'+e[0]+e.slice(1).padStart(2,'0')}const t=String(n);return/[.]/.test(t)?t:t+'.0'};
const aspas=s=>{const a=s.includes("'")&&!s.includes('"')?'"':"'";return a+s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\t/g,'\\t').replaceAll(a,a==='"'?'"':"\\'")+a};
function texto(v){return typeof v==='string'?v:v instanceof Excecao?v.texto():repr(v)}
function repr(v){
 if(v===null)return'None';if(v===true)return'True';if(v===false)return'False';
 if(typeof v==='string')return aspas(v);if(typeof v==='number')return String(v);if(v instanceof Dec)return numTexto(v.n);
 if(Array.isArray(v))return v.tp?`(${v.map(repr).join(', ')}${v.length===1?',':''})`:`[${v.map(repr).join(', ')}]`;
 if(v instanceof Dic)return`{${v.pares().map(([k,x])=>repr(k)+': '+repr(x)).join(', ')}}`;
 if(v instanceof Conj)return v.itens().length?`{${v.itens().map(repr).join(', ')}}`:'set()';
 if(v instanceof Faixa)return`range(${v.a}, ${v.b}${v.p!==1?', '+v.p:''})`;
 if(v instanceof Excecao)return`${v.er.tipo}(${aspas(v.er.msg)})`;
 if(v instanceof Tipo)return`<class '${v.nome}'>`;if(v instanceof Modulo)return`<module '${v.nome}'>`;if(v instanceof Nativa||v instanceof Funcao)return`<function ${v.nome}>`;
 return`<${tipoDe(v)}>`
}

/* contas e comparações */
const casas=(x,n)=>{const t=x.toFixed(n),d=Math.abs(x)*10**n;if(n<9&&d%1===.5&&Math.floor(d)%2===0&&Math.abs(+t)*10**n>d)return((x<0?-1:1)*Math.floor(d)/10**n).toFixed(n);return t};
const arredonda=(x,n)=>n>0?+casas(x,n):n<0?Math.round(x/10**-n)*10**-n:+casas(x,0);
function conta(op,a,b){
 if(eNum(a)&&eNum(b)){
  const x=nu(a),y=nu(b),d=a instanceof Dec||b instanceof Dec;let r;
  switch(op){
   case'+':r=x+y;break;case'-':r=x-y;break;case'*':r=x*y;break;
   case'/':if(y===0)falha('ZeroDivisionError','division by zero','Não dá para dividir por zero.');return new Dec(x/y);
   case'//':case'%':if(y===0)falha('ZeroDivisionError',d?op==='%'?'float modulo by zero':'float floor division by zero':op==='%'?'integer modulo by zero':'integer division or modulo by zero','Não dá para dividir por zero.');r=op==='%'?x-y*Math.floor(x/y):Math.floor(x/y);break;
   case'**':r=x**y;if(!d&&y<0)return new Dec(r);break;
   case'&':case'|':case'^':if(!d){r=op==='&'?x&y:op==='|'?x|y:x^y;return typeof a==='boolean'&&typeof b==='boolean'?!!r:r}break;
  }
  if(r!==undefined)return d?new Dec(r):r;
 }
 if(op==='+'){
  if(typeof a==='string'&&typeof b==='string')return a+b;
  if(Array.isArray(a)&&Array.isArray(b)&&!a.tp===!b.tp)return a.tp?tupla([...a,...b]):[...a,...b];
  if(Array.isArray(a))falha('TypeError',`can only concatenate ${tipoDe(a)} (not "${tipoDe(b)}") to ${tipoDe(a)}`,'Para colocar mais um item na lista, use .append(...).');
  if(typeof a==='string')falha('TypeError',`can only concatenate str (not "${tipoDe(b)}") to str`,'Texto e número não se somam. No print, separe com vírgula: print("Total:", total). Ou transforme o número em texto: str(total).');
  if(typeof b==='string'&&eNum(a))falha('TypeError',`unsupported operand type(s) for +: '${tipoDe(a)}' and 'str'`,'Texto e número não se somam. No print, separe com vírgula: print("Total:", total). Ou transforme o número em texto: str(total).');
 }
 if(op==='*'){if(eInt(b)&&(typeof a==='string'||Array.isArray(a)))return typeof a==='string'?a.repeat(Math.max(0,nu(b))):[].concat(...Array(Math.max(0,nu(b))).fill(a));if(eInt(a)&&(typeof b==='string'||Array.isArray(b)))return conta('*',b,a)}
 if(op==='%'&&typeof a==='string'){const A=b?.tp?b.slice():[b];return a.replace(/%(%|s|d|\.(\d+)f|f)/g,(m,t,n)=>t==='%'?'%':t==='s'?texto(A.shift()):t==='d'?String(Math.trunc(nu(A.shift()))):casas(nu(A.shift()),n?+n:6))}
 if(a instanceof Conj&&b instanceof Conj){const B=b.d,A=a.d;if(op==='&')return new Conj(a.itens().filter(x=>B.tem(x)));if(op==='|')return new Conj([...a.itens(),...b.itens()]);if(op==='-')return new Conj(a.itens().filter(x=>!B.tem(x)));if(op==='^')return new Conj([...a.itens().filter(x=>!B.tem(x)),...b.itens().filter(x=>!A.tem(x))])}
 falha('TypeError',`unsupported operand type(s) for ${op}: '${tipoDe(a)}' and '${tipoDe(b)}'`,'Essa conta mistura valores que não combinam.')
}
function igual(a,b){
 if(eNum(a)&&eNum(b))return nu(a)===nu(b);
 if(typeof a==='string'||typeof b==='string'||a===null||b===null)return a===b;
 if(Array.isArray(a)&&Array.isArray(b))return!a.tp===!b.tp&&a.length===b.length&&a.every((x,i)=>igual(x,b[i]));
 if(a instanceof Dic&&b instanceof Dic)return a.m.size===b.m.size&&a.pares().every(([k,v])=>b.tem(k)&&igual(v,b.pega(k)));
 return a===b
}
const menor=(a,b)=>{
 if(eNum(a)&&eNum(b))return nu(a)<nu(b);
 if(typeof a==='string'&&typeof b==='string')return a<b;
 if(Array.isArray(a)&&Array.isArray(b)){for(let i=0;i<Math.min(a.length,b.length);i++)if(!igual(a[i],b[i]))return menor(a[i],b[i]);return a.length<b.length}
 falha('TypeError',`'<' not supported between instances of '${tipoDe(a)}' and '${tipoDe(b)}'`,'Texto e número não têm ordem entre si. Transforme um deles com int(...) ou str(...).')
};
function compara(op,a,b){
 if(op==='==')return igual(a,b);if(op==='!=')return!igual(a,b);
 try{return op==='<'?menor(a,b):op==='>'?menor(b,a):op==='<='?menor(a,b)||igual(a,b):menor(b,a)||igual(a,b)}
 catch(e){if(e.tipo==='TypeError')falha('TypeError',`'${op}' not supported between instances of '${tipoDe(a)}' and '${tipoDe(b)}'`,e.dica);throw e}
}
function verdade(v){
 if(v===null||v===false||v===''||v===0)return false;
 if(v instanceof Dec)return v.n!==0;if(Array.isArray(v))return v.length>0;
 if(v instanceof Dic)return v.m.size>0;if(v instanceof Conj)return v.d.m.size>0;if(v instanceof Faixa)return v.lista().length>0;
 return true
}
function formata(v,spec){
 if(!spec)return texto(v);
 const m=/^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?([,_])?(?:\.(\d+))?([a-zA-Z%])?$/u.exec(spec),ruim=()=>falha('ValueError',m?.[8]?`Unknown format code '${m[8]}' for object of type '${tipoDe(v)}'`:`Invalid format specifier '${spec}' for object of type '${tipoDe(v)}'`,'O jeito de mostrar depois do : não combina com o valor. Para duas casas, use :.2f');
 if(!m)ruim();
 let[,ench,al,sinal,zero,larg,mil,cs,t]=m,r;
 if(eNum(v)&&typeof v!=='boolean'||typeof v==='boolean'&&t){
  let n=nu(v);const neg=n<0||Object.is(n,-0);n=Math.abs(n);
  if(t==='d'){if(v instanceof Dec)ruim();r=String(n)}
  else if(t==='f'||t==='F')r=casas(n,cs===undefined?6:+cs);
  else if(t==='%')r=casas(n*100,cs===undefined?6:+cs)+'%';
  else if(t)ruim();
  else r=cs!==undefined?(v instanceof Dec?String(+n.toPrecision(+cs||1)):ruim()):v instanceof Dec?numTexto(n):String(n);
  if(mil)r=r.replace(/^\d+/,x=>x.replace(/\B(?=(\d{3})+$)/g,mil));
  const s=neg?'-':sinal==='+'?'+':sinal===' '?' ':'';
  if(zero&&!al)return s+r.padStart(+larg-s.length,'0');
  r=s+r;al=al||'>';
 }else{if(typeof v!=='string')v=texto(v);if(t&&t!=='s'||mil)ruim();r=cs!==undefined?v.slice(0,+cs):v;al=al||'<'}
 const w=(+larg||0)-[...r].length;if(w<=0)return r;ench=ench||' ';
 return al==='<'?r+ench.repeat(w):al==='^'?ench.repeat(w>>1)+r+ench.repeat(w-(w>>1)):ench.repeat(w)+r
}

/* de quem o nome digitado chega mais perto? */
function parecido(x,L){
 const d=(a,b)=>{let P=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const Q=[i];for(let j=1;j<=b.length;j++)Q[j]=Math.min(P[j]+1,Q[j-1]+1,P[j-1]+(a[i-1]===b[j-1]?0:1));P=Q}return P[b.length]};
 const n=s=>s.normalize('NFD').replace(/[\u0300-\u036f\s_-]/g,'').toLowerCase();let m=null,k=9;
 for(const y of L){if(typeof y!=='string')continue;const z=n(x)===n(y)?.5:d(n(x),n(y));if(z<k&&z<=Math.max(1,Math.floor(x.length/3))){k=z;m=y}}
 return m
}

/* ---------- 4. comandos de texto, lista, dicionário e conjunto ----------
   C('a! b|c', f): a é obrigatório, b é opcional, c só pelo nome. */
const C=(ps,f)=>({ps,f});
function encaixa(quem,ps,A,K,extra=1){
 const[p,s='']=ps.split('|'),P=p.split(' ').filter(Boolean),S=s.split(' ').filter(Boolean),a={};
 const resto=P.at(-1)?.[0]==='*'?P.pop().slice(1):null;
 if(A.length>P.length&&!resto)falha('TypeError',`${quem}() takes ${P.length+extra} positional argument${P.length+extra===1?'':'s'} but ${A.length+extra} ${A.length+extra===1?'was':'were'} given`,'Tem valor demais dentro dos parênteses.'+(S.length?` As opções vão pelo nome, como ${S[0]}=...`:''));
 P.forEach((x,i)=>{const n=x.replace('!','');if(i<A.length)a[n]=A[i];else if(n in K)a[n]=K[n];else if(x.endsWith('!'))falha('TypeError',`${quem}() missing 1 required positional argument: '${n}'`,'Faltou um valor dentro dos parênteses.')});
 if(resto)a[resto]=A.slice(P.length);
 const T=[...P,...S].map(x=>x.replace('!',''));
 for(const k in K){if(!T.includes(k)){const c=parecido(k,T);falha('TypeError',`${quem}() got an unexpected keyword argument '${k}'`,`O ${quem} não tem a opção ${k}=.${c?` Você quis dizer ${c}=?`:''}`)}a[k]=K[k]}
 return a
}
const lig=(quem,c,o)=>new Nativa(quem.split('.').at(-1),(A,K,m)=>c.ps===null?c.f(o,A,K,m):c.f(o,encaixa(quem,c.ps,A,K),m));
const pede=(v,t,oque)=>typeof v===t?v:falha('TypeError',`expected ${t==='string'?'str':t}, got ${tipoDe(v)}`,oque);

const recorta=(s,c,lado)=>{const T=c==null?null:new Set(c),ruim=x=>T?T.has(x):/\s/.test(x),L=[...s];let i=0,j=L.length;if(lado&1)while(i<j&&ruim(L[i]))i++;if(lado&2)while(j>i&&ruim(L[j-1]))j--;return L.slice(i,j).join('')};
const inicial=s=>s.toLowerCase().replace(/\p{L}+/gu,x=>x[0].toUpperCase()+x.slice(1));
const parte=(s,sep,n)=>{n=n==null||n<0?Infinity:n;const L=[];let r=s;if(sep==null){r=r.trimStart();while(r&&L.length<n){const m=/\s+/.exec(r);if(!m)break;L.push(r.slice(0,m.index));r=r.slice(m.index+m[0].length)}if(r)L.push(L.length<n?r.trimEnd():r);return L}if(sep==='')falha('ValueError','empty separator','O separador não pode ser vazio.');while(L.length<n){const k=r.indexOf(sep);if(k<0)break;L.push(r.slice(0,k));r=r.slice(k+sep.length)}return[...L,r]};
const TEXTOS={
 strip:['chars',(s,a)=>recorta(s,a.chars,3)],lstrip:['chars',(s,a)=>recorta(s,a.chars,1)],rstrip:['chars',(s,a)=>recorta(s,a.chars,2)],
 lower:['',s=>s.toLowerCase()],upper:['',s=>s.toUpperCase()],title:['',inicial],casefold:['',s=>s.toLowerCase()],
 capitalize:['',s=>s.slice(0,1).toUpperCase()+s.slice(1).toLowerCase()],swapcase:['',s=>[...s].map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join('')],
 zfill:['width!',(s,a)=>{const n=/^[+-]/.test(s)?1:0;return s.slice(0,n)+s.slice(n).padStart(a.width-n,'0')}],
 startswith:['prefix!',(s,a)=>(a.prefix?.tp?a.prefix:[a.prefix]).some(x=>s.startsWith(x))],endswith:['suffix!',(s,a)=>(a.suffix?.tp?a.suffix:[a.suffix]).some(x=>s.endsWith(x))],
 removeprefix:['prefix!',(s,a)=>s.startsWith(a.prefix)?s.slice(a.prefix.length):s],removesuffix:['suffix!',(s,a)=>a.suffix&&s.endsWith(a.suffix)?s.slice(0,-a.suffix.length):s],
 ljust:['width! fillchar',(s,a)=>s.padEnd(a.width,a.fillchar||' ')],rjust:['width! fillchar',(s,a)=>s.padStart(a.width,a.fillchar||' ')],center:['width! fillchar',(s,a)=>{const w=Math.max(0,a.width-s.length),e=Math.floor(w/2)+(w&a.width&1);return(a.fillchar||' ').repeat(e)+s+(a.fillchar||' ').repeat(w-e)}],
 isdigit:['',s=>/^\d+$/.test(s)],isnumeric:['',s=>/^\d+$/.test(s)],isdecimal:['',s=>/^\d+$/.test(s)],isalpha:['',s=>/^\p{L}+$/u.test(s)],isalnum:['',s=>/^[\p{L}\d]+$/u.test(s)],isspace:['',s=>/^\s+$/.test(s)],
 isupper:['',s=>s!==s.toLowerCase()&&s===s.toUpperCase()],islower:['',s=>s!==s.toUpperCase()&&s===s.toLowerCase()],
 find:['sub!',(s,a)=>s.indexOf(a.sub)],count:['sub!',(s,a)=>a.sub===''?s.length+1:s.split(a.sub).length-1]
};
const foge=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const quero=(v,p)=>v===undefined||v===null?p:v;
const paraInt=v=>{if(eNum(v)){return Math.trunc(nu(v))}if(typeof v==='string'){if(/^\s*[+-]?\d+\s*$/.test(v))return parseInt(v,10);falha('ValueError',`invalid literal for int() with base 10: ${aspas(v)}`,/^\s*[+-]?\d*[.,]\d+\s*$/.test(v)?'O texto tem casas decimais. Use float(...), com ponto no lugar da vírgula.':'Este texto não é um número inteiro.')}falha('TypeError',`int() argument must be a string, a bytes-like object or a real number, not '${tipoDe(v)}'`,'Só texto ou número vira inteiro.')};
const paraDec=v=>{if(eNum(v))return new Dec(nu(v));if(typeof v==='string'){const t=v.trim();if(/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t))return new Dec(+t);falha('ValueError',`could not convert string to float: ${aspas(v)}`,t.includes(',')?'O Python usa ponto nas casas decimais. Troque a vírgula: .replace(",", ".")':'Este texto não é um número.')}falha('TypeError',`float() argument must be a string or a real number, not '${tipoDe(v)}'`,'Só texto ou número vira float.')};
const ordem=(C,sobe)=>[...C.keys()].sort((i,j)=>{if(igual(C[i],C[j]))return i-j;const m=menor(C[i],C[j])?-1:1;return sobe?m:-m});
const COMANDOS={
 str:{...Object.fromEntries(Object.entries(TEXTOS).map(([n,[p,f]])=>[n,C(p,f)])),
  replace:C('old! new! count',(s,a)=>{pede(a.old,'string','O replace troca texto por texto: .replace(",", ".")');pede(a.new,'string','O replace troca texto por texto: .replace(",", ".")');if(a.count==null)return s.split(a.old).join(a.new);let n=a.count;return s.replace(new RegExp(foge(a.old),'g'),x=>n-->0?a.new:x)}),
  split:C('sep maxsplit',(s,a)=>parte(s,a.sep,a.maxsplit)),splitlines:C('',s=>s.split('\n')),
  join:C('iterable!',(s,a,m)=>[...m.anda(a.iterable)].map((x,i)=>typeof x==='string'?x:falha('TypeError',`sequence item ${i}: expected str instance, ${tipoDe(x)} found`,'O join só junta textos. Transforme com str(...) antes.')).join(s)),
  format:{ps:null,f:(s,A,K)=>{let i=0;return s.replace(/\{\{|\}\}|\{([^{}:]*)(?::([^{}]*))?\}/g,(t,n,p)=>t==='{{'?'{':t==='}}'?'}':formata(n===''?A[i++]:/^\d+$/.test(n)?A[+n]:K[n]??falha('KeyError',aspas(n),'Faltou passar esse valor no format.'),p||''))}},
  index:C('sub!',(s,a)=>{const k=s.indexOf(a.sub);return k<0?falha('ValueError','substring not found','Este pedaço não existe no texto.'):k})},
 list:{
  append:C('object!',(L,a)=>{L.push(a.object);return null}),extend:C('iterable!',(L,a,m)=>{L.push(...m.anda(a.iterable));return null}),insert:C('index! object!',(L,a)=>{L.splice(a.index,0,a.object);return null}),
  pop:C('index',(L,a)=>{const i=quero(a.index,-1),k=i<0?L.length+i:i;if(!(k in L))falha('IndexError',L.length?'pop index out of range':'pop from empty list','A lista não tem esse item.');return L.splice(k,1)[0]}),
  remove:C('value!',(L,a)=>{const k=L.findIndex(x=>igual(x,a.value));if(k<0)falha('ValueError','list.remove(x): x not in list','Este item não está na lista.');L.splice(k,1);return null}),
  index:C('value!',(L,a)=>{const k=L.findIndex(x=>igual(x,a.value));return k<0?falha('ValueError',`${repr(a.value)} is not in list`,'Este item não está na lista.'):k}),count:C('value!',(L,a)=>L.filter(x=>igual(x,a.value)).length),
  sort:C('|key reverse',function*(L,a,m){const k=yield*comChaveL(m,a.key,L);const R=ordem(k,!a.reverse).map(i=>L[i]);L.splice(0,L.length,...R);return null}),reverse:C('',L=>{L.reverse();return null}),copy:C('',L=>L.slice()),clear:C('',L=>{L.length=0;return null})},
 tuple:{index:C('value!',(L,a)=>L.findIndex(x=>igual(x,a.value))),count:C('value!',(L,a)=>L.filter(x=>igual(x,a.value)).length)},
 dict:{
  get:C('key! default',(d,a)=>d.tem(a.key)?d.pega(a.key):quero(a.default,null)),items:C('',d=>d.pares().map(([k,v])=>tupla([k,v]))),keys:C('',d=>d.pares().map(x=>x[0])),values:C('',d=>d.pares().map(x=>x[1])),
  update:C('other!',(d,a)=>{for(const[k,v]of a.other.pares())d.poe(k,v);return null}),setdefault:C('key! default',(d,a)=>{if(!d.tem(a.key))d.poe(a.key,quero(a.default,null));return d.pega(a.key)}),
  pop:C('key! default',(d,a)=>{if(d.tem(a.key)){const v=d.pega(a.key);d.tira(a.key);return v}return'default'in a?a.default:falha('KeyError',repr(a.key),'Este nome não está no dicionário.')}),copy:C('',d=>new Dic(d.pares()))},
 set:{add:C('elem!',(c,a)=>{c.d.poe(a.elem,true);return null}),discard:C('elem!',(c,a)=>{c.d.tira(a.elem);return null}),remove:C('elem!',(c,a)=>{if(!c.d.tira(a.elem))falha('KeyError',repr(a.elem),'Este item não está no conjunto.');return null})}
};
function*comChaveL(m,k,L){if(k==null)return L;const R=[];m.mudo++;try{for(const x of L)R.push(yield*m.chama(k,[x],{}))}finally{m.mudo--}return R}

/* ---------- 5. a biblioteca fazenda ----------
   O estado da roça e os comandos que mexem nele. O fazenda.py do kit
   tem as mesmas regras, para o script funcionar igual no computador. */
const NOITES={cenoura:1,morango:1,alface:1,tomate:2,milho:2,girassol:2,'abóbora':3,melancia:3}; // noites até ficar no ponto
const CORES=['rosa','amarelo','azul','verde','branco','roxo','laranja','vermelho','lilás'];
const COMIDAS=['pamonha','canjica','bolo','paçoca','pipoca'];
const semAcento=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const acha=(L,x)=>L.find(y=>semAcento(y)===semAcento(x));
const ops=(msg,dica)=>falha('Ops',msg,dica);
class Mundo{
 constructor(o={}){
  const n=o.n??6;
  Object.assign(this,{pos:0,dia:1,chuva:false,ovos:14,pedido:['milho','tomate','milho'],colhidos:[],bandeiras:[],mesa:[],placa:null,fogo:false,caixas:0,cobrado:null,descansos:0,regas:0,sorteia:null},o,{n});
  this.lotes=Array.from({length:n},(_,i)=>{const p=o.lotes?.[i];return p?{planta:p[0],dias:p[1]??0,precisa:p[2]??NOITES[p[0]],molhado:!!p[3]}:null})
 }
 fase(l){return l.dias>=l.precisa?3:l.dias>0?2:l.molhado?1:0}
 aqui(vazio){if(this.pos>=this.n)ops('a fileira acabou: aqui é grama, não canteiro',`Esta fileira tem ${this.n} canteiros, do 0 ao ${this.n-1}. A Leia já passou do último.`);const l=this.lotes[this.pos];if(!l&&vazio)ops(...vazio);return l}
}
const FAZENDA={
 plantar:['planta!',function*(w,a,m){
  if(typeof a.planta!=='string')falha('TypeError',`plantar() espera um texto, não ${tipoDe(a.planta)}`,'O nome da planta vai entre aspas: plantar("cenoura").');
  const l=w.aqui(),nome=acha(Object.keys(NOITES),a.planta);
  if(!nome)ops(`não conheço a planta ${aspas(a.planta)}`,m.temNome(a.planta)?`Com aspas, ${a.planta} é só uma palavra. Sem aspas, o Python abre o pote ${a.planta} e usa o que está dentro.`:`As sementes daqui são: ${Object.keys(NOITES).join(', ')}.`);
  if(l)ops('já tem uma planta neste canteiro','Cada canteiro recebe uma planta. Use andar() para ir ao próximo.');
  w.lotes[w.pos]={planta:nome,dias:0,precisa:w.sorteia?.[nome]??NOITES[nome],molhado:!!w.chuva};
  yield{e:'planta',i:w.pos,planta:nome}}],
 regar:['',function*(w){
  const l=w.aqui(['não tem nada plantado aqui','Primeiro plante alguma coisa neste canteiro: plantar("cenoura").']);
  if(w.chuva)ops('está chovendo: a terra já está encharcada','Com chuva não precisa regar. É para isso que serve o if.');
  l.molhado=true;w.regas++;yield{e:'rega',i:w.pos}}],
 dormir:['',function*(w){
  if(w.dia>60)throw new Erro('Treino','','Já se passaram 60 noites e o script não termina. Dentro do while precisa ter algo que mude a resposta, como regar a planta antes de dormir.');
  for(const l of w.lotes)if(l&&(l.molhado||w.chuva)&&l.dias<l.precisa)l.dias++;
  w.dia++;if(w.clima)w.chuva=null;for(const l of w.lotes)if(l)l.molhado=!!w.chuva;yield{e:'noite',dia:w.dia}}],
 colher:['',function*(w){
  const l=w.aqui(['não tem nada para colher aqui','Este canteiro está vazio. Antes da colheita vem plantar, regar e dormir.']);
  if(l.dias<l.precisa)ops('ainda não está no ponto de colher',l.molhado||l.dias?'A planta cresce de noite. Regue e durma mais uma vez antes de colher.':'A planta só cresce se for regada e passar uma noite: regar() e dormir().');
  w.lotes[w.pos]=null;w.colhidos.push(l.planta);yield{e:'colhe',i:w.pos,planta:l.planta};return l.planta}],
 andar:['',function*(w){if(w.pos>=w.n)ops('a fileira acabou: daqui para a frente é cerca',`Esta fileira tem ${w.n} canteiros. Confira quantas vezes o andar() roda.`);w.pos++;yield{e:'anda',i:w.pos}}],
 voltar:['',function*(w){w.pos=0;yield{e:'anda',i:0}}],
 verde:['',w=>{const l=w.aqui(['não tem planta aqui','O verde() olha a planta deste canteiro. Plante alguma coisa antes.']);return l.dias<l.precisa}],
 chovendo:['',function*(w){if(w.chuva===null)w.chuva=Math.random()<.4;yield{e:'olha',chuva:w.chuva};return w.chuva}],
 descansar:['',function*(w){w.descansos++;yield{e:'descansa'}}],
 contar_ovos:['',function*(w){yield{e:'conta',n:w.ovos};return w.ovos}],
 embalar:['caixas!',function*(w,a){
  const c=a.caixas;if(!eNum(c)||typeof c==='boolean')falha('TypeError',`embalar() espera um número, não ${tipoDe(c)}`,'Dentro do embalar vai o número de caixas.');
  if(c instanceof Dec&&!Number.isInteger(c.n))ops(`${repr(c)} caixas? caixa não se corta no meio`,'A barra / dá número quebrado. A barra dupla // fica só com a parte inteira.');
  const n=nu(c);if(n<0)ops('não existe caixa negativa','Confira a conta das caixas.');
  if(n*6>w.ovos)ops(`não tem ovo para encher ${repr(c)} caixas`,`São ${w.ovos} ovos, e cada caixa leva 6. O sinal * multiplica; para repartir, use //.`);
  w.caixas=n;yield{e:'embala',caixas:n,sobra:w.ovos-n*6}}],
 placa:['texto!',function*(w,a){w.placa=texto(a.texto);yield{e:'placa',t:w.placa}}],
 ver_pedido:['',function*(w){yield{e:'pedido',L:w.pedido.slice()};return w.pedido.slice()}],
 cobrar:['total!',function*(w,a){if(!eNum(a.total)||typeof a.total==='boolean')falha('TypeError',`cobrar() espera um número, não ${tipoDe(a.total)}`,'Dentro do cobrar vai o valor total, em número.');w.cobrado=nu(a.total);yield{e:'cobra',n:w.cobrado}}],
 pendurar:['cor!',function*(w,a,m){
  if(typeof a.cor!=='string')falha('TypeError',`pendurar() espera um texto, não ${tipoDe(a.cor)}`,Array.isArray(a.cor)?'Aqui chegou a lista inteira. Use um for para pegar uma cor de cada vez.':'A cor vai entre aspas: pendurar("rosa").');
  const c=acha(CORES,a.cor);if(!c)ops(`não tenho bandeirinha da cor ${aspas(a.cor)}`,m.temNome(a.cor)?`Com aspas, ${a.cor} é só uma palavra. Sem aspas, é a variável.`:`As cores são: ${CORES.join(', ')}.`);
  w.bandeiras.push(c);yield{e:'pendura',cor:c,k:w.bandeiras.length-1}}],
 servir:['comida!',function*(w,a,m){
  if(typeof a.comida!=='string')falha('TypeError',`servir() espera um texto, não ${tipoDe(a.comida)}`,Array.isArray(a.comida)?'Aqui chegou a lista inteira. Use um for para servir uma comida de cada vez.':'A comida vai entre aspas: servir("bolo").');
  const c=acha(COMIDAS,a.comida);if(!c)ops(`não tenho a receita de ${aspas(a.comida)}`,m.temNome(a.comida)?`Com aspas, ${a.comida} é só uma palavra. Sem aspas, é a variável.`:`As receitas são: ${COMIDAS.join(', ')}.`);
  w.mesa.push(c);yield{e:'serve',comida:c,k:w.mesa.length-1}}],
 preparar:['*plantas',function*(w,a){a.plantas.forEach((q,i)=>{const nome=typeof q==='string'?acha(Object.keys(NOITES),q):null;if(!nome)ops(`não conheço a planta ${repr(q)}`,`As sementes daqui são: ${Object.keys(NOITES).join(', ')}.`);if(i>=w.n)ops(`só cabem ${w.n} plantas`,'Passe menos nomes para o preparar.');w.lotes[i]={planta:nome,dias:NOITES[nome],precisa:NOITES[nome],molhado:false}});yield{e:'prepara'}}],
 acender:['',function*(w){if(w.chuva)ops('com chuva a fogueira não acende','Teste antes com if chovendo().');w.fogo=true;yield{e:'acende'}}]
};

/* ---------- 6. nomes que já vêm prontos ---------- */
const HERDA={Exception:'BaseException',ArithmeticError:'Exception',ZeroDivisionError:'ArithmeticError',LookupError:'Exception',KeyError:'LookupError',IndexError:'LookupError',NameError:'Exception',TypeError:'Exception',ValueError:'Exception',AttributeError:'Exception',RuntimeError:'Exception',RecursionError:'RuntimeError',AssertionError:'Exception',ImportError:'Exception',ModuleNotFoundError:'ImportError',Ops:'Exception'};
const herdeiro=(t,pai)=>{for(;t;t=HERDA[t])if(t===pai)return true;return false};
const PADRAO={};
const fn=(n,ps,f)=>{PADRAO[n]=new Nativa(n,(A,K,m)=>f(encaixa(n,ps,A,K,0),m))};
const tp=(n,f)=>{PADRAO[n]=new Tipo(n,f)};
PADRAO.print=new Nativa('print',function*(A,K,m){for(const k in K)if(!['sep','end','flush','file'].includes(k))falha('TypeError',`print() got an unexpected keyword argument '${k}'`,'O print aceita só sep= e end=.');const t=A.map(texto).join(K.sep??' ')+(K.end??'\n');m.saida.push(t);yield{e:'print',t};return null});
PADRAO.input=new Nativa('input',function*(A,K,m){const t=A.length?texto(A[0]):'',r=String((yield{e:'pergunta',t})??'');m.saida.push(t+r+'\n');yield{e:'resposta',t,r};return r});
fn('len','obj!',a=>{const v=a.obj;if(typeof v==='string')return[...v].length;if(Array.isArray(v))return v.length;if(v instanceof Dic)return v.m.size;if(v instanceof Conj)return v.d.m.size;if(v instanceof Faixa)return v.lista().length;falha('TypeError',`object of type '${tipoDe(v)}' has no len()`,'O len conta os itens de uma lista ou as letras de um texto. Isto aqui é um valor só.')});
PADRAO.range=new Tipo('range',A=>{if(!A.length||A.some(x=>!eInt(x)))falha('TypeError',A.length?`'${tipoDe(A.find(x=>!eInt(x)))}' object cannot be interpreted as an integer`:'range expected at least 1 argument, got 0',Array.isArray(A[0])?'O range conta com números. Para andar pela lista, tire o range: for item in lista:':'O range conta com números inteiros: range(6).');const[a,b,p]=A.length===1?[0,A[0],1]:[A[0],A[1],A[2]??1];if(p===0)falha('ValueError','range() arg 3 must not be zero','O passo não pode ser zero.');return new Faixa(nu(a),nu(b),nu(p))});
PADRAO.enumerate=new Tipo('enumerate',(A,K,m)=>{const it=m.anda(A[0]);let n=nu(A[1]??K.start??0);return new Fila((function*(){for(const x of it)yield tupla([n++,x])})())});
PADRAO.zip=new Tipo('zip',(A,K,m)=>{const I=A.map(x=>m.anda(x));return new Fila((function*(){if(!I.length)return;for(;;){const L=[];for(const i of I){const r=i.next();if(r.done)return;L.push(r.value)}yield tupla(L)}})())});
fn('abs','x!',a=>a.x instanceof Dec?new Dec(Math.abs(a.x.n)):Math.abs(nu(a.x)));
fn('round','number! ndigits',a=>{if(!eNum(a.number))falha('TypeError',`type ${tipoDe(a.number)} doesn't define __round__ method`,'O round só arredonda número.');if(a.ndigits==null)return arredonda(nu(a.number),0);return a.number instanceof Dec?new Dec(arredonda(a.number.n,a.ndigits)):a.number});
fn('sum','iterable! start',(a,m)=>{ // o Python soma as casas decimais com correção, para não perder centavos
 const L=[...m.anda(a.iterable)];let t=a.start??0;
 if(!eNum(t)||L.some(x=>!eNum(x))||!L.some(x=>x instanceof Dec)){for(const x of L)t=conta('+',t,x);return t}
 let s=nu(t),c=0;for(const x of L.map(nu)){const y=s+x;c+=Math.abs(s)>=Math.abs(x)?s-y+x:x-y+s;s=y}return new Dec(s+c)});
const extremo=(n,melhor)=>{PADRAO[n]=new Nativa(n,function*(A,K,m){for(const k in K)if(k!=='key'&&k!=='default')falha('TypeError',`${n}() got an unexpected keyword argument '${k}'`,`O ${n} não tem a opção ${k}=.`);const L=A.length===1?[...m.anda(A[0])]:A;if(!L.length)return'default'in K?K.default:falha('ValueError',`${n}() iterable argument is empty`,'A lista está vazia.');const C=yield*comChaveL(m,K.key,L);let k=0;for(let i=1;i<L.length;i++)if(melhor(C[i],C[k]))k=i;return L[k]})};
extremo('max',(a,b)=>menor(b,a));extremo('min',(a,b)=>menor(a,b));
PADRAO.sorted=new Nativa('sorted',function*(A,K,m){const L=[...m.anda(A[0])];return ordem(yield*comChaveL(m,K.key,L),!(K.reverse&&verdade(K.reverse))).map(i=>L[i])});
fn('repr','obj!',a=>repr(a.obj));fn('chr','i!',a=>String.fromCodePoint(nu(a.i)));fn('ord','c!',a=>a.c.codePointAt(0));
fn('reversed','seq!',(a,m)=>new Fila([...m.anda(a.seq)].reverse().values()));fn('any','iterable!',(a,m)=>[...m.anda(a.iterable)].some(verdade));fn('all','iterable!',(a,m)=>[...m.anda(a.iterable)].every(verdade));
PADRAO.map=new Tipo('map',function*(A,K,m){const L=[];m.mudo++;try{for(const x of m.anda(A[1]))L.push(yield*m.chama(A[0],[x],{}))}finally{m.mudo--}return new Fila(L.values())});
PADRAO.filter=new Tipo('filter',function*(A,K,m){const L=[];m.mudo++;try{for(const x of m.anda(A[1]))if(verdade(A[0]===null?x:yield*m.chama(A[0],[x],{})))L.push(x)}finally{m.mudo--}return new Fila(L.values())});
fn('type','object!',a=>PADRAO[tipoDe(a.object)] instanceof Tipo?PADRAO[tipoDe(a.object)]:new Tipo(tipoDe(a.object),()=>foraDoTreino('Criar desse jeito')));
fn('isinstance','obj! cls!',a=>[a.cls].flat().some(t=>{const n=t?.nome,v=tipoDe(a.obj);return n===v||n==='int'&&v==='bool'||a.obj instanceof Excecao&&herdeiro(v,n)}));
tp('str',A=>A.length?texto(A[0]):'');tp('int',A=>A.length?paraInt(A[0]):0);tp('float',A=>A.length?paraDec(A[0]):new Dec(0));tp('bool',A=>A.length?verdade(A[0]):false);
tp('list',(A,K,m)=>A.length?[...m.anda(A[0])]:[]);tp('tuple',(A,K,m)=>tupla(A.length?[...m.anda(A[0])]:[]));tp('set',(A,K,m)=>new Conj(A.length?[...m.anda(A[0])]:[]));
tp('dict',(A,K,m)=>{const d=new Dic(A[0] instanceof Dic?A[0].pares():A.length?[...m.anda(A[0])].map(x=>[x[0],x[1]]):[]);for(const k in K)d.poe(k,K[k]);return d});
for(const n of['BaseException',...Object.keys(HERDA)])if(n!=='Ops')PADRAO[n]=new Tipo(n,A=>new Excecao(new Erro(n,A.map(texto).join(', '))));
for(const n of['open','exec','eval','getattr','setattr','hasattr','vars','globals','locals','dir','help','id','iter','next','super','format','pow','divmod','slice','frozenset','bytes'])PADRAO[n]??=new Nativa(n,()=>foraDoTreino(n+'()'));

function bibliotecas(m){
 const nat=(n,ps,f)=>new Nativa(n,(A,K,x)=>f(encaixa(n,ps,A,K,0),x)),num=(n,f)=>nat(n,'x!',a=>eNum(a.x)?f(nu(a.x)):falha('TypeError',`must be real number, not ${tipoDe(a.x)}`,'Aqui entra um número.'));
 const sorte=()=>Math.random();
 return{
  fazenda:new Modulo('fazenda',{...Object.fromEntries(Object.entries(FAZENDA).map(([n,[ps,f]])=>[n,Object.assign(nat(n,ps,(a,x)=>f(x.mundo,a,x)),{daRoca:true})])),Ops:new Tipo('Ops',A=>new Excecao(new Erro('Ops',A.map(texto).join(', '))))}),
  random:new Modulo('random',{random:nat('random','',()=>new Dec(sorte())),randint:nat('randint','a! b!',a=>{if(!eInt(a.a)||!eInt(a.b))falha('TypeError','randint() espera números inteiros','Exemplo: randint(1, 6) sorteia de 1 a 6.');if(a.b<a.a)falha('ValueError',`empty range in randint(${a.a}, ${a.b})`,'O primeiro número precisa ser o menor.');return a.a+Math.floor(sorte()*(a.b-a.a+1))}),choice:nat('choice','seq!',(a,x)=>{const L=[...x.anda(a.seq)];if(!L.length)falha('IndexError','Cannot choose from an empty sequence','A lista está vazia: não tem o que sortear.');return L[Math.floor(sorte()*L.length)]}),
   shuffle:nat('shuffle','x!',a=>{const L=a.x;if(!Array.isArray(L)||L.tp)falha('TypeError',`'${tipoDe(L)}' object does not support item assignment`,'O shuffle embaralha uma lista.');for(let i=L.length-1;i>0;i--){const j=Math.floor(sorte()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return null}),sample:nat('sample','population! k!',(a,x)=>{const L=[...x.anda(a.population)];if(a.k<0||a.k>L.length)falha('ValueError','Sample larger than population or is negative','Não dá para sortear mais itens do que a lista tem.');const R=[];while(R.length<a.k)R.push(L.splice(Math.floor(sorte()*L.length),1)[0]);return R})}),
  time:new Modulo('time',{sleep:nat('sleep','seconds!',function*(a){if(!eNum(a.seconds))falha('TypeError',`'${tipoDe(a.seconds)}' object cannot be interpreted as an integer`,'O sleep recebe segundos: time.sleep(2).');if(nu(a.seconds)<0)falha('ValueError','sleep length must be non-negative','O tempo não pode ser negativo.');yield{e:'tempo',ms:nu(a.seconds)*1000};return null}),time:nat('time','',()=>new Dec(Date.now()/1000))}),
  math:new Modulo('math',{pi:new Dec(Math.PI),sqrt:num('sqrt',x=>x<0?falha('ValueError',`expected a nonnegative input, got ${numTexto(x)}`,'Não existe raiz de número negativo aqui.'):new Dec(Math.sqrt(x))),floor:num('floor',Math.floor),ceil:num('ceil',x=>Math.ceil(x)||0)})
 }
}
const CONHECIDAS=new Set('os sys re json csv datetime calendar pathlib shutil glob logging openpyxl numpy pandas requests turtle pygame tkinter collections itertools functools typing decimal string selenium flask django matplotlib sqlite3 emoji'.split(' '));
const EXISTE={str:'encode expandtabs format_map isidentifier isprintable istitle maketrans partition rfind rindex rpartition rsplit translate',dict:'clear fromkeys popitem',set:'clear copy difference intersection issubset issuperset pop symmetric_difference union update isdisjoint',random:'uniform seed choices gauss',math:'sin cos tan log log10 pow factorial gcd trunc e tau',time:'strftime localtime perf_counter'};
const TRADUCAO={imprimir:'print',imprima:'print',escrever:'print',escreva:'print',mostrar:'print',mostre:'print',ler:'input',leia:'input',perguntar:'input',pergunta:'input',entrada:'input',tamanho:'len',contar:'len',inteiro:'int',texto:'str',lista:'list',somar:'sum',soma:'sum',intervalo:'range',faixa:'range',maior:'max',menor:'min',verdadeiro:'True',falso:'False',Verdadeiro:'True',Falso:'False',nada:'None',true:'True',false:'False',none:'None',null:'None'};

/* ---------- 7. a máquina que roda o script ---------- */
class Maquina{
 constructor(mundo){Object.assign(this,{mundo,passos:0,mudo:0,linha:0,fundo:0,saida:[]});this.geral={v:new Map,pai:null,nome:''};this.amb=this.geral;this.lib=Object.setPrototypeOf(bibliotecas(this),null)}
 *roda(fonte){
  const L=analisa(fonte),r=yield*this.bloco(L,this.geral);
  if(r)throw new Erro('SyntaxError',r.t==='return'?"'return' outside function":`'${r.t}' ${r.t==='break'?'outside loop':'not properly in loop'}`,r.t==='return'?'O return só vale dentro de um def.':`O ${r.t} só vale dentro de um for ou while.`,this.linha)
 }
 /* o que o Python está guardando agora: é isso que aparece na prateleira */
 potes(){const F=[];for(let a=this.amb;a;a=a.pai){const L=[];for(const[n,v]of a.v)if(!(v instanceof Nativa||v instanceof Modulo||v instanceof Tipo))L.push([n,v]);F.push({nome:a.nome,L})}return F}
 temNome(n){for(let x=this.amb;x;x=x.pai)if(x.v.has(n))return true;return false}
 *bloco(L,a){for(const s of L){const r=yield*this.faz(s,a);if(r)return r}return null}
 *faz(s,a){
  this.linha=s.l;
  if(++this.passos>20000)throw new Erro('Treino','','O script deu voltas demais e eu parei. Confira se o while tem como terminar.',s.l);
  if(!this.mudo)yield{e:'linha',l:s.l,k:s.k};
  try{return yield*this.instrucao(s,a)}
  catch(e){if(!(e instanceof Erro)){if(e instanceof RangeError&&/call stack/i.test(e.message))e=new Erro('RecursionError','maximum recursion depth exceeded','A função chama ela mesma sem parar.');else{const x=e;e=new Erro('Treino','','Esta linha é avançada demais para a fazenda. No Python de verdade ela pode funcionar.');e.causa=x}}e.linha||=this.linha;throw e}
 }
 *instrucao(s,a){
  switch(s.k){
   case'pass':return null;
   case'break':case'continue':return{t:s.k};
   case'return':return{t:'return',v:s.v?yield*this.ev(s.v,a):null};
   case'import':for(const{n,como}of s.L)this.poe(como||n.split('.')[0],this.modulo(n),a);return null;
   case'from':{
    const mod=this.modulo(s.mod);if(!s.L){for(const n in mod.tem)this.poe(n,mod.tem[n],a);return null}
    for(const{n,como}of s.L){const v=mod.tem[n];if(v===undefined){if(EXISTE[mod.nome]?.split(' ').includes(n))foraDoTreino(n);const p=parecido(n,Object.keys(mod.tem));falha('ImportError',`cannot import name '${n}' from '${s.mod}'`,p?`O nome certo é ${p}. Maiúscula conta.`:`Não existe ${n} em ${s.mod}.`)}this.poe(como||n,v,a)}return null}
   case'expr':yield*this.ev(s.v,a);return null;
   case'atrib':{const v=yield*this.ev(s.v,a);for(const x of s.L)yield*this.guarda(x,v,a);if(!this.mudo)yield{e:'guarda'};return null}
   case'aug':{const v=conta(s.op,yield*this.ev(s.alvo,a),yield*this.ev(s.v,a));yield*this.guarda(s.alvo,v,a);if(!this.mudo)yield{e:'guarda'};return null}
   case'if':{const v=verdade(yield*this.ev(s.t,a));if(!this.mudo)yield{e:'resp',v,k:'if',outro:s.s.length>0};return yield*this.bloco(v?s.c:s.s,a)}
   case'while':for(let n=0;;n++){
     if(n){this.linha=s.l;if(++this.passos>20000)throw new Erro('Treino','','O while não termina nunca, então eu parei. Alguma coisa dentro dele precisa mudar a resposta.',s.l);if(!this.mudo)yield{e:'linha',l:s.l,k:'while',volta:n}}
     const v=verdade(yield*this.ev(s.t,a));if(!this.mudo)yield{e:'resp',v,k:'while'};
     if(!v)return yield*this.bloco(s.s,a);const r=yield*this.bloco(s.c,a);if(r?.t==='break')return null;if(r?.t==='return')return r}
   case'for':{
    const it=this.anda(yield*this.ev(s.it,a));
    for(let n=0;;n++){
     const r=it.next();
     if(n){this.linha=s.l;if(++this.passos>20000)throw new Erro('Treino','','São voltas demais para a Leia. Diminua o número do range.',s.l);if(!this.mudo)yield{e:'linha',l:s.l,k:'for',volta:n}}
     if(r.done)return yield*this.bloco(s.s,a);
     yield*this.guarda(s.alvo,r.value,a);if(!this.mudo)yield{e:'guarda',volta:n};
     const c=yield*this.bloco(s.c,a);if(c?.t==='break')return null;if(c?.t==='return')return c;
    }
   }
   case'try':{
    let r=null,feito=false;
    try{
     try{r=yield*this.bloco(s.c,a);feito=true}
     catch(e){
      if(!(e instanceof Erro)||e.tipo==='Treino')throw e;
      let achou=null;
      for(const x of s.ex){this.linha=x.l;const t=x.tipo?[yield*this.ev(x.tipo,a)].flat():null;if(!t||t.some(y=>{if(!(y instanceof Tipo))falha('TypeError','catching classes that do not inherit from BaseException is not allowed','Depois do except vem o nome de um erro.');return herdeiro(e.tipo,y.nome)||y.nome==='BaseException'})){achou=x;break}}
      if(!achou)throw e;
      if(!this.mudo)yield{e:'linha',l:achou.l,k:'except',pegou:e.tipo};
      if(achou.como)this.poe(achou.como,new Excecao(e),a);
      const antes=this.pego;this.pego=e;r=yield*this.bloco(achou.c,a);this.pego=antes;
     }
     if(feito&&!r)r=yield*this.bloco(s.s,a);
    }finally{if(s.f){const l=this.linha,x=yield*this.bloco(s.f,a);this.linha=l;if(x)r=x}}
    return r
   }
   case'with':foraDoTreino('O with');
   case'def':{const P=[];for(const x of s.pars)P.push({n:x.n,tem:!!x.d,d:x.d?yield*this.ev(x.d,a):null});this.poe(s.nome,new Funcao(s.nome,P,s.c,a),a);if(!this.mudo)yield{e:'guarda'};return null}
   case'raise':{if(!s.v){if(this.pego)throw this.pego;falha('RuntimeError','No active exception to reraise','O raise sozinho só vale dentro do except.')}let v=yield*this.ev(s.v,a);if(v instanceof Tipo&&HERDA[v.nome])v=new Excecao(new Erro(v.nome,''));if(!(v instanceof Excecao))falha('TypeError','exceptions must derive from BaseException','Depois do raise vem um erro: raise ValueError("mensagem")');v.er.linha=0;v.er.dica||='Este erro foi criado pelo próprio script, com raise.';throw v.er}
   case'assert':if(!verdade(yield*this.ev(s.t,a)))falha('AssertionError',s.m?texto(yield*this.ev(s.m,a)):'','A condição do assert deu falso.');return null;
   case'global':a.fora=new Set([...(a.fora||[]),...s.L]);return null;
   case'del':for(const x of s.v.k==='tupla'?s.v.v:[s.v]){if(x.k==='nome'){this.busca(x.v,a);a.v.delete(x.v)}else if(x.k==='idx'){const o=yield*this.ev(x.o,a),i=yield*this.ev(x.i,a);if(o instanceof Dic){if(!o.tira(i))falha('KeyError',repr(i),'Este nome não está no dicionário.')}else if(Array.isArray(o)&&!o.tp){this.pega(o,i);o.splice(nu(i),1)}else falha('TypeError',`'${tipoDe(o)}' object doesn't support item deletion`,'Não dá para apagar um pedaço deste valor.')}}if(!this.mudo)yield{e:'guarda'};return null;
  }
 }
 modulo(n){
  if(this.lib[n])return this.lib[n];
  if(CONHECIDAS.has(n.split('.')[0]))falha('Treino','',`A biblioteca ${n} existe de verdade, mas aqui só tem fazenda, random, time e math.`);
  const p=parecido(n,Object.keys(this.lib));falha('ModuleNotFoundError',`No module named '${n}'`,p?`O nome certo é ${p}.`:`Não existe biblioteca com o nome ${n}.`)
 }
 poe(n,v,a){(a.fora?.has(n)?this.geral:a).v.set(n,v)}
 busca(n,a){
  for(let x=a;x;x=x.pai)if(x.v.has(n))return x.v.get(n);
  if(n in PADRAO)return PADRAO[n];
  const N=[];for(let x=a;x;x=x.pai)N.push(...x.v.keys());
  const daRoca=FAZENDA[n]&&!N.includes('plantar'),t=TRADUCAO[n],p=parecido(n,N)||parecido(n,Object.keys(PADRAO))||parecido(n,Object.keys(FAZENDA));
  falha('NameError',`name '${n}' is not defined`,/^_+$/.test(n)?'Ainda tem uma lacuna aqui: troque os ____ pelo código.':daRoca?`Faltou a linha que traz os comandos da fazenda: from fazenda import *`:t?/^[A-Z]/.test(t)?`Em Python se escreve ${t}, com maiúscula e em inglês.`:`O Python fala inglês: aqui o comando é ${t}.`:p&&p!==n?`Não existe nada chamado ${n}. Você quis dizer ${p}?`:`O Python procurou um pote com a etiqueta ${n} e não achou. Se é um texto, faltaram as aspas.`)
 }
 *lista(L,a){const R=[];for(const x of L){if(x.k==='estrela')R.push(...this.anda(yield*this.ev(x.v,a)));else R.push(yield*this.ev(x,a))}return R}
 *ev(n,a){
  switch(n.k){
   case'num':case'txt':case'const':return n.v;
   case'nome':return this.busca(n.v,a);
   case'ftxt':{let t='';for(const x of n.P){if(typeof x==='string'){t+=x;continue}let v=yield*this.ev(x.x,a);if(x.conv==='r')v=repr(v);t+=formata(v,x.spec)}return t}
   case'lista':return yield*this.lista(n.v,a);
   case'tupla':return tupla(yield*this.lista(n.v,a));
   case'conj':return new Conj(yield*this.lista(n.v,a));
   case'dic':{const P=[];for(const[c,v]of n.L)P.push([yield*this.ev(c,a),yield*this.ev(v,a)]);return new Dic(P)}
   case'fatia':return new Fatia(n.a?yield*this.ev(n.a,a):null,n.b?yield*this.ev(n.b,a):null,n.c?yield*this.ev(n.c,a):null);
   case'estrela':falha('SyntaxError',"can't use starred expression here",'O * não cabe aqui.');
   case'bin':return conta(n.op,yield*this.ev(n.a,a),yield*this.ev(n.b,a));
   case'un':{const v=yield*this.ev(n.a,a);if(n.op==='~'&&eInt(v))return~nu(v);if(!eNum(v)||n.op==='~')falha('TypeError',`bad operand type for unary ${n.op}: '${tipoDe(v)}'`,'O sinal de menos só vale para número.');const s=n.op==='-'?-1:1;return v instanceof Dec?new Dec(s*v.n):s*nu(v)||0}
   case'e':case'ou':{const x=yield*this.ev(n.a,a);return verdade(x)===(n.k==='e')?yield*this.ev(n.b,a):x}
   case'nao':return!verdade(yield*this.ev(n.a,a));
   case'comp':{
    let x=yield*this.ev(n.a,a),r=true;
    for(let i=0;i<n.O.length;i++){
     const o=n.O[i],y=yield*this.ev(n.L[i],a);
     r=o==='in'||o==='not in'?this.contem(x,y)===(o==='in'):o==='is'||o==='is not'?(x===y||eNum(x)&&eNum(y)&&tipoDe(x)===tipoDe(y)&&nu(x)===nu(y))===(o==='is'):compara(o,x,y);
     if(i<n.O.length-1&&!verdade(r))return r;x=y;
    }
    return r
   }
   case'tern':return verdade(yield*this.ev(n.t,a))?yield*this.ev(n.a,a):yield*this.ev(n.b,a);
   case'lambda':{const P=[];for(const x of n.pars)P.push({n:x.n,tem:!!x.d,d:x.d?yield*this.ev(x.d,a):null});return new Funcao('<lambda>',P,null,a,n.v)}
   case'compr':{
    const b={v:new Map,pai:a,nome:a.nome},R=[],eu=this;
    const gira=function*(k){if(k===n.F.length){R.push(n.t==='dic'?[yield*eu.ev(n.v,b),yield*eu.ev(n.v2,b)]:yield*eu.ev(n.v,b));return}const f=n.F[k];for(const x of eu.anda(yield*eu.ev(f.it,b))){yield*eu.guarda(f.alvo,x,b);let ok=true;for(const c of f.C)if(!verdade(yield*eu.ev(c,b))){ok=false;break}if(ok)yield*gira(k+1)}};
    yield*gira(0);return n.t==='dic'?new Dic(R):n.t==='conj'?new Conj(R):n.t==='gen'?new Fila(R.values()):R
   }
   case'at':return this.atributo(yield*this.ev(n.o,a),n.n);
   case'idx':return this.pega(yield*this.ev(n.o,a),yield*this.ev(n.i,a));
   case'chama':{
    const f=yield*this.ev(n.f,a),A=[],K=Object.create(null);
    for(const x of n.A){if(x.k==='estrela')A.push(...this.anda(yield*this.ev(x.v,a)));else A.push(yield*this.ev(x,a))}
    for(const x of n.K){const v=yield*this.ev(x.v,a);if(x.n===null)for(const[k,y]of v.pares())K[k]=y;else K[x.n]=v}
    if(!(f instanceof Nativa||f instanceof Tipo||f instanceof Funcao))falha('TypeError',`'${tipoDe(f)}' object is not callable`,Array.isArray(f)||f instanceof Dic?'Lista e dicionário usam colchetes: cesta[0].':'Isto é um valor, não um comando, então não leva parênteses.');
    return yield*this.chama(f,A,K)
   }
  }
 }
 *chama(f,A,K){
  if(f instanceof Funcao){
   if(++this.fundo>150){this.fundo=0;falha('RecursionError','maximum recursion depth exceeded','A função chama ela mesma sem parar.')}
   const b={v:new Map,pai:f.amb,nome:f.nome},falta=[];
   if(A.length>f.pars.length)falha('TypeError',`${f.nome}() takes ${f.pars.length} positional argument${f.pars.length===1?'':'s'} but ${A.length} ${A.length===1?'was':'were'} given`,`O comando ${f.nome} recebe ${f.pars.length} valor(es) e chegaram ${A.length}.`);
   for(const k in K)if(!f.pars.some(p=>p.n===k))falha('TypeError',`${f.nome}() got an unexpected keyword argument '${k}'`,`O comando ${f.nome} não tem o parâmetro ${k}.`);
   f.pars.forEach((p,i)=>{if(i<A.length)b.v.set(p.n,A[i]);else if(p.n in K)b.v.set(p.n,K[p.n]);else if(p.tem)b.v.set(p.n,p.d);else falta.push(p.n)});
   if(falta.length)falha('TypeError',`${f.nome}() missing ${falta.length} required positional argument${falta.length===1?'':'s'}: ${falta.map(x=>`'${x}'`).join(' and ')}`,`O ${f.nome} precisa receber um valor nos parênteses: ${falta.join(', ')}.`);
   const l=this.linha,antes=this.amb;let v=null;this.amb=b;
   try{if(!this.mudo&&f.corpo)yield{e:'entra',nome:f.nome};if(f.expr)v=yield*this.ev(f.expr,b);else{const r=yield*this.bloco(f.corpo,b);if(r?.t==='return')v=r.v}}finally{this.amb=antes}
   this.linha=l;this.fundo--;if(!this.mudo&&f.corpo)yield{e:'sai',nome:f.nome,l};return v
  }
  let r=f.f(A,K,this);
  if(Object.prototype.toString.call(r)==='[object Generator]')r=yield*r;
  return r===undefined?null:r
 }
 anda(o){
  if(Array.isArray(o))return o.values();if(typeof o==='string')return[...o].values();
  if(o instanceof Fila)return o.it;if(o instanceof Dic)return o.pares().map(x=>x[0]).values();if(o instanceof Conj)return o.itens().values();
  if(o instanceof Faixa)return o.lista().values();
  falha('TypeError',`'${tipoDe(o)}' object is not iterable`,eInt(o)?`Para repetir ${nu(o)} vezes, use range(${nu(o)}).`:o instanceof Nativa||o instanceof Funcao?`Faltaram os parênteses: ${o.nome}().`:'Isto não é uma lista para andar item por item.')
 }
 contem(x,o){
  if(typeof o==='string'){if(typeof x!=='string')falha('TypeError',`'in <string>' requires string as left operand, not ${tipoDe(x)}`,'Só dá para procurar texto dentro de texto.');return o.includes(x)}
  if(o instanceof Dic)return o.tem(x);
  for(const y of this.anda(o))if(igual(x,y))return true;return false
 }
 atributo(o,n){
  const T=o instanceof Modulo?o.nome:tipoDe(o);
  if(o instanceof Modulo){
   if(n in o.tem)return o.tem[n];if(EXISTE[o.nome]?.split(' ').includes(n))foraDoTreino(`${o.nome}.${n}`);
   const p=parecido(n,Object.keys(o.tem));falha('AttributeError',`module '${o.nome}' has no attribute '${n}'`,p?`O nome certo é ${p}. Maiúscula conta.`:`Não existe ${n} em ${o.nome}.`)
  }
  if(o instanceof Tipo&&COMANDOS[o.nome]?.[n]){const c=COMANDOS[o.nome][n];return new Nativa(n,(A,K,m)=>lig(`${o.nome}.${n}`,c,A[0]).f(A.slice(1),K,m))}
  if(o instanceof Tipo&&n==='__name__')return o.nome;
  if(COMANDOS[T]&&Object.hasOwn(COMANDOS[T],n))return lig(`${T}.${n}`,COMANDOS[T][n],o);
  if(o instanceof Excecao&&n==='args')return tupla([o.er.msg]);
  const p=parecido(n,Object.keys(COMANDOS[T]||{}));let d;
  if(o instanceof Nativa||o instanceof Funcao)d=`Faltaram os parênteses depois de ${o.nome}: ${o.nome}().${n}`;
  else if(o===null)d='Esta variável está vazia (None): o comando que deveria preencher não devolveu nada.';
  else if(Array.isArray(o)&&/^(add|push|adicionar|guardar|colocar)$/.test(n))d='Para colocar mais um item na lista, use .append(...).';
  else if(p&&p!==n)d=`O nome certo é ${p}.`;
  else if((EXISTE[T]||'').split(' ').includes(n))foraDoTreino('.'+n);
  else d=`Não existe .${n} para este tipo de valor.`;
  falha('AttributeError',`${o instanceof Tipo?`type object '${o.nome}'`:`'${T}' object`} has no attribute '${n}'`,d)
 }
 pega(o,i){
  const pos=(n,k,q)=>{const j=k<0?n+k:k;if(!Number.isInteger(j)||j<0||j>=n)falha('IndexError',`${q} index out of range`,n?`São ${n} itens, e a contagem começa no 0: o último é o [${n-1}].`:'A lista está vazia, então não tem nenhuma posição.');return j};
  const fatia=(n,f)=>{const L=[...Array(n).keys()].slice(f.a===null?undefined:nu(f.a),f.b===null?undefined:nu(f.b));if(f.c===null||f.c===1)return L;const p=nu(f.c);if(p>0)return L.filter((_,k)=>k%p===0);const a=f.a===null?n-1:nu(f.a)<0?n+nu(f.a):nu(f.a),b=f.b===null?-1:nu(f.b)<0?n+nu(f.b):nu(f.b),R=[];for(let k=Math.min(a,n-1);k>b;k+=p)R.push(k);return R};
  if(Array.isArray(o)||typeof o==='string'){
   if(i instanceof Fatia){const P=fatia(o.length,i);return typeof o==='string'?P.map(k=>o[k]).join(''):Object.assign(P.map(k=>o[k]),o.tp&&{tp:true})}
   if(!eInt(i))falha('TypeError',typeof o==='string'?`string indices must be integers, not '${tipoDe(i)}'`:`${tipoDe(o)} indices must be integers or slices, not ${tipoDe(i)}`,'Aqui entra um número: o primeiro item é o [0].');
   return o[pos(o.length,nu(i),typeof o==='string'?'string':tipoDe(o))]
  }
  if(o instanceof Dic){if(!o.tem(i)){const p=typeof i==='string'?parecido(i,o.pares().map(x=>x[0])):null,e=new Erro('KeyError',repr(i),typeof i==='string'&&this.temNome(i)?`Com aspas, ${i} é só uma palavra. Sem aspas, é a variável ${i}.`:p&&p!==i?`Não existe ${texto(i)} no dicionário. Você quis dizer ${p}?`:`Não existe ${texto(i)} no dicionário. Os nomes são: ${o.pares().map(x=>texto(x[0])).join(', ')}.`);e.chave=i;throw e}return o.pega(i)}
  if(o instanceof Faixa)return this.pega(o.lista(),i);
  falha('TypeError',o instanceof Tipo?`type '${o.nome}' is not subscriptable`:`'${tipoDe(o)}' object is not subscriptable`,o instanceof Nativa||o instanceof Funcao||o instanceof Tipo?`O comando ${o.nome} usa parênteses: ${o.nome}(...)`:'Os colchetes só servem para lista, texto e dicionário.')
 }
 *guarda(x,v,a){
  if(x.k==='nome'){this.poe(x.v,v,a);return}
  if(x.k==='tupla'||x.k==='lista'){
   const L=[...this.anda(v)];
   if(L.length!==x.v.length)falha('ValueError',L.length<x.v.length?`not enough values to unpack (expected ${x.v.length}, got ${L.length})`:`too many values to unpack (expected ${x.v.length})`,`Do lado esquerdo tem ${x.v.length} nomes e chegaram ${L.length} valores.`);
   for(let i=0;i<L.length;i++)yield*this.guarda(x.v[i],L[i],a);return
  }
  const o=yield*this.ev(x.o,a);
  if(x.k==='at')falha('AttributeError',`'${tipoDe(o)}' object has no attribute '${x.n}'`,'Não dá para guardar um valor aqui.');
  const i=yield*this.ev(x.i,a);
  if(o instanceof Dic){o.poe(i,v);return}
  if(Array.isArray(o)&&!o.tp){if(!eInt(i))falha('TypeError',`list indices must be integers or slices, not ${tipoDe(i)}`,'Numa lista, a posição é um número.');const k=nu(i)<0?o.length+nu(i):nu(i);if(k<0||k>=o.length)falha('IndexError','list assignment index out of range','A lista não tem essa posição. Para colocar no fim, use .append(...).');o[k]=v;return}
  falha('TypeError',`'${tipoDe(o)}' object does not support item assignment`,'Não dá para trocar um pedaço deste valor. Crie um novo.')
 }
}
/* um nome digitado não pode esbarrar nos nomes internos do JavaScript, como constructor e toString */
for(const T of[ESCAPE,FECHA,TRADUZ,BLOCO,COMANDOS,...Object.values(COMANDOS),NOITES,FAZENDA,PADRAO,HERDA,EXISTE,TRADUCAO])Object.setPrototypeOf(T,null);
return{Erro,analisa,Maquina,Mundo,Dec,Dic,Conj,Funcao,Excecao,texto,repr,nu,FAZENDA,NOITES,CORES,COMIDAS,acha}
})();
/* ================= OS DESENHOS =================
   Tudo aqui é SVG escrito à mão. A luz vem da esquerda, de cima.
   O chão fica em y = 0 e o meio da fazenda em x = 0. */
const Arte=(()=>{
const p=(d,f,x='')=>`<path d="${d}" fill="${f}"${x?' '+x:''}/>`;
const l=(d,c,w=3,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x?' '+x:''}/>`;
const el=(x,y,a,b,f,k='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${k?' '+k:''}/>`;
const ci=(x,y,r,f,k='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${k?' '+k:''}/>`;
const re=(x,y,w,h,f,r=0,k='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r?` rx="${r}"`:''}${k?' '+k:''}/>`;
const g=(t,s,k='')=>`<g${t?` transform="${t}"`:''}${k?' '+k:''}>${s}</g>`;
const varios=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const acaso=s=>()=>(s=(s*16807)%2147483647)/2147483647;            // sorteio que sempre dá igual

/* ---------- os meses: a luz, o verde e a árvore de cada um ---------- */
const MESES=[
 {nome:'Julho',   ceu:['#7FB2DC','#C4DDEA','#FCE0D3'],serra:['#A9B9D6','#8FA9C4','#8DAF9A'],grama:['#B9C77E','#9DB168','#7E9653'],folha:['#C9D98B','#9FB765','#7C9650'],arvore:{nome:'ipê-rosa',copa:['#FBC3DC','#EE93BE','#D26D9F'],seca:true}},
 {nome:'Agosto',  ceu:['#6FAEE2','#CBE3EE','#FBEBC4'],serra:['#AFBFD4','#9BB0BE','#A3B187'],grama:['#CFCB7C','#B5B363','#93944F'],folha:['#D3D581','#AEB65F','#89944B'],arvore:{nome:'ipê-amarelo',copa:['#FFE77A','#FBC935','#E39F1B'],seca:true}},
 {nome:'Setembro',ceu:['#79BFEB','#D3EEF5','#FFEDE2'],serra:['#A7C3DD','#8DB5C1','#8DBD8B'],grama:['#B4D480','#93BD63','#73A04E'],folha:['#C4E08A','#93C062','#6D9E4C'],arvore:{nome:'ipê-branco',copa:['#FFFFFF','#F3EFF4','#D5CEDD'],seca:true}},
 {nome:'Outubro', ceu:['#74B9EC','#CDEAF6','#F6E6F3'],serra:['#A5BEDE','#89B2C0','#83B985'],grama:['#AAD57B','#86BD5C','#669E48'],folha:['#BBE284','#88C25C','#639F48'],arvore:{nome:'jacarandá',copa:['#CDBBF2','#A78CDC','#8369BF']}},
 {nome:'Novembro',ceu:['#69B5EC','#C6E8F6','#FFF0DB'],serra:['#9FBCDD','#83AFBC','#78B47A'],grama:['#A1D272','#7CB954','#5E9A42'],folha:['#A9DB74','#77BA52','#55963F'],arvore:{nome:'jabuticabeira',copa:['#A9DB74','#6FAF4D','#4C8A3D'],fruta:'#3A2140',tronco:true}},
 {nome:'Dezembro',ceu:['#5CA9E6','#BCE1F4','#FFE9CC'],serra:['#97B5DA','#7AA8B8','#69A972'],grama:['#98CD6C','#72B24F','#54923E'],folha:['#A2D56E','#6CB24D','#4B8D3C'],arvore:{nome:'flamboyant',copa:['#FF9C6B','#EE5B3C','#C43C2C']}},
 {nome:'Janeiro', ceu:['#4FA3E8','#B2DEF6','#FFF3CF'],serra:['#8FB1DB','#73A5B8','#60A56C'],grama:['#94CC66','#6CAF4B','#4E8F3B'],folha:['#9BD268','#64AD49','#44883A'],arvore:{nome:'mangueira',copa:['#8CC95E','#559B45','#3B7A39'],fruta:'#F5A03C',grande:true}},
 {nome:'Fevereiro',ceu:['#5AA8E6','#BFE2F3','#FFE8C6'],serra:['#95B3D9','#79A8B8','#68A96F'],grama:['#9BCD69','#74B14E','#55913E'],folha:['#A2D36C','#6EB04D','#4D8C3C'],arvore:{nome:'goiabeira',copa:['#A8D574','#74B154','#528E42'],fruta:'#DDE36A',grande:true}},
 {nome:'Março',   ceu:['#6BAFE3','#CFE4F0','#FFDFD0'],serra:['#A0B5DA','#86A9BC','#78AB7B'],grama:['#A6CC70','#82B155','#629143'],folha:['#AFD175','#7EB056','#5C8E44'],arvore:{nome:'quaresmeira',copa:['#D39AE4','#A65CC4','#7F3E9E']}},
 {nome:'Abril',   ceu:['#7DB4DD','#DCE6E8','#FFDDB8'],serra:['#AFB9D6','#99ABB9','#97AE7E'],grama:['#BCCB72','#9CB058','#7B9047'],folha:['#C6CF77','#9DB058','#798F47'],arvore:{nome:'paineira',copa:['#FFC0D0','#F18BA8','#CF6286']}},
 {nome:'Maio',    ceu:['#86B1D8','#DDDFEA','#FFD3BE'],serra:['#B3B6D4','#9FA8BC','#A0AB83'],grama:['#C0C673','#A2AC59','#808C48'],folha:['#CBC974','#A5AA57','#818A47'],arvore:{nome:'mexeriqueira',copa:['#A9BF62','#7C9B49','#5B7B3C'],fruta:'#F58A2C',grande:true}},
 {nome:'Junho',   ceu:['#6D86C4','#C9A9CB','#FFB991'],serra:['#8F8DBD','#7E86A8','#7F9478'],grama:['#A9B469','#8A9A53','#6B7D44'],folha:['#B1B668','#8B9A52','#6A7C43'],arvore:{nome:'árvore de luzes',copa:['#8FA85C','#668548','#4A673B'],luzes:true}}
];
const NOITE={ceu:['#1E1B4B','#3A2F72','#8A5A8C']},AURORA={ceu:['#3B3F7A','#8A6C9F','#F0A38F']};

/* ---------- céu ---------- */
const nuvem=(x,y,k,c1='#fff',c2='#E7EDF6')=>g(`translate(${x} ${y}) scale(${k})`,el(0,0,62,17,c2)+ci(-28,-10,21,c1)+ci(4,-22,29,c1)+ci(34,-9,19,c1)+el(0,-3,58,13,c1));
const ceu=()=>{const r=acaso(77);return`<defs><linearGradient id="gc" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-420" y2="-120"><stop offset="0" stop-color="var(--ceu1)"/><stop offset=".6" stop-color="var(--ceu2)"/><stop offset="1" stop-color="var(--ceu3)"/></linearGradient><radialGradient id="gs"><stop offset=".18" stop-color="#FFF6CF" stop-opacity=".95"/><stop offset=".3" stop-color="#FFEFB6" stop-opacity=".5"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>
<rect x="-1600" y="-1500" width="3200" height="1420" fill="url(#gc)" class="ceuR"/>
<g class="estrelas">${varios(80,i=>ci((r()*1700-850).toFixed(0),(-130-r()*760).toFixed(0),(.9+r()*1.7).toFixed(1),'#FFF6DC',i%4?'':`class="pisca" style="animation-delay:${(-r()*5).toFixed(1)}s"`))}</g>
<g class="lua">${ci(0,0,26,'#FFF3D1')}${ci(-10,-9,4.500,'#EBD9AC')}${ci(8,6,6,'#EBD9AC')}${ci(9,-12,2.600,'#EBD9AC')}</g>
<g class="sol">${ci(0,0,120,'url(#gs)')}${ci(0,0,30,'#FFF3BF')}${ci(0,0,25,'#FFE58A')}</g>
<g class="nuvens">${nuvem(-215,-292,.95)}${nuvem(150,-338,.72)}${nuvem(420,-270,1.05)}${nuvem(-520,-330,.8)}${nuvem(-30,-430,.62)}${nuvem(700,-390,.9)}${nuvem(-800,-250,1.1)}</g>`};

/* ---------- a serra ao fundo ---------- */
const araucaria=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,re(-2,-52,4,52,'#7A6252')+[[-52,26],[-62,20],[-71,13]].map(([a,b])=>p(`M${-b} ${a+3}C${-b*.7} ${a+12} ${b*.7} ${a+12} ${b} ${a+3}C${b*.9} ${a-4} ${b*.4} ${a-3} 0 ${a-2}C${-b*.4} ${a-3} ${-b*.9} ${a-4} ${-b} ${a+3}Z`,'var(--mata)')).join(''));
const serra=()=>`<defs>${[1,2,3].map(n=>`<linearGradient id="gm${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--serra${n})"/><stop offset="1" stop-color="var(--nevoa)"/></linearGradient>`).join('')}</defs>
${p('M-1600 0V-170C-1500 -200 -1400 -160 -1300 -186S-1130 -236 -1050 -214S-930 -168 -860 -178C-800 -186 -776 -222 -730 -226S-664 -204 -620 -206C-570 -208 -552 -236 -512 -250C-486 -259 -470 -240 -446 -232S-392 -226 -354 -236C-320 -245 -306 -274 -276 -283C-256 -289 -246 -270 -226 -262S-176 -240 -140 -238C-96 -236 -82 -258 -48 -266C-24 -271 -14 -292 10 -297C28 -300 38 -280 58 -270S108 -244 148 -240C194 -236 214 -260 250 -266S318 -240 366 -234S446 -250 486 -246S580 -204 660 -200S800 -232 880 -214S1040 -170 1140 -190S1360 -240 1600 -180V0Z','url(#gm1)')}
${p('M-1600 0V-132C-1480 -160 -1360 -120 -1240 -140S-1040 -186 -940 -160S-780 -128 -700 -150S-560 -196 -470 -178S-330 -142 -240 -158S-90 -204 0 -190S150 -148 240 -164S390 -208 480 -186S640 -140 740 -156S940 -196 1050 -170S1320 -130 1600 -160V0Z','url(#gm2)')}
${p('M-1600 0V-100C-1440 -128 -1300 -92 -1160 -108S-900 -142 -760 -120S-540 -92 -420 -112S-200 -148 -70 -132S130 -96 250 -114S480 -146 610 -122S860 -96 1000 -116S1340 -140 1600 -108V0Z','url(#gm3)')}
<g opacity=".9">${araucaria(-300,-112,.92)}${araucaria(-268,-116,.7)}${araucaria(372,-120,.95)}${araucaria(404,-124,.72)}${araucaria(-620,-104,1)}${araucaria(700,-108,.9)}${araucaria(30,-120,.6)}</g>
<g fill="var(--mata)" opacity=".5">${varios(4,j=>varios(13,i=>`<ellipse cx="${-196+i*15+j*7}" cy="${-116+j*9-Math.sin(i/12*3.1)*8}" rx="4.600" ry="2.800"/>`))}</g>`;

/* ---------- a árvore do mês ---------- */
function arvore(a){
 const r=acaso(a.nome.length*977+31),[c1,c2,c3]=a.copa,k=a.grande?1.06:1;
 const T=[[-54,-112,37],[-20,-148,43],[28,-150,42],[62,-114,38],[6,-110,48],[-36,-88,27],[46,-86,29]];
 let s=el(8,2,74,9,'rgba(60,45,60,.16)')+p('M-11 4C-8 -24 -9 -50 -4 -74L-34 -104L-27 -110L2 -86L4 -122H12L13 -84L40 -112L47 -106L20 -72C16 -46 18 -20 24 4C14 0 0 0 -11 4Z','#8B6A55')+p('M8 4C10 -30 9 -60 13 -84L40 -112L47 -106L20 -72C16 -46 18 -20 24 4Z','#6F5244');
 const tufo=(L,c)=>L.map(([x,y,q])=>ci(x,y,q,c)).join('');
 s+=tufo(T,c2)+tufo([[70,-98,20],[52,-84,20],[30,-78,20],[8,-82,17],[84,-112,15],[62,-112,16]],c3)+tufo([[20,-112,15],[36,-120,18],[54,-128,13],[4,-104,11]],c3)+tufo([[-38,-160,17],[-20,-170,19],[0,-162,16],[-24,-151,17]],c1)+tufo([[-72,-122,14],[-58,-132,16],[-46,-122,13]],c1)+tufo([[30,-172,15],[46,-164,13],[18,-164,10]],c1)+tufo([[-14,-120,13],[0,-126,12],[-26,-114,9]],c1);
 if(!a.fruta&&!a.luzes)s+=varios(34,i=>{const t=r()*6.28,q=Math.sqrt(r());return ci((4+Math.cos(t)*q*82).toFixed(0),(-118+Math.sin(t)*q*56).toFixed(0),(2+r()*2.4).toFixed(1),i%3?c1:c3,'opacity=".9"')});
 if(a.fruta&&!a.tronco)s+=[[-58,-104],[-34,-138],[-8,-116],[18,-140],[40,-108],[62,-126],[24,-92],[-30,-88],[-14,-158],[50,-152]].map(([x,y])=>ci(x,y,6.500,a.fruta)+ci(x-2,y-2,2,'rgba(255,255,255,.55)')).join('');
 if(a.tronco)s+=varios(26,i=>{const t=i/26,x=(i%2?-6:12)+(r()*8-4)+(t>.7?(i%2?-14:14)*(t-.7)*3:0);return ci(x.toFixed(1),(-6-t*88).toFixed(1),(3+r()*1.3).toFixed(1),a.fruta)+ci((x-1).toFixed(1),(-7-t*88).toFixed(1),1,'rgba(255,255,255,.6)')});
 return g('',s)
}

/* ---------- a casa, com jeito de roça brasileira ---------- */
const janela=(x,luz=true)=>g(`translate(${x} -46)`,re(-31,-20,13,40,'#2F66A3',1.500)+re(18,-20,13,40,'#2F66A3',1.500)+l('M-28 -12H-21M-28 -4H-21M-28 4H-21M-28 12H-21M21 -12H28M21 -4H28M21 4H28M21 12H28','#6F9CCB',2)+re(-19,-22,38,44,'#3D79BB',2)+re(-15,-18,30,36,'#5B7A96',1,'class="vidro"')+p('M-15 -18H15V-9C8 -4 4 -9 0 -13C-4 -9 -8 -4 -15 -9Z','#F7A6BF')+l('M0 -18V18M-15 2H15','#3D79BB',2.600)+re(-23,20,46,7,'#8B5E45',2)+varios(6,i=>ci(-18+i*7.200,19-(i%2)*3,4,i%3?'#F0618C':'#FFD166')));
const casa=()=>g('',el(20,2,128,10,'rgba(60,45,60,.17)')+re(38,-158,20,40,'#EFE3D6',2)+re(52,-158,6,40,'#D6C4B6')+re(34,-163,28,8,'#B95A41',2)+re(-98,-90,196,92,'#FFF8EF')+p('M48 -90H98V2H70C60 -30 56 -60 48 -90Z','#E9DDEB')+re(-98,-16,196,18,'#4F8ACB')+re(-98,-16,196,3,'#7FAEDF')
 +p('M-116 -84L-82 -140H82L116 -84Z','#D2714F')+p('M30 -140H82L116 -84H48Z','#B95A41')+l('M-70 -138L-96 -88M-46 -139L-64 -88M-22 -139L-32 -88M2 -139V-88M26 -139L34 -88M50 -139L68 -88','#E58F6B',2.200,'opacity=".7"')+varios(17,i=>p(`M${-116+i*13.650} -85a6.820 6.820 0 0 0 13.650 0Z`,i>11?'#A34C36':'#C2623F'))
 +janela(-58)+janela(60)+re(-17,-70,36,72,'#2F66A3',3)+re(-13,-66,28,68,'#4F8ACB',2)+l('M1 -66V2','#2F66A3',2)+l('M-9 -58V-38H-3V-58ZM5 -58V-38H11V-58Z','#2F66A3',1.800)+ci(-3,-28,2,'#FFD166')+ci(5,-28,2,'#FFD166')+re(-26,0,54,6,'#D9C6B8',2)+re(-22,-2,46,4,'#EFE3D6',1),'class="casa"');

/* ---------- cerca e porteira ---------- */
const cerca=(a,b)=>{let s='';for(let x=a;x<=b;x+=44)s+=g(`translate(${x} 0) rotate(${((x*7)%5)-2})`,p('M-5 0V-37L0 -43L5 -37V0Z','#F6E8DA')+p('M1.500 0V-41.200L5 -37V0Z','#DCC7B7'));return re(a-6,-31,b-a+12,6,'#EAD6C6',2)+re(a-6,-15,b-a+12,6,'#EAD6C6',2)+s};
const porteira=()=>g('',el(6,2,70,7,'rgba(60,45,60,.15)')+re(-58,-104,12,106,'#A9785A',2)+re(-50,-104,4,106,'#8B5E45')+re(48,-104,12,106,'#A9785A',2)+re(56,-104,4,106,'#8B5E45')+re(-66,-112,134,12,'#BC8A69',3)+re(-66,-104,134,4,'#96694E')+varios(4,i=>re(-44,-52+i*13,90,7,i%2?'#C99A78':'#D6AA88',2))+p('M-44 -46L40 -10L44 -16L-40 -52Z','#BC8A69')+re(-44,-54,6,54,'#A9785A',1)+re(40,-54,6,54,'#A9785A',1),'class="porteira"');
// o letreiro quebra em duas linhas quando o nome é comprido
const letreiro=t=>{const P=t.trim().split(/\s+/);if(t.length<=11||P.length<2)return[t.trim()];let m=null;for(let i=1;i<P.length;i++){const a=P.slice(0,i).join(' '),b=P.slice(i).join(' '),d=Math.max(a.length,b.length);if(!m||d<m.d)m={d,L:[a,b]}}return m.L};
const letra=L=>Math.min(L.length>1?23:29,Math.max(10,225/Math.max(6,...L.map(x=>x.length))));
const placa=(t='')=>{const L=letreiro(t),f=letra(L),X={'&':'&amp;','<':'&lt;','>':'&gt;'};return g('',l('M-46 -101V-92M48 -101V-92','#6F5244',2)+re(-64,-93,130,46,'#F4D9B0',5)+re(-64,-54,130,7,'#DDB98A',3)+l('M-56 -84H58M-56 -62H20','#E9CDA0',1.300)+L.map((x,i)=>`<text x="1" y="${L.length>1?-82+i*22:-71}" text-anchor="middle" dominant-baseline="central" class="placaT" style="font-size:${f}px">${x.replace(/[&<>]/g,c=>X[c])}</text>`).join(''),'class="placa"')};

/* ---------- a Leia, de chapéu de palha ---------- */
const PELO='#4A3340',PELO2='#362430',MEL='#E08A3C',MEL2='#F2B26B';
const olhos=`<g class="o-abre">${el(-23,-97,9.500,11.500,'#FFF7E3')}${el(23,-97,9.500,11.500,'#FFF7E3')}${el(-22,-96,6.500,9,'#2A1A24')}${el(24,-96,6.500,9,'#2A1A24')}${ci(-19.500,-100,2.900,'#fff')}${ci(26.500,-100,2.900,'#fff')}</g><g class="o-fecha">${l('M-32 -96Q-23 -89 -14 -96M14 -96Q23 -89 32 -96','#FFE7C9',3.200)}</g><g class="o-feliz">${l('M-32 -92Q-23 -104 -14 -92M14 -92Q23 -104 32 -92','#FFE7C9',3.600)}</g>`;
const cabeca=()=>g('translate(0 -8)',
 p('M-50 -112L-44 -152Q-42 -157 -37 -154L-12 -130Z',PELO)+p('M50 -112L44 -152Q42 -157 37 -154L12 -130Z',MEL)+p('M-44 -118L-40 -144L-23 -129ZM44 -118L40 -144L23 -129Z','#F3A5B4')
 +el(0,-94,57,46,PELO)+p('M14 -128C34 -132 52 -118 56 -98C58 -84 50 -70 36 -66C26 -80 20 -104 14 -128Z',MEL)+p('M-5 -134H5C4 -120 6 -100 10 -86H-10C-6 -100 -4 -120 -5 -134Z',MEL2)+p('M30 -130C54 -120 62 -96 54 -72C44 -58 24 -50 4 -49C30 -62 42 -94 30 -130Z','rgba(30,10,30,.16)')+l('M-49 -108C-46 -118 -40 -125 -32 -130','rgba(255,255,255,.28)',4)
 +ci(-10,-79,13.500,'#FFF1E0')+ci(10,-79,13.500,'#FFF1E0')+el(-36,-81,9,5.500,'#F08FA5','opacity=".75"')+el(36,-81,9,5.500,'#F08FA5','opacity=".8"')+p('M-5.500 -89H5.500Q6.500 -88 0 -81.500Q-6.500 -88 -5.500 -89Z','#E8718C')+l('M0 -82V-79M-9 -78.500Q-4.500 -72.500 0 -78.500Q4.500 -72.500 9 -78.500','#4A2A38',2.400)+l('M-26 -84L-54 -89M-26 -79L-55 -77M26 -84L54 -89M26 -79L55 -77','#FFF1E0',1.700,'opacity=".75"')+olhos
 +g('translate(0 -131) rotate(-5)',el(0,2,60,12.500,'#D9A441')+el(0,-.5,60,11.500,'#F3CB6B')+p('M-31 0C-32 -26 -20 -35 0 -35S32 -26 31 0C20 5 -20 5 -31 0Z','#F7D77F')+p('M10 -34.500C26 -31 32 -20 31 0C26 2.600 18 3.800 10 4.300C16 -8 16 -24 10 -34.500Z','#E2B352')+p('M-31.500 -3C-20 4 20 4 31.500 -3L31 -11.500C20 -5 -20 -5 -31 -11.500Z','#D94F7C')+l('M-22 -25Q0 -31 21 -25M-27 -16Q0 -21 27 -16','#D9A441',1.300,'opacity=".7"')+g('translate(-9 -32) rotate(-13) scale(1.150)',p('M-11 1L-14 -15L-6.500 -7L0 -18L6.500 -7L14 -15L11 1Z','#FFC21F')+p('M3 -13L6.500 -7L14 -15L11 1H5C7 -4 6 -9 3 -13Z','#E39A12')+re(-12,-2,24,6,'#FFDF6B',2.500)+ci(-14,-15,2.400,'#FFDF6B')+ci(0,-18,2.600,'#FFDF6B')+ci(14,-15,2.400,'#FFDF6B')+ci(0,1,2.300,'#E8487A')),'class="chapeu"')
 ,'class="cabeca"');
const leia=()=>`<g class="leia-c">
 <g class="rabo">${p('M20 -26C44 -22 62 -34 64 -56C65 -70 56 -78 49 -74C43 -70 47 -64 50 -59C53 -46 44 -38 22 -40Z',PELO)}${p('M64 -56C64.500 -66 60 -74 54 -75.500C48 -76 45 -70 50 -59C54 -57 59 -55 64 -56Z',MEL)}</g>
 <g class="perna pe">${re(-21,-26,17,22,'#3C6EA5',6)}${re(-22,-10,19,6,'#6F9CCB',3)}${el(-13,-3,12,6.500,PELO)}</g><g class="perna pd">${re(4,-26,17,22,'#335F90',6)}${re(3,-10,19,6,'#5C8ABA',3)}${el(14,-3,12,6.500,MEL)}</g>
 <g class="tronco">${p('M-27 -18C-31 -44 -24 -66 -14 -72H14C24 -66 31 -44 27 -18C16 -13 -16 -13 -27 -18Z','#F0719A')}${p('M-27 -18C-29 -30 -28.500 -40 -26.500 -48H26.500C28.500 -40 29 -30 27 -18C16 -13 -16 -13 -27 -18Z','#3C6EA5')}${p('M9 -15C17 -26 18 -38 15 -48H26.500C28.500 -40 29 -30 27 -18C22 -15.500 16 -15 9 -15Z','#335F90')}${re(-13,-62,26,20,'#4B7FB8',3)}${re(-7,-57,14,9,'#3C6EA5',2)}${l('M-12 -60L-17 -71M12 -60L17 -71','#4B7FB8',5)}${ci(-11,-58,2.400,'#FFD166')}${ci(11,-58,2.400,'#FFD166')}</g>
 <g transform="translate(-19 -62)"><g class="braco be"><g transform="translate(19 62)">${p('M-19 -67C-28 -66 -34 -56 -37 -47L-27 -42C-24 -48 -20 -54 -15 -58Z','#E25F8A')}${ci(-33,-41,7.500,PELO)}</g></g></g>
 <g transform="translate(19 -62)"><g class="braco bd"><g transform="translate(-19 62)"><g class="tem"></g>${p('M19 -67C28 -66 34 -56 37 -47L27 -42C24 -48 20 -54 15 -58Z','#E25F8A')}${ci(33,-41,7.500,MEL)}</g></g></g>
 ${g('translate(0 -10) scale(.8)',cabeca())}</g>`;
const regador=()=>g('',p('M8 -16L34 -30L37 -25L12 -6Z','#7FB9C4')+p('M31 -35L43 -28L39 -21L30 -26Z','#5E9BA8')+p('M-18 -20H12L15 8C10 12 -16 12 -21 8Z','#8CC6D1')+p('M2 -20H12L15 8C12 10 8 11 3 11C7 0 6 -10 2 -20Z','#69A7B4')+l('M-17 -16C-34 -18 -34 6 -20 4','#5E9BA8',4.500)+l('M-10 -21C-8 -32 6 -32 8 -21','#5E9BA8',4)+el(-3,-20,15,3.500,'#B5DEE5'));

/* ---------- as plantas: 0 semente, 1 broto, 2 crescendo, 3 pronta ---------- */
const folha=(x,y,r,k,c1,c2)=>g(`translate(${x} ${y}) rotate(${r}) scale(${k})`,p('M0 0C10 -8 22 -8 32 0C22 8 10 8 0 0Z',c1)+p('M0 0C10 8 22 8 32 0C20 2 10 2 0 0Z',c2));
const V1='#8FCB5E',V2='#5FA545',V3='#3F8240';
const semente=()=>el(0,2,17,6,'#7A4630')+el(0,0,13,4.500,'#9A6144')+ci(-4,-1,2.200,'#F0D9A8')+ci(4,0,2.200,'#F0D9A8');
const broto=()=>l('M0 2C0 -6 -1 -12 0 -18',V2,3.500)+folha(0,-16,-28,.72,V1,V2)+folha(0,-16,208,.72,V1,V3);
const folhudo=(k=1)=>g(`scale(${k})`,l('M0 2V-34',V2,4)+folha(0,-12,-20,.95,V1,V2)+folha(0,-12,200,.95,V1,V3)+folha(0,-26,-46,.86,V1,V2)+folha(0,-26,226,.86,V1,V3)+folha(0,-34,-88,.7,V1,V2));
const PLANTAS={
 cenoura:{noites:1,pronta:()=>p('M-11 3C-12 -6 -7 -10 0 -10S12 -6 11 3Z','#F28A34')+p('M3 -9.500C9 -8 11.500 -4 11 3H4Z','#D96F22')+[-58,-28,0,28,58].map((a,i)=>g(`translate(0 -8) rotate(${a})`,l('M0 0C2 -14 0 -28 0 -40',i%2?V2:V3,3)+varios(4,j=>l(`M0 ${-12-j*8}L${-8+j} ${-19-j*8}M0 ${-12-j*8}L${8-j} ${-19-j*8}`,i%2?V1:V2,3))) ).join(''),
  item:()=>g('rotate(24)',p('M-10 -14C-12 -2 -4 18 0 26C4 18 12 -2 10 -14C6 -20 -6 -20 -10 -14Z','#F28A34')+p('M4 -18C9 -17 11.500 -12 10 -8C8 6 3 18 0 26C4 8 8 -4 4 -18Z','#D96F22')+l('M-8 -6H-2M-5 4H0M3 -2H8','#C9611B',1.800)+folha(0,-17,-62,.62,V1,V2)+folha(0,-17,-118,.62,V1,V3)+folha(0,-17,-90,.76,V1,V2))},
 morango:{noites:1,pronta:()=>[-150,-120,-60,-30].map((a,i)=>g(`translate(0 -2) rotate(${a+90})`,l('M0 0V-22',V3,3)+el(0,-30,12,11,i%2?V1:V2)+l('M0 -22V-38',V3,1.500))).join('')+el(0,-24,13,12,V1)+[[-23,-4],[21,-6],[-2,-8],[9,-20]].map(([x,y])=>g(`translate(${x} ${y})`,p('M-8 -5C-9 4 -3 11 0 12C3 11 9 4 8 -5C5 -9 -5 -9 -8 -5Z','#E5384F')+p('M3 -8C7 -7 8.500 -5 8 -3C7 5 3 10 0 12C3 5 5 -1 3 -8Z','#BF2440')+p('M-8 -6L-3 -4L0 -9L3 -4L8 -6L4 -10H-4Z',V2)+ci(-3,0,1,'#FFE08A')+ci(1,4,1,'#FFE08A')+ci(3,-1,1,'#FFE08A'))).join('')+g('translate(-13 -27)',varios(5,i=>g(`rotate(${i*72})`,el(0,-5,3.200,4.400,'#fff')))+ci(0,0,2.800,'#FFD23F')),
  item:()=>g('scale(1.700)',p('M-10 -7C-11 5 -4 14 0 15C4 14 11 5 10 -7C6 -12 -6 -12 -10 -7Z','#E5384F')+p('M4 -11C9 -9 11 -6 10 -3C8 7 4 12 0 15C4 6 6 -2 4 -11Z','#BF2440')+p('M-10 -8L-4 -5L0 -11L4 -5L10 -8L5 -13H-5Z',V2)+[[-5,-1],[0,3],[5,0],[-2,8],[3,8]].map(([x,y])=>ci(x,y,1.200,'#FFE08A')).join(''))},
 alface:{noites:1,pronta:()=>p('M-34 -4C-40 -16 -30 -26 -22 -24C-22 -36 -8 -42 0 -36C8 -42 22 -36 22 -24C30 -26 40 -16 34 -4C26 6 -26 6 -34 -4Z','#6DB24A')+p('M-26 -4C-32 -14 -22 -22 -15 -19C-14 -30 -4 -33 1 -27C8 -32 17 -27 15 -18C23 -21 30 -13 25 -4C18 3 -19 3 -26 -4Z','#93CE5C')+p('M-15 -4C-20 -13 -11 -18 -6 -15C-4 -23 5 -23 7 -15C13 -18 20 -12 15 -4C9 1 -9 1 -15 -4Z','#C3E886')+l('M0 -2V-14M-8 -4L-13 -12M8 -4L13 -12','#A5D76C',2),
  item:()=>g('translate(0 18) scale(.95)',PLANTAS.alface.pronta())},
 tomate:{noites:2,meio:()=>g('scale(.96)',tomateiro('#A9CB4B','#7FA638')),pronta:()=>tomateiro('#E8452F','#BE2E25'),
  item:()=>el(0,3,20,18,'#E8452F')+p('M6 -14.500C18 -12 21 -2 19 8C16 18 6 21.500 -2 21C10 14 13 -2 6 -14.500Z','#BE2E25')+el(-8,-4,5,3.500,'#FF8A73','transform="rotate(-30 -8 -4)"')+p('M-12 -13L-3 -12L0 -20L3 -12L12 -13L5 -8L7 -1L0 -6L-7 -1L-5 -8Z',V2)},
 milho:{noites:2,meio:()=>g('scale(.8)',milharal(false)),pronta:()=>milharal(true),
  item:()=>g('rotate(18)',p('M-10 -12C-10 -24 -4 -30 0 -30S10 -24 10 -12V12C10 20 -10 20 -10 12Z','#FFD34A')+varios(6,j=>varios(4,i=>el(-6.500+i*4.300,-20+j*6.200,2,2.600,i>1?'#E9AE24':'#FFE58F')))+p('M-13 2C-16 16 -8 28 0 30C-4 20 -4 10 -13 2Z',V1)+p('M13 2C16 16 8 28 0 30C4 20 4 10 13 2Z',V2))},
 'abóbora':{noites:3,meio:()=>g('scale(.74)',aboboreira('#A8C257','#7F9E42','#6C8A3A')),pronta:()=>aboboreira('#F29238','#D97324','#B95A1C'),item:()=>g('translate(0 16) scale(.8)',abobora('#F29238','#D97324','#B95A1C'))},
 girassol:{noites:2,meio:()=>g('scale(.8)',l('M0 2C-3 -30 2 -60 0 -84',V2,5)+folha(0,-26,-24,1,V1,V2)+folha(0,-38,205,1,V1,V3)+ci(0,-90,12,V1)+ci(0,-90,7,V3)),pronta:()=>l('M0 2C-3 -30 2 -60 0 -84',V2,5.500)+folha(0,-24,-24,1.120,V1,V2)+folha(0,-38,205,1.120,V1,V3)+g('translate(0 -94)',flor()),item:()=>g('scale(.86)',flor())},
 melancia:{noites:3,meio:()=>g('scale(.72)',melanciaD()),pronta:()=>l('M-34 -2C-40 -20 -24 -34 -12 -30',V2,3)+folha(-34,-6,200,.8,V1,V2)+folha(-20,-30,240,.8,V1,V3)+g('translate(4 -22)',melanciaD()),item:()=>g('scale(.72)',melanciaD())}
};
function tomateiro(c1,c2){return re(-1.500,-92,3.500,94,'#A9785A')+l('M0 0C-6 -20 6 -40 0 -60S2 -78 0 -84',V2,4)+[[-20,-26,-160],[20,-34,-20],[-18,-54,-155],[18,-62,-28],[-6,-80,-120],[8,-82,-60]].map(([x,y,r],i)=>folha(x*.2,y,r,1,i%2?V1:V2,V3)).join('')+[[-17,-30,10.500],[17,-46,10],[-13,-60,9],[8,-22,9]].map(([x,y,r])=>ci(x,y,r,c1)+p(`M${x+r*.3} ${y-r*.950}A${r} ${r} 0 0 1 ${x-r*.2} ${y+r*.980}A${r*1.300} ${r*1.300} 0 0 0 ${x+r*.3} ${y-r*.950}Z`,c2)+ci(x-r*.35,y-r*.35,r*.22,'rgba(255,255,255,.6)')+p(`M${x-5} ${y-r+1}L${x} ${y-r-4}L${x+5} ${y-r+1}L${x} ${y-r+4}Z`,V3)).join('')}
function milharal(e){return l('M0 2C-2 -34 2 -72 0 -112',V2,6)+l('M2 2C0 -34 4 -72 2 -108',V3,2)+[[-18,1,-30],[-34,-1,-34],[-54,1,-38],[-72,-1,-40],[-90,1,-50]].map(([y,s,r])=>g(`translate(0 ${y}) scale(${s} 1)`,p('M0 0C12 -20 30 -28 44 -14C32 -16 16 -10 0 7Z',s>0?V1:V2)+l('M2 1C14 -13 28 -20 41 -15',V3,1.300,'opacity=".6"'))).join('')+(e?[[9,-50,20],[-10,-68,-20]].map(([x,y,r])=>g(`translate(${x} ${y}) rotate(${r})`,p('M-7 -8C-7 -19 -3 -24 0 -24S7 -19 7 -8V9H-7Z','#FFD34A')+varios(4,j=>varios(3,i=>el(-4+i*4,-17+j*5.500,1.700,2.200,i>1?'#E9AE24':'#FFE999')))+p('M-9 -6C-11 6 -6 14 0 15C-2 8 -4 0 -9 -6Z',V1)+p('M9 -6C11 6 6 14 0 15C2 8 4 0 9 -6Z',V2)+l('M0 -24C-3 -30 -6 -30 -8 -28M0 -24C2 -31 6 -32 8 -29','#B4643A',1.800))).join('')+l('M0 -112V-128M0 -114L-9 -125M0 -114L9 -125M0 -116L-5 -130M0 -116L5 -130','#E2B352',2.600):'')}
function abobora(a,b,c){return el(-17,-15,17,17,a)+el(17,-15,17,17,b)+el(-8,-16,15,19,a)+el(9,-16,15,19,b)+el(0,-16,13,20,a)+l('M-10 -32C-15 -22 -15 -10 -10 0M10 -32C15 -22 15 -10 10 0',c,1.700,'opacity=".6"')+el(-17,-22,4,6,'rgba(255,255,255,.35)')+p('M-4 -34C-5 -42 -2 -47 5 -47L6 -42C2 -42 3 -38 4 -34Z','#6E8B3A')}
function aboboreira(a,b,c){return l('M20 -4C40 -8 40 -26 30 -30',V2,3)+folha(26,-28,-30,.86,V1,V2)+folha(-24,-8,215,.95,V1,V3)+g('scale(1.050)',abobora(a,b,c))+folha(-6,-40,190,.7,V1,V2)}
function flor(){return varios(14,i=>g(`rotate(${i*360/14})`,p('M0 -15C-7 -22 -5 -32 0 -37C5 -32 7 -22 0 -15Z',i%2?'#FFC62B':'#FFDB5C')))+ci(0,0,17,'#7A4630')+ci(0,0,12,'#5B3226')+varios(12,i=>ci((Math.cos(i*.524)*8.500).toFixed(1),(Math.sin(i*.524)*8.500).toFixed(1),1.500,'#A9683E'))+ci(0,0,2,'#A9683E')}
function melanciaD(){return el(0,0,32,24,'#4E9A46')+['M-24 -15C-17 -5 -17 8 -23 16','M-10 -22C-4 -8 -5 10 -11 22','M7 -23C12 -8 12 9 6 23','M21 -17C25 -6 25 7 20 18'].map(d=>l(d,'#2F6B38',5)).join('')+p('M10 -23C28 -18 35 -4 31 8C27 19 12 25 -2 24C18 16 22 -4 10 -23Z','rgba(20,40,30,.18)')+el(-14,-12,8,4,'rgba(255,255,255,.35)','transform="rotate(-25 -14 -12)"')+l('M2 -24C4 -30 10 -32 14 -30',V3,3.500)}
function planta(n,fase){const P=PLANTAS[n];if(!P)return'';return fase<=0?semente():fase===1?broto():fase===2?(P.meio?P.meio():folhudo(.9)):P.pronta()}
const item=n=>PLANTAS[n]?PLANTAS[n].item():COISAS[n]?.()||'';

/* ---------- bichos ---------- */
const galinha=(c='#FFF4E2',c2='#F3D3A6',c3='#DDAF78')=>g('',el(0,1,20,4,'rgba(60,45,60,.16)')+l('M-4 -8V0M5 -8V0M-8 0H0M1 0H9','#E9A33A',2.600)+p('M-24 -30C-28 -40 -20 -42 -14 -34C-8 -30 0 -30 6 -34C8 -42 14 -46 20 -42C24 -38 22 -30 21 -24C19 -12 10 -6 0 -6C-14 -6 -22 -14 -24 -30Z',c)+p('M-14 -25C-6 -30 6 -28 8 -19C4 -12 -8 -11 -14 -25Z',c2)+p('M6 -7.500C15 -12 19.500 -20 21 -26C22 -16 16 -5 0 -6C2 -6.300 4 -6.700 6 -7.500Z',c3,'opacity=".7"')+p('M9 -43C8 -50 13 -50 14 -46C15 -52 20 -51 20 -45C24 -46 24 -41 21 -40L10 -40Z','#E0413C')+p('M23 -37L31 -34L23 -31Z','#F2A93B')+el(22,-28,2.800,4.200,'#E0413C')+ci(17,-37,2.200,'#33222B'),'class="galinha-c"');
const pintinho=()=>g('',l('M-2 -4V0M3 -4V0','#E9A33A',1.800)+ci(0,-9,7.500,'#FFDF6B')+ci(5,-17,5.500,'#FFE88F')+p('M10 -17L14 -15.500L10 -14Z','#F2A93B')+ci(7,-18,1.200,'#33222B')+p('M-4 -11C0 -13 4 -10 2 -7C-1 -5 -4 -7 -4 -11Z','#F3C843'));
const bemtevi=()=>g('',l('M-2 -4V2M3 -4V2','#3A2A2A',1.700)+p('M-13 -12L-30 -6L-28 -2L-10 -6Z','#7A5A3A')+p('M-14 -14C-14 -24 -4 -30 6 -28C16 -26 18 -14 12 -7C6 -1 -8 -2 -14 -14Z','#FFD23F')+p('M-14 -14C-10 -24 0 -26 4 -22C2 -14 -4 -8 -14 -9Z','#8A6843')+p('M-4 -30C0 -38 14 -38 18 -30C19 -26 17 -23 14 -22H-2C-5 -24 -5 -27 -4 -30Z','#2E2228')+p('M-4 -30C2 -35 12 -35 18 -30L17 -27.500C11 -31 3 -31 -4.500 -27Z','#FFFDF4')+p('M-1 -22H14C13 -18 1 -18 -1 -22Z','#FFFDF4')+p('M17 -29L28 -26L17 -24Z','#2E2228')+ci(10,-26.500,1.700,'#FFFDF4'));
const capivara=()=>g('',el(2,2,62,8,'rgba(60,45,60,.17)')+re(-40,-16,13,18,'#83583A',5)+re(18,-16,13,18,'#83583A',5)+p('M-54 -34C-56 -60 -32 -72 -4 -70C24 -70 40 -58 40 -34C40 -14 24 -10 -8 -10S-52 -14 -54 -34Z','#B5804F')+p('M10 -69C30 -66 40 -54 40 -34C40 -14 24 -10 -8 -10C16 -18 24 -44 10 -69Z','#9A693F')+re(-30,-14,13,16,'#93643F',5)+re(26,-14,13,16,'#93643F',5)+p('M14 -84C16 -96 34 -98 48 -94C62 -91 70 -82 69 -70C68 -58 58 -54 44 -54C26 -54 12 -62 14 -84Z','#C08B59')+p('M52 -93C64 -90 70 -82 69 -70C68 -58 58 -54 48 -54C60 -62 62 -80 52 -93Z','#8F6140')+el(22,-94,6,7,'#9A693F')+el(22,-93,3,4,'#6F4A30')+l('M38 -79Q43 -76 48 -79','#4A2F20',2.800)+el(65,-80,2,3,'#4A2F20')+l('M52 -64Q58 -61 64 -65','#4A2F20',2.200)+el(40,-68,5,3,'#E58F7B','opacity=".6"'),'class="capivara-c"');

/* ---------- as prendas: cada mês deixa uma coisa na fazenda ---------- */
const chitaFlor=(x,y,k,c)=>g(`translate(${x} ${y}) scale(${k})`,varios(5,i=>g(`rotate(${i*72})`,el(0,-4,3,4.200,c)))+ci(0,0,2,'#FFD23F'));
const PRENDAS={
 espantalho:()=>g('',el(0,2,24,4,'rgba(60,45,60,.15)')+re(-3,-92,6,94,'#A9785A',2)+re(-40,-72,80,6,'#A9785A',3)+p('M-34 -78H34L36 -62L16 -60L18 -30H-18L-16 -60L-36 -62Z','#E8487A')+chitaFlor(-8,-50,1.100,'#FFF1E0')+chitaFlor(9,-42,1,'#FFD9E4')+chitaFlor(-24,-69,.8,'#FFF1E0')+chitaFlor(24,-69,.8,'#FFF1E0')+l('M-38 -76L-46 -80M-38 -70L-47 -68M-38 -64L-45 -58M38 -76L46 -80M38 -70L47 -68M38 -64L45 -58M-14 -30L-17 -20M-6 -30L-7 -18M6 -30L7 -18M14 -30L17 -20','#E2B352',2.600)+ci(0,-90,15,'#F4D9B0')+ci(-5,-92,1.800,'#4A2F20')+ci(5,-92,1.800,'#4A2F20')+l('M-6 -86Q0 -81 6 -86','#4A2F20',2)+el(0,-101,24,5,'#D9A441')+p('M-13 -101C-13 -116 13 -116 13 -101Z','#F3CB6B')),
 vasos:()=>[[0,'#F0618C'],[24,'#FFD166'],[-24,'#B79BEA']].map(([x,c])=>g(`translate(${x} 0)`,p('M-9 -14H9L6 2H-6Z','#C9694B')+re(-10,-17,20,5,'#DB7F5F',2)+l('M0 -17V-26M-5 -17L-8 -25M5 -17L8 -25',V2,2)+ci(0,-29,5.500,c)+ci(-9,-27,4.500,c)+ci(9,-27,4.500,c)+ci(0,-29,1.900,'#FFF7E3'))).join(''),
 galinheiro:()=>g('',el(4,2,46,6,'rgba(60,45,60,.15)')+re(-30,-14,6,16,'#8B5E45')+re(24,-14,6,16,'#8B5E45')+re(-36,-54,72,42,'#F2B8C6',3)+p('M14 -54H36V-12H20C24 -28 20 -42 14 -54Z','#DB95A8')+varios(5,i=>l(`M${-24+i*13} -52V-14`,'#E3A1B3',1.600))+p('M-46 -50L0 -84L46 -50Z','#D2714F')+p('M0 -84L46 -50H16Z','#B95A41')+p('M-11 -12V-30A11 11 0 0 1 11 -30V-12Z','#6B4436')+l('M-9 -10L-30 2M9 -10L-12 2M-16 -6H2M-23 -2H-5','#C99A78',3)),
 tonel:()=>g('',el(3,2,28,5,'rgba(60,45,60,.15)')+p('M-22 -46C-26 -30 -26 -14 -21 0H21C26 -14 26 -30 22 -46Z','#B98058')+p('M6 -46H22C26 -30 26 -14 21 0H8C14 -14 13 -32 6 -46Z','#96643F')+l('M-23.500 -34Q0 -29 23.500 -34M-24 -12Q0 -7 24 -12','#6F7F8C',3.400)+el(0,-46,22,6,'#7A4F33')+el(0,-46,18,4.200,'#8CC9E8')+el(-5,-47,7,1.500,'#D3EEFA')),
 catavento:()=>g('',l('M-16 2L-4 -118M16 2L4 -118M-14 -20H14M-11 -50H11M-8 -80H8M-14 -20L11 -50M14 -20L-11 -50M-11 -50L8 -80M11 -50L-8 -80','#9AA7B4',3)+p('M2 -122L34 -130V-112Z','#E8487A')+ci(0,-122,4,'#6F7F8C')),
 rede:()=>g('',re(-52,-62,6,64,'#8B5E45',2)+re(46,-62,6,64,'#8B5E45',2)+l('M-46 -52L-32 -38M46 -52L32 -38','#F6E8DA',2)+p('M-34 -40C-22 -14 22 -14 34 -40C24 -28 -24 -28 -34 -40Z','#FFD166')+p('M-34 -40C-26 -24 26 -24 34 -40C22 -6 -22 -6 -34 -40Z','#F29238')+l('M-22 -25V-12M-11 -21V-7M0 -20V-6M11 -21V-7M22 -25V-12','#FFF1E0',2.400)),
 milharada:()=>varios(9,i=>g(`translate(${-72+i*18} ${(i%2)*4}) scale(.42)`,milharal(true))),
 banca:()=>g('',el(2,2,58,7,'rgba(60,45,60,.16)')+re(-48,-92,5,94,'#A9785A',1)+re(43,-92,5,94,'#A9785A',1)+re(-52,-40,104,10,'#C99A78',2)+re(-48,-30,96,30,'#F4D9B0')+p('M10 -30H48V0H24C28 -10 20 -22 10 -30Z','#DDB98A')+varios(7,i=>p(`M${-56+i*16} -96H${-40+i*16}V-76A8 8 0 0 1 ${-56+i*16} -76Z`,i%2?'#FFF8EF':'#E8487A'))+p('M-56 -96L-46 -110H46L56 -96Z','#D03A6B')+g('translate(-32 -48) scale(.52)',PLANTAS.tomate.item())+g('translate(-14 -47) scale(.5)',PLANTAS.tomate.item())+g('translate(8 -48) scale(.62)',PLANTAS.milho.item())+g('translate(32 -52) scale(.56)',PLANTAS['abóbora'].item())),
 varal:()=>g('',re(-62,-70,5,72,'#A9785A',2)+re(57,-70,5,72,'#A9785A',2)+l('M-60 -66Q0 -54 60 -66','#6F5244',1.800)+varios(3,j=>varios(4,i=>re(-44+i*12,-62+j*12+Math.abs(1.500-i)*-.6,12,12,['#F7A6BF','#FFD166','#8CC6D1','#B79BEA','#F29238','#A5D76C'][(i+j*2)%6])))+re(12,-60,32,28,'#FFF8EF',1)+re(12,-38,32,4,'#E8487A')+varios(4,i=>re(-44+i*19+(i>1?10:0),-66+(i===1||i===2?3:0),3,8,'#8B5E45',1)),'class="varal-c"')
};
const BANDEIRA={rosa:'#E8487A',amarelo:'#FFC62B',azul:'#3D79BB',verde:'#4E9A46',branco:'#FFFDF4',roxo:'#8E63C7',laranja:'#F2822C',vermelho:'#D93A2F',lilás:'#B79BEA'};
const bandeirinha=c=>p('M-9 0H9V24L0 17L-9 24Z',BANDEIRA[c]||'#E8487A')+p('M3 0H9V24L3 19Z','rgba(40,20,50,.14)');
const fogueira=()=>g('',el(0,3,46,9,'rgba(50,30,40,.3)')+`<g class="fogo"><g class="ch ch1">${p('M-24 -8C-30 -34 -10 -42 -8 -66C10 -52 6 -40 14 -34C20 -40 18 -46 18 -50C32 -36 30 -14 22 -6Z','#F2622C')}</g><g class="ch ch2">${p('M-16 -8C-20 -26 -6 -32 -3 -48C8 -38 6 -28 11 -24C18 -20 18 -10 14 -6Z','#FF9E2C')}</g><g class="ch ch3">${p('M-9 -8C-11 -18 -3 -22 -1 -32C7 -24 9 -14 7 -6Z','#FFE07A')}</g></g>`+[[-1,'#8B5E45'],[1,'#A9785A']].map(([s,c])=>g(`scale(${s} 1)`,p('M-34 -4L26 -20L29 -11L-31 5Z',c)+el(-32.500,.5,3.500,4.800,'#E2C29C'))).join(''));
const COISAS={
 pamonha:()=>p('M-20 -10L16 -16L22 6L-14 14Z','#D9E08A')+p('M2 -13.500L16 -16L22 6L8 9Z','#B9C565')+l('M-17 2L20 -5M-3 -13L3 10','#8A9A45',2.600)+el(2,-2,4,3,'#E9EDB0'),
 canjica:()=>p('M-22 -6H22C20 12 10 16 0 16S-20 12 -22 -6Z','#7FB9D9')+p('M8 -6H22C20 12 10 16 0 16C10 10 12 2 8 -6Z','#5B97BC')+el(0,-6,22,6,'#FFFDF4')+varios(7,i=>ci(-13+i*4.400,-6+(i%3-1)*1.700,1.700,'#F3E3C0'))+ci(-5,-7,1.200,'#A8623A')+ci(7,-5,1.200,'#A8623A'),
 bolo:()=>p('M-24 -4C-24 -14 24 -14 24 -4V10C24 18 -24 18 -24 10Z','#F2B84B')+p('M6 -11C18 -10 24 -8 24 -4V10C24 14 16 16 6 16.500C12 6 12 -4 6 -11Z','#D9962F')+el(0,-4,24,7,'#FFD978')+el(0,-4,7,2.200,'#C98427')+l('M-24 4Q0 12 24 4','#FFE9AE',1.800),
 'paçoca':()=>varios(3,i=>g(`translate(${[-11,10,0][i]} ${[6,6,-7][i]})`,re(-10,-8,20,14,'#D9A15E',2)+re(3,-8,7,14,'#B97F42',2))),
 pipoca:()=>p('M-13 -6H13L9 17H-9Z','#FFFDF4')+varios(3,i=>p(`M${-11+i*8} -6h4l-1 23h-3Z`,'#E8487A'))+[[-10,-10],[-3,-14],[5,-13],[11,-9],[0,-8]].map(([x,y])=>ci(x,y,5.500,'#FFF3C8')).join('')+[[-9,-9],[4,-13],[0,-7]].map(([x,y])=>ci(x,y,1.800,'#F3C843')).join(''),
 ovo:()=>p('M0 -11C6 -11 9 -2 9 3C9 8.500 5 11 0 11S-9 8.500 -9 3C-9 -2 -6 -11 0 -11Z','#FFEBD2')+p('M3 -10C7 -7 9 -2 9 3C9 8.500 5 11 0 11C5 7 6 -3 3 -10Z','#EFCFA9')+el(-3,-3,1.800,3,'#fff'),
 moeda:()=>ci(0,0,10,'#E9A820')+ci(0,-1,9,'#FFD23F')+ci(0,-1,6,'none','stroke="#E9A820" stroke-width="1.800"')
};
const caixaOvos=n=>g('',p('M-42 -6H42L38 14H-38Z','#B9A7CE')+p('M10 -6H42L38 14H14Z','#9B86B5')+varios(6,i=>g(`translate(${-31+i*12.400} -6) scale(.62)`,i<n?COISAS.ovo():''))+p('M-42 -6Q-36 4 -31 -6Q-25 4 -18.500 -6Q-12 4 -6 -6Q0 4 6 -6Q12 4 18.500 -6Q25 4 31 -6Q36 4 42 -6L40 4H-40Z','#CDBDE0'));
const cesta=()=>g('',l('M-20 -14C-18 -40 18 -40 20 -14','#A9683E',4.500)+p('M-24 -14H24L18 12H-18Z','#D99A55')+p('M6 -14H24L18 12H4C10 4 10 -6 6 -14Z','#B97A3B')+l('M-22 -6H22M-20 2H20','#A9683E',2,'opacity=".7"')+re(-27,-18,54,7,'#E8B273',3));

/* ---------- a barra de chita: o tecido que forra o caderno ---------- */
function chita(){
 const flor=(x,y,k,c,c2,m)=>g(`translate(${x} ${y}) scale(${k})`,varios(6,i=>g(`rotate(${i*60})`,p('M0 0C-14 -8 -13 -27 0 -30C13 -27 14 -8 0 0Z',c)+p('M0 -4C-6 -10 -5 -20 0 -22C5 -20 6 -10 0 -4Z',c2)))+ci(0,0,8,m)+varios(6,i=>ci((Math.cos(i*1.047)*5).toFixed(1),(Math.sin(i*1.047)*5).toFixed(1),1.400,'#8B3A2E')));
 const F=(x,y,r,k)=>g(`translate(${x} ${y}) rotate(${r}) scale(${k})`,p('M0 0C10 -14 30 -16 44 0C30 12 10 12 0 0Z','#2F7D54')+p('M0 0C12 2 30 4 44 0C30 12 10 12 0 0Z','#1F6142')+l('M4 0H38','#7CC08F',1.600));
 const A=[[60,62,1.200,'#FFFDF4','#FFC2D4','#FFC62B'],[196,40,1,'#FFC62B','#F2822C','#FFF3C8'],[150,150,1.250,'#4E8FD0','#BFE0F7','#FFC62B'],[30,176,.92,'#FFC62B','#F2822C','#FFF3C8'],[226,190,.98,'#FFFDF4','#FFC2D4','#FFC62B']];
 let s='';for(const dx of[-240,0,240])for(const dy of[-240,0,240])s+=g(`translate(${dx} ${dy})`,F(86,86,35,1)+F(30,96,130,.9)+F(170,66,100,.85)+F(222,62,40,.7)+F(112,176,165,.9)+F(186,170,-20,.8)+F(52,190,20,.8)+F(150,108,-100,.8)+[[118,28],[104,120],[206,112],[90,220],[176,218],[8,120],[8,30]].map(([x,y])=>ci(x,y,4.500,'#FFD9E4')+ci(x,y,1.800,'#C22158')).join('')+A.map(a=>flor(...a)).join(''));
 return`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" fill="#D92B66"/>${s}</svg>`
}
/* a fita estreita que arremata a beirada, com flores inteiras */
function fita(){
 const flor=(x,c,c2,m)=>g(`translate(${x} 12) scale(.330)`,varios(6,i=>g(`rotate(${i*60})`,p('M0 0C-14 -8 -13 -27 0 -30C13 -27 14 -8 0 0Z',c)+p('M0 -4C-6 -10 -5 -20 0 -22C5 -20 6 -10 0 -4Z',c2)))+ci(0,0,9,m)),fo=(x,r)=>g(`translate(${x} 12) rotate(${r}) scale(.340)`,p('M0 0C10 -14 30 -16 44 0C30 12 10 12 0 0Z','#2F7D54')+l('M4 0H38','#7CC08F',2));
 return`<svg xmlns="http://www.w3.org/2000/svg" width="150" height="24" viewBox="0 0 150 24"><rect width="150" height="24" fill="#D92B66"/>${[25,75,125].map(x=>fo(x+4,-24)+fo(x-4,204)).join('')}${flor(25,'#FFFDF4','#FFC2D4','#FFC62B')}${flor(75,'#FFC62B','#F2822C','#FFF3C8')}${flor(125,'#6FA9E0','#D3EAFB','#FFC62B')}${[0,50,100,150].map(x=>ci(x,12,2.200,'#FFD9E4')).join('')}</svg>`
}
for(const T of[PLANTAS,COISAS,BANDEIRA])Object.setPrototypeOf(T,null); // texto digitado não esbarra nos nomes internos do JavaScript
return{letra,fita,MESES,NOITE,AURORA,PLANTAS,PRENDAS,COISAS,BANDEIRA,ceu,serra,arvore,casa,cerca,porteira,placa,leia,regador,planta,item,galinha,pintinho,bemtevi,capivara,bandeirinha,fogueira,caixaOvos,cesta,chita,g,l,p,el,ci,re,nuvem,folha,broto}
})();
/* ================= AS MISSÕES =================
   Uma por mês, de julho a junho. ‹a› é uma lacuna do script.
   dia() monta a fazenda de cada rodada; metas recebe o que aconteceu. */
const IMP='from fazenda import *\n\n';
const entre=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const M=[
{id:'bomdia',titulo:'Bom dia, fazenda',novo:'print',
 oi:'Gato não obedece ninguém. Mas, se você pedir em Python, eu abro uma exceção.',
 pedido:'Ainda está escuro. Faça a Leia dar bom dia e acordar a fazenda.',
 aprende:['O print mostra um texto na tela. O texto vai entre aspas, para o Python saber onde ele começa e onde termina.','print("Oi!")'],
 cod:'‹a›(‹b›)',
 pecas:['"Bom dia, fazenda!"','imprimir','Bom dia, fazenda!','print'],certo:{a:'print',b:'"Bom dia, fazenda!"'},
 dia:()=>({n:0}),aurora:true,
 metas:[['A Leia deu bom dia',R=>R.saida.trim()!=='','O print rodou, mas não tinha texto. Coloque alguma coisa entre as aspas.']],
 dicas:['O Python fala inglês: o comando que mostra um texto na tela é print.','O texto precisa de aspas dos dois lados: "assim".'],
 fim:'Sua primeira linha de Python fez o sol nascer.',brinque:'Toque em Digitar, troque o texto entre as aspas e rode de novo.',prenda:'O bem-te-vi acordou e ficou morando na cerca.',icone:'sol'},

{id:'cenoura',titulo:'A primeira cenoura',novo:'ordem das linhas',
 oi:'Eu faço uma coisa de cada vez, na ordem em que você escrever.',
 pedido:'Coloque os comandos em ordem para a Leia colher uma cenoura.',
 aprende:['O Python lê de cima para baixo, uma linha por vez. Os parênteses no fim fazem o comando acontecer.','dormir()'],
 cod:IMP+'‹a›\n‹b›\n‹c›\n‹d›',
 pecas:['colher()','dormir()','plantar("cenoura")','regar()'],certo:{a:'plantar("cenoura")',b:'regar()',c:'dormir()',d:'colher()'},
 dia:()=>({n:1}),
 metas:[['Uma cenoura colhida',R=>R.mundo.colhidos.length>0,'Ainda não teve colheita. Depois que a planta cresce, falta o colher().']],
 dicas:['A semente vem primeiro. Sem ela, não tem o que regar.','Planta regada cresce de noite: plantar, regar, dormir e só então colher.'],
 fim:'Quatro linhas, uma cenoura. A ordem faz parte do programa.',brinque:'Troque cenoura por girassol. Ele leva duas noites para abrir: que linhas faltam?',prenda:'O espantalho chegou para cuidar da horta.',icone:'cenoura'},

{id:'pote',titulo:'O pote com etiqueta',novo:'variável',
 oi:'Eu guardo as coisas em potes com etiqueta. O Python também, e chama isso de variável.',
 pedido:'Guarde a palavra morango na variável semente e plante os três canteiros com ela.',
 aprende:['Variável é um pote com etiqueta. O sinal = guarda o valor dentro, e depois você usa só o nome.','fruta = "manga"'],
 cod:IMP+'‹a› = "morango"\nplantar(semente)\nandar()\nplantar(‹b›)\nandar()\nplantar(‹c›)',
 pecas:['semente','"semente"','semente','semente'],certo:{a:'semente',b:'semente',c:'semente'},
 dia:()=>({n:3}),
 metas:[['Três morangos plantados',R=>R.mundo.lotes.every(l=>l?.planta==='morango'),R=>R.mundo.lotes.some(l=>l&&l.planta!=='morango')?'Nasceu outra planta. O pedido são três morangos.':'Ainda tem canteiro vazio. São três: plantar, andar, plantar, andar, plantar.']],
 dicas:['A etiqueta do pote é a mesma em todas as linhas: semente.','Com aspas, é só uma palavra. Sem aspas, o Python abre o pote e usa o que está dentro.'],
 fim:'Agora, para trocar a plantação inteira, basta mudar uma linha.',brinque:'Na linha 3, troque "morango" por "melancia" e rode de novo.',prenda:'Três vasos de flor enfeitam a varanda.',icone:'morango'},

{id:'nome',titulo:'O nome da fazenda',novo:'input',
 oi:'No Portugol, quem lê o teclado é o comando leia. No Python é o input. Eu continuo sendo só a gata.',
 pedido:'A porteira está sem placa. Pergunte o nome da fazenda e escreva a resposta na placa.',
 aprende:['O input faz uma pergunta e devolve o que a pessoa digitou. O sinal + emenda dois textos.','cor = input("Que cor? ")'],
 cod:IMP+'nome = ‹a›("Nome da fazenda? ")\nplaca("Fazenda " ‹b› ‹c›)',
 pecas:['"nome"','+','print','nome','input','='],certo:{a:'input',b:'+',c:'nome'},
 dia:()=>({n:0,cenario:'porteira'}),
 metas:[['A placa mostra o nome que você digitou',R=>!!R.respostas[0]?.trim()&&(R.mundo.placa||'').includes(R.respostas[0].trim()),R=>R.respostas.length&&!R.respostas[0].trim()?'A resposta ficou vazia. Rode de novo e digite um nome.':/nome$/.test(R.mundo.placa||'')?'A placa ficou com a palavra nome. Sem as aspas, o Python usa o que você digitou.':'A placa precisa ter a resposta do input.']],
 dicas:['Quem faz a pergunta e espera a resposta é o input.','O + emenda "Fazenda " com o que está no pote nome. Sem aspas no nome.'],
 fim:'A fazenda ganhou nome, e quem escolheu foi você.',brinque:'Emende mais um pedaço: placa("Fazenda " + nome + " e família")',prenda:'A placa ficou na porteira, com o nome que você deu.',icone:'placa'},

{id:'ovos',titulo:'Os ovos da Filó',novo:'contas',
 oi:'A Filó bota uma quantidade diferente todo dia. Faça a conta funcionar com qualquer número.',
 pedido:'Cada caixa leva 6 ovos. Calcule quantas caixas ficam cheias e quantos ovos sobram.',
 aprende:['// divide e fica só com a parte inteira. % é o que sobra da divisão. Com 7 ovos e caixas de 2, dá 3 caixas e sobra 1.','7 // 2     # dá 3\n7 % 2      # dá 1'],
 cod:IMP+'ovos = contar_ovos()\ncaixas = ovos ‹a› 6\nsobra = ovos ‹b› 6\nembalar(caixas)\nprint("Sobraram", sobra)',
 pecas:['*','%','/','//'],certo:{a:'//',b:'%'},
 dia:()=>{const L=[8,9,10,13,15,16,17,19,20,22,23];return{n:0,ovos:L[entre(0,10)],cenario:'ovos'}},
 metas:[['As caixas cheias foram embaladas',R=>R.mundo.caixas===Math.floor(R.mundo.ovos/6),R=>`Com ${R.mundo.ovos} ovos dá para encher ${Math.floor(R.mundo.ovos/6)} caixas. Aqui foram ${R.mundo.caixas}.`],
  ['A sobra está certa',R=>+(R.saida.match(/-?\d+(\.\d+)?/g)||[]).pop()===R.mundo.ovos%6,R=>`Depois das caixas cheias, sobram ${R.mundo.ovos%6} no ninho. Qual sinal dá o resto da divisão?`]],
 dicas:['Repartir é dividir. A barra dupla // não deixa caixa pela metade.','O que sobra da divisão é o sinal %.'],
 fim:'A conta vale para qualquer quantidade de ovos.',brinque:'Rode de novo: a Filó muda o número e o script continua certo.',prenda:'O galinheiro ficou pronto, e a Filó se mudou para a fazenda.',icone:'ovo'},

{id:'chuva',titulo:'Chuva de verão',novo:'if e else',
 oi:'Regar planta na chuva? Tenho mais o que fazer. Dormir, por exemplo.',
 pedido:'Se estiver chovendo, a Leia descansa. Senão, ela rega. O mesmo script vai rodar num dia de sol e num dia de chuva.',
 aprende:['O if faz uma pergunta de sim ou não. Se for sim, roda o que está dentro dele. Se for não, roda o que está no else. Quem está dentro começa 4 espaços para a direita.','if chovendo():\n    descansar()'],
 cod:IMP+'‹a› chovendo():\n    ‹b›\n‹c›:\n    ‹d›',
 pecas:['regar()','else','if','print','descansar()'],certo:{a:'if',b:'descansar()',c:'else',d:'regar()'},
 dia:v=>({n:1,lotes:[['alface',0,1]],chuva:v===1}),voltas:['Dia de sol','Dia de chuva'],
 metas:[['No sol, a Leia regou',R=>R.dias[0].mundo.regas>0,'No dia de sol a alface ficou com sede. Quando não chove, é hora de regar.'],['Na chuva, a Leia descansou',R=>R.dias[1]?.mundo.descansos>0,'No dia de chuva a Leia não descansou.']],
 dicas:['A palavra que faz a pergunta é if. A que cuida do resto é else.','Logo abaixo do if vai o que acontece quando chove.'],
 fim:'Um script só, dois dias diferentes, e ele decidiu sozinho.',brinque:'Em Digitar, coloque um print dentro do if para a Leia reclamar da chuva.',antes:'plantar("alface")',prenda:'O tonel agora guarda água da chuva.',icone:'chuva'},

{id:'tomate',titulo:'O tomate verde',novo:'while',
 oi:'Tomate não tem pressa. Eu também não. Só me diga até quando.',
 pedido:'Ninguém sabe quantos dias o tomate leva para ficar vermelho. Enquanto estiver verde, a Leia rega e dorme.',
 aprende:['O while repete o que está dentro dele enquanto a resposta for sim. O verde() olha a planta e responde True (sim) ou False (não).','while verde():\n    dormir()'],
 cod:IMP+'plantar("tomate")\n‹a› verde():\n    ‹b›\n    ‹c›\ncolher()',
 pecas:['dormir()','if','regar()','while'],certo:{a:'while',b:'regar()',c:'dormir()'},
 dia:()=>({n:1,sorteia:{tomate:entre(3,5)}}),
 metas:[['Tomate vermelho colhido',R=>R.mundo.colhidos.includes('tomate'),'Ainda não teve colheita de tomate.']],
 dicas:['O if pergunta uma vez só. Para perguntar de novo a cada noite, use while.','Primeiro a água, depois a noite: a planta só cresce se dormiu regada.'],
 fim:'O while esperou o tempo certo, sem você contar os dias.',brinque:'Troque tomate por melancia. O resto do script nem precisa mudar.',prenda:'Um catavento novo puxa água do poço.',icone:'tomate'},

{id:'cesta',titulo:'A cesta cheia',novo:'lista',
 oi:'Três canteiros no ponto e uma cesta só. No Python, essa cesta se chama lista.',
 pedido:'Colha tudo, guarde na lista cesta e mostre o que foi colhido primeiro.',
 aprende:['Lista guarda vários valores em ordem, entre colchetes. O append coloca mais um no fim. A primeira posição é a 0.','frutas = ["uva", "figo"]\nfrutas[0]  # "uva"'],
 cod:IMP+'cesta = ‹a›\ncesta.append(colher())\nandar()\ncesta.‹b›(colher())\nandar()\ncesta.append(colher())\nprint(cesta)\nprint("Primeiro:", cesta[‹c›])',
 pecas:['1','[]','0','append','""'],certo:{a:'[]',b:'append',c:'0'},
 dia:()=>({n:3,lotes:[['alface',1,1],['tomate',2,2],['abóbora',3,3]]}),
 metas:[['Três colheitas na lista',R=>R.v('cesta')?.length===3,'A lista cesta precisa terminar com três itens.'],['Mostrou a primeira colheita',R=>{const c=R.v('cesta'),l=R.saida.trim().split('\n').pop();return!!c&&l.includes(c[0])&&!l.includes(c[1])},R=>`A primeira colheita foi ${R.v('cesta')?.[0]||'outra'}. A contagem das posições começa no 0.`]],
 dicas:['Uma lista vazia são dois colchetes: []. As aspas "" são um texto vazio.','O primeiro item da lista fica na posição 0, não na 1.'],
 fim:'Uma variável, três colheitas, tudo em ordem.',brinque:'Mostre também quantos itens tem: print(len(cesta))',antes:'preparar("alface", "tomate", "abóbora")',prenda:'A colcha de retalhos foi para o varal.',icone:'cesta'},

{id:'milho',titulo:'Milho para o São João',novo:'for',
 oi:'O povo da roça diz: milho plantado em março, no dia de São José, fica no ponto para o São João.',
 pedido:'São 6 canteiros. Plante e regue milho em todos, sem escrever 6 vezes a mesma coisa.',
 aprende:['O for repete um número certo de vezes. range(3) conta 0, 1, 2: são três voltas. A cada volta, a variável guarda o número da vez.','for vez in range(3):\n    andar()'],
 cod:IMP+'‹a› vez in range(‹b›):\n    plantar("milho")\n    regar()\n    ‹c›',
 pecas:['5','while','andar()','6','for','voltar()'],certo:{a:'for',b:'6',c:'andar()'},
 dia:()=>({n:6}),
 metas:[['Milho nos 6 canteiros',R=>R.mundo.lotes.every(l=>l?.planta==='milho'),R=>`Tem milho em ${R.mundo.lotes.filter(l=>l?.planta==='milho').length} de 6 canteiros. Quantas voltas o range deu?`],['Todos regados',R=>R.mundo.lotes.every(l=>l&&(l.molhado||l.dias)),'Faltou água em algum canteiro.']],
 dicas:['Para repetir um número certo de vezes, a palavra é for. E range(6) dá 6 voltas.','No fim de cada volta, a Leia precisa ir para o próximo canteiro.'],
 fim:'Três linhas dentro do for fizeram o trabalho de dezoito.',brinque:'Mostre o número da vez: coloque print(vez) dentro do for.',prenda:'O milharal cresceu no fundo da fazenda.',icone:'milho'},

{id:'feira',titulo:'Dia de feira',novo:'dicionário',
 oi:'A capivara veio comprar e trouxe o dinheiro contado. Some direitinho, que ela confere.',
 pedido:'Some o preço de cada item do pedido e cobre o total.',
 aprende:['Dicionário liga um nome a um valor, entre chaves. Para saber o valor, você pergunta pelo nome.','idade = {"Leia": 4}\nidade["Leia"]  # 4'],
 cod:IMP+'precos = {\n    "milho": 3,\n    "tomate": 5,\n    "abóbora": 9\n}\ntotal = ‹a›\nfor item in ver_pedido():\n    total = total + precos[‹b›]\ncobrar(‹c›)',
 pecas:['"item"','total','0','precos','item'],certo:{a:'0',b:'item',c:'total'},
 dia:()=>{const N=['milho','tomate','abóbora'],p=[...N];p.splice(entre(0,2),1);p.push(N[entre(0,2)],N[entre(0,2)]);return{n:0,pedido:p,cenario:'feira'}},
 metas:[['A capivara pagou o valor certo',R=>R.mundo.cobrado===R.mundo.pedido.reduce((s,x)=>s+PRECO[x],0),R=>{const c=R.mundo.pedido.reduce((s,x)=>s+PRECO[x],0);return R.mundo.cobrado==null?'Faltou cobrar o total.':`O pedido soma ${c} e você cobrou ${R.mundo.cobrado}. O total começa em 0?`}]],
 dicas:['Antes de somar, o total é zero.','A cada volta, item guarda o nome da vez. Sem aspas, precos[item] acha o preço dele.'],
 fim:'O dicionário soube cada preço, e o for somou o pedido inteiro.',brinque:'Mude um preço no dicionário e rode de novo.',prenda:'A capivara gostou tanto que resolveu ficar.',icone:'moeda'},

{id:'comando',titulo:'Um comando só seu',novo:'def',
 oi:'Plantar, regar, andar, plantar, regar, andar. Cansei. Me ensine uma palavra só.',
 pedido:'Crie o comando cuidar, que planta, rega e anda. Depois, use em três canteiros.',
 aprende:['O def cria um comando novo. O nome entre parênteses é um pote que recebe o valor na hora de usar.','def cumprimentar(nome):\n    print("Oi,", nome)'],
 cod:IMP+'‹a› cuidar(planta):\n    plantar(‹b›)\n    regar()\n    andar()\n\ncuidar("alface")\ncuidar("cenoura")\n‹c›("morango")',
 pecas:['planta','for','cuidar','"planta"','def','regar'],certo:{a:'def',b:'planta',c:'cuidar'},
 dia:()=>({n:3}),
 metas:[['Alface, cenoura e morango plantados',R=>['alface','cenoura','morango'].every(p=>R.mundo.lotes.some(l=>l?.planta===p)),'Ainda falta alguma planta. O pedido é alface, cenoura e morango.'],['Os três regados',R=>R.mundo.lotes.every(l=>l&&(l.molhado||l.dias)),'Faltou água em algum canteiro.']],
 dicas:['A palavra que cria um comando é def, de definir.','Dentro do comando, use o pote planta, sem aspas. Para usar o comando, escreva o nome dele: cuidar.'],
 fim:'Você ensinou uma palavra nova para o Python.',brinque:'Coloque dormir() dentro do cuidar, logo depois do regar().',prenda:'A árvore ganhou um balanço.',icone:'alface'},

{id:'arraial',titulo:'O arraial da Leia',novo:'tudo junto',
 oi:'Chegou junho! O milho está no ponto e a festa é hoje. Você monta, eu experimento a comida.',
 pedido:'Junte tudo o que você aprendeu e monte a festa: bandeirinhas, comida e fogueira.',
 aprende:['Um programa grande é feito dos mesmos pedaços: lista, def, for, if e print. Leia de cima para baixo, um bloco de cada vez.',''],
 cod:IMP+'cores = ["rosa", "amarelo", "azul"]\ncomidas = ["pamonha", "canjica", "bolo"]\n\n‹a› enfeitar():\n    for cor in cores:\n        pendurar(‹b›)\n\nenfeitar()\nenfeitar()\n‹c› comida in comidas:\n    servir(comida)\n‹d› chovendo():\n    print("Festa na varanda!")\n‹e›:\n    acender()\nprint("Viva o arraial!")',
 pecas:['if','cores','for','"cor"','else','def','cor'],certo:{a:'def',b:'cor',c:'for',d:'if',e:'else'},
 dia:()=>({n:0,cenario:'festa'}),tarde:true,
 metas:[['Seis bandeirinhas no varal',R=>R.mundo.bandeiras.length>=6,R=>`Tem ${R.mundo.bandeiras.length} no varal. O enfeitar() roda duas vezes, com três cores cada.`],['Três comidas na mesa',R=>new Set(R.mundo.mesa).size>=3,'A mesa ainda está vazia de alguma comida.'],['Fogueira acesa',R=>R.mundo.fogo,'Sem chuva, a fogueira precisa acender.']],
 dicas:['Criar comando é def. Passar item por item da lista é for.','A pergunta da chuva é if, e o caso contrário é else. Dentro do primeiro for, o pote da vez é cor.'],
 fim:'Lista, def, for, if e print no mesmo programa. Isso é programar em Python.',brinque:'Coloque mais uma cor na lista e veja o varal crescer.',prenda:'O arraial está montado. A fazenda é sua.',icone:'bandeira'}
];
const PRECO={milho:3,tomate:5,'abóbora':9};

/* quintal livre: sem missão, só vontade */
const EXEMPLOS=[
 ['Horta sorteada',IMP.trim()+'\nfrom random import choice\n\nsementes = ["cenoura", "morango", "girassol"]\n\nfor vez in range(6):\n    plantar(choice(sementes))\n    regar()\n    andar()\n\ndormir()'],
 ['Do plantio à colheita',IMP+'plantar("abóbora")\nnoites = 0\n\nwhile verde():\n    if not chovendo():\n        regar()\n    dormir()\n    noites = noites + 1\n\ncolher()\nprint("Levou", noites, "noites")'],
 ['Varal colorido',IMP+'cores = ["rosa", "amarelo", "azul", "verde"]\n\nfor i in range(12):\n    pendurar(cores[i % 4])'],
 ['Conversa com a Leia','bicho = input("Gato ou cachorro? ")\n\nif bicho == "gato":\n    print("Resposta certa.")\nelse:\n    print("Vou fingir que não ouvi.")']
];

/* o que cada linha faz, em português */
const semAspas=t=>/^(["']).*\1$/.test(t)?t.slice(1,-1):null;
const EXPLICA=[
 [/^#/,()=>'Linha que começa com # é um recado para gente. O Python pula.'],
 [/^from fazenda import/,()=>'Traz os comandos da fazenda, como plantar e regar. Sozinho, o Python não conhece eles.'],
 [/^(from random import (.+)|import random)/,()=>'Traz os comandos de sorteio.'],
 [/^(from|import)\b/,()=>'Traz comandos prontos de uma biblioteca.'],
 [/^(\w+) = input\((.*)\)$/,m=>`Faz a pergunta, espera a resposta e guarda no pote ${m[1]}.`],
 [/^(\w+) = \[\]$/,m=>`Cria a lista ${m[1]}, ainda vazia.`],
 [/^(\w+) = \[/,m=>`Cria a lista ${m[1]}, com os valores em ordem.`],
 [/^(\w+) = \{/,m=>`Abre o dicionário ${m[1]}: cada nome ligado a um valor.`],
 [/^("[^"]*"): *(.+?),?$/,m=>`Dentro do dicionário, ${m[1]} vale ${m[2]}.`],
 [/^\}$/,()=>'Fecha o dicionário.'],
 [/^(\w+) = contar_ovos\(\)$/,m=>`Conta os ovos do ninho e guarda o número em ${m[1]}.`],
 [/^(\w+) = ver_pedido\(\)$/,m=>`Guarda em ${m[1]} a lista do que a capivara quer.`],
 [/^(\w+) = (\w+) \/\/ (\w+)$/,m=>`Divide ${m[2]} por ${m[3]}, fica só com a parte inteira e guarda em ${m[1]}.`],
 [/^(\w+) = (\w+) % (\w+)$/,m=>`Guarda em ${m[1]} o que sobra quando ${m[2]} é dividido por ${m[3]}.`],
 [/^(\w+) = \1 \+ (.+)$/,m=>`Pega o que está em ${m[1]}, soma ${m[2]} e guarda de volta em ${m[1]}.`],
 [/^(\w+) \+= (.+)$/,m=>`Soma ${m[2]} ao que já estava em ${m[1]}.`],
 [/^(\w+) = (.+)$/,m=>`Guarda ${m[2]} no pote ${m[1]}.`],
 [/^(\w+)\.append\(colher\(\)\)$/,m=>`Colhe a planta daqui e guarda no fim da lista ${m[1]}.`],
 [/^(\w+)\.append\((.*)\)$/,m=>`Coloca ${m[2]} no fim da lista ${m[1]}.`],
 [/^if (.+):$/,m=>`Pergunta: ${m[1].replace('()','')}? Se a resposta for sim, faz o que está dentro.`],
 [/^elif (.+):$/,m=>`Se a primeira resposta foi não, pergunta outra coisa: ${m[1]}?`],
 [/^else:$/,()=>'Se a resposta foi não, faz o que está aqui dentro.'],
 [/^while (.+):$/,m=>`Enquanto ${m[1].replace('()','')} for verdade, repete o que está dentro.`],
 [/^for (\w+) in range\((\w+)\):$/,m=>`Repete ${m[2]} vezes. A cada volta, ${m[1]} guarda o número da vez, começando do 0.`],
 [/^for (\w+) in (.+):$/,m=>`Pega um item de cada vez de ${m[2].replace('()','')} e guarda em ${m[1]}.`],
 [/^def (\w+)\((.*)\):$/,m=>`Ensina um comando novo, o ${m[1]}.${m[2]?` Quem usar passa um valor, que fica no pote ${m[2]}.`:''} Por enquanto ele só aprende: nada acontece ainda.`],
 [/^return\b/,()=>'Devolve um valor para quem chamou o comando.'],
 [/^break$/,()=>'Sai da repetição agora.'],[/^continue$/,()=>'Pula para a próxima volta.'],[/^pass$/,()=>'Não faz nada. Só ocupa o lugar.'],
 [/^print\((.*)\)$/,()=>'Mostra na tela o que está entre os parênteses.'],
 [/^plantar\((.+)\)$/,m=>semAspas(m[1])!==null?`Planta ${semAspas(m[1])} no canteiro onde a Leia está.`:`Abre o pote ${m[1]} e planta o que está dentro.`],
 [/^regar\(\)$/,()=>'Molha a planta deste canteiro. Planta regada cresce durante a noite.'],
 [/^dormir\(\)$/,()=>'Passa uma noite. De manhã, quem foi regado cresceu.'],
 [/^colher\(\)$/,()=>'Colhe a planta deste canteiro, se ela estiver no ponto.'],
 [/^andar\(\)$/,()=>'A Leia vai para o próximo canteiro.'],[/^voltar\(\)$/,()=>'A Leia volta para o canteiro 0.'],
 [/^descansar\(\)$/,()=>'A Leia tira um cochilo.'],
 [/^embalar\((.+)\)$/,m=>`Enche ${m[1]} caixas, com 6 ovos cada.`],
 [/^placa\((.+)\)$/,()=>'Escreve na placa da porteira.'],
 [/^cobrar\((.+)\)$/,m=>`Cobra da capivara o valor de ${m[1]}.`],
 [/^pendurar\((.+)\)$/,m=>semAspas(m[1])!==null?`Pendura uma bandeirinha ${semAspas(m[1])}.`:`Pendura uma bandeirinha da cor que está em ${m[1]}.`],
 [/^servir\((.+)\)$/,m=>semAspas(m[1])!==null?`Coloca ${semAspas(m[1])} na mesa.`:`Coloca na mesa a comida que está em ${m[1]}.`],
 [/^acender\(\)$/,()=>'Acende a fogueira.'],[/^preparar\(/,()=>'Deixa os canteiros com plantas prontas para colher.'],
 [/^(\w+)\((.*)\)$/,m=>`Usa o comando ${m[1]}${m[2]?`, passando ${m[2]}`:''}.`]
];
const explica=l=>{l=l.replace(/(^|\s)#[^"']*$/,(t,a)=>l.trim()[0]==='#'?t:'').trim();if(!l)return'';for(const[r,f]of EXPLICA){const m=r.exec(l);if(m)return f(m)}return''};
/* ================= A CENA =================
   Desenha a fazenda e mostra cada comando acontecendo. */
const Cena=(()=>{
const {g,re,el,ci,p,l}=Arte;
const raiz=$('#cena'),S1={};for(const n of['ceu','serra','sitio','horta','luz'])S1[n]=$('#c-'+n);
let mes=0,mundo=null,feitas=new Set,V={x:-330,y:-335,w:660,h:427},nome='',opc={};
const X=i=>(i-(mundo.n-1)/2)*98;
const acha=(s,r=raiz)=>r.querySelector(s);
/* onde a Leia fica em cada cenário */
const LUGAR={ovos:-150,feira:-52,festa:-26,porteira:40};
const xLeia=()=>Math.min(V.x+V.w-60,Math.max(V.x+54,mundo.n?X(mundo.pos)-44:LUGAR[mundo.cenario]??-20));

function medir(){
 const W=raiz.clientWidth||660,H=raiz.clientHeight||427;let w=Math.max(660,404*W/H),h=w*H/W;
 const a=W/H,ini=raiz.dataset.tela==='inicio';let x=null;
 if(ini&&a<1.15){w=Math.max(620,470*a);h=w*H/W}else if(ini){h=a>=1.5?650:650+(1.5-a)*900;w=h*a;x=404-w} // na capa larga, a fazenda fica à direita do título
 V={x:x??-w/2,y:92-h,w,h,W,H};const v=`${V.x} ${V.y} ${w} ${h}`;for(const k in S1)S1[k].setAttribute('viewBox',v);
 const gc=$('#gc');if(gc){gc.setAttribute('y1',Math.max(V.y,-760));gc.setAttribute('y2',-128)}
 raiz.style.setProperty('--solx',Math.min(210,w/2-70)+'px');raiz.style.setProperty('--soly',Math.max(V.y+78,-430)+'px');raiz.style.setProperty('--luax',-Math.min(150,w/2-90)+'px');
}
const px=(x,y)=>({x:(x-V.x)/V.w*V.W,y:(y-V.y)/V.h*V.H});
new ResizeObserver(()=>{medir();aoMedir?.()}).observe(raiz);let aoMedir=null;

function pinta(noite){
 const m=Arte.MESES[mes],c=noite==='noite'?Arte.NOITE.ceu:noite==='aurora'?Arte.AURORA.ceu:mundo?.chuva?['#7F93B5','#A9B8CB','#C9CFD8']:m.ceu,s=raiz.style;
 const k=noite==='noite'?[96,108,186]:noite==='aurora'?[150,138,206]:mundo?.chuva?[212,220,236]:null,az=noite==='noite'?[[26,44,96],.4]:noite==='aurora'?[[58,84,128],.5]:null,mul=h=>k?`rgb(${[1,3,5].map((a,i)=>{const x=parseInt(h.slice(a,a+2),16)*k[i]/255;return Math.round(az?x+(az[0][i]-x)*az[1]:x)}).join(' ')})`:h;
 c.forEach((x,i)=>s.setProperty('--ceu'+(i+1),x));$('meta[name=theme-color]')?.setAttribute('content',c[0]);m.serra.forEach((x,i)=>s.setProperty('--serra'+(i+1),mul(x)));m.grama.forEach((x,i)=>s.setProperty('--grama'+(i+1),mul(x)));s.setProperty('--nevoa',mul('#E4E8E6'));
 raiz.classList.toggle('noite',noite==='noite');raiz.classList.toggle('aurora',noite==='aurora');raiz.classList.toggle('nublado',!!mundo?.chuva&&noite!=='aurora')
}
function fixo(){ // o que não muda enquanto o script roda
 const P=Arte.PRENDAS,tem=id=>feitas.has(id),T=(id,x,y,s,h)=>tem(id)?g(`translate(${x} ${y}) scale(${s})`,h()):'',m=Arte.MESES[mes],r=(()=>{let s=9;return()=>(s=(s*16807)%2147483647)/2147483647})();
 desenha(S1.ceu,Arte.ceu().replace(/<g class="estrelas">[\s\S]*?<\/g>\s*<g class="lua">[\s\S]*?<\/g>/,''));
 medir();desenha(S1.serra,Arte.serra());
 const mato=(n,a,b,c)=>Array.from({length:n},()=>{const x=-900+r()*1800,y=a+r()*(b-a);return`<path d="M${x.toFixed(0)} ${y.toFixed(0)}q-1 -7 -5 -10M${x.toFixed(0)} ${y.toFixed(0)}q0 -8 2 -12M${x.toFixed(0)} ${y.toFixed(0)}q2 -6 7 -8" stroke="var(--grama${c})" stroke-width="2" fill="none" stroke-linecap="round"/>`}).join('');
 desenha(S1.sitio,`<path d="M-1600 -84C-1100 -110 -800 -72 -480 -88S-160 -104 0 -92S260 -76 420 -90S1000 -110 1600 -84V200H-1600Z" fill="var(--grama1)"/>`+T('milho',-26,-90,.84,P.milharada)+T('cesta',-40,-86,.56,P.varal)+T('tomate',-88,-82,.86,P.catavento)
  +`<path d="M-1600 -58C-1000 -74 -600 -50 -300 -60S100 -70 320 -58S1000 -72 1600 -56V200H-1600Z" fill="var(--grama2)"/>`+mato(46,-46,40,3)
  +g('translate(-200 -72) scale(.9)',Arte.casa())+g('translate(110 -72) scale(1.02)',Arte.arvore(m.arvore),'class="toca" data-toca="arvore"')
  +T('comando',58,-72,1,()=>l('M-9 -96V-34M9 -96V-34','#7A5A48',2)+re(-15,-36,30,5,'#C99A78',2))+T('ovos',190,-70,.7,P.galinheiro)
  +g('translate(0 -58)',Arte.cerca(-94,170)+Arte.cerca(330,720)+(opc.capa?Arte.cerca(-338,-310):Arte.cerca(-720,-322)))
  +T('cenoura',14,-56,.62,P.espantalho)+T('pote',-266,-62,.9,P.vasos)+T('chuva',-88,-58,.82,P.tonel)+g('translate(256 -58) scale(.9)',Arte.porteira()+g('',nome?Arte.placa(nome):'','id="placaG"')));
 const flor=(x,y,c)=>g(`translate(${x.toFixed(0)} ${y.toFixed(0)})`,`<path d="M0 0V-11" stroke="var(--grama2)" stroke-width="2"/>`+[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-4" rx="2.300" ry="3.400" fill="${c}" transform="translate(0 -14) rotate(${a})"/>`).join('')+ci(0,-14,1.900,'#FFD23F'));
 desenha(S1.horta,'<g id="solo"></g><g id="bichos"></g><g id="coisasA"></g><g id="leia"><g class="vira">'+g('scale(.76)',Arte.leia().replace('<g class="tem"></g>',g('translate(36 -34) rotate(26) scale(.92)',Arte.regador(),'class="tem tem-r"')+g('translate(34 -40)',guardaChuva(),'class="tem tem-g"')),'id="leiaG"')+'</g></g><g id="plantas"></g><g id="coisasB"></g>'
  +`<path d="M-1600 58C-1200 50 -900 64 -600 56S-200 48 0 56S400 64 700 54S1200 50 1600 60V500H-1600Z" fill="var(--grama3)"/>`+Array.from({length:74},(_,i)=>{const x=-1550+i*42+(i*37%23);return`<path d="M${x} 64C${x-2} 54 ${x-6} 48 ${x-10} 44C${x-4} 48 ${x+1} 52 ${x+2} 58C${x+3} 50 ${x+7} 44 ${x+12} 41C${x+8} 50 ${x+7} 56 ${x+8} 64Z" fill="var(--grama3)"/>`}).join('')
  +Array.from({length:34},(_,i)=>flor(-820+i*50+r()*26,72+r()*14,['#FFFDF4','#FFC2D4','#FFE08A','#CDBBF2'][i%4])).join(''));
 desenha(S1.luz,ceuNoite()+`<defs><radialGradient id="gl"><stop offset="0" stop-color="#FFD98A" stop-opacity=".85"/><stop offset=".5" stop-color="#FFB65C" stop-opacity=".32"/><stop offset="1" stop-color="#FFA64D" stop-opacity="0"/></radialGradient></defs>`
  +g('',el(-252,-106,44,40,'url(#gl)')+el(-146,-106,44,40,'url(#gl)'),'class="luz-j"')+'<g id="lume"></g><g id="alto"></g>');
 ar()
}
const ceuNoite=()=>{const h=Arte.ceu();return/<g class="estrelas">[\s\S]*?<\/g>\s*<g class="lua">[\s\S]*?<\/g>/.exec(h)[0]};
const guardaChuva=()=>g('',l('M0 0L-22 -132','#8B5E45',4)+l('M0 0C1 9 10 9 9 1','#8B5E45',4)+'<g transform="translate(-25 -26) rotate(-9 0 -106) scale(1.42 1.3)">'+p('M-58 -92C-52 -134 52 -134 58 -92C48 -99 38 -99 29 -92C20 -99 9 -99 0 -92C-9 -99 -20 -99 -29 -92C-38 -99 -48 -99 -58 -92Z','#E8487A')+p('M14 -122C40 -118 55 -106 58 -92C48 -99 38 -99 29 -92C27 -104 22 -114 14 -122Z','#C22F62')+[[-34,-106],[2,-112],[34,-105]].map(([x,y])=>[0,72,144,216,288].map(a=>`<ellipse rx="2.600" ry="4" cy="-4.500" fill="#FFF1E0" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')+ci(x,y,2,'#FFD23F')).join('')+'</g>');
function ar(){ // pétalas caindo da árvore e vaga-lumes
 const a=$('#ar');a.querySelectorAll('.petala,.vaga').forEach(x=>x.remove());if(calmo)return;
 const t=Arte.MESES[mes].arvore;
 if(!t.fruta&&!t.luzes)for(let i=0;i<7;i++){const q=px(60+Math.random()*110,-190+Math.random()*70);a.append(E('i',{className:'petala',style:`left:${q.x}px;top:${q.y}px;background:${t.copa[i%2]};--dx:${-70-Math.random()*120}px;--dy:${V.H*.42}px;animation-duration:${7+Math.random()*6}s;animation-delay:${-Math.random()*12}s`}))}
 if(raiz.classList.contains('noite')&&opc.festa)for(let i=0;i<9;i++)a.append(E('i',{className:'vaga',style:`left:${5+Math.random()*90}%;top:${35+Math.random()*45}%;animation-duration:${4+Math.random()*5}s;animation-delay:${-Math.random()*6}s`}))
}

/* ---------- o que muda: canteiros, plantas e coisas ---------- */
function solo(){
 const n=mundo.n;if(!n){desenha($('#solo'),'');return}
 const a=X(0),b=X(n-1);
 desenha($('#solo'),`<path d="M${a-58} 14C${a-60} -6 ${a-44} -11 ${a-30} -12H${b+30}C${b+44} -11 ${b+60} -6 ${b+58} 14C${b+58} 28 ${b+44} 32 ${b+30} 32H${a-30}C${a-44} 32 ${a-58} 28 ${a-58} 14Z" fill="#85503B"/><path d="M${a-52} 8C${a-50} -7 ${a-40} -11 ${a-30} -12H${b+30}C${b+40} -11 ${b+50} -7 ${b+52} 8C${b+46} 17 ${a-46} 17 ${a-52} 8Z" fill="#A86E53"/>`
  +mundo.lotes.map((_,i)=>el(X(i),2,37,9.500,'#BC8466')+el(X(i),3.500,31,7,'#965B43')+g('',el(X(i),3.500,34,8,'#5F3826')+el(X(i)-12,1.500,7,1.600,'#8A6A66')+el(X(i)+14,5,5,1.300,'#8A6A66'),`class="molha" data-molha="${i}"`)+g(`translate(${X(i)-33} 31)`,re(-2,-14,4,20,'#A9785A')+re(-14,-24,28,22,'#F4D9B0',4)+re(-14,-6,28,4,'#DDB98A',2)+`<text class="num" x="0" y="-7">${i}</text>`)).join(''));
}
const desenho=(i,brota)=>{const q=mundo.lotes[i];let G=acha(`[data-pl="${i}"]`);if(!q){G?.remove();return}
 const h=Arte.planta(q.planta,mundo.fase(q));if(!G){G=document.createElementNS(NS,'g');G.dataset.pl=i;G.setAttribute('transform',`translate(${X(i)} 6)`);$('#plantas').append(G)}
 const v=document.createElementNS(NS,'g');v.setAttribute('class',brota?'pl brota':'pl');G.replaceChildren(desenha(v,h))};
const molha=()=>mundo.lotes.forEach((q,i)=>acha(`[data-molha="${i}"]`)?.classList.toggle('on',!!q&&q.molhado||mundo.chuva));
const PE=()=>mundo.n?{y:78,s:.82}:{y:14,s:1};           // com canteiro na tela, as coisas ficam na frente dele
function ovos(noNinho,caixas){
 const {y,s}=PE(),N=noNinho==null?'':g(`translate(${mundo.n?-190:78} ${y-6}) scale(${s})`,el(0,8,72,9,'rgba(60,45,60,.15)')+p('M-66 -10C-62 14 62 14 66 -10C44 -2 -44 -2 -66 -10Z','#D9A441')+Array.from({length:noNinho},(_,i)=>g(`translate(${-52+(i%8)*15+(i>>3)*6} ${-9-(i>>3)*12}) scale(.72)`,Arte.COISAS.ovo())).join('')+p('M-68 -12C-60 12 60 12 68 -12C66 10 52 18 0 18S-66 10 -68 -12Z','#F0C766')+l('M-56 4L-30 12M-20 8L10 14M24 12L54 2M-40 14L-10 6','#D9A441',2));
 desenha($('#coisasA'),N);
 desenha($('#coisasB'),Array.from({length:caixas||0},(_,k)=>g(`translate(${(mundo.n?-40:-236)+k*100} ${y+26}) scale(${s})`,Arte.caixaOvos(6),'class="pulo brota"')).join(''))
}
function feira(pedido){
 const {y,s}=PE();
 desenha($('#coisasA'),g(`translate(-152 ${y-10}) scale(${1.12*s})`,Arte.PRENDAS.banca()));
 desenha($('#bichos'),bichos()+g(`translate(${mundo.n?170:128} ${y-6}) scale(${.92*s})`,Arte.capivara(),'id="freguesa" class="toca" data-toca="capivara"'));
 if(pedido){const n=pedido.length,w=n*44+18;desenha($('#coisasB'),g(`translate(${mundo.n?170:150} ${y-150})`,p(`M${-w/2+12} -34H${w/2-12}Q${w/2} -34 ${w/2} -22V14Q${w/2} 26 ${w/2-12} 26H14L4 40L-6 26H${-w/2+12}Q${-w/2} 26 ${-w/2} 14V-22Q${-w/2} -34 ${-w/2+12} -34Z`,'#FFFDF8')+pedido.map((q,i)=>g(`translate(${-w/2+31+i*44} -4) scale(.86)`,Arte.item(q))).join(''),'class="pulo brota" id="balaoP"'))}else desenha($('#coisasB'),'')
}
const LINHAS=[[-306,-246,306,-214,30],[-306,-196,306,-176,26],[-306,-292,306,-268,30]],POR=8;
function varais(){
 const B=mundo.bandeiras;if(!B.length&&mundo.cenario!=='festa'){desenha($('#alto'),'');return}
 const n=Math.max(1,Math.min(3,Math.ceil(B.length/POR))),R=[];const alto=V.y+58;
 for(let k=0;k<n;k++){let[a,b,c,d,f]=LINHAS[k];const sobe=Math.max(0,alto-Math.min(b,d));b+=sobe;d+=sobe;R.push(l(`M${a} ${b}Q0 ${(b+d)/2+f*2} ${c} ${d}`,'#6F5244',2.400));
  for(let i=0;i<POR;i++){const j=k*POR+i,cor=B.length>j+POR*3?B[j+POR*3]:B[j];if(!cor)continue;const t=(i+.9)/(POR+.8),x=a+(c-a)*t,y=(1-t)**2*b+2*(1-t)*t*((b+d)/2+f*2)+t*t*d;R.push(g(`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.450)`,Arte.bandeirinha(cor),`data-bd="${j}"`))}}
 desenha($('#alto'),R.join(''))
}
function festa(){
 const {y,s}=PE(),M=mundo.mesa,tem=M.length||mundo.cenario==='festa',xm=mundo.n?-170:-176,xf=mundo.n?210:140;
 const mesa=tem?g(`translate(${xm} ${y}) scale(${s})`,el(0,4,96,9,'rgba(60,45,60,.16)')+re(-78,-40,8,44,'#8B5E45',1)+re(70,-40,8,44,'#8B5E45',1)+p('M-92 -48H92L84 -14Q70 -6 56 -14T28 -14T0 -14T-28 -14T-56 -14T-84 -14Z','#E8487A')+Array.from({length:7},(_,i)=>[0,72,144,216,288].map(a=>`<ellipse rx="2.800" ry="4.400" cy="-5" fill="${i%2?'#FFF1E0':'#FFD166'}" transform="translate(${-69+i*23} ${i%2?-22:-32}) rotate(${a})"/>`).join('')+ci(-69+i*23,i%2?-22:-32,2.200,'#FFF7E3')).join('')+el(0,-48,92,9,'#F27A9F')+M.slice(-10).map((c,i)=>g(`translate(${M.length>5?-68+(i%5)*34:-(Math.min(M.length,5)-1)*25+i*50} ${-62-(i>=5?-8:0)}) scale(${M.length>5?.8:1.05})`,Arte.item(c),`class="pulo" data-prato="${i}"`)).join('')):'';
 const lenha=mundo.fogo||mundo.cenario==='festa'?g(`translate(${xf} ${y+4}) scale(${1.25*s})`,mundo.fogo?Arte.fogueira():Arte.fogueira().replace(/<g class="fogo">[\s\S]*?<\/g><\/g><\/g>/,'').replace(/<g class="fogo">[\s\S]*<\/g><\/g>(?=<g)/,''),'id="lenha"'):'';
 desenha($('#coisasA'),mesa+lenha);desenha($('#lume'),mundo.fogo?el(xf,y-34,300,210,'url(#gl)','class="lume"'):'');raiz.classList.toggle('fogo-on',mundo.fogo)
}
const bichos=()=>(feitas.has('ovos')||mundo.cenario==='ovos'?g(`translate(${mundo.cenario==='ovos'?196:mundo.cenario==='festa'?62:148} ${mundo.cenario==='ovos'?6:-40}) scale(${mundo.cenario==='ovos'?1.35:.8})`,Arte.galinha(),'class="toca" data-toca="filo"')+(feitas.has('ovos')?g(`translate(${mundo.cenario==='ovos'?250:mundo.cenario==='festa'?34:118} ${mundo.cenario==='ovos'?10:-36}) scale(${mundo.cenario==='ovos'?1.2:.8})`,Arte.pintinho()):''):'')
 +(feitas.has('feira')&&mundo.cenario!=='feira'?g(`translate(${mundo.cenario==='ovos'?-262:mundo.cenario==='festa'?244:212} ${mundo.cenario==='festa'?-10:-30}) scale(.62)`,Arte.capivara(),'class="toca" data-toca="capivara"'):'')+(feitas.has('bomdia')?g('translate(38 -100) scale(.9)',Arte.bemtevi(),'class="toca" data-toca="bemtevi"'):'');

function leia(jeitos=''){const G=$('#leiaG');G.setAttribute('class','toca '+jeitos+(mundo.chuva?' chove':''));G.dataset.toca='leia'}
function posiciona(ms=0,x=xLeia()){const G=$('#leia');G.style.transitionDuration=ms+'ms';G.style.transform=`translate(${x}px,-10px)`;G.dataset.x=x}
/* deixa tudo como o mundo está, sem animação */
function estado(w=mundo,luz){mundo=w;solo();desenha($('#plantas'),'');w.lotes.forEach((_,i)=>desenho(i));molha();desenha($('#bichos'),bichos());desenha($('#coisasB'),'');
 if(w.cenario==='ovos')ovos(w.contou?w.ovos-(w.caixas||0)*6:w.ovos,w.caixas);else if(w.cenario==='feira')feira(w.viu?w.pedido:null);else festa();
 varais();$('#leia .vira').style.transform='';leia();posiciona();pinta(luz??(w.fogo?'noite':''));ar()}
let montou=false;
function monta(o){if(!montou){montou=true;raiz.classList.add('ja');setTimeout(()=>raiz.classList.remove('ja'),120)}mes=o.mes;feitas=new Set(o.feitas);nome=o.nome||'';opc=o;mundo=o.mundo;medir();fixo();estado(mundo,o.luz)}

/* ---------- movimentos ---------- */
const solta=(x,y,html,anim,ms,t=34)=>{if(calmo)return;const q=px(x,y),s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','-20 -20 40 40');s.setAttribute('width',t);s.setAttribute('height',t);s.style.cssText=`left:${q.x-t/2}px;top:${q.y-t/2}px`;desenha(s,html);$('#ar').append(s);const a=s.animate(anim,{duration:ms,easing:'ease-in',fill:'forwards'});a.onfinish=()=>s.remove();return s};
const gotas=(x,y,n=7)=>{for(let i=0;i<n;i++)setTimeout(()=>solta(x-8+Math.random()*26,y,p('M0 -7C4 -1 5 2 5 4A5 5 0 0 1 -5 4C-5 2 -4 -1 0 -7Z','#8CC9E8'),[{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.random()*8-4}px,${46*V.H/V.h}px)`,opacity:.7}],330,16),i*55)};
const faisca=(x,y,cor,n=10)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,d=30+Math.random()*50;solta(x,y,p('M0 -9L2.500 -2.500L9 0L2.500 2.500L0 9L-2.500 2.500L-9 0L-2.500 -2.500Z',cor||['#FFD23F','#F0618C','#8CC6D1'][i%3]),[{transform:'scale(.3)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1)`,opacity:0}],600+Math.random()*300,18)}};
const coracao='M0 7C-9 0 -9 -8 -3.500 -8C-1 -8 0 -6 0 -5C0 -6 1 -8 3.500 -8C9 -8 9 0 0 7Z';
const amor=(x,y,n=3)=>{for(let i=0;i<n;i++)setTimeout(()=>solta(x+Math.random()*30-15,y,p(coracao,'#F0507F'),[{transform:'translate(0,0) scale(.5)',opacity:1},{transform:`translate(${Math.random()*24-12}px,-46px) scale(1.1)`,opacity:0}],900,20),i*140)};
const patas=()=>{const L=['#D92B66','#F5B82E','#3D79BB','#4E9A46'];for(let i=0;i<16;i++){const x=V.x+Math.random()*V.w;setTimeout(()=>solta(x,V.y-10,el(0,4,6.500,5.500,L[i%4])+ci(-7,-3,2.800,L[i%4])+ci(-2.500,-7,2.800,L[i%4])+ci(2.500,-7,2.800,L[i%4])+ci(7,-3,2.800,L[i%4]),[{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.random()*60-30}px,${V.H*.9}px) rotate(${Math.random()*300-150}deg)`,opacity:.2}],1500+Math.random()*900,26),i*70)}};
let dormiu=0;
async function anda(x,c){const G=$('#leia'),de=+G.dataset.x,d=Math.abs(x-de);if(d<2)return;$('#leia .vira').style.transform=x<de?'scaleX(-1)':'';const ms=calmo?0:Math.min(900,180+d*3.2)*c.v;leia('andando');posiciona(ms,x);if(ms)som('passo');await c.pausa(ms);leia();$('#leia .vira').style.transform=''}
/* cada comando do script vira um movimento aqui. c.v é o ritmo, c.pausa espera */
async function faz(e,w,c){
 mundo=w;const lx=+$('#leia').dataset.x;
 switch(e.e){
  case'planta':leia('abaixa');som('planta');await c.pausa(200);desenho(e.i,true);await c.pausa(320);leia();return;
  case'rega':leia('regando');await c.pausa(130);if(!c.instante){som('agua');gotas(X(e.i)+8,-52)}await c.pausa(330);molha();desenho(e.i,true);await c.pausa(300);leia();return;
  case'noite':{
   const q=$('#diaN');leia('dorme');pinta('noite');if(!c.instante){som('noite');z(lx)}await c.pausa(720);
   q.textContent=`Dia ${e.dia}`;q.classList.toggle('on',!c.instante);w.lotes.forEach((l,i)=>l&&desenho(i,true));await c.pausa(420);
   pinta('');molha();leia();await c.pausa(420);q.classList.remove('on');molha();return}
  case'colhe':{
   const G=acha(`[data-pl="${e.i}"]`);leia('abaixa');G?.firstChild.classList.add('arranca');await c.pausa(260);G?.remove();molha();leia('festa feliz');som('colhe');
   if(!c.instante){solta(lx,-162,Arte.item(e.planta),[{transform:'translate(0,30px) scale(.5)',opacity:0},{transform:'translate(0,0) scale(1.15)',opacity:1,offset:.25},{transform:'translate(0,0) scale(1.15)',opacity:1,offset:.75},{transform:'translate(0,26px) scale(.5)',opacity:0}],900*Math.max(.6,c.v),62*Math.min(1.5,V.H/V.h*1.5));faisca(lx,-162)}
   await c.pausa(700);leia();return}
  case'anda':return anda(xLeia(),c);
  case'olha':pinta(raiz.classList.contains('noite')?'noite':'');molha();leia();c.diz(e.chuva?'Está chovendo.':'Não está chovendo.');await c.pausa(700);return;
  case'descansa':leia('dorme');if(!c.instante)z(lx);await c.pausa(1300);leia();return;
  case'conta':w.contou=true;ovos(e.n,0);c.diz(`Contei ${e.n} ovos.`);som('pop');await c.pausa(900);return;
  case'embala':w.contou=true;for(let k=1;k<=e.caixas;k++){ovos(w.ovos-k*6,k);som('pop');await c.pausa(420)}ovos(e.sobra,e.caixas);await c.pausa(300);return;
  case'placa':{const G=$('#placaG');if(!c.instante)await anda(168,c);nome=e.t;desenha(G,Arte.placa(e.t));G.firstChild.classList.add('balanca');som('madeira');if(!c.instante)faisca(256,-130);await c.pausa(900);return}
  case'pedido':w.viu=true;feira(e.L);som('pop');c.diz(`O pedido é ${e.L.join(', ')}.`);await c.pausa(1000);return;
  case'cobra':{const certo=w.pedido.reduce((s,q)=>s+({milho:3,tomate:5,'abóbora':9}[q]||0),0)===e.n;if(w.cenario!=='feira')feira(null);if(!c.instante){for(let i=0;i<6;i++)setTimeout(()=>solta(128-i*6,-60,Arte.COISAS.moeda(),[{transform:'translate(0,0)'},{transform:`translate(${-60*V.W/V.w}px,-50px)`,offset:.5},{transform:`translate(${-150*V.W/V.w}px,10px)`,opacity:.3}],620,24),i*80);if(certo)amor(150,-90,4)}som('moeda');await c.pausa(900);return}
  case'pendura':varais();{const G=acha(`[data-bd="${e.k%24}"]`);if(G&&!c.instante){G.classList.add('pl','brota')}}som('pop');await c.pausa(260);return;
  case'serve':festa();{const n=Math.min(w.mesa.length,10)-1;acha(`[data-prato="${n}"]`)?.classList.add('brota')}som('pop');await c.pausa(460);return;
  case'acende':festa();pinta('noite');opc.festa=true;ar();som('fogo');leia('festa feliz');if(!c.instante)faisca(140,-60,'#FFB347',14);await c.pausa(1400);leia();return;
  case'prepara':w.lotes.forEach((l,i)=>l&&desenho(i,true));som('pop');await c.pausa(500);return;
  case'tempo':await c.pausa(Math.min(e.ms,2000));return
 }
}
const z=x=>{for(let i=0;i<3;i++)setTimeout(()=>solta(x+26,-128,`<text x="0" y="6" text-anchor="middle" style="font-family:var(--titulo)" font-weight="900" font-size="22" fill="#FFF6DC" stroke="#4A3340" stroke-width="3" paint-order="stroke">z</text>`,[{transform:'translate(0,0) scale(.6)',opacity:1},{transform:`translate(${14+i*8}px,${-40-i*6}px) scale(1.2)`,opacity:0}],1100,30),i*230)};
async function amanhece(c){pinta('');som('galo');const q=px(38,-120);await c.pausa(900);return q}
return{monta,estado,faz,medir,px,leia,pinta,patas,amor,faisca,amanhece,anda,posiciona,X,get V(){return V},get nome(){return nome},set aoMedir(f){aoMedir=f},get leiaX(){return+$('#leia').dataset.x},get topoLeia(){return mundo?.chuva&&!raiz.classList.contains('aurora')?-172:-126},brilha(id){const q={bomdia:[38,-112],cenoura:[14,-88],pote:[-262,-84],nome:[256,-130],ovos:[190,-100],chuva:[-88,-86],tomate:[-88,-172],cesta:[-40,-112],milho:[-26,-112],feira:[mundo.cenario==='feira'?130:212,-70],comando:[58,-96],arraial:[0,-210]}[id];if(q)faisca(q[0],q[1],null,14)},get mundo(){return mundo}}
})();
/* ================= O JOGO ================= */
const S={aba:0,modo:'pecas',lac:{},txt:{},feitas:[],nome:'',som:false,comecou:false,livre:EXEMPLOS[0][1]};
const FIM_=Symbol('fim'),eLivre=()=>S.aba===M.length,m=()=>M[S.aba],guarda=()=>mem.set('pe-de-python',S);
const QUINTAL={id:'quintal',titulo:'Quintal livre',cod:'',pecas:[]};
let corrida=null,aberta=0,vezG=null,nDica=0,erroL=null,ultimo=null;
const lacunas=x=>[...x.cod.matchAll(/‹(\w+)›/g)].map(g=>g[1]);
const lac=()=>S.lac[m().id]??={},valor=(x,g)=>{const i=(S.lac[x.id]||{})[g];return i==null?null:x.pecas[i]};
const comPecas=(x,f)=>x.cod.replace(/‹(\w+)›/g,(t,g)=>f(g)??'____');
const digitando=()=>eLivre()||S.modo==='digita';
const fonte=()=>eLivre()?S.livre:S.modo==='digita'?S.txt[m().id]??(S.txt[m().id]=comPecas(m(),g=>valor(m(),g))):comPecas(m(),g=>valor(m(),g));
const PATA='<ellipse cx="0" cy="7" rx="11" ry="9"/><circle cx="-13" cy="-5" r="4.600"/><circle cx="-5" cy="-12" r="4.600"/><circle cx="5" cy="-12" r="4.600"/><circle cx="13" cy="-5" r="4.600"/>';
const ICONE={sol:()=>[0,45,90,135,180,225,270,315].map(a=>`<path d="M0 -17V-24" stroke="#F5A81C" stroke-width="4" stroke-linecap="round" transform="rotate(${a})"/>`).join('')+'<circle r="13" fill="#FFC62B"/>',placa:()=>'<g transform="translate(-1 86)">'+Arte.placa('Oi!')+'</g>',ovo:()=>`<g transform="scale(2)">${Arte.COISAS.ovo()}</g>`,chuva:()=>`<g transform="translate(-2 4) scale(.44)">${Arte.nuvem(0,0,1,'#DDE7F3','#A9BDD6')}</g><path d="M-14 12l-4 11M0 12l-4 11M14 12l-4 11" stroke="#4E8FD0" stroke-width="4" stroke-linecap="round"/>`,cesta:()=>`<g transform="translate(0 8) scale(1.050)">${Arte.cesta()}</g>`,moeda:()=>`<g transform="scale(2.300)">${Arte.COISAS.moeda()}</g>`,bandeira:()=>['rosa','amarelo','azul'].map((c,i)=>`<g transform="translate(${-19+i*19} ${[-14,-9,-14][i]})">${Arte.bandeirinha(c)}</g>`).join('')+'<path d="M-31 -16Q0 -5 31 -16" stroke="#6F5244" stroke-width="2.500" fill="none"/>'};
const icone=x=>svg(ICONE[x.icone]?.()||Arte.item(x.icone),x.icone==='placa'?'-56 -40 112 80':x.icone==='cesta'?'-32 -36 64 64':'-34 -34 68 68');

/* ---------- a fala da Leia ---------- */
let falou=null;
function diz(t,op={}){
 const f=$('#fala');falou=t||null;if(!t){f.classList.remove('on');f.replaceChildren();return}
 f.replaceChildren(typeof t==='string'?document.createTextNode(t):t);f.setAttribute('aria-live',op.quieta?'off':'polite');f.classList.add('on');ondeFala()
}
function ondeFala(){
 const f=$('#fala');if(!falou||!f.classList.contains('on'))return;
 const W=$('#cena').clientWidth,q=Cena.px(Cena.leiaX,Cena.topoLeia),w=f.offsetWidth,h=f.offsetHeight,x=Math.max(10,Math.min(W-w-10,q.x-w*.42)),y=Math.max(8,q.y-h-14);
 f.style.left=x+'px';f.style.top=y+'px';f.style.setProperty('--bico',Math.max(20,Math.min(w-20,q.x-x))+'px')
}
Cena.aoMedir=()=>ondeFala();

/* ---------- a prateleira: potes, caixotes e receitas ---------- */
const curto=(t,n=16)=>[...t].length>n?[...t].slice(0,n-1).join('')+'…':t;
const figura=v=>typeof v==='string'&&(Arte.PLANTAS[v]||Arte.COISAS[v])?svg(Arte.item(v),'-34 -34 68 68'):typeof v==='string'&&Arte.BANDEIRA[v]?svg(Arte.bandeirinha(v),'-14 -4 28 32'):null;
let antesP=new Map;const vazia=()=>{const c=$('#prateleira');c.classList.add('vazia');c.replaceChildren(E('p',{textContent:'Aqui aparece tudo o que o Python está guardando.'}))};
function prateleira(maq,nada){
 const c=$('#prateleira');if(nada||!maq){vazia();antesP=new Map;return}
 const F=maq.potes(),agora=new Map,L=[];
 for(const q of F.slice().reverse())for(const[n,v]of q.L){
  const k=q.nome+'/'+n,t=Py.repr(v);agora.set(k,t);const local=q.nome?' local':'',mudou=antesP.has(k)&&antesP.get(k)!==t?' muda':'',novo=!antesP.has(k);let dentro,cls='';
  if(v instanceof Py.Funcao){cls=' receita';dentro=E('div',{className:'vidro-p'},E('span',{textContent:`(${v.pars.map(x=>x.n).join(', ')})`}))}
  else if(Array.isArray(v)&&!v.tp){cls=' lista';dentro=E('div',{className:'vidro-p'},v.length?v.slice(0,12).map((x,i)=>E('span',{className:'vao'},E('i',{textContent:i}),figura(x)||E('span',{textContent:curto(Py.repr(x),9)}))):E('span',{className:'vazio',textContent:'vazia'}),v.length>12&&E('span',{className:'vao',textContent:'…'}))}
  else if(v instanceof Py.Dic){cls=' dic';dentro=E('div',{className:'vidro-p'},v.pares().length?v.pares().slice(0,8).map(([a,b])=>E('span',{className:'vao'},E('i',{textContent:curto(Py.texto(a),10)}),E('span',{textContent:curto(Py.repr(b),9)}))):E('span',{className:'vazio',textContent:'vazio'}))}
  else dentro=E('div',{className:'vidro-p'},figura(v),E('span',{textContent:curto(t)}));
  const e=E('div',{className:'pote'+cls+local+mudou,title:`${n} = ${t}`},E('div',{className:'tampa'}),dentro,E('div',{className:'etiq',textContent:n}));if(!novo&&!mudou)e.style.animation='none';L.push([e,novo||mudou])
 }
 if(!L.length){vazia();antesP=agora;return}c.classList.remove('vazia');c.replaceChildren(...L.map(x=>x[0]));const u=L.filter(x=>x[1]).pop();if(u&&c.scrollWidth>c.clientWidth)c.scrollTo({left:u[0].offsetLeft-60,behavior:calmo?'auto':'smooth'});antesP=agora
}

/* ---------- o script: com peças ou digitado ---------- */
const COR=/(#.*)|((?:[rfbuRFBU]{1,2})?(?:"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?))|\b(False|None|True|and|as|break|continue|def|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with)\b|\b(\d[\d_]*(?:\.\d+)?)\b|([\p{L}_][\p{L}\p{N}_]*)(?=\()/gu;
function pinta(t){const L=[];let u=0;const q=(x,c)=>c?E('span',{className:c,textContent:x}):x;for(const x of t.matchAll(COR)){if(x.index>u)L.push(t.slice(u,x.index));L.push(q(x[0],x[1]?'co':x[2]?'st':x[3]?'kw':x[4]?'nu':'fn'));u=x.index+x[0].length}if(u<t.length)L.push(t.slice(u));return L}
const larga=(x,g)=>/^[a-z_]+\(/.test(x.certo[g]||'')||(x.certo[g]||'').length>12;
function linhas(){
 const x=m(),G=lacunas(x),L=lac();if(!G.includes(vezG)||L[vezG]!=null)vezG=G.find(g=>L[g]==null)??null;
 $('#linhas').replaceChildren(...x.cod.split('\n').map((l,i)=>{
  const n=i+1,F=[],rec=/^ */.exec(l)[0].length;let u=rec;const cheia=comPecas({cod:l},g=>valor(x,g));
  for(const h of l.matchAll(/‹(\w+)›/g)){F.push(...pinta(l.slice(u,h.index)));const g=h[1],v=valor(x,g);F.push(E('button',{type:'button',className:'lac'+(v?' cheia':g===vezG?' vez':'')+(!v&&larga(x,g)?' larga':''),'data-g':g,'aria-label':v?`Lacuna da linha ${n} com ${v}. Toque para tirar.`:`Lacuna vazia da linha ${n}`,onclick(e){e.stopPropagation();if(corrida)return;som('toque');if(v){delete L[g];mexeu()}vezG=g;linhas();pecas();$(`.lac[data-g="${g}"]`)?.focus({preventScroll:true})}},v?pinta(v):'\u00a0'));u=h.index+h[0].length}
  F.push(...pinta(l.slice(u)));
  const vazia=!l.trim(),abre=()=>{if(vazia||corrida)return;aberta=aberta===n?0:n;linhas()};
  const li=E('li',{'data-l':n},vazia?E('span',{className:'n',textContent:n}):E('button',{type:'button',className:'n',textContent:n,'aria-label':`Explicar a linha ${n}`,'aria-expanded':String(aberta===n),onclick:abre}),E('span',{className:'c',style:`--r:${rec}`,onclick:abre},F.length?F:'\u00a0'));
  if(aberta===n)li.append(E('p',{className:'exp',textContent:/____/.test(cheia)?'Esta linha ainda tem uma lacuna. Toque numa peça para completar.':explica(cheia)||'Esta linha faz parte do bloco acima.'}));
  if(erroL?.linha===n)li.append(recadoErro());
  return li}));
 marca()
}
const recadoErro=()=>E('div',{className:'exp erro'},erroL.dica||'A última linha do erro diz o que aconteceu.',erroL.tipo!=='Treino'&&E('code',{textContent:`${erroL.tipo==='Ops'?'fazenda.Ops':erroL.tipo}: ${erroL.msg}`}));
function pecas(){
 const x=m(),c=$('#pecas'),L=lac(),us=new Set(Object.values(L)),pronto=lacunas(x).every(g=>L[g]!=null);c.classList.toggle('pronto',pronto);
 c.replaceChildren(E('p',{textContent:pronto?'Script completo. Para trocar uma peça, toque nela.':'Toque numa peça para colocar na lacuna amarela.'}),...(pronto?[]:x.pecas).map((q,i)=>E('button',{type:'button',className:'peca'+(us.has(i)?' usada':''),disabled:us.has(i)||!!corrida,'data-i':i,onclick(){const g=vezG??lacunas(x).find(k=>L[k]==null);if(!g)return;som('pop');L[g]=i;vezG=null;mexeu();linhas();pecas();(vezG?$(`#pecas .peca:not(.usada)`):$('#rodar'))?.focus({preventScroll:true});mostraLac(vezG||g)}},pinta(q))))
}
/* a lacuna que acabou de mudar precisa estar à vista */
function mostraLac(g){const b=$(`.lac[data-g="${g}"]`),r=b?.getBoundingClientRect(),pe=$('.pe').getBoundingClientRect().top;if(r&&(r.top<60||r.bottom>pe-24))b.scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'})}
function fundo(){$('#fundo').replaceChildren(...$('#texto').value.split('\n').map((l,i)=>E('div',{'data-l':i+1},l?pinta(l):'\u200b')));marca()}
function marca(){if(erroL)document.querySelectorAll(`#linhas li[data-l="${erroL.linha}"],#fundo div[data-l="${erroL.linha}"]`).forEach(x=>x.classList.add('ruim'))}
function editor(){
 const d=digitando();$('#mPecas').setAttribute('aria-pressed',String(!d));$('#mDigita').setAttribute('aria-pressed',String(d));$('#troca').hidden=eLivre();
 $('#linhas').hidden=$('#pecas').hidden=d;$('#digita').hidden=$('#teclas').hidden=!d;$('#solucao').hidden=eLivre();
 if(d){const t=$('#texto');if(t.value!==fonte())t.value=fonte();fundo()}else{linhas();pecas()}
}
function mexeu(){guarda();document.body.classList.remove('feita');if(erroL||ultimo){erroL=null;if(ultimo){ultimo=null;palco()}$('#recado').hidden=true}}

/* ---------- a missão na tela ---------- */
const FE=['Julho','Agosto','Setembro','Outubro','Novembro','Dezembro','Janeiro','Fevereiro','Março','Abril','Maio','Junho'],AB=FE.map(x=>x.slice(0,3));
const mesDe=()=>eLivre()?Math.min(M.length-1,S.feitas.length?Math.max(...S.feitas.map(id=>M.findIndex(x=>x.id===id))):3):S.aba;
const novoMundo=k=>new Py.Mundo(eLivre()?{n:6,chuva:null,clima:true,ovos:[8,9,10,13,15,16,17,19,20][entre(0,8)],pedido:['milho','tomate','abóbora','milho'].slice(entre(0,1)),sorteia:{tomate:entre(2,4)}}:{...m().dia(k),nome:S.nome});
const luzDe=()=>eLivre()?'':m().aurora&&!S.feitas.includes(m().id)?'aurora':'';
function palco(luz=luzDe()){$('#cena').dataset.tela='jogo';Cena.monta({mes:mesDe(),feitas:S.feitas,nome:S.nome,mundo:novoMundo(0),luz});prateleira(null,true);$('#lousa').hidden=true;$('#saida').textContent='';ondeFala()}
function metas(ok=[]){$('#metas').replaceChildren(...(eLivre()?[]:m().metas).map(([t],i)=>E('li',{className:ok[i]?'ok':''},E('i',{},svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>','0 0 24 24')),E('span',{textContent:t}),ok[i]&&E('span',{className:'sr',textContent:'feito'}))))}
function vai(i,foco){
 if(corrida)para();document.body.classList.remove('feita');S.aba=i;S.comecou=true;aberta=0;vezG=null;nDica=0;erroL=null;ultimo=null;guarda();document.body.classList.remove('inicio');
 const l=eLivre(),x=l?QUINTAL:m();$('#mesB').replaceChildren(E('b',{textContent:l?'Livre':FE[i].length>5&&innerWidth<900?AB[i]:FE[i]}),document.createTextNode(l?'':i+1));if(l)$('#mesB').append(E('span',{textContent:'∞'}));
 $('#titulo').textContent=x.titulo;$('#pedido').textContent=l?'Sem missão e sem pressa. Escreva o que quiser, com todos os comandos da fazenda.':x.pedido;metas();
 $('#novo').hidden=l;if(!l)$('#novo').replaceChildren(E('h3',{},'Novo de hoje: ',/^[a-z]+$/.test(x.novo)&&x.novo!=='variável'&&!/lista/.test(x.novo)?E('code',{textContent:x.novo}):x.novo),E('p',{textContent:x.aprende[0]}),x.aprende[1]&&E('pre',{},pinta(x.aprende[1])));
 $('#exemplos').hidden=!l;$('#arq').textContent=l?'quintal.py':nomeArq(x);$('#recado').hidden=$('#fim').hidden=true;
 editor();palco();diz(l?'Hoje não tem missão. Eu faço o que você escrever. Quer dizer, quase tudo.':x.oi);botoes();
 $('#caderno').scrollTop=0;scrollTo(0,0);if(foco)$('#titulo').setAttribute('tabindex','-1'),$('#titulo').focus({preventScroll:true})
}
const nomeArq=x=>`missao-${String(M.indexOf(x)+1).padStart(2,'0')}.py`;
function botoes(){const c=!!corrida,p=corrida?.jeito==='passo';for(const i of['rodar','passo','dica'])$('#'+i).hidden=c;if(eLivre())$('#dica').hidden=true;$('#proxima').hidden=$('#resto').hidden=!p;$('#pular').hidden=!c||p;$('#parar').hidden=!c||p;for(const i of['solucao','recomeca','mPecas','mDigita'])$('#'+i).disabled=c;document.querySelectorAll('#exemplos button').forEach(b=>b.disabled=c);$('#texto').readOnly=c;document.body.classList.toggle('rodando',c)}

/* ---------- rodar, linha por linha ---------- */
function para(){if(!corrida)return;const c=corrida;c.morta=true;c.solta();c.segue?.();corrida=null}
function acende(n,cls='on'){document.querySelectorAll('#linhas .on,#fundo .on').forEach(x=>x.classList.remove('on'));if(!n)return;const e=$(`#linhas li[data-l="${n}"]`)&&!digitando()?$(`#linhas li[data-l="${n}"]`):$(`#fundo div[data-l="${n}"]`);if(!e)return;e.classList.add(cls);if(corrida&&!corrida.instante)e.scrollIntoView({block:'nearest',behavior:calmo?'auto':'smooth'})}
const etiqueta=(n,v)=>{const li=$(`#linhas li[data-l="${n}"]`);if(!li||digitando())return;li.querySelector('.sn')?.remove();li.append(E('span',{className:'sn'+(v?'':' nao'),textContent:v?'sim':'não'}))};
async function rodar(jeito){
 if(corrida)return;const x=eLivre()?QUINTAL:m();
 if(!digitando()){const g=lacunas(x).find(k=>lac()[k]==null);if(g){vezG=g;linhas();const b=$(`.lac[data-g="${g}"]`),l=b.closest('li').dataset.l;diz(`Falta uma peça na linha ${l}.`);avisa(`Falta uma peça na linha ${l}.`);b.scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'});b.focus({preventScroll:true});return}}
 const f=fonte();if(!f.trim()){diz('O script está vazio. Escreva alguma coisa para eu fazer.');return}
 document.activeElement?.blur?.();$('#aviso').classList.remove('on');aberta=0;erroL=null;ultimo=null;$('#recado').hidden=$('#fim').hidden=true;$('#lousa').hidden=true;$('#saida').textContent='';metas();document.body.classList.remove('feita');
 let solta;const c=corrida={jeito,v:1,instante:false,pulou:new Promise(r=>solta=r)};c.solta=solta;
 c.pausa=ms=>{if(c.morta)throw FIM_;if(c.instante||!ms)return(c.n=(c.n||0)+1)%60?null:espera(0);return Promise.race([espera(calmo?Math.min(ms,320):ms*c.v),c.pulou]).then(()=>{if(c.morta)throw FIM_})};
 c.diz=t=>{if(!c.instante&&c.jeito!=='passo')diz(t,{quieta:true})};
 if(!digitando()){linhas();pecas()}else fundo();botoes();diz(null);if(jeito==='passo')$('#proxima').focus({preventScroll:true});
 const D=[],voltas=x.voltas||[null];
 try{
  for(let k=0;k<voltas.length;k++){
   const w=novoMundo(k),R={mundo:w,respostas:[],saida:'',erro:null};D.push(R);Cena.estado(w,k||!x.aurora||S.feitas.includes(x.id)?'':'aurora');prateleira(null,true);document.querySelectorAll('.sn').forEach(e=>e.remove());
   if(voltas[k]){const q=$('#diaN');q.textContent=voltas[k];q.classList.add('on');await c.pausa(1300);q.classList.remove('on')}
   const mq=new Py.Maquina(w);R.maq=mq;let ini=0;
   try{const g=mq.roda(f);let r=g.next();while(!r.done){const v=await passo(r.value,w,mq,c,R);r=g.next(v);if(++ini>1e5)break}}
   catch(e){if(e===FIM_)throw e;if(!(e instanceof Py.Erro))throw e;R.erro=e}
   R.saida=mq.saida.join('');R.v=n=>emJS(mq.geral.v.get(n));prateleira(mq);if(R.erro)break;if(k<voltas.length-1)await c.pausa(900)
  }
 }catch(e){if(e===FIM_||c.morta){if(corrida===c)corrida=null;if(!corrida)botoes(),editor();return}corrida=null;botoes();throw e}
 if(c.morta)return;if(c.instante)Cena.estado(D.at(-1).mundo);corrida=null;acende(0);botoes();if(!digitando())pecas();
 const R={...D.at(-1),dias:D};if(R.erro)return falhou(R.erro);eLivre()?livrePronto(R):avalia(R)
}
const emJS=v=>v===undefined?undefined:Array.isArray(v)?v.map(emJS):v instanceof Py.Dec?v.n:v;
async function passo(e,w,mq,c,R){
 switch(e.e){
  case'linha':{
   if(e.volta)c.v=e.volta>5?.42:e.volta>2?.58:e.volta>1?.78:1;prateleira(mq);if(c.instante)return c.pausa(0);acende(e.l);const l=(fonte().split('\n')[e.l-1]||'');
   if(c.jeito==='passo'){diz((c.antes||'')+(e.pegou?`Aconteceu um ${e.pegou}, e este except segura. `:'')+(explica(l)||'Continua o que veio antes.'));c.antes='';await new Promise(r=>c.segue=r);c.segue=null;if(c.morta)throw FIM_;return}
   return c.pausa(/^(from|import) /.test(l)?240:360)}
  case'guarda':case'sai':prateleira(mq);return c.pausa(e.volta!=null?200:300);
  case'entra':prateleira(mq);return c.pausa(260);
  case'resp':{ // a resposta do if ou do while, com a palavra que o Python usa
   if(c.instante)return;etiqueta(mq.linha,e.v);const q=curto((/^\s*(?:if|elif|while)\s+(.+?):/.exec(fonte().split('\n')[mq.linha-1])||[])[1]||'A resposta',30),t=`${q} deu ${e.v?'True':'False'}: ${e.k==='while'?e.v?'mais uma volta.':'fim da repetição.':e.v?'faço o que está dentro.':e.outro?'vou para o else.':'pulo este bloco.'}`;
   if(c.jeito==='passo'){c.antes=t+' ';return}diz(t,{quieta:true});return c.pausa(c.disse?760:1500).then?.(()=>{c.disse=true})}
  case'print':lousa(e.t);if(c.instante)return;if(e.t.trim()&&c.jeito!=='passo')diz(curto(e.t.trim(),130),{quieta:true});if(!eLivre()&&m().aurora&&$('#cena').classList.contains('aurora')&&e.t.trim()){await c.pausa(900);await Cena.amanhece(c);if(!c.instante){Cena.leia('festa feliz');await c.pausa(700)}return}return c.pausa(Math.min(1500,620+e.t.length*14));
  case'pergunta':{const r=await pergunta(e.t,c);R.respostas.push(r);return r}
  case'resposta':lousa(e.t+e.r+'\n');return c.pausa(150);
  default:if(c.instante&&e.e!=='tempo'){if(e.e==='conta'||e.e==='embala')w.contou=true;if(e.e==='pedido')w.viu=true;return}
   if(c.jeito!=='passo'&&!['olha','conta','pedido'].includes(e.e))diz(null);await Cena.faz(e,w,c);if(c.instante)Cena.estado(w);ondeFala()
 }
}
const lousa=t=>{$('#lousa').hidden=false;$('#saida').textContent+=t};
function pergunta(t,c){
 return new Promise((ok,ruim)=>{
  const campo=E('input',{type:'text',id:'resposta','aria-label':t.trim()||'Sua resposta',autocomplete:'off',maxLength:40});const manda=ev=>{ev?.preventDefault();const v=campo.value;diz(null);ok(v)};
  diz(E('form',{onsubmit:manda,style:'flex-wrap:wrap'},E('label',{htmlFor:'resposta',style:'width:100%;font-weight:700',textContent:t.trim()||'O script espera uma resposta'}),campo,E('button',{className:'btn p',textContent:'Enter'})));campo.focus({preventScroll:true});
  const segue=c.solta;c.solta=()=>{segue();if(c.morta)ruim(FIM_)}
 })
}
function falhou(e){
 erroL={linha:e.linha,tipo:e.tipo,msg:e.msg,dica:e.dica};if(e.causa)console.error(e.causa);ultimo='erro';
 if(digitando()){fundo();mostraRecado(`Parei na linha ${e.linha}`,e.dica,e.tipo==='Treino'?'':`${e.tipo==='Ops'?'fazenda.Ops':e.tipo}: ${e.msg}`)}else linhas();
 som('ops');Cena.leia('nega');diz(`Parei na linha ${e.linha}. ${e.dica||''}`);
 const b=digitando()?$('#recado'):$(`#linhas li[data-l="${e.linha}"]`);naVista(b)
}
function naVista(b){if(b)setTimeout(()=>{if(corrida)return;const r=b.getBoundingClientRect();if(r.bottom>innerHeight-96||r.top<10)b.scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'})},500)}
function mostraRecado(t,p,cod){const r=$('#recado');r.replaceChildren(E('b',{textContent:t}),E('p',{textContent:p}),cod&&E('pre',{textContent:cod}));r.hidden=false}
function livrePronto(R){ultimo='livre';if(innerWidth<900)scrollTo({top:0,behavior:calmo?'auto':'smooth'});diz(R.saida.trim()?null:'Pronto. Mais alguma coisa?');if(R.saida.trim())diz(curto(R.saida.trim().split('\n').pop(),110))}
function avalia(R){
 const x=m(),ok=x.metas.map(([,f])=>{try{return!!f(R)}catch{return false}});metas(ok);ultimo='rodou';const k=ok.indexOf(false);
 if(k>=0){const d=x.metas[k][2];let t;try{t=typeof d==='function'?d(R):d}catch{t='Ainda não chegou lá. Confira o que falta na lista.'}som('ops');Cena.leia('nega');diz(t);mostraRecado('Quase lá',t);naVista($('#recado'));return}
 const nova=!S.feitas.includes(x.id);if(nova)S.feitas.push(x.id);if(x.id==='nome')S.nome=[...R.mundo.placa].slice(0,34).join('');guarda();
 const luz=$('#cena').classList.contains('noite')?'noite':'';if(nova){Cena.monta({mes:mesDe(),feitas:S.feitas,nome:S.nome,mundo:R.mundo,luz,festa:x.id==='arraial'})}
 Cena.leia('festa feliz alegre');Cena.patas();if(nova)setTimeout(()=>{if(!corrida)Cena.brilha(x.id)},700);som('festa');diz(x.fim);setTimeout(()=>{if(!corrida){Cena.leia('feliz');if(x.id==='arraial'&&falou===x.fim)diz(null)}},x.id==='arraial'?4200:2600);acabou(x,nova)
}
function acabou(x,nova){
 const i=S.aba,falta=M.findIndex((y,k)=>k>i&&!S.feitas.includes(y.id)),alvo=falta>=0?falta:M.findIndex(y=>!S.feitas.includes(y.id)),tudo=alvo<0,f=$('#fim');
 f.replaceChildren(E('div',{},E('h2',{textContent:tudo&&x.id==='arraial'?'Um ano inteiro de Python':`${FE[i]} feito`}),
  E('p',{},!(tudo&&x.id==='arraial')&&E('b',{textContent:'Para brincar: '}),tudo&&x.id==='arraial'?'Você saiu do primeiro print e chegou a um programa com lista, repetição, decisão e um comando inventado por você. É assim que todo mundo que programa começou.':x.brinque),
  tudo&&x.id==='arraial'?E('ul',{'aria-label':'O que você já sabe'},M.slice(0,-1).map(y=>E('li',{textContent:y.novo}))):E('div',{className:'ganhou'},icone(x),E('span',{textContent:x.prenda})),
  tudo&&x.id==='arraial'&&E('p',{},'E agora? Invente no quintal livre, leve a fazenda para o seu computador ou siga para a ',E('a',{href:'https://cstech.dev.br/miau/',textContent:'Miautomação'}),', que ensina a automatizar planilhas.'),
  E('div',{className:'acoes'},E('button',{type:'button',className:'btn p',textContent:tudo?'Ir para o quintal livre':`Ir para ${FE[alvo].toLowerCase()}`,onclick:()=>vai(tudo?M.length:alvo,true)}),E('button',{type:'button',className:'liga','data-baixa':'',textContent:'Levar para o computador (.zip)',onclick:()=>baixar(`pe-de-python-${String(i+1).padStart(2,'0')}.zip`,kit(x))}))));
 f.hidden=false;document.body.classList.add('feita');if(innerWidth<900)scrollTo({top:0,behavior:calmo?'auto':'smooth'});else $('#caderno').scrollTo({top:0,behavior:calmo?'auto':'smooth'})
}

/* ---------- o kit: o mesmo script, no computador da pessoa ---------- */
function kit(x){
 const i=M.indexOf(x)+1,n=nomeArq(x);let f=fonte().trimEnd();if(x.antes)f=f.replace(/^(from fazenda import \*)\n/m,`$1\n\n${x.antes}  # deixa a horta como na missão\n`);
 const s=`# Pé de Python, ${FE[i-1].toLowerCase()}: ${x.titulo}\n# Para rodar, abra o terminal nesta pasta e digite: python ${n}\n\n${f}\n`;
 const leia=`PÉ DE PYTHON\r\n\r\n1. Instale o Python em python.org. Para conferir, abra o terminal e digite python (no Mac, python3).\r\n2. Extraia este .zip numa pasta e abra o terminal dentro dela.\r\n3. Digite: python ${n}\r\n\r\nO arquivo fazenda.py ensina os comandos da fazenda ao Python: plantar, regar, colher e os outros.\r\nDeixe ele sempre na mesma pasta do seu script. Depois, mude o script à vontade.\r\n\r\nPara voltar à fazenda: https://cstech.dev.br/fazenda/\r\n\r\nDesenvolvido por Giovanna Pellegrini Penteado Braga\r\n`;
 return zip([[n,s],['fazenda.py',$('#fazenda-py').textContent.trimStart()],['LEIA-ME.txt','\uFEFF'+leia]])
}

/* ---------- folhinha e caderninho ---------- */
const COR_MES=['#3F6C9E','#8F6008','#397A33','#6F54AF','#2F7D54','#C43C2C','#2B5F9E','#B0480A','#8E4BB0','#B04369','#955509','#CF2560'];
function folhinha(){
 const prox=M.findIndex(x=>!S.feitas.includes(x.id));
 $('#meses').replaceChildren(...M.map((x,i)=>{const f=S.feitas.includes(x.id);return E('button',{type:'button',className:'mes',style:'--c:'+COR_MES[i],'aria-current':i===S.aba?'true':null,'aria-label':`${FE[i]}, missão ${i+1}: ${x.titulo}${f?', feita':i===prox?', a próxima':''}`,onclick(){$('#folhinha').close();vai(i,true)}},E('b',{textContent:FE[i]}),icone(x),E('span',{textContent:x.titulo}),f&&Object.assign(svg(PATA,'-20 -20 40 40')),false)}));
 document.querySelectorAll('#meses .mes>svg:last-child:not(:nth-child(2))').forEach(s=>s.setAttribute('class','carimbo'));
 $('#quintalB').replaceChildren(svg(Arte.item('girassol'),'-36 -36 72 72'),E('span',{},E('strong',{textContent:'Quintal livre'}),'Sem missão: escreva o que quiser.'));
 $('#folhinha').showModal()
}
$('#cola').append(...M.slice(0,-1).map(x=>E('li',{},E('h3',{textContent:x.novo[0].toUpperCase()===x.novo[0]?x.novo:x.novo}),E('p',{textContent:x.aprende[0]}),x.aprende[1]&&E('pre',{},pinta(x.aprende[1])))));
$('#comandos').append(...[['plantar("milho")','planta no canteiro onde a Leia está. Tem cenoura, morango, alface, tomate, milho, girassol, abóbora e melancia'],['regar()','molha a planta, que cresce de noite'],['dormir()','passa uma noite'],['colher()','colhe e devolve o nome da planta'],['andar()','vai para o próximo canteiro'],['voltar()','volta para o canteiro 0'],['verde()','True enquanto a planta não está no ponto'],['chovendo()','True se está chovendo hoje'],['descansar()','a Leia cochila'],['placa("Oi")','escreve na porteira'],['contar_ovos()','conta os ovos do ninho'],['embalar(2)','enche caixas de 6 ovos'],['ver_pedido()','lista do que a capivara quer'],['cobrar(10)','cobra da capivara'],['pendurar("rosa")',`bandeirinha no varal: ${Py.CORES.join(', ')}`],['servir("bolo")',`comida na mesa: ${Py.COMIDAS.join(', ')}`],['acender()','acende a fogueira']].map(([a,b])=>E('div',{},E('dt',{},pinta(a)),E('dd',{textContent:b}))));
$('#exemplos').append(...EXEMPLOS.map(([t,f])=>E('button',{type:'button',textContent:t,onclick(){const a=S.livre;S.livre=f;erroL=null;ultimo=null;guarda();editor();palco();$('#recado').hidden=true;avisa('Exemplo no caderno.','Desfazer',()=>{S.livre=a;guarda();editor()})}})));

/* ---------- botões ---------- */
$('#rodar').onclick=()=>rodar('normal');$('#passo').onclick=()=>rodar('passo');$('#proxima').onclick=()=>corrida?.segue?.();
$('#resto').onclick=()=>{if(corrida){corrida.jeito='normal';botoes();corrida.segue?.()}};$('#pular').onclick=()=>{if(corrida){corrida.instante=true;corrida.solta()}};
$('#parar').onclick=()=>{para();acende(0);botoes();editor();palco();diz('Parei. Quando quiser, é só rodar de novo.')};
$('#dica').onclick=()=>{const d=m().dicas,t=d[Math.min(nDica++,d.length-1)];som('toque');diz(t);mostraRecado('Dica',t);naVista($('#recado'))};
const troca=(novo,msg)=>{const x=m(),a=structuredClone(S.lac[x.id]||{}),b=S.txt[x.id],modo=S.modo;novo(x);aberta=0;vezG=null;erroL=null;ultimo=null;guarda();editor();palco();$('#recado').hidden=$('#fim').hidden=true;metas();avisa(msg,'Desfazer',()=>{S.lac[x.id]=a;if(b===undefined)delete S.txt[x.id];else S.txt[x.id]=b;guarda();if(m()===x&&S.modo===modo){editor();palco()}})};
$('#solucao').onclick=()=>{troca(x=>{if(S.modo==='digita')S.txt[x.id]=comPecas(x,g=>x.certo[g]);else{const us=new Set,L={};for(const g of lacunas(x)){const i=x.pecas.findIndex((q,k)=>q===x.certo[g]&&!us.has(k));us.add(i);L[g]=i}S.lac[x.id]=L}},'Montei a solução.');diz('Montei para você. Leia linha por linha antes de rodar.')};
$('#recomeca').onclick=()=>{if(eLivre()){const a=S.livre;S.livre='from fazenda import *\n\n';guarda();editor();palco();avisa('Caderno limpo.','Desfazer',()=>{S.livre=a;guarda();editor()});return}troca(x=>{S.lac[x.id]={};if(S.modo==='digita')S.txt[x.id]=comPecas(x,()=>null)},'De volta ao começo.')};
$('#copia').onclick=()=>copiar(fonte(),'Script copiado.');
$('#mPecas').onclick=()=>{S.modo='pecas';erroL=null;guarda();editor();$('#recado').hidden=true};$('#mDigita').onclick=()=>{const x=m();if(!S.txt[x.id])S.txt[x.id]=comPecas(x,g=>valor(x,g));S.modo='digita';erroL=null;guarda();editor();$('#recado').hidden=true};
const ta=$('#texto');
ta.oninput=()=>{const a=ta.selectionStart,v=ta.value.replace(/[“”„]/g,'"').replace(/[‘’]/g,"'").replace(/\u00a0/g,' ');if(v!==ta.value){ta.value=v;ta.setSelectionRange(a,a)}if(eLivre())S.livre=v;else S.txt[m().id]=v;mexeu();fundo()};
const insere=(t,sel=0)=>{ta.setRangeText(t,ta.selectionStart,ta.selectionEnd,'end');if(sel)ta.setSelectionRange(ta.selectionStart-sel,ta.selectionStart-sel);ta.dispatchEvent(new Event('input'))};
ta.onkeydown=e=>{
 if(ta.readOnly)return;const i=ta.selectionStart,ini=ta.value.lastIndexOf('\n',i-1)+1,l=ta.value.slice(ini,i);
 if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.isComposing){e.preventDefault();insere('\n'+' '.repeat(/^ */.exec(l)[0].length+(/:\s*(#.*)?$/.test(l)?4:0)))}
 else if(e.key==='Tab'&&!e.shiftKey&&!ta.dataset.sai){e.preventDefault();insere(' '.repeat(4-l.length%4))}
 else if(e.key==='Escape')ta.dataset.sai='1';
 else if(e.key==='Backspace'&&i===ta.selectionEnd&&l&&/^( {4})+$/.test(l)){e.preventDefault();ta.setSelectionRange(i-4,i);insere('')}
};
ta.onblur=()=>delete ta.dataset.sai;
$('#teclas').append(...[['recuo','    ',0],['"','""',1],['( )','()',1],[':',':',0],['=','=',0],['[ ]','[]',1],['_','_',0],['.','.',0],['+','+',0],['{ }','{}',1]].map(([r,t,s])=>E('button',{type:'button',textContent:r,'aria-label':r==='recuo'?'Recuo de quatro espaços':`Inserir ${r}`,onpointerdown:e=>e.preventDefault(),onclick(){ta.focus({preventScroll:true});insere(t,s)}})));
$('#mesB').onclick=folhinha;$('#colaB').onclick=()=>$('#caderninho').showModal();document.querySelectorAll('[data-fecha]').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});
$('#quintalB').onclick=()=>{$('#folhinha').close();vai(M.length,true)};$('#irQuintal').onclick=()=>vai(M.length,true);
$('#comecar').onclick=()=>{const p=M.findIndex(x=>!S.feitas.includes(x.id));vai(S.comecou&&S.feitas.length?(p<0?M.length:p):0,true)};
const botaoSom=()=>$('#somB').setAttribute('aria-pressed',String(S.som));$('#somB').onclick=()=>{S.som=!S.som;guarda();botaoSom();som('colhe');avisa(S.som?'Sons ligados.':'Sons desligados.')};
let nMiau=0;$('#cena').addEventListener('click',e=>{const t=e.target.closest?.('[data-toca]')?.dataset.toca;if(!t||corrida||document.body.classList.contains('inicio'))return;
 if(t==='leia'){som('miau');Cena.leia('feliz alegre');Cena.amor(Cena.leiaX,-140,2);diz(['Prrrr.','Um pouco mais para a esquerda.','Chega. Voltemos ao trabalho.','Miau é miau em qualquer linguagem.'][nMiau++%4]);setTimeout(()=>{if(!corrida)Cena.leia()},1300)}
 else if(t==='bemtevi')diz('O passarinho disse: bem-te-vi!');else if(t==='filo'){som('pop');diz('Essa é a Filó. Ela não programa, mas bota ovo.')}else if(t==='capivara'){Cena.amor(150,-80,2);diz('A capivara é amiga de todo mundo.')}else if(t==='arvore')diz(S.aba===11?'Hoje a árvore está de luzinhas.':`Essa é uma ${Arte.MESES[mesDe()].arvore.nome}. Em ${FE[mesDe()].toLowerCase()} ela fica assim.`.replace('uma ipê','um ipê').replace('uma jacarandá','um jacarandá').replace('uma flamboyant','um flamboyant'))});
addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!document.body.classList.contains('inicio')){e.preventDefault();corrida?corrida.segue?.():rodar('normal')}});

/* ---------- abrir ---------- */
document.documentElement.style.setProperty('--chita-img',`url("data:image/svg+xml,${encodeURIComponent(Arte.chita())}")`);document.documentElement.style.setProperty('--fita',`url("data:image/svg+xml,${encodeURIComponent(Arte.fita())}")`);
function start(d){
 const v=d?._||mem.get('pe-de-python',{}),id=x=>M.some(y=>y.id===x);
 if(Array.isArray(v.feitas))S.feitas=v.feitas.filter(id);if(typeof v.nome==='string')S.nome=v.nome.slice(0,34);S.som=v.som===true;S.comecou=!!v.comecou;if(v.modo==='digita')S.modo='digita';if(typeof v.livre==='string')S.livre=v.livre;
 for(const x of M){const L=v.lac?.[x.id];if(L&&typeof L==='object'){const us=new Set;S.lac[x.id]={};for(const g of lacunas(x)){const i=L[g];if(Number.isInteger(i)&&i>=0&&i<x.pecas.length&&!us.has(i)){us.add(i);S.lac[x.id][g]=i}}}if(typeof v.txt?.[x.id]==='string')S.txt[x.id]=v.txt[x.id]}
 S.aba=Number.isInteger(v.aba)&&v.aba>=0&&v.aba<=M.length?v.aba:0;botaoSom();
 const p=M.findIndex(x=>!S.feitas.includes(x.id));$('#comecar').textContent=!S.feitas.length?'Começar':p<0?'Voltar para a fazenda':`Continuar em ${FE[p].toLowerCase()}`;
 if(d?._&&S.comecou&&!v.inicio)return vai(S.aba);
 $('#cena').dataset.tela='inicio';Cena.monta({mes:S.feitas.length?Math.max(0,p<0?11:p):0,feitas:S.feitas,nome:S.nome,mundo:new Py.Mundo({n:0}),luz:S.feitas.length?'':'aurora',capa:true})
}
start();
}
