/* Desenvolvido por Giovanna Pellegrini Penteado Braga */
{
const $=s=>document.querySelector(s),espera=ms=>new Promise(r=>setTimeout(r,ms)),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FIXO=new Set(['list','style','role','for']);
const E=(t,p,...f)=>{const e=document.createElement(t);for(const k in p||{}){const v=p[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k in e&&!FIXO.has(k))e[k]=v;else e.setAttribute(k,v===true?'':v)}e.append(...f.flat().filter(x=>x!=null&&x!==false));return e};
const mem={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

/* ---------- valores ---------- */
const pad=n=>String(n).padStart(2,'0');
const limpa=s=>String(s).split(/\s+/).filter(Boolean).join(' ');
const nomeProprio=s=>{const w=limpa(s).toLowerCase().replace(/\p{L}+/gu,x=>x[0].toUpperCase()+x.slice(1)).split(' ');return w.map((x,i)=>i&&i<w.length-1&&/^(D[aeo]s?|E)$/.test(x)?x.toLowerCase():x).join(' ')};
const semAcento=s=>String(s).normalize('NFKD').replace(/[^\x00-\x7f]/g,'').toLowerCase();
const dia=v=>{const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);if(!m)return null;const d=Date.UTC(+m[3],m[2]-1,+m[1]);return new Date(d).getUTCMonth()===m[2]-1?d:null};
const escDia=ms=>{const d=new Date(ms);return pad(d.getUTCDate())+'/'+pad(d.getUTCMonth()+1)+'/'+d.getUTCFullYear()};
const reais=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const vazio=v=>v===''||v==null;
const cache=new WeakMap();
function info(T,c){let m=cache.get(T);if(!m)cache.set(T,m={});if(m[c])return m[c];const k=T.cols.indexOf(c);let n=0,d=0,t=0,q=0;for(const r of T.rows){const v=r.v[k];if(vazio(v))continue;t++;if(typeof v==='number'){n++;if(!Number.isInteger(v))q++}else if(dia(v)!=null)d++}return m[c]={tipo:t&&n===t?'num':t&&d===t?'data':'txt',quebrado:q>0}}
const tipo=(T,c)=>info(T,c).tipo;
const mostra=(T,c,v)=>vazio(v)?'':typeof v==='number'?(info(T,c).quebrado?reais(v):String(v)):String(v);
const pos=(T,c)=>{if(!c)throw'falta escolher a coluna.';const k=T.cols.indexOf(c);if(k<0)throw`a coluna “${c}” não existe neste ponto da receita.`;return k};
const V=(T,c)=>{const k=T.cols.indexOf(c);return k<0?null:T.rows.map(r=>r.v[k])};
const troca=(r,k,v)=>{const n=r.v.slice();n[k]=v;return{i:r.i,v:n}};
function coluna(T,nome,f){nome=limpa(nome||'');if(!nome)throw'falta dar um nome para a coluna nova.';const k=T.cols.indexOf(nome),cols=k<0?[...T.cols,nome]:T.cols,p=k<0?T.cols.length:k;return{cols,rows:T.rows.map(r=>troca(r,p,f(r)))}}

/* ---------- blocos ---------- */
const q=JSON.stringify;
const ESTILO={titulo:['Nome Próprio',nomeProprio],alta:['MAIÚSCULAS',s=>limpa(s).toUpperCase()],baixa:['minúsculas',s=>limpa(s).toLowerCase()],so:['só sem espaços sobrando',limpa]};
const OPS={igual:'é igual a',diferente:'é diferente de',contem:'contém',maior:'é maior que',menor:'é menor que',vazio:'está vazia',cheio:'está preenchida'};
const CONTA={'*':['vezes',(a,b)=>a*b],'+':['mais',(a,b)=>a+b],'-':['menos',(a,b)=>a-b],'/':['dividido por',(a,b)=>b?a/b:'']};
const paraNum=s=>{if(typeof s==='number')return s;let t=String(s??'').trim().replace(/^R\$\s*/,'');if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)||/^-?\d+,\d+$/.test(t))t=t.replace(/\./g,'').replace(',','.');return/^-?\d+(\.\d+)?$/.test(t)?+t:null};
const DEF={
 nome_proprio:['def nome_proprio(texto):','    texto = " ".join(texto.split()).title()','    return re.sub(r"(?<= )(D[aeo]s?|E)(?= )", lambda m: m.group().lower(), texto)'],
 sem_acento:['def sem_acento(coluna):','    return coluna.str.normalize("NFKD").str.encode("ascii", "ignore").str.decode("ascii").str.lower()'],
 texto:['def texto(valor):','    return "" if pd.isna(valor) else str(valor).removesuffix(".0")'],
 reais:['def reais(valor):','    if pd.isna(valor):','        return ""','    return f"{valor:,.2f}".replace(",", "_").replace(".", ",").replace("_", ".")'],
 numero:['def numero(texto):','    return float(texto.replace("R$", "").replace(".", "").replace(",", ".").replace(" ", ""))'],
 dia:['def dia(valor):','    if pd.isna(valor):','        return ""','    return pd.to_datetime(valor, dayfirst=True).strftime("%d/%m/%Y")']};
const B={
limpar:{nome:'Arrumar texto',ic:'M4 20l9-9M14 4l1 2.5 2.5 1L15 8.5 14 11l-1-2.5-2.5-1L13 6.5zM19 13l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z',mao:'ARRUMAR e PRI.MAIÚSCULA numa coluna ao lado, depois colar como valor.',
 novo:()=>({col:'',est:'titulo'}),fz:(p,T,c)=>['Deixar',c.col(p,'col','txt'),'como',c.sel(p,'est',Object.entries(ESTILO).map(([k,v])=>[k,v[0]]),'Jeito')],
 faz:(T,p)=>{const k=pos(T,p.col),f=ESTILO[p.est][1];return{cols:T.cols,rows:T.rows.map(r=>{if(typeof r.v[k]!=='string'||r.v[k]==='')return r;const n=f(r.v[k]);return n===r.v[k]?r:troca(r,k,n)})}},
 py:(p,T,o,u)=>{const c=`df[${q(p.col)}]`;if(p.est==='titulo'){u.add('nome_proprio');return[`${c} = ${c}.map(nome_proprio, na_action="ignore")`]}return[`${c} = ${c}.str.split().str.join(" ")${{alta:'.str.upper()',baixa:'.str.lower()',so:''}[p.est]}`]}},
duplicadas:{nome:'Tirar repetidas',ic:'M8 8h11v11H8zM5 15V5h10',mao:'Dados, Remover Duplicatas, toda vez que a planilha chega.',
 novo:()=>({col:''}),fz:(p,T,c)=>['Manter só a primeira linha quando repetir',c.sel(p,'col',[...T.cols,['*','a linha inteira']],'Coluna')],
 faz:(T,p)=>{const k=p.col==='*'?-1:pos(T,p.col),s=new Set;return{cols:T.cols,rows:T.rows.filter(r=>{const x=k<0?q(r.v):typeof r.v[k]+r.v[k];return s.has(x)?false:s.add(x)})}},
 py:p=>[`df = df.drop_duplicates(${p.col==='*'?'':'subset='+q(p.col)})`]},
filtrar:{nome:'Filtrar linhas',ic:'M4 5h16l-6 7.5V19l-4 1.5v-8z',mao:'Ligar o filtro, marcar, copiar e colar em outra aba.',
 novo:()=>({col:'',op:'igual',val:''}),
 fz:(p,T,c)=>{const t=p.col&&T.cols.includes(p.col)?tipo(T,p.col):'txt',ops=Object.keys(OPS).filter(o=>t==='txt'?!['maior','menor'].includes(o):o!=='contem');if(!ops.includes(p.op))p.op='igual';const L=['Ficar só com as linhas em que',c.col(p,'col',null,()=>{p.val=''}),c.sel(p,'op',ops.map(o=>[o,t==='data'?({maior:'é depois de',menor:'é antes de'}[o]||OPS[o]):OPS[o]]),'Condição')];if(!['vazio','cheio'].includes(p.op)){const d=p.col&&t==='txt'&&p.op!=='contem'?[...new Set(V(T,p.col)||[])].filter(x=>!vazio(x)):null;L.push(d&&d.length<=60?c.sel(p,'val',d.map(String),'Valor'):t==='data'?c.data(p,'val','Data'):c.txt(p,'val','Valor',t==='num'?{className:'n',inputMode:'decimal'}:{}))}return L},
 faz:(T,p)=>{const k=pos(T,p.col),t=tipo(T,p.col),x=['vazio','cheio'].includes(p.op)?null:p.val===''?null:t==='num'?paraNum(p.val):t==='data'?dia(p.val):String(p.val);if(x==null&&!['vazio','cheio'].includes(p.op))throw'falta dizer o valor do filtro.';const f={vazio:v=>vazio(v),cheio:v=>!vazio(v),contem:v=>!vazio(v)&&String(v).toUpperCase().includes(x.toUpperCase()),igual:v=>!vazio(v)&&g(v)===x,diferente:v=>vazio(v)||g(v)!==x,maior:v=>!vazio(v)&&g(v)>x,menor:v=>!vazio(v)&&g(v)<x}[p.op];function g(v){return t==='data'?dia(v):t==='num'?v:String(v)}return{cols:T.cols,rows:T.rows.filter(r=>f(r.v[k]))}},
 py:(p,T)=>{const c=`df[${q(p.col)}]`,t=tipo(T,p.col);if(p.op==='vazio')return[`df = df[${c}.isna()]`];if(p.op==='cheio')return[`df = df[${c}.notna()]`];if(p.op==='contem')return[`df = df[${c}.str.contains(${q(p.val)}, case=False, na=False, regex=False)]`];const s={igual:'==',diferente:'!=',maior:'>',menor:'<'}[p.op];if(t==='data'){const m=String(p.val).split('/');return[`datas = pd.to_datetime(${c}, dayfirst=True)`,`df = df[datas ${s} ${q(m.reverse().join('-'))}]`]}return[`df = df[${c} ${s} ${t==='num'?paraNum(p.val):q(String(p.val))}]`]}},
ordenar:{nome:'Ordenar',ic:'M7 5v14M4 16l3 3 3-3M13 6h7M13 11h5M13 16h3',mao:'Classificar, e lembrar de selecionar tudo antes.',
 novo:()=>({col:'',dir:'sobe'}),fz:(p,T,c)=>{const t=p.col&&T.cols.includes(p.col)?tipo(T,p.col):'txt',n={txt:['de A a Z','de Z a A'],num:['do menor para o maior','do maior para o menor'],data:['da mais antiga para a mais nova','da mais nova para a mais antiga']}[t];return['Ordenar por',c.col(p,'col'),c.sel(p,'dir',[['sobe',n[0]],['desce',n[1]]],'Direção')]},
 faz:(T,p)=>{const k=pos(T,p.col),t=tipo(T,p.col),g=v=>t==='num'?v:t==='data'?dia(v):semAcento(v),s=p.dir==='sobe'?1:-1;return{cols:T.cols,rows:T.rows.map(r=>[vazio(r.v[k])?null:g(r.v[k]),r]).sort(([a],[b])=>a===b?0:a===null?1:b===null?-1:(a<b?-1:1)*s).map(x=>x[1])}},
 py:(p,T,o,u)=>{const t=tipo(T,p.col),d=p.dir==='sobe'?'':', ascending=False';if(t==='txt')u.add('sem_acento');return[`df = df.sort_values(${q(p.col)}${d}${t==='data'?', key=lambda c: pd.to_datetime(c, dayfirst=True)':t==='txt'?', key=sem_acento':''})`]}},
juntar:{nome:'Juntar com outra',ic:'M10 7H8a5 5 0 0 0 0 10h2M14 7h2a5 5 0 0 1 0 10h-2M8.5 12h7',mao:'PROCV ou PROCX, e arrastar a fórmula até o fim.',
 novo:(T,o)=>{const c=o?T.cols.filter(x=>o.T.cols.includes(x)):[];return{col:c.length===1?c[0]:''}},
 fz:(p,T,c,o)=>[...(o?['Trazer as colunas de',E('strong',{textContent:o.nome}),'quando bater',c.sel(p,'col',T.cols.filter(x=>o.T.cols.includes(x)),'Coluna em comum')]:['Trazer colunas de outra planilha.']),c.outra()],
 faz:(T,p,o)=>{if(!o)throw'falta escolher a outra planilha.';const k=pos(T,p.col),k2=pos(o.T,p.col),ix=new Map;for(const r of o.T.rows){const c=r.v[k2];ix.has(c)?ix.get(c).push(r):ix.set(c,[r])}const ks=o.T.cols.map((c,i)=>i).filter(i=>i!==k2),cols=[...T.cols,...ks.map(i=>T.cols.includes(o.T.cols[i])?o.T.cols[i]+' (2)':o.T.cols[i])];return{cols,rows:T.rows.flatMap(r=>(ix.get(r.v[k])||[null]).map((m,n)=>({i:n?r.i+'.'+n:r.i,v:[...r.v,...ks.map(i=>m?m.v[i]:'')]})))}},
 py:(p,T,o)=>[`df = df.merge(outra, on=${q(p.col)}, how="left"${o&&o.T.cols.some(c=>c!==p.col&&T.cols.includes(c))?', suffixes=("", " (2)")':''})`]},
calcular:{nome:'Fazer uma conta',ic:'M5 4h14v16H5zM8 8h8M8.5 12.5h.01M12 12.5h.01M15.5 12.5h.01M8.5 16h.01M12 16h.01M15.5 16h.01',mao:'=C2*D2 e arrastar, torcendo para não pular linha.',
 novo:()=>({nome:'Total',a:'',op:'*',b:'',n:''}),fz:(p,T,c)=>{const N=T.cols.filter(x=>tipo(T,x)==='num');return['Criar a coluna',c.txt(p,'nome','Nome da coluna nova'),'com',c.sel(p,'a',N,'Primeira coluna'),c.sel(p,'op',Object.entries(CONTA).map(([k,v])=>[k,v[0]]),'Conta'),c.sel(p,'b',[...N,['#','um número']],'Segunda coluna'),p.b==='#'&&c.txt(p,'n','Número',{className:'n',inputMode:'decimal'})]},
 faz:(T,p)=>{const a=pos(T,p.a),b=p.b==='#'?null:pos(T,p.b),n=b==null?paraNum(p.n):0;if(n==null)throw'falta dizer o número da conta.';const f=CONTA[p.op][1];return coluna(T,p.nome,r=>{const x=r.v[a],y=b==null?n:r.v[b];return typeof x==='number'&&typeof y==='number'?f(x,y):''})},
 py:p=>[`df[${q(limpa(p.nome))}] = df[${q(p.a)}] ${p.op} ${p.b==='#'?paraNum(p.n):`df[${q(p.b)}]`}`]},
prazo:{nome:'Somar dias',ic:'M5 6h14v14H5zM5 10h14M9 3.5v4M15 3.5v4M12 12.5v5M9.5 15h5',mao:'=B2+30, formatar como data e arrastar.',
 novo:T=>{const d=T.cols.filter(x=>tipo(T,x)==='data');return{nome:'Vencimento',dias:'',col:d.length===1?d[0]:''}},fz:(p,T,c)=>['Criar a coluna',c.txt(p,'nome','Nome da coluna nova'),'com',c.txt(p,'dias','Quantos dias',{className:'n',inputMode:'numeric'}),'dias corridos depois de',c.col(p,'col','data')],
 faz:(T,p)=>{const k=pos(T,p.col),n=paraNum(p.dias);if(n==null)throw'falta dizer quantos dias somar.';return coluna(T,p.nome,r=>{const d=dia(r.v[k]);return d==null?'':escDia(d+Math.round(n)*864e5)})},
 py:p=>[`datas = pd.to_datetime(df[${q(p.col)}], dayfirst=True)`,`df[${q(limpa(p.nome))}] = (datas + pd.Timedelta(days=${Math.round(paraNum(p.dias)??0)})).dt.strftime("%d/%m/%Y")`]},
resumir:{nome:'Resumir por grupo',ic:'M17 6H7l5.5 6L7 18h10',mao:'SOMASE para cada grupo, ou refazer a tabela dinâmica.',
 novo:()=>({grupo:'',op:'soma',val:''}),fz:(p,T,c)=>['Uma linha para cada',c.col(p,'grupo',null,null,'Grupo'),c.sel(p,'op',[['soma','somando'],['media','com a média de'],['conta','contando as linhas']],'Conta'),p.op!=='conta'&&c.col(p,'val','num',null,'Coluna de valor')],
 faz:(T,p)=>{const g=pos(T,p.grupo),k=p.op==='conta'?-1:pos(T,p.val);if(k===g)throw'o grupo e o valor precisam ser colunas diferentes.';const m=new Map;for(const r of T.rows){const x=r.v[g];if(!m.has(x))m.set(x,[]);m.get(x).push(k<0?1:r.v[k])}const L=[...m].sort(([a],[b])=>vazio(a)?1:vazio(b)?-1:a<b?-1:a>b?1:0);return{cols:[p.grupo,k<0?'Quantidade':p.val],rows:L.map(([x,v],i)=>{const n=v.filter(z=>typeof z==='number'),s=n.reduce((a,b)=>a+b,0);return{i:'g'+i,v:[x,p.op==='media'?(n.length?s/n.length:''):s]}})}},
 py:(p,T)=>{const g=`df.groupby(${q(p.grupo)}, as_index=False${(V(T,p.grupo)||[]).some(vazio)?', dropna=False':''})`;return p.op==='conta'?[`df = ${g}.size().rename(columns={"size": "Quantidade"})`]:[`df = ${g}[${q(p.val)}].${p.op==='media'?'mean':'sum'}()`]}},
mensagem:{nome:'Escrever mensagem',ic:'M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12h5',mao:'="Oi, "&A2&"!" e arrastar, ou digitar uma por uma.',
 novo:()=>({nome:'Mensagem',txt:'Oi! '}),fz:(p,T,c)=>['Escrever na coluna',c.txt(p,'nome','Nome da coluna nova'),'o texto:',c.area(p,'txt',T.cols.filter(x=>x!==limpa(p.nome)))],
 faz:(T,p)=>{if(!p.txt.trim())throw'falta escrever o texto.';return coluna(T,p.nome,r=>p.txt.replace(/\{([^{}]+)\}/g,(m,c)=>{const k=T.cols.indexOf(c);return k<0?m:mostra(T,c,r.v[k])}))},
 py:(p,T,o,u)=>{const t=p.txt.split(/(\{[^{}]+\})/).map(x=>{const c=/^\{(.+)\}$/.exec(x)?.[1];if(!c||!T.cols.includes(c))return q(x).slice(1,-1).replace(/[{}]/g,'$&$&');const f=info(T,c),l=`linha['${c}']`;if(f.tipo==='data'){u.add('dia');return`{dia(${l})}`}if(f.tipo==='num'&&f.quebrado){u.add('reais');return`{reais(${l})}`}if(f.tipo==='num'||V(T,c).some(vazio)){u.add('texto');return`{texto(${l})}`}return`{${l}}`}).join('');return[`df[${q(limpa(p.nome))}] = df.apply(`,`    lambda linha: f"${t}",`,'    axis=1,',')']}},
separar:{nome:'Separar em pastas',ic:'M3 8h6l2 2h10v9H3zM6 5h6l2 2h7',mao:'Filtrar, copiar, colar e salvar, uma vez por cliente.',
 novo:()=>({col:''}),fz:(p,T,c)=>['Criar uma pasta para cada',c.col(p,'col')],
 faz:(T,p)=>{const k=pos(T,p.col),m=new Map;for(const r of T.rows){const x=vazio(r.v[k])?'Sem nome':mostra(T,p.col,r.v[k]);if(!m.has(x))m.set(x,[]);m.get(x).push(r)}return{...T,grupos:[...m].sort(([a],[b])=>a<b?-1:1).map(([nome,rows])=>({nome,T:{cols:T.cols,rows}}))}},
 py:p=>[`for nome, parte in df.groupby(${q(p.col)}):`,'    parte.to_excel(f"{nome}.xlsx", index=False)']}
};
const aplica=(p,T,o)=>{if(T.grupos)throw'separar em pastas precisa ser o último passo.';return B[p.t].faz(T,p,o)};
const frase=e=>typeof e==='string'?e:'algo saiu do esperado neste passo.';
function python(ps,T0,o,arq){let T=T0;const u=new Set,L=[],aj=(X,v)=>(X?.aj||[]).map(a=>typeof a==='string'?a.replace(/\bdf\b/g,v):(u.add('numero'),`${v}[${q(a[1])}] = ${v}[${q(a[1])}].map(numero, na_action="ignore")`)),aA=arq?aj(T0,'df'):[],tem=ps.some(p=>p.t==='juntar'),aB=tem?aj(o?.T,'outra'):[];let fim='df.to_excel("resultado.xlsx", index=False)';ps.forEach((p,i)=>{let l,ok=true,N;try{N=aplica(p,T,o)}catch{ok=false}l=ok?B[p.t].py(p,T,o,u):['# este passo ainda está incompleto'];L.push('',`# ${i+1}. ${B[p.t].nome}`,...l);if(ok){T=N;if(p.t==='separar')fim=''}});
 const cab=[...(u.has('nome_proprio')?['import re']:[]),'import pandas as pd'];for(const k of u)cab.push('',...DEF[k]);cab.push('',arq?.le||'df = pd.read_excel("planilha.xlsx")',...aA);if(tem)cab.push(`outra = ${o?.le||'pd.read_excel("outra.xlsx")'}`,...aB);return[...cab,...L,...(fim?['',fim]:[])].join('\n')+'\n'}

/* ---------- dados de exemplo ---------- */
const folha=(c,t)=>({cols:c.split('|'),rows:t.split('\n').map((l,i)=>({i,v:l.split('|').map(x=>/^\d+(\.\d+)?$/.test(x)?+x:x)}))});
const dado=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PRE=['Ana','Bruno','Carla','Diego','Elisa','Fábio','Gabi','Hugo','Iara','Jonas','Karen','Lucas','Marina','Nina','Otávio','Paula'],SOB=['Souza','Lima','Dias','Rocha','Prado','Nunes','Alves','Castro','da Silva','dos Santos'],LOJA=['Café Aurora','Flor de Lis','Pão da Vila','Ateliê Nuvem','Livraria Sol','Doce Canto','Casa Jasmim','Mar e Serra'];
const um=(r,a)=>a[Math.floor(r()*a.length)],torto=(r,s)=>{const k=r();s=k<.25?s.toUpperCase():k<.5?s.toLowerCase():s;if(r()<.35)s=' '+s;if(r()<.3)s+=' ';if(r()<.25)s=s.replace(' ','  ');return s};
const gera=(n,s,cols,f)=>()=>{const r=dado(s);return{cols:cols.split('|'),rows:[...Array(n)].map((_,i)=>({i,v:f(r,i)}))}};
const D0=Date.UTC(2027,0,4),PROD=[['Caneca gatinho','Cozinha',39.9],['Vela de baunilha','Casa',28],['Pano de prato','Cozinha',14.5],['Caderno pautado','Papelaria',22],['Manta rosa','Casa',89.9],['Caneta gel','Papelaria',6.5],['Almofada','Casa',54],['Chá de camomila','Cozinha',17]];
const EXEMPLO={nome:'vendas-exemplo.xlsx',le:'pd.read_excel("planilha.xlsx")',T:gera(60,77,'Data|Cliente|Produto|Categoria|Preço|Qtd',r=>[escDia(D0+Math.floor(r()*28)*864e5),torto(r,um(r,LOJA)),...um(r,PROD),1+Math.floor(r()*9)])()};

/* ---------- arquivos: tudo no aparelho da pessoa ---------- */
const enc=new TextEncoder;
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[n]=c}return b=>{let c=-1;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^c>>>8;return~c>>>0}})();
function zip(arqs){const P=[],C=[];let at=0;for(const[nome,cont]of arqs){const n=enc.encode(nome),d=typeof cont==='string'?enc.encode(cont):cont,crc=CRC(d),h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(12,33,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,2048,true);c.setUint16(14,33,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,n.length,true);c.setUint32(42,at,true);P.push(new Uint8Array(h.buffer),n,d);C.push(new Uint8Array(c.buffer),n);at+=30+n.length+d.length}
 const f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,arqs.length,true);f.setUint16(10,arqs.length,true);f.setUint32(12,C.reduce((a,x)=>a+x.length,0),true);f.setUint32(16,at,true);const T=[...P,...C,new Uint8Array(f.buffer)],out=new Uint8Array(T.reduce((a,x)=>a+x.length,0));let o=0;for(const x of T){out.set(x,o);o+=x.length}return out}
const xe=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const letra=k=>{let s='';for(k++;k;k=Math.floor((k-1)/26))s=String.fromCharCode(65+(k-1)%26)+s;return s};
function xlsx(T,nome='Planilha'){const X='http://schemas.openxmlformats.org/',cel=(v,k,l,s)=>{const r=letra(k)+l;if(vazio(v))return'';if(typeof v==='number')return Number.isFinite(v)?`<c r="${r}" s="${s}"><v>${v}</v></c>`:'';return`<c r="${r}" t="inlineStr"${s?` s="${s}"`:''}><is><t xml:space="preserve">${xe(v)}</t></is></c>`};
 const I=T.cols.map(c=>info(T,c)),larg=T.cols.map((c,k)=>Math.min(60,Math.max(c.length,...T.rows.slice(0,200).map(r=>String(r.v[k]??'').length))+3));
 const linhas=T.rows.map((r,i)=>`<row r="${i+2}">${r.v.map((v,k)=>I[k].tipo==='data'&&!vazio(v)?cel(dia(v)/864e5+25569,k,i+2,1):cel(v,k,i+2,I[k].quebrado?2:0)).join('')}</row>`).join('');
 const xf=(n,f)=>`<xf numFmtId="${n}" fontId="${f}" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>`,cb='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',M='spreadsheetml/2006/main';
 return zip([['[Content_Types].xml',`${cb}<Types xmlns="${X}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
  ['_rels/.rels',`${cb}<Relationships xmlns="${X}package/2006/relationships"><Relationship Id="rId1" Type="${X}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`${cb}<workbook xmlns="${X}${M}" xmlns:r="${X}officeDocument/2006/relationships"><sheets><sheet name="${xe(nome.replace(/[\\/?*[\]:]/g,' ').slice(0,31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels',`${cb}<Relationships xmlns="${X}package/2006/relationships"><Relationship Id="rId1" Type="${X}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${X}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',`${cb}<styleSheet xmlns="${X}${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4">${xf(0,0)}${xf(14,0)}${xf(4,0)}${xf(0,1)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
  ['xl/worksheets/sheet1.xml',`${cb}<worksheet xmlns="${X}${M}"><cols>${larg.map((w,k)=>`<col min="${k+1}" max="${k+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData><row r="1">${T.cols.map((c,k)=>cel(c,k,1,3)).join('')}</row>${linhas}</sheetData></worksheet>`]])}
async function lerXlsx(buf){
 const dv=new DataView(buf),u8=new Uint8Array(buf),dec=new TextDecoder;let e=buf.byteLength-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw'Esse arquivo não parece ser um .xlsx.';
 const A={};let p=dv.getUint32(e+16,true);for(let i=dv.getUint16(e+10,true);i--;){const n=dv.getUint16(p+28,true);A[dec.decode(u8.subarray(p+46,p+46+n))]=[dv.getUint16(p+10,true),dv.getUint32(p+20,true),dv.getUint32(p+42,true)];p+=46+n+dv.getUint16(p+30,true)+dv.getUint16(p+32,true)}
 const abre=async nome=>{const a=A[nome];if(!a)return null;const i=a[2]+30+dv.getUint16(a[2]+26,true)+dv.getUint16(a[2]+28,true),d=u8.subarray(i,i+a[1]);const t=a[0]?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():dec.decode(d);return new DOMParser().parseFromString(t,'application/xml')};
 const tag=(d,n)=>d?[...d.getElementsByTagNameNS('*',n)]:[];
 const wb=await abre('xl/workbook.xml'),rel=await abre('xl/_rels/workbook.xml.rels'),abas=tag(wb,'sheet'),aba=abas.find(s=>!/hidden/i.test(s.getAttribute('state')||''))||abas[0];if(!aba)throw'Não encontrei nenhuma aba nesse arquivo.';
 const id=[...aba.attributes].find(a=>a.localName==='id'&&a.name!=='sheetId')?.value,alvo=tag(rel,'Relationship').find(r=>r.getAttribute('Id')===id)?.getAttribute('Target')||'worksheets/sheet1.xml';
 const sh=await abre(alvo.startsWith('/')?alvo.slice(1):'xl/'+alvo.replace(/^\.\//,''));if(!sh)throw'Não consegui abrir a primeira aba desse arquivo.';
 const SS=tag(await abre('xl/sharedStrings.xml'),'si').map(s=>tag(s,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join(''));
 const st=await abre('xl/styles.xml'),fm={};tag(st,'numFmt').forEach(f=>fm[f.getAttribute('numFmtId')]=f.getAttribute('formatCode'));const eData=n=>n>=14&&n<=17||n===22||/[dy]/i.test((fm[n]||'').replace(/"[^"]*"|\[[^\]]*\]|\\./g,'')),XF=tag(tag(st,'cellXfs')[0],'xf').map(x=>eData(+x.getAttribute('numFmtId')));
 const base=/^(1|true)$/.test(tag(wb,'workbookPr')[0]?.getAttribute('date1904')||'')?24107:25569,G=[];
 for(const row of tag(sh,'row')){const L=[],nl=+row.getAttribute('r')||G.length+1;while(G.length<nl-1&&nl<1048577)G.push([]);let k=-1;for(const c of tag(row,'c')){const r=/^[A-Z]+/.exec(c.getAttribute('r')||'');k=r?[...r[0]].reduce((a,x)=>a*26+x.charCodeAt(0)-64,0)-1:k+1;const t=c.getAttribute('t'),v=tag(c,'v')[0]?.textContent;L[k]=t==='s'?SS[+v]??'':t==='inlineStr'?tag(c,'t').map(x=>x.textContent).join(''):v==null||t==='e'?'':t==='str'?v:t==='b'?(v==='1'?'Sim':'Não'):XF[+c.getAttribute('s')]&&+v>=1?escDia(Math.floor(+v-base)*864e5):+v}G.push(Array.from(L,x=>x??''))}
 return{G,aba:abas.indexOf(aba)?aba.getAttribute('name'):''}}
function separado(t,s){const L=[[]];let c='',a=false;for(let i=0;i<t.length;i++){const x=t[i];if(a){if(x==='"'){if(t[i+1]==='"'){c+=x;i++}else a=false}else c+=x}else if(x==='"'&&c==='')a=true;else if(x===s){L.at(-1).push(c);c=''}else if(x==='\n'){L.at(-1).push(c);c='';L.push([])}else if(x!=='\r')c+=x}L.at(-1).push(c);return L}
const cheia=r=>r.some(x=>String(x??'').trim()!=='');
function tabela(G0,textoPuro){const ini=G0.findIndex(cheia),G=G0.filter(cheia),aj=[];if(G.length<2)throw'A planilha precisa ter uma linha de títulos e pelo menos uma linha de dados.';const n=Math.max(...G.map(r=>r.length)),vis={},cols=[...Array(n)].map((_,k)=>{let c=limpa(G[0][k]??'').replace(/[{}]/g,'')||`Coluna ${k+1}`;vis[c]=(vis[c]||0)+1;return vis[c]>1?`${c} (${vis[c]})`:c});
 if(cols.some((c,k)=>c!==String(G[0][k]??'')))aj.push(`df.columns = [${cols.map(c=>q(c)).join(', ')}]`);if(G0.slice(ini).reverse().findIndex(cheia)+G.length<G0.length-ini&&!textoPuro)aj.push('df = df.dropna(how="all")');
 const R=G.slice(1).map((r,i)=>({i,v:[...Array(n)].map((_,k)=>r[k]??'')}));const DIN=/^\s*(R\$\s*-?\s*[\d.]+(,\d+)?|-?\d{1,3}(\.\d{3})*,\d{2})\s*$/;cols.forEach((c,k)=>{const C=R.map(r=>r.v[k]).filter(x=>!vazio(x));if(!C.length||C.some(x=>typeof x!=='string')||!C.every(x=>DIN.test(x)&&paraNum(x)!=null)||textoPuro&&!C.some(x=>/R\$/.test(x)))return;R.forEach(r=>r.v[k]=vazio(r.v[k])?'':paraNum(r.v[k]));aj.push(['numero',c])});
 if(textoPuro)cols.forEach((_,k)=>{const C=R.map(r=>r.v[k]).filter(x=>typeof x==='string'&&x.trim()!=='');if(!C.length)return;if(C.every(x=>paraNum(x)!=null&&!/^\s*-?0\d/.test(x)&&x.replace(/\D/g,'').length<10))R.forEach(r=>r.v[k]=r.v[k].trim()===''?'':paraNum(r.v[k]));else if(C.every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.trim()))){R.forEach(r=>r.v[k]=r.v[k].trim().split('-').reverse().join('/'));aj.push(`df[${q(cols[k])}] = pd.to_datetime(df[${q(cols[k])}]).dt.strftime("%d/%m/%Y")`)}else if(C.every(x=>dia(x.trim())!=null))R.forEach(r=>r.v[k]=r.v[k].trim())});
 return{cols,rows:R,aj,ini}}
async function abreArquivo(f){if(f.size>20*1048576)throw'Esse arquivo é grande demais para o navegador. Tente um de até 20 MB.';const nome=q(f.name);if(/\.xlsx$|\.xlsm$/i.test(f.name)){const{G,aba}=await lerXlsx(await f.arrayBuffer()),T=tabela(G);return{nome:f.name,le:`pd.read_excel(${nome}${aba?`, sheet_name=${q(aba)}`:''}${T.ini?`, header=${T.ini}`:''})`,T}};if(!/\.(csv|tsv|txt)$/i.test(f.name))throw'Consigo abrir .xlsx e .csv. Se o seu é .xls, salve como .xlsx no Excel.';
 const b=await f.arrayBuffer();let t,cod='utf-8-sig';try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{t=new TextDecoder('windows-1252').decode(b);cod='cp1252'}t=t.replace(/^\uFEFF/,'');const l=t.split('\n')[0],s=[';','\t',','].sort((x,y)=>l.split(y).length-l.split(x).length)[0];return{nome:f.name,le:`pd.read_csv(${nome}, sep=${q(s)}, encoding=${q(cod)}${s===','?'':', decimal=",", thousands="."'})`,T:tabela(separado(t,s),true)}}
let dl=null;const emClaude=!!window.claude?.use;if(emClaude)window.claude.use('downloads').then(d=>{dl=d;podeBaixar()}).catch(()=>{});
async function baixar(nome,dados){if(emClaude){if(!dl){avisa('Aqui não dá para baixar. Use Copiar e cole no Excel.');return}try{await dl.save({filename:nome,data:new Blob([dados])});avisa('Arquivo salvo.')}catch(e){if(e?.code!=='declined')avisa('Não consegui salvar. Use Copiar e cole no Excel.')}return}const a=E('a',{href:URL.createObjectURL(new Blob([dados])),download:nome});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
async function copiar(t,ok){try{await navigator.clipboard.writeText(t);avisa(ok)}catch{const a=E('textarea',{value:t,style:'position:fixed;opacity:0'});document.body.append(a);a.select();let f=false;try{f=document.execCommand('copy')}catch{}a.remove();avisa(f?ok:'Não consegui copiar neste navegador.')}}
const paraColar=T=>[T.cols,...T.rows.map(r=>r.v.map((v,k)=>vazio(v)?'':typeof v==='number'?String(Math.round(v*1e6)/1e6).replace('.',','):/[\t\n"]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v))].map(l=>l.join('\t')).join('\n');

/* ================= MINI-PYTHON =================
   Entende só o pedaço do Python que o treino usa.
   Cada yield é uma pausa: é assim que o robô aparece
   trabalhando linha por linha. */
const Py=(()=>{

/* ---------- erros: a mensagem original e uma explicação em português ---------- */
class Erro extends Error{
 constructor(tipo,msg='',dica='',linha=0){super(msg);Object.assign(this,{tipo,msg,dica,linha})}
}
const falha=(tipo,msg,dica)=>{throw new Erro(tipo,msg,dica)};
const foraDoTreino=x=>falha('Treino','',`${x} existe de verdade, mas ainda não funciona neste treino.`);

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
const BLOCO={for:"'for' statement",while:"'while' statement",if:"'if' statement",elif:"'elif' statement",else:"'else' statement",try:"'try' statement",except:"'except' statement",finally:"'finally' statement",with:"'with' statement",def:'function definition'};
const FORCA=[['|'],['^'],['&'],['<<','>>'],['+','-'],['*','/','//','%','@']];

function analisa(fonte,l0){
 const F=fichas(fonte,l0);let p=0,naChave=false;
 const at=()=>{const f=F[p];if(f.t==='erro')throw f.e;return f};
 const e=v=>{const f=at();return(f.t==='op'||f.t==='pal')&&f.v===v};
 const come=v=>e(v)?F[p++]:null;
 const erro=(msg='invalid syntax',dica='O Python não entendeu esta linha. Confira aspas, parênteses e vírgulas.',l=F[p].l,tipo='SyntaxError')=>{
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
   if(at().t==='nl')erro("expected ':'",`Faltou o dois-pontos (:) no fim da linha do ${q}.`);
   erro('invalid syntax',q==='if'||q==='while'?'Para repetir uma vez por linha, a palavra é for.':undefined);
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
  const um=()=>{if(come('(')){const x=alvos();exige(')');return x}return{k:'nome',v:nomeAqui('Depois do for vem o nome de quem está na vez: for i, linha in ...'),l:at().l}};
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
    p++;const alvo=alvos();exige('in','invalid syntax','O for precisa do in: for i, linha in df.iterrows():');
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
   case'class':case'async':case'yield':case'await':throw new Erro('Treino','',`${f.v} existe de verdade, mas ainda não funciona neste treino.`,l);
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
   erro();
  }
  return L
 }
 function alvoOk(x){
  if(x.k==='nome'||x.k==='at'||x.k==='idx')return;
  if(x.k==='tupla'||x.k==='lista')return x.v.forEach(alvoOk);
  erro(`cannot assign to ${x.k==='chama'?'function call':x.k==='num'||x.k==='txt'?'literal':x.k==='const'?String(x.v===null?'None':x.v?'True':'False'):'expression'} here. Maybe you meant '==' instead of '='?`,'Do lado esquerdo do = vai o nome de uma variável ou uma coluna.');
 }
 function pequena(){
  const f=at(),l=f.l;
  if(f.t==='pal')switch(f.v){
   case'import':{p++;const L=[];do{const n=pontos();L.push({n,como:come('as')?nomeAqui('Depois do as vem o apelido: import pandas as pd'):''})}while(come(','));return{k:'import',L,l}}
   case'from':{
    p++;const mod=pontos();exige('import','invalid syntax','Depois do from vem o import: from selenium import webdriver');
    if(e('*'))throw new Erro('Treino','','Neste treino, importe pelo nome, sem o *.',l);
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
      if(K.length)erro('positional argument follows keyword argument','Os valores com nome (como how="left") ficam por último.');
      A.push(v);
     }
     if(!come(',')&&!e(')'))erro('invalid syntax. Perhaps you forgot a comma?','Faltou uma vírgula entre os valores.');
    }
    p++;x={k:'chama',f:x,A,K,l:f.l};
   }else if(f.v==='['){
    p++;
    if(e(']'))erro('invalid syntax','Os colchetes estão vazios. Dentro deles vai o nome da coluna.');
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
const NADA=new Dec(NaN);                                  // célula vazia (o NaN)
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
class Nativa{static tipo='function';constructor(nome,f){this.nome=nome;this.f=f}}
class Funcao{static tipo='function';constructor(nome,pars,corpo,amb,expr){Object.assign(this,{nome,pars,corpo,amb,expr})}}
class Tipo{static tipo='type';constructor(nome,f){this.nome=nome;this.f=f}}
class Modulo{static tipo='module';constructor(nome,tem){this.nome=nome;this.tem=tem}}
class Excecao{constructor(er){this.er=er}texto(){return DO_SELENIUM.has(this.er.tipo)?`Message: ${this.er.msg}\n`:this.er.tipo==='KeyError'&&this.er.chave!==undefined?repr(this.er.chave):this.er.msg}}
class Serie{                                              // uma coluna, ou uma linha
 static tipo='Series';
 constructor(v,idx,nome=null,nomeIdx=null){this.v=v;this.idx=idx||v.map((_,i)=>i);this.nome=nome;this.nomeIdx=nomeIdx}
 com(v,nome=this.nome){return new Serie(v,this.idx,nome,this.nomeIdx)}
 so(P){const r=new Serie(P.map(i=>this.v[i]),P.map(i=>this.idx[i]),this.nome,this.nomeIdx);if(!P.length)r.era=this.era||tipoCol(this.v);return r}
}
class Quadro{                                             // a planilha na memória (o DataFrame)
 static tipo='DataFrame';
 constructor(cols,d,idx,nomeIdx=null){this.cols=cols;this.d=d;this.idx=idx||[...Array(cols.length?d.get(cols[0]).length:0).keys()];this.nomeIdx=nomeIdx}
 get n(){return this.idx.length}
 col(c){if(!this.d.has(c))semColuna(this,c);const r=new Serie(this.d.get(c).slice(),this.idx,c,this.nomeIdx);r.era=this.era?.get(c);return r}
 poe(c,v){if(!this.d.has(c))this.cols=[...this.cols,c];this.d.set(c,v)}
 so(P){const r=new Quadro(this.cols.slice(),new Map(this.cols.map(c=>[c,P.map(i=>this.d.get(c)[i])])),P.map(i=>this.idx[i]),this.nomeIdx);if(!P.length)r.era=this.era||new Map(this.cols.map(c=>[c,tipoCol(this.d.get(c))]));return r}
 de(C){for(const c of C)if(!this.d.has(c))semColuna(this,c);return new Quadro(C.slice(),new Map(C.map(c=>[c,this.d.get(c).slice()])),this.idx,this.nomeIdx)}
 linha(i){let v=this.cols.map(c=>this.d.get(c)[i]);if(v.every(eNum)&&v.some(x=>x instanceof Dec))v=v.map(x=>new Dec(nu(x)));return new Serie(v,this.cols,this.idx[i])}
 copia(){return new Quadro(this.cols.slice(),new Map([...this.d].map(([c,v])=>[c,v.slice()])),this.idx.slice(),this.nomeIdx)}
}
class Grupo{static tipo='DataFrameGroupBy';constructor(q,por,col,solto){Object.assign(this,{q,por,col,solto})}}
class TextoCol{static tipo='StringMethods';constructor(s){this.s=s}}
class Lugar{static tipo='_LocIndexer';constructor(o,jeito){this.o=o;this.jeito=jeito}}

const nu=v=>v instanceof Dec?v.n:v===true?1:v===false?0:v;
const eNum=v=>typeof v==='number'||typeof v==='boolean'||v instanceof Dec,eInt=v=>typeof v==='number'||typeof v==='boolean';
const eNaN=v=>v===null||v instanceof Dec&&Number.isNaN(v.n);
const tupla=v=>Object.assign(v,{tp:true}),indice=v=>Object.assign(v.slice(),{ix:true});
const tipoDe=v=>v===null?'NoneType':typeof v==='string'?'str':typeof v==='boolean'?'bool':typeof v==='number'?'int':v instanceof Dec?'float':Array.isArray(v)?(v.tp?'tuple':v.ix?'Index':v.np?'ndarray':'list'):v instanceof Excecao?v.er.tipo:v?.constructor?.tipo||'object';
const IDS=new WeakMap;let quantos=0;
const marca=k=>eNum(k)?'n'+nu(k):typeof k==='string'?'s'+k:k===null?'0':k.tp?`(${k.map(marca)})`:Array.isArray(k)||k instanceof Dic||k instanceof Conj?falha('TypeError',`unhashable type: '${tipoDe(k)}'`):(IDS.has(k)||IDS.set(k,++quantos),'o'+IDS.get(k));

/* como cada valor aparece escrito */
const numTexto=n=>{if(Number.isNaN(n))return'nan';if(!Number.isFinite(n))return n<0?'-inf':'inf';const a=Math.abs(n);if(a&&(a<1e-4||a>=1e16)){const[m,e]=n.toExponential().split('e');return m+'e'+e[0]+e.slice(1).padStart(2,'0')}const t=String(n);return/[.]/.test(t)?t:t+'.0'};
const aspas=s=>{const a=s.includes("'")&&!s.includes('"')?'"':"'";return a+s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\t/g,'\\t').replaceAll(a,a==='"'?'"':"\\'")+a};
function texto(v){return typeof v==='string'?v:v instanceof Excecao?v.texto():repr(v)}
function repr(v){
 if(v===null)return'None';if(v===true)return'True';if(v===false)return'False';
 if(typeof v==='string')return aspas(v);if(typeof v==='number')return String(v);if(v instanceof Dec)return numTexto(v.n);
 if(v?.np)return tipoCol(v)==='str'?`<StringArray>\n[${v.map(aspas).join(', ')}]\nLength: ${v.length}, dtype: str`:`[${v.map(x=>texto(x)).join(' ')}]`;
 if(Array.isArray(v))return v.tp?`(${v.map(repr).join(', ')}${v.length===1?',':''})`:v.ix?`Index([${v.map(repr).join(', ')}], dtype='${tipoCol(v)}')`:`[${v.map(repr).join(', ')}]`;
 if(v instanceof Dic)return`{${v.pares().map(([k,x])=>repr(k)+': '+repr(x)).join(', ')}}`;
 if(v instanceof Conj)return v.itens().length?`{${v.itens().map(repr).join(', ')}}`:'set()';
 if(v instanceof Faixa)return`range(${v.a}, ${v.b}${v.p!==1?', '+v.p:''})`;
 if(v instanceof Quadro)return quadroTexto(v);if(v instanceof Serie)return serieTexto(v);
 if(v instanceof Excecao)return`${v.er.tipo}(${aspas(v.er.msg)})`;
 if(v instanceof Tipo)return`<class '${v.nome}'>`;if(v instanceof Modulo)return`<module '${v.nome}'>`;if(v instanceof Nativa||v instanceof Funcao)return`<function ${v.nome}>`;
 return`<${tipoDe(v)}>`
}
const tipoCol=L=>{const C=L.filter(v=>!eNaN(v));if(!C.length)return L.length&&L.every(v=>v instanceof Dec)?'float64':'object';if(C.every(v=>typeof v==='boolean'))return C.length<L.length?'object':'bool';if(C.every(v=>typeof v==='string'))return'str';if(C.every(v=>typeof v!=='boolean'&&eNum(v)))return L.some(v=>v instanceof Dec||v===null)?'float64':'int64';return'object'};
function celulas(L){
 if(tipoCol(L)==='float64'){const c=Math.max(1,...L.filter(v=>!eNaN(v)&&Number.isFinite(nu(v))).map(v=>nu(v).toFixed(6).replace(/0+$/,'').split('.')[1].length));return L.map(v=>eNaN(v)?'NaN':Number.isFinite(nu(v))?nu(v).toFixed(c):numTexto(nu(v)))}
 return L.map(v=>v===null?'None':eNaN(v)?'NaN':texto(v).replace(/\n/g,'\\n'))
}
const corta=n=>n>60?[...Array(5).keys(),-1,...[5,4,3,2,1].map(k=>n-k)]:[...Array(n).keys()];
function quadroTexto(q){
 if(!q.n||!q.cols.length)return`Empty DataFrame\nColumns: [${q.cols.map(texto).join(', ')}]\nIndex: [${q.idx.map(texto).join(', ')}]`;
 const P=corta(q.n),R=P.filter(i=>i>=0),pega=L=>celulas(R.map(i=>L[i])),pontos=w=>w>3?'...':'..';
 const ix=pega(q.idx),w0=Math.max(...ix.map(x=>x.length),(q.nomeIdx||'').length),L=[];
 const C=q.cols.map(c=>{const d=R.map(i=>q.d.get(c)[i]),n=/int|float|bool/.test(tipoCol(d)),v=[(n?' ':'')+texto(c),...pega(q.d.get(c)).map(x=>n&&x[0]==='-'?x:' '+x)],w=Math.max(...v.map(x=>x.length));if(q.n>60)v.splice(6,0,pontos(w));return v.map(x=>' '+x.padStart(w))});
 if(q.n>60)ix.splice(5,0,pontos(w0));
 L.push(' '.repeat(w0)+C.map(c=>c[0]).join(''));
 if(q.nomeIdx)L.push(q.nomeIdx.padEnd(w0)+C.map(c=>' '.repeat(c[0].length)).join(''));
 ix.forEach((x,i)=>L.push(x.padEnd(w0)+C.map(c=>c[i+1]).join('')));
 if(q.n>60)L.push('',`[${q.n} rows x ${q.cols.length} columns]`);
 return L.join('\n')
}
function serieTexto(s){
 const n=s.v.length,fim=[s.nome!==null&&`Name: ${texto(s.nome)}`,n>60&&`Length: ${n}`,`dtype: ${tipoCol(s.v)}`].filter(Boolean).join(', ');
 if(!n)return`Series([], ${fim})`;
 const R=corta(n).filter(i=>i>=0),pega=L=>celulas(R.map(i=>L[i])),nu_=/int|float/.test(tipoCol(s.v)),a=pega(s.idx),b=pega(s.v).map(x=>nu_&&x[0]==='-'?x:' '+x),wa=Math.max(...a.map(x=>x.length)),wb=Math.max(...b.map(x=>x.length));
 if(n>60){const p=wb>3?'...':'..',e=Math.floor((wb-p.length)/2);a.splice(5,0,'');b.splice(5,0,(' '.repeat(e)+p).padEnd(wb))}
 return[...(s.nomeIdx?[s.nomeIdx]:[]),...a.map((x,i)=>`${x.padEnd(wa)}   ${b[i].padStart(wb)}`),fim].join('\n')
}

/* contas e comparações */
const casas=(x,n)=>{const t=x.toFixed(n),d=Math.abs(x)*10**n;if(n<9&&d%1===.5&&Math.floor(d)%2===0&&Math.abs(+t)*10**n>d)return((x<0?-1:1)*Math.floor(d)/10**n).toFixed(n);return t};
const arredonda=(x,n)=>n>0?+casas(x,n):n<0?Math.round(x/10**-n)*10**-n:+casas(x,0);
function conta(op,a,b){
 if(a instanceof Serie||b instanceof Serie)return aPar(a,b,(x,y)=>{
  if(eNaN(x)||eNaN(y))return'&|^'.includes(op)?false:NADA;
  if(op==='/'&&eNum(x)&&eNum(y)&&nu(y)===0)return new Dec(nu(x)/0);
  return conta(op,x,y)});
 if(a instanceof Quadro||b instanceof Quadro)foraDoTreino('Conta com a planilha inteira');
 if(eNum(a)&&eNum(b)){
  const x=nu(a),y=nu(b),d=a instanceof Dec||b instanceof Dec;let r;
  switch(op){
   case'+':r=x+y;break;case'-':r=x-y;break;case'*':r=x*y;break;
   case'/':if(y===0)falha('ZeroDivisionError','division by zero','Não dá para dividir por zero.');return new Dec(x/y);
   case'//':case'%':if(y===0)falha('ZeroDivisionError',op==='%'?'modulo by zero':'integer division or modulo by zero','Não dá para dividir por zero.');r=op==='%'?x-y*Math.floor(x/y):Math.floor(x/y);break;
   case'**':r=x**y;if(!d&&y<0)return new Dec(r);break;
   case'&':case'|':case'^':if(!d){r=op==='&'?x&y:op==='|'?x|y:x^y;return typeof a==='boolean'&&typeof b==='boolean'?!!r:r}break;
  }
  if(r!==undefined)return d?new Dec(r):r;
 }
 if(op==='+'){
  if(typeof a==='string'&&typeof b==='string')return a+b;
  if(Array.isArray(a)&&Array.isArray(b)&&!a.tp===!b.tp)return a.tp?tupla([...a,...b]):[...a,...b];
  if(typeof a==='string')falha('TypeError',`can only concatenate str (not "${tipoDe(b)}") to str`,'Texto e número não se somam. Use str(...) ou um f"...".');
  if(typeof b==='string'&&eNum(a))falha('TypeError',`unsupported operand type(s) for +: '${tipoDe(a)}' and 'str'`,'Texto e número não se somam. Use str(...) ou um f"...".');
 }
 if(op==='*'){if(eInt(b)&&(typeof a==='string'||Array.isArray(a)))return typeof a==='string'?a.repeat(Math.max(0,nu(b))):[].concat(...Array(Math.max(0,nu(b))).fill(a));if(eInt(a)&&(typeof b==='string'||Array.isArray(b)))return conta('*',b,a)}
 if(op==='%'&&typeof a==='string'){const A=b?.tp?b.slice():[b];return a.replace(/%(%|s|d|\.(\d+)f|f)/g,(m,t,n)=>t==='%'?'%':t==='s'?texto(A.shift()):t==='d'?String(Math.trunc(nu(A.shift()))):casas(nu(A.shift()),n?+n:6))}
 if(a instanceof Conj&&b instanceof Conj){const B=b.d,A=a.d;if(op==='&')return new Conj(a.itens().filter(x=>B.tem(x)));if(op==='|')return new Conj([...a.itens(),...b.itens()]);if(op==='-')return new Conj(a.itens().filter(x=>!B.tem(x)));if(op==='^')return new Conj([...a.itens().filter(x=>!B.tem(x)),...b.itens().filter(x=>!A.tem(x))])}
 falha('TypeError',`unsupported operand type(s) for ${op}: '${tipoDe(a)}' and '${tipoDe(b)}'`,'Essa conta mistura valores que não combinam.')
}
function aPar(a,b,f){ // conta coluna com coluna, ou coluna com um valor só
 const S=a instanceof Serie?a:b,A=a instanceof Serie,B=b instanceof Serie;
 if(A&&B){
  const nome=a.nome===b.nome?a.nome:null;
  if(a.v.length===b.v.length&&a.idx.every((x,i)=>x===b.idx[i]))return a.com(a.v.map((x,i)=>f(x,b.v[i])),nome);
  const m=new Map(b.idx.map((x,i)=>[marca(x),b.v[i]])),v=new Map(a.idx.map((x,i)=>[marca(x),a.v[i]])),U=[...a.idx,...b.idx.filter(x=>!v.has(marca(x)))].sort((x,y)=>menor(x,y)?-1:1);
  return new Serie(U.map(x=>f(v.has(marca(x))?v.get(marca(x)):NADA,m.has(marca(x))?m.get(marca(x)):NADA)),U,nome)
 }
 if(A?Array.isArray(b):Array.isArray(a)){const L=A?b:a;if(L.length!==S.v.length)falha('ValueError','operands could not be broadcast together','A lista e a coluna têm tamanhos diferentes.');return S.com(S.v.map((x,i)=>A?f(x,L[i]):f(L[i],x)))}
 return S.com(S.v.map(x=>A?f(x,b):f(a,x)))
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
 if(a instanceof Serie||b instanceof Serie){
  if(a instanceof Serie&&b instanceof Serie&&a.v.length!==b.v.length)falha('ValueError','Can only compare identically-labeled Series objects','As duas colunas têm tamanhos diferentes.');
  return aPar(a,b,(x,y)=>eNaN(x)||eNaN(y)?op==='!=':compara(op,x,y))
 }
 if(a instanceof Quadro||b instanceof Quadro)foraDoTreino('Comparar a planilha inteira');
 if(op==='==')return igual(a,b);if(op==='!=')return!igual(a,b);
 try{return op==='<'?menor(a,b):op==='>'?menor(b,a):op==='<='?menor(a,b)||igual(a,b):menor(b,a)||igual(a,b)}
 catch(e){if(e.tipo==='TypeError')falha('TypeError',`'${op}' not supported between instances of '${tipoDe(a)}' and '${tipoDe(b)}'`,e.dica);throw e}
}
function verdade(v){
 if(v===null||v===false||v===''||v===0)return false;
 if(v instanceof Dec)return v.n!==0;if(Array.isArray(v))return v.length>0;
 if(v instanceof Dic)return v.m.size>0;if(v instanceof Conj)return v.d.m.size>0;if(v instanceof Faixa)return v.lista().length>0;
 if(v instanceof Serie||v instanceof Quadro)falha('ValueError',`The truth value of a ${tipoDe(v)} is ambiguous. Use a.empty, a.bool(), a.item(), a.any() or a.all().`,'A coluna inteira não cabe num if. Compare o valor da linha da vez, ou filtre com df[...].');
 return true
}
function formata(v,spec){
 if(!spec)return texto(v);
 const m=/^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?([,_])?(?:\.(\d+))?([a-zA-Z%])?$/u.exec(spec),ruim=()=>falha('ValueError',m?.[8]?`Unknown format code '${m[8]}' for object of type '${tipoDe(v)}'`:`Invalid format specifier '${spec}' for object of type '${tipoDe(v)}'`,'O jeito de mostrar depois do : não combina com o valor. Para reais, use :.2f');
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
function semColuna(q,c){
 const p=typeof c==='string'?parecido(c,q.cols):null,C=q.cols.map(texto).join(', ');
 const e=new Erro('KeyError',repr(c),p&&p!==c?`Não existe a coluna ${texto(c)}. Você quis dizer ${p}? Maiúscula, acento e traço contam.`:`Não existe a coluna ${texto(c)}. As colunas são: ${C}.`);e.chave=c;throw e
}

/* ---------- 4. comandos: texto, listas e planilhas (pandas) ----------
   C('a! b|c', f): a é obrigatório, b é opcional, c só pelo nome. */
const C=(ps,f)=>({ps,f});
function encaixa(quem,ps,A,K,extra=1){
 const[p,s='']=ps.split('|'),P=p.split(' ').filter(Boolean),S=s.split(' ').filter(Boolean),a={};
 const resto=P.at(-1)?.[0]==='*'?P.pop().slice(1):null;
 if(A.length>P.length&&!resto)falha('TypeError',`${quem}() takes ${P.length+extra} positional argument${P.length+extra===1?'':'s'} but ${A.length+extra} were given`,'Tem valor demais dentro dos parênteses.'+(S.length?` As opções vão pelo nome, como ${S[0]}=...`:''));
 P.forEach((x,i)=>{const n=x.replace('!','');if(i<A.length)a[n]=A[i];else if(n in K)a[n]=K[n];else if(x.endsWith('!'))falha('TypeError',`${quem}() missing 1 required positional argument: '${n}'`,'Faltou um valor dentro dos parênteses.')});
 if(resto)a[resto]=A.slice(P.length);
 const T=[...P,...S].map(x=>x.replace('!',''));
 for(const k in K){if(!T.includes(k)){const c=parecido(k,T);falha('Treino','',`Este treino não conhece a opção ${k}= em ${quem}().${c?` Você quis dizer ${c}=?`:''}`)}a[k]=K[k]}
 return a
}
const lig=(quem,c,o)=>new Nativa(quem.split('.').at(-1),(A,K,m)=>c.ps===null?c.f(o,A,K,m):c.f(o,encaixa(quem,c.ps,A,K),m));
const pede=(v,t,oque)=>typeof v===t?v:falha('TypeError',`expected ${t==='string'?'str':t}, got ${tipoDe(v)}`,oque);

const recorta=(s,c,lado)=>{const T=c==null?null:new Set(c),ruim=x=>T?T.has(x):/\s/.test(x),L=[...s];let i=0,j=L.length;if(lado&1)while(i<j&&ruim(L[i]))i++;if(lado&2)while(j>i&&ruim(L[j-1]))j--;return L.slice(i,j).join('')};
const inicial=s=>s.toLowerCase().replace(/\p{L}+/gu,x=>x[0].toUpperCase()+x.slice(1));
const parte=(s,sep,n)=>{n=n==null||n<0?Infinity:n;const L=[];let r=s;if(sep==null){r=r.trimStart();while(r&&L.length<n){const m=/\s+/.exec(r);if(!m)break;L.push(r.slice(0,m.index));r=r.slice(m.index+m[0].length)}if(r)L.push(L.length<n?r.trimEnd():r);return L}if(sep==='')falha('ValueError','empty separator','O separador não pode ser vazio.');while(L.length<n){const k=r.indexOf(sep);if(k<0)break;L.push(r.slice(0,k));r=r.slice(k+sep.length)}return[...L,r]};
const TEXTOS={ // valem para um texto e, pelo .str, para a coluna inteira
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
const busca=(p,fl)=>{try{return new RegExp(p.replace(/\(\?P</g,'(?<'),fl)}catch{falha('ValueError','invalid pattern','A expressão de busca não está escrita do jeito certo.')}};
const foge=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

/* somas iguais às do numpy e do pandas, até a última casa */
function somaNp(L){const n=L.length;if(n<8)return L.reduce((a,b)=>a+b,0);if(n<=128){const r=L.slice(0,8);let i=8;for(;i<n-n%8;i+=8)for(let j=0;j<8;j++)r[j]+=L[i+j];let t=r[0]+r[1]+(r[2]+r[3])+(r[4]+r[5]+(r[6]+r[7]));for(;i<n;i++)t+=L[i];return t}let h=Math.floor(n/2);h-=h%8;return somaNp(L.slice(0,h))+somaNp(L.slice(h))}
const somaKh=L=>{let s=0,c=0;for(const x of L){const y=x-c,t=s+y;c=t-s-y;s=t}return s};
const cheios=L=>L.filter(v=>!eNaN(v));
const soNum=(L,q)=>{const r=L.find(v=>!eNum(v));if(r!==undefined)falha('TypeError',`Cannot perform reduction '${q}' with string dtype`,'Essa conta só funciona com coluna de número.')};
const RESUMO={
 sum:(L,k)=>{const C=cheios(L);if(C.length&&C.every(v=>typeof v==='string'))return C.join('');soNum(C,'sum');const s=(k||somaNp)(C.map(nu));return tipoCol(L)==='float64'?new Dec(s):s},
 mean:(L,k)=>{const C=cheios(L);soNum(C,'mean');return C.length?new Dec((k||somaNp)(C.map(nu))/C.length):NADA},
 count:L=>cheios(L).length,
 max:L=>cheios(L).reduce((a,b)=>a===undefined||menor(a,b)?b:a,undefined)??NADA,min:L=>cheios(L).reduce((a,b)=>a===undefined||menor(b,a)?b:a,undefined)??NADA,
 median:L=>{const C=cheios(L);soNum(C,'median');const s=C.map(nu).sort((a,b)=>a-b),n=s.length;return n?new Dec(n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2):NADA},
 std:L=>{const C=cheios(L);soNum(C,'std');const s=C.map(nu),n=s.length,x=s.reduce((a,b)=>a+b,0)/n;return n>1?new Dec(Math.sqrt(s.reduce((a,b)=>a+(b-x)**2,0)/(n-1))):NADA},
 nunique:L=>new Set(cheios(L).map(marca)).size
};
const repetidos=(ch,keep)=>{const n=new Map;ch.forEach((c,i)=>{if(!n.has(c))n.set(c,[]);n.get(c).push(i)});const r=ch.map(()=>false);for(const L of n.values())(keep===false?L.length>1?L:[]:keep==='last'?L.slice(0,-1):L.slice(1)).forEach(i=>r[i]=true);return r};
const ordem=(cols,asc)=>[...cols[0].keys()].sort((i,j)=>{for(let k=0;k<cols.length;k++){const a=cols[k][i],b=cols[k][j],na=eNaN(a),nb=eNaN(b);if(na||nb){if(na&&nb)continue;return na?1:-1}if(igual(a,b))continue;const m=menor(a,b)?-1:1;return asc[k]?m:-m}return i-j});
const lista=v=>Array.isArray(v)&&!v.tp?v.slice():Array.isArray(v)?[...v]:v==null?[]:[v];
const quero=(v,p)=>v===undefined||v===null?p:v;
const quadroDe=s=>{const n=s.nomeIdx||'index';return new Quadro([n,quero(s.nome,0)],new Map([[n,s.idx.slice()],[quero(s.nome,0),s.v.slice()]]))};
const semIdx=q=>new Quadro(q.cols,q.d);
function valorNovo(q,v){ // o que entra numa coluna: um valor, uma lista ou outra coluna
 if(v instanceof Serie){if(v.idx.length===q.n&&v.idx.every((x,i)=>x===q.idx[i]))return v.v.slice();const m=new Map(v.idx.map((x,i)=>[marca(x),v.v[i]]));return q.idx.map(x=>m.has(marca(x))?m.get(marca(x)):NADA)}
 if(v instanceof Faixa)v=v.lista();
 if(Array.isArray(v)){if(q.cols.length&&v.length!==q.n)falha('ValueError',`Length of values (${v.length}) does not match length of index (${q.n})`,`A planilha tem ${q.n} linhas e a lista tem ${v.length} itens.`);return[...v]}
 if(v instanceof Quadro)falha('ValueError','Cannot set a DataFrame with multiple columns to the single column','Escolha uma coluna só da outra planilha.');
 return Array(q.n).fill(v)
}
function salvar(m,o,a,ext){
 const nome=a.excel_writer??a.path;
 if(typeof nome!=='string')falha('TypeError','expected str, bytes or os.PathLike object','O nome do arquivo vai entre aspas.');
 if(ext==='xlsx'&&!/\.xls[xm]$/i.test(nome))falha('ValueError',`No engine for filetype: '${/\.([^.]*)$/.exec(nome)?.[1]||''}'`,'O nome do arquivo precisa terminar com .xlsx');
 let q=o instanceof Serie?(()=>{const n=quero(o.nome,0);return new Quadro([n],new Map([[n,o.v.slice()]]),o.idx.slice(),o.nomeIdx)})():o.copia();
 if(a.columns)q=q.de(lista(a.columns));
 if(quero(a.index,true)!==false){const n=q.nomeIdx||'Unnamed: 0';q=new Quadro([n,...q.cols],new Map([[n,q.idx.slice()],...q.d]))}else q=semIdx(q);
 const T=paraFolha(q);if(!q.cols.length)T.cols=[];
 m.mundo.arquivos[nome]=T;m.salvos[nome]=T;m.fila.push({e:'salva',nome,T});return null
}
function ler(m,nome,a,tipo){
 if(typeof nome!=='string')falha('TypeError','expected str, bytes or os.PathLike object','O nome do arquivo vai entre aspas.');
 const T=m.mundo.arquivos[nome.replace(/^\.\//,'')],N=Object.keys(m.mundo.arquivos);
 if(!T)falha('FileNotFoundError',`[Errno 2] No such file or directory: '${nome}'`,`Não achei ${nome} nesta pasta. O que tem aqui: ${N.join(', ')}.`);
 if(tipo==='excel'&&/\.csv$/i.test(nome))falha('ValueError','Excel file format cannot be determined, you must specify an engine manually.','Este arquivo é .csv. Use pd.read_csv.');
 if(tipo==='csv'&&!/\.csv$/i.test(nome))falha('UnicodeDecodeError',"'utf-8' codec can't decode byte 0x99 in position 10: invalid start byte",'Este arquivo é do Excel. Use pd.read_excel.');
 let q=deFolha(T);
 if(a.usecols!=null)q=q.de(q.cols.filter(c=>lista(a.usecols).some(x=>igual(x,c)||(semCol(q,x),false))));
 if(a.nrows!=null)q=q.so([...Array(Math.min(q.n,a.nrows)).keys()]);
 if(a.dtype!=null)for(const c of q.cols){const t=a.dtype instanceof Dic?a.dtype.pega(c):a.dtype;if(t!==undefined)q.d.set(c,mudaTipo(q.d.get(c),t))}
 m.fila.push({e:'le',nome,T});return q
}
const semCol=(q,x)=>q.d.has(x)||falha('ValueError',`Usecols do not match columns, columns expected but not found: ['${x}']`,`As colunas são: ${q.cols.join(', ')}.`);
function mudaTipo(L,t){
 const n=t instanceof Tipo?t.nome:String(t);
 if(/^(str|string|object)$/.test(n))return L.map(v=>eNaN(v)?NADA:texto(v));
 if(/^(int|Int)(64|32)?$/.test(n))return L.map(v=>{if(eNaN(v))falha('ValueError','Cannot convert non-finite values (NA or inf) to integer','Tem célula vazia na coluna. Use .fillna(0) antes do .astype(int).');return paraInt(v)});
 if(/^float(64|32)?$/.test(n))return L.map(v=>eNaN(v)?NADA:paraDec(v));
 if(n==='bool')return L.map(verdade);
 foraDoTreino(`O tipo ${n}`)
}
const paraInt=v=>{if(eNum(v)){if(eNaN(v))falha('ValueError','cannot convert float NaN to integer','A célula está vazia.');return Math.trunc(nu(v))}if(typeof v==='string'){if(/^\s*[+-]?\d+\s*$/.test(v))return parseInt(v,10);falha('ValueError',`invalid literal for int() with base 10: ${aspas(v)}`,/^\s*[+-]?\d*[.,]\d+\s*$/.test(v)?'O texto tem casas decimais. Use float(...), com ponto no lugar da vírgula.':'Este texto não é um número inteiro.')}falha('TypeError',`int() argument must be a string, a bytes-like object or a real number, not '${tipoDe(v)}'`,'Só texto ou número vira inteiro.')};
const paraDec=v=>{if(eNum(v))return new Dec(nu(v));if(typeof v==='string'){const t=v.trim();if(/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t))return new Dec(+t);if(/^nan$/i.test(t))return NADA;falha('ValueError',`could not convert string to float: ${aspas(v)}`,t.includes(',')?'O Python usa ponto nas casas decimais. Troque a vírgula: .replace(",", ".")':'Este texto não é um número.')}falha('TypeError',`float() argument must be a string or a real number, not '${tipoDe(v)}'`,'Só texto ou número vira float.')};

const vaziasE=(q,f)=>new Quadro(q.cols.slice(),new Map(q.cols.map(c=>[c,q.d.get(c).map(f)])),q.idx,q.nomeIdx);
const noLugar=(m,o,a,n)=>{if(!a.inplace)return n;Object.assign(o,{cols:n.cols,d:n.d,idx:n.idx,nomeIdx:n.nomeIdx});m.mexeu=o;return null};
function*chamaTodos(m,f,L){m.mudo++;try{const R=[];for(const x of L)R.push(yield*m.chama(f,x,{}));return R}finally{m.mudo--}}
function*comChave(m,k,L){if(k==null)return L;m.mudo++;try{const r=yield*m.chama(k,[new Serie(L.slice())],{});return r instanceof Serie?r.v:r}finally{m.mudo--}}
const trocaValor=(a,b)=>{const P=a instanceof Dic?a.pares():Array.isArray(a)?a.map((x,i)=>[x,Array.isArray(b)?b[i]:b]):[[a,b]];return v=>{const p=P.find(([x])=>eNaN(x)?eNaN(v):igual(x,v));return p?p[1]:v}};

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
  sort:C('|key reverse',function*(L,a,m){const k=yield*comChaveL(m,a.key,L);const R=ordem([k],[!a.reverse]).map(i=>L[i]);L.splice(0,L.length,...R);return null}),reverse:C('',L=>{L.reverse();return null}),copy:C('',L=>L.slice()),clear:C('',L=>{L.length=0;return null})},
 tuple:{index:C('value!',(L,a)=>L.findIndex(x=>igual(x,a.value))),count:C('value!',(L,a)=>L.filter(x=>igual(x,a.value)).length)},
 ndarray:{tolist:C('',L=>[...L])},
 Index:{tolist:C('',L=>[...L]),to_list:C('',L=>[...L])},
 dict:{
  get:C('key! default',(d,a)=>d.tem(a.key)?d.pega(a.key):quero(a.default,null)),items:C('',d=>d.pares().map(([k,v])=>tupla([k,v]))),keys:C('',d=>d.pares().map(x=>x[0])),values:C('',d=>d.pares().map(x=>x[1])),
  update:C('other!',(d,a)=>{for(const[k,v]of a.other.pares())d.poe(k,v);return null}),setdefault:C('key! default',(d,a)=>{if(!d.tem(a.key))d.poe(a.key,quero(a.default,null));return d.pega(a.key)}),
  pop:C('key! default',(d,a)=>{if(d.tem(a.key)){const v=d.pega(a.key);d.tira(a.key);return v}return'default'in a?a.default:falha('KeyError',repr(a.key),'Este nome não está no dicionário.')}),copy:C('',d=>new Dic(d.pares()))},
 set:{add:C('elem!',(c,a)=>{c.d.poe(a.elem,true);return null}),discard:C('elem!',(c,a)=>{c.d.tira(a.elem);return null}),remove:C('elem!',(c,a)=>{if(!c.d.tira(a.elem))falha('KeyError',repr(a.elem),'Este item não está no conjunto.');return null})},

 StringMethods:{...Object.fromEntries(Object.entries(TEXTOS).map(([n,[p,f]])=>[n,C(({strip:'to_strip',lstrip:'to_strip',rstrip:'to_strip',startswith:'pat!',endswith:'pat!',count:'pat!'})[n]||p,(o,a)=>{const A={...a,chars:a.to_strip,prefix:a.prefix??a.pat,suffix:a.suffix??a.pat,sub:a.sub??a.pat},eh=/^(is|starts|ends)/.test(n);return o.s.com(o.s.v.map(x=>typeof x==='string'?f(x,A):eh?false:NADA))})])),
  replace:C('pat! repl! n|case regex',(o,a)=>{if(a.pat instanceof Dic)foraDoTreino('O replace com dicionário no .str');const r=a.regex?busca(a.pat,a.case===false?'gi':'g'):new RegExp(foge(pede(a.pat,'string','O replace troca texto por texto.')),a.case===false?'gi':'g'),p=a.regex?a.repl.replace(/\$/g,'$$$$').replace(/\\(\d)/g,'$$$1').replace(/\\g<(\w+)>/g,(m,x)=>/^\d$/.test(x)?'$'+x:`$<${x}>`):null;return o.s.com(o.s.v.map(x=>typeof x==='string'?p===null?x.replace(r,()=>a.repl):x.replace(r,p):NADA))}),
  contains:C('pat! case flags na regex',(o,a)=>{const r=a.regex===false?new RegExp(foge(a.pat),a.case===false?'i':''):busca(pede(a.pat,'string','O contains procura um texto: .str.contains("Lima")'),a.case===false?'i':'');return o.s.com(o.s.v.map(x=>typeof x==='string'?r.test(x):quero(a.na,false)))}),
  split:C('pat|n expand',(o,a)=>{const L=o.s.v.map(x=>typeof x==='string'?parte(x,a.pat,a.n):NADA);if(!a.expand)return o.s.com(L);const w=Math.max(1,...L.map(x=>Array.isArray(x)?x.length:1)),cs=[...Array(w).keys()];return new Quadro(cs,new Map(cs.map(k=>[k,L.map(x=>Array.isArray(x)?x[k]??NADA:NADA)])),o.s.idx)}),
  len:C('',o=>o.s.com(o.s.v.map(x=>typeof x==='string'||Array.isArray(x)?x.length:NADA))),
  get:C('i!',(o,a)=>o.s.com(o.s.v.map(x=>typeof x==='string'||Array.isArray(x)?x.at(a.i)??NADA:NADA))),
  join:C('sep!',(o,a)=>o.s.com(o.s.v.map(x=>typeof x==='string'?[...x].join(a.sep):Array.isArray(x)?x.join(a.sep):NADA)))},

 Series:{
  ...Object.fromEntries(Object.keys(RESUMO).map(n=>[n,C('',s=>!s.v.length&&n==='sum'&&s.era==='float64'?new Dec(0):RESUMO[n](s.v))])),
  head:C('n',(s,a)=>s.so([...s.v.keys()].slice(0,quero(a.n,5)))),tail:C('n',(s,a)=>s.so(quero(a.n,5)?[...s.v.keys()].slice(-quero(a.n,5)):[])),copy:C('',s=>s.com(s.v.slice())),
  tolist:C('',s=>s.v.slice()),to_list:C('',s=>s.v.slice()),unique:C('',s=>{const r=repetidos(s.v.map(marca),'first');return Object.assign(s.v.filter((_,i)=>!r[i]),{np:true})}),
  isna:C('',s=>s.com(s.v.map(eNaN))),isnull:C('',s=>s.com(s.v.map(eNaN))),notna:C('',s=>s.com(s.v.map(v=>!eNaN(v)))),notnull:C('',s=>s.com(s.v.map(v=>!eNaN(v)))),
  dropna:C('',s=>s.so([...s.v.keys()].filter(i=>!eNaN(s.v[i])))),fillna:C('value!',(s,a)=>s.com(s.v.map((v,i)=>eNaN(v)?a.value instanceof Serie?a.value.v[i]:a.value:v))),
  isin:C('values!',(s,a,m)=>{if(typeof a.values==='string')falha('TypeError','only list-like objects are allowed to be passed to isin(), you passed a `str`','O isin precisa de uma lista: .isin(["A", "B"])');const c=new Set([...m.anda(a.values)].map(marca));return s.com(s.v.map(v=>c.has(marca(v))))}),
  between:C('left! right!',(s,a)=>s.com(s.v.map(v=>!eNaN(v)&&!menor(v,a.left)&&!menor(a.right,v)))),
  astype:C('dtype!',(s,a)=>s.com(mudaTipo(s.v,a.dtype))),round:C('decimals',(s,a)=>s.com(s.v.map(v=>v instanceof Dec&&!eNaN(v)?new Dec(arredonda(v.n,quero(a.decimals,0))):v))),abs:C('',s=>s.com(s.v.map(v=>v instanceof Dec?new Dec(Math.abs(v.n)):Math.abs(v)))),
  replace:C('to_replace! value|regex',(s,a)=>s.com(s.v.map(trocaValor(a.to_replace,a.value)))),
  map:C('func!|na_action',function*(s,a,m){if(a.func instanceof Dic)return s.com(s.v.map(v=>a.func.tem(v)?a.func.pega(v):NADA));const R=[];for(const v of s.v)R.push(a.na_action==='ignore'&&eNaN(v)?v:(yield*chamaTodos(m,a.func,[[v]]))[0]);return s.com(R)}),
  apply:C('func!',function*(s,a,m){return s.com(yield*chamaTodos(m,a.func,s.v.map(v=>[v])))}),
  sort_values:C('|ascending key ignore_index',function*(s,a,m){const r=s.so(ordem([yield*comChave(m,a.key,s.v)],[a.ascending!==false]));return a.ignore_index?new Serie(r.v,null,r.nome):r}),sort_index:C('|ascending',(s,a)=>s.so(ordem([s.idx],[a.ascending!==false]))),
  nlargest:C('n',(s,a)=>s.so(ordem([s.v],[false]).slice(0,quero(a.n,5)))),nsmallest:C('n',(s,a)=>s.so(ordem([s.v],[true]).slice(0,quero(a.n,5)))),
  duplicated:C('keep',(s,a)=>s.com(repetidos(s.v.map(marca),quero(a.keep,'first')))),drop_duplicates:C('|keep',(s,a)=>{const r=repetidos(s.v.map(marca),quero(a.keep,'first'));return s.so([...s.v.keys()].filter(i=>!r[i]))}),
  value_counts:C('normalize|ascending',(s,a)=>{const m=new Map;for(const v of cheios(s.v)){const k=marca(v);m.has(k)?m.get(k)[1]++:m.set(k,[v,1])}const P=[...m.values()].sort((x,y)=>a.ascending?x[1]-y[1]:y[1]-x[1]),t=P.reduce((x,y)=>x+y[1],0);return new Serie(P.map(p=>a.normalize?new Dec(p[1]/t):p[1]),P.map(p=>p[0]),a.normalize?'proportion':'count',s.nome)}),
  any:C('',s=>s.v.some(verdade)),all:C('',s=>s.v.every(verdade)),idxmax:C('',s=>s.idx[ordem([s.v],[false])[0]]),idxmin:C('',s=>s.idx[ordem([s.v],[true])[0]]),
  cumsum:C('',s=>{let t=0;const d=tipoCol(s.v)==='float64';return s.com(s.v.map(v=>eNaN(v)?v:(t+=nu(v),d?new Dec(t):t)))}),
  reset_index:C('|drop name',(s,a)=>{if(a.drop)return new Serie(s.v,null,s.nome);const x=a.name!=null?s.com(s.v,a.name):s;return Array.isArray(s.idx[0])?abreIdx(x):quadroDe(x)}),
  to_frame:C('name',(s,a)=>{const n=quero(a.name,quero(s.nome,0));return new Quadro([n],new Map([[n,s.v.slice()]]),s.idx,s.nomeIdx)}),rename:C('index!',(s,a)=>s.com(s.v,a.index)),
  items:C('',s=>new Fila(s.v.map((v,i)=>tupla([s.idx[i],v])).values())),get:C('key! default',(s,a)=>{const k=s.idx.findIndex(x=>igual(x,a.key));return k<0?quero(a.default,null):s.v[k]}),keys:C('',s=>indice(s.idx)),
  to_excel:C('excel_writer!|sheet_name index',(s,a,m)=>salvar(m,s,a,'xlsx')),to_csv:C('path!|index sep encoding decimal',(s,a,m)=>salvar(m,s,a,'csv')),to_string:C('',serieTexto),to_dict:C('',s=>new Dic(s.v.map((v,i)=>[s.idx[i],v])))},

 DataFrame:{
  head:C('n',(q,a)=>q.so([...Array(q.n).keys()].slice(0,quero(a.n,5)))),tail:C('n',(q,a)=>q.so(quero(a.n,5)?[...Array(q.n).keys()].slice(-quero(a.n,5)):[])),copy:C('deep',q=>q.copia()),
  isna:C('',q=>vaziasE(q,eNaN)),isnull:C('',q=>vaziasE(q,eNaN)),notna:C('',q=>vaziasE(q,v=>!eNaN(v))),notnull:C('',q=>vaziasE(q,v=>!eNaN(v))),
  fillna:C('value!|inplace',(q,a,m)=>noLugar(m,q,a,new Quadro(q.cols.slice(),new Map(q.cols.map(c=>{const x=a.value instanceof Dic?a.value.pega(c):a.value;return[c,q.d.get(c).map(v=>eNaN(v)&&x!==undefined?x:v)]})),q.idx,q.nomeIdx))),
  replace:C('to_replace! value|inplace regex',(q,a,m)=>noLugar(m,q,a,vaziasE(q,trocaValor(a.to_replace,a.value)))),
  dropna:C('|subset how inplace ignore_index',(q,a,m)=>{const S=a.subset!=null?lista(a.subset):q.cols;S.forEach(c=>q.d.has(c)||semColuna(q,c));const r=q.so([...Array(q.n).keys()].filter(i=>{const v=S.map(c=>eNaN(q.d.get(c)[i]));return!(a.how==='all'?v.every(Boolean):v.some(Boolean))}));return noLugar(m,q,a,a.ignore_index?semIdx(r):r)}),
  duplicated:C('subset keep',(q,a)=>new Serie(repetidos(chaves(q,a.subset),quero(a.keep,'first')),q.idx)),
  drop_duplicates:C('subset|keep inplace ignore_index',(q,a,m)=>{const r=repetidos(chaves(q,a.subset),quero(a.keep,'first')),n=q.so([...Array(q.n).keys()].filter(i=>!r[i]));return noLugar(m,q,a,a.ignore_index?semIdx(n):n)}),
  sort_values:C('by!|ascending key inplace ignore_index',function*(q,a,m){const B=lista(a.by),As=B.map((_,i)=>Array.isArray(a.ascending)?a.ascending[i]!==false:a.ascending!==false),K=[];for(const c of B){if(!q.d.has(c))semColuna(q,c);K.push(yield*comChave(m,a.key,q.d.get(c)))}const r=q.so(ordem(K,As));return noLugar(m,q,a,a.ignore_index?semIdx(r):r)}),
  sort_index:C('|ascending',(q,a)=>q.so(ordem([q.idx],[a.ascending!==false]))),nlargest:C('n! columns!',(q,a)=>q.so(ordem([q.col(a.columns).v],[false]).slice(0,a.n))),nsmallest:C('n! columns!',(q,a)=>q.so(ordem([q.col(a.columns).v],[true]).slice(0,a.n))),
  groupby:C('by!|as_index sort dropna',(q,a)=>{const P=lista(a.by);P.forEach(c=>q.d.has(c)||semColuna(q,c));return new Grupo(q,P,null,{solto:a.as_index===false,um:!Array.isArray(a.by),vazios:a.dropna===false})}),
  merge:C('right! how on left_on right_on|suffixes',(q,a)=>junta(q,a)),
  rename:C('|columns index inplace',(q,a,m)=>{const f=c=>a.columns instanceof Dic&&a.columns.tem(c)?a.columns.pega(c):c;return noLugar(m,q,a,new Quadro(q.cols.map(f),new Map([...q.d].map(([c,v])=>[f(c),v.slice()])),q.idx,q.nomeIdx))}),
  drop:C('labels|columns index axis inplace',(q,a,m)=>{const C0=a.columns??(a.axis===1||a.axis==='columns'?a.labels:null);if(C0!=null){const L=lista(C0);for(const c of L)if(!q.d.has(c)){const e=new Erro('KeyError',`"[${L.map(repr).join(', ')}] not found in axis"`,`Não existe a coluna ${c}. As colunas são: ${q.cols.join(', ')}.`);throw e}return noLugar(m,q,a,q.de(q.cols.filter(c=>!L.includes(c))))}const L=lista(a.index??a.labels);if(typeof L[0]==='string'&&q.d.has(L[0]))falha('KeyError',`"[${L.map(repr).join(', ')}] not found in axis"`,`Para tirar coluna, diga que é coluna: df.drop(columns=${repr(L[0])})`);return noLugar(m,q,a,q.so([...Array(q.n).keys()].filter(i=>!L.some(x=>igual(x,q.idx[i])))))}),
  reset_index:C('|drop inplace',(q,a,m)=>{if(a.drop)return noLugar(m,q,a,semIdx(q.copia()));const n=q.nomeIdx||'index';return noLugar(m,q,a,new Quadro([n,...q.cols],new Map([[n,q.idx.slice()],...q.d])))}),
  set_index:C('keys!|inplace',(q,a,m)=>{const v=q.col(a.keys).v,r=q.de(q.cols.filter(c=>c!==a.keys));r.idx=v;r.nomeIdx=a.keys;return noLugar(m,q,a,r)}),
  iterrows:C('',(q,a,m)=>new Fila((function*(){for(let i=0;i<q.n;i++){m.vez={i:q.idx[i],pos:i,q};yield tupla([q.idx[i],q.linha(i)])}})())),items:C('',q=>new Fila(q.cols.map(c=>tupla([c,q.col(c)])).values())),
  apply:C('func!|axis',function*(q,a,m){if(a.axis!==1&&a.axis!=='columns')foraDoTreino('O apply por coluna (sem axis=1)');const R=yield*chamaTodos(m,a.func,q.idx.map((_,i)=>[q.linha(i)]));if(R.some(r=>r instanceof Serie))foraDoTreino('O apply que devolve várias colunas');return new Serie(R,q.idx)}),
  assign:C('',null),astype:C('dtype!',(q,a)=>new Quadro(q.cols.slice(),new Map(q.cols.map(c=>{const t=a.dtype instanceof Dic?a.dtype.pega(c):a.dtype;return[c,t===undefined?q.d.get(c).slice():mudaTipo(q.d.get(c),t)]})),q.idx,q.nomeIdx)),
  round:C('decimals',(q,a)=>vaziasE(q,v=>v instanceof Dec&&!eNaN(v)?new Dec(arredonda(v.n,quero(a.decimals,0))):v)),insert:C('loc! column! value!',(q,a,m)=>{const v=valorNovo(q,a.value);if(q.d.has(a.column))falha('ValueError',`cannot insert ${a.column}, already exists`,'Esta coluna já existe.');q.d.set(a.column,v);q.cols=[...q.cols.slice(0,a.loc),a.column,...q.cols.slice(a.loc)];m.mexeu=q;return null}),
  ...Object.fromEntries(['sum','mean','max','min','count','median','nunique'].map(n=>[n,C('|numeric_only',(q,a)=>{const N=q.cols.filter(c=>['int64','float64','bool'].includes(tipoCol(q.d.get(c))));if(!['count','nunique'].includes(n)&&!a.numeric_only&&N.length<q.cols.length)falha('Treino','',`Esta planilha tem coluna de texto. Escolha a coluna da conta: df["Valor"].${n}()`);const L=['count','nunique'].includes(n)?q.cols:N;return new Serie(L.map(c=>RESUMO[n](q.d.get(c))),L.slice())})])),
  to_excel:C('excel_writer!|sheet_name index columns header engine',(q,a,m)=>salvar(m,q,a,'xlsx')),to_csv:C('path!|index sep encoding decimal columns',(q,a,m)=>salvar(m,q,a,'csv')),to_string:C('|index',q=>quadroTexto(q)),
  to_dict:C('orient',(q,a)=>a.orient==='records'?q.idx.map((_,i)=>new Dic(q.cols.map(c=>[c,q.d.get(c)[i]]))):a.orient==='list'?new Dic(q.cols.map(c=>[c,q.d.get(c).slice()])):new Dic(q.cols.map(c=>[c,new Dic(q.idx.map((x,i)=>[x,q.d.get(c)[i]]))])))},

 DataFrameGroupBy:{
  ...Object.fromEntries(['sum','mean','count','max','min','median','nunique','std','first','last'].map(n=>[n,C('|numeric_only',(g,a)=>resume(g,n,a))])),
  size:C('',g=>{const R=grupos(g),s=new Serie(R.map(r=>r.P.length),R.map(r=>r.k),null,nomeG(g));return g.solto.solto?abreIdx(s.com(s.v,'size')):s}),
  agg:C('func',(g,a)=>{if(typeof a.func==='string')return resume(g,a.func,{});if(!(a.func instanceof Dic))foraDoTreino('O agg desse jeito');const R=grupos(g),q=new Quadro([],new Map,R.map(r=>r.k),nomeG(g));for(const[c,f]of a.func.pares()){if(!g.q.d.has(c))semColuna(g.q,c);if(typeof f!=='string'||!RESUMO[f])foraDoTreino('Esse agg');q.poe(c,R.map(r=>RESUMO[f](r.P.map(i=>g.q.d.get(c)[i]),somaKh)))}return g.solto.solto?abreIdx(q):q}),
  get_group:C('name!',(g,a)=>{const r=grupos(g).find(r=>igual(r.k,a.name));return r?g.q.so(r.P):falha('KeyError',repr(a.name),'Não existe grupo com esse nome.')})}
};
COMANDOS.DataFrame.assign={ps:null,f:function*(q,A,K,m){const n=q.copia();for(const k in K){const v=K[k] instanceof Funcao?yield*m.chama(K[k],[n],{}):K[k];n.poe(k,valorNovo(n,v))}return n}};
function*comChaveL(m,k,L){return k==null?L:yield*chamaTodos(m,k,L.map(x=>[x]))}
const chaves=(q,sub)=>{const S=sub!=null?lista(sub):q.cols;S.forEach(c=>q.d.has(c)||semColuna(q,c));return q.idx.map((_,i)=>S.map(c=>{const v=q.d.get(c)[i];return eNaN(v)?'vazio':marca(v)}).join('\u0001'))};
const nomeG=g=>g.por.length===1?g.por[0]:g.por;
function grupos(g){const m=new Map;for(let i=0;i<g.q.n;i++){const v=g.por.map(c=>g.q.d.get(c)[i]);if(!g.solto.vazios&&v.some(eNaN))continue;const k=v.map(marca).join('\u0001');if(!m.has(k))m.set(k,{v,P:[]});m.get(k).P.push(i)}const R=[...m.values()].sort((a,b)=>{for(let i=0;i<a.v.length;i++){if(eNaN(a.v[i])||eNaN(b.v[i]))return eNaN(a.v[i])?1:-1;if(!igual(a.v[i],b.v[i]))return menor(a.v[i],b.v[i])?-1:1}return 0});return R.map(r=>({k:g.por.length===1?r.v[0]:tupla(r.v),P:r.P}))}
function abreIdx(o){const n=[o.nomeIdx].flat(),I=o.idx.map(x=>Array.isArray(x)?x:[x]),q=o instanceof Serie?new Quadro([quero(o.nome,0)],new Map([[quero(o.nome,0),o.v]])):semIdx(o);return new Quadro([...n,...q.cols],new Map([...n.map((c,k)=>[c,I.map(x=>x[k])]),...q.d]))}
function resume(g,n,a){
 const f=n==='first'?L=>cheios(L)[0]??NADA:n==='last'?L=>cheios(L).at(-1)??NADA:RESUMO[n]||foraDoTreino(`${n} em grupo`),R=grupos(g),K=n==='sum'||n==='mean'?somaKh:undefined;
 const um=c=>R.map(r=>f(r.P.map(i=>g.q.d.get(c)[i]),K));
 let r;
 if(typeof g.col==='string')r=new Serie(um(g.col),R.map(x=>x.k),g.col,nomeG(g));
 else{
  let L=g.col||g.q.cols.filter(c=>!g.por.includes(c));if(a.numeric_only)L=L.filter(c=>['int64','float64'].includes(tipoCol(g.q.d.get(c))));
  if(['mean','median','std'].includes(n)&&L.some(c=>tipoCol(g.q.d.get(c))==='str'))falha('TypeError',`agg function failed [how->${n},dtype->str]`,`Diga qual coluna entra na conta: df.groupby("${g.por[0]}")["Valor"].${n}()`);
  r=new Quadro([],new Map,R.map(x=>x.k),nomeG(g));L.forEach(c=>r.poe(c,um(c)));
 }
 return g.solto.solto?abreIdx(r):r
}
function junta(q,a){
 const o=a.right;if(!(o instanceof Quadro))falha('TypeError',`Can only merge Series or DataFrame objects, a <class '${tipoDe(o)}'> was passed`,'O merge junta duas planilhas já abertas com read_excel.');
 const how=quero(a.how,'inner');if(!['left','right','inner','outer'].includes(how))falha('ValueError',`'${how}' is not a valid Merge type: left, right, inner, outer, left_anti, right_anti, cross, asof`,'O how pode ser "left", "right", "inner" ou "outer".');
 let E=a.left_on!=null?lista(a.left_on):null,D=a.right_on!=null?lista(a.right_on):null;
 if(!E&&!D){const on=a.on!=null?lista(a.on):q.cols.filter(c=>o.d.has(c));if(!on.length)falha('MergeError','No common columns to perform merge on.','As duas planilhas não têm nenhuma coluna com o mesmo nome.');E=D=on}
 if(!E||!D)falha('MergeError','Must pass "left_on" OR "left_index".','Use left_on e right_on juntos.');
 const falta=(x,L)=>L.forEach(c=>{if(!x.d.has(c)){try{semColuna(x,c)}catch(e){const outro=x===q?'primeira':'segunda';e.dica=`A coluna ${c} não existe na ${outro} planilha. Lá tem: ${x.cols.join(', ')}.`;throw e}}});falta(o,D);falta(q,E);
 const ch=(x,L,i)=>L.map(c=>{const v=x.d.get(c)[i];return eNaN(v)?'vazio':marca(v)}).join('\u0001'),ix=(x,L)=>{const m=new Map;for(let i=0;i<x.n;i++){const k=ch(x,L,i);m.has(k)?m.get(k).push(i):m.set(k,[i])}return m};
 let P=[];
 if(how==='right'){const m=ix(q,E);for(let j=0;j<o.n;j++)(m.get(ch(o,D,j))||[-1]).forEach(i=>P.push([i,j]))}
 else{const m=ix(o,D),us=new Set;for(let i=0;i<q.n;i++){const L=m.get(ch(q,E,i));if(L)L.forEach(j=>{P.push([i,j]);us.add(j)});else if(how!=='inner')P.push([i,-1])}
  if(how==='outer'){for(let j=0;j<o.n;j++)if(!us.has(j))P.push([-1,j]);const k=E.map((c,n)=>P.map(([i,j])=>i<0?o.d.get(D[n])[j]:q.d.get(c)[i]));P=ordem(k,k.map(()=>true)).map(i=>P[i])}}
 const mesma=E.every((c,i)=>c===D[i]),[sx,sy]=a.suffixes?[...a.suffixes]:['_x','_y'],R=new Quadro([],new Map,[...P.keys()]);
 for(const c of q.cols){const k=E.indexOf(c),dup=o.d.has(c)&&!(mesma&&k>=0);R.poe(dup?c+quero(sx,''):c,P.map(([i,j])=>i>=0?q.d.get(c)[i]:mesma&&k>=0?o.d.get(c)[j]:NADA))}
 for(const c of o.cols){if(mesma&&D.includes(c))continue;R.poe(q.d.has(c)?c+quero(sy,''):c,P.map(([,j])=>j>=0?o.d.get(c)[j]:NADA))}
 for(const c of R.cols){const v=R.d.get(c);if(v.some(x=>x===NADA)&&v.some(x=>typeof x==='number'))R.d.set(c,v.map(x=>typeof x==='number'?new Dec(x):x))}
 return R
}

/* a planilha do site vira planilha na memória, e volta */
function deFolha(T){
 const d=new Map;T.cols.forEach((c,k)=>{const L=T.rows.map(r=>r.v[k]),C=L.filter(v=>v!==''&&v!=null),num=C.length&&C.every(v=>typeof v==='number'),q=num&&(C.length<L.length||C.some(v=>!Number.isInteger(v)));d.set(c,L.map(v=>v===''||v==null?NADA:typeof v==='number'?q||!Number.isInteger(v)?new Dec(v):v:v))});
 return new Quadro(T.cols.slice(),d,[...T.rows.keys()])
}
const paraCelula=v=>eNaN(v)?'':typeof v==='number'?v:v instanceof Dec?v.n:typeof v==='string'?v:texto(v);
const paraFolha=o=>{const q=o instanceof Serie?quadroDe(o):o;return{cols:q.cols.map(texto),rows:q.idx.map((x,i)=>({i:Array.isArray(x)?x.join('|'):x instanceof Dec?x.n:x,v:q.cols.map(c=>paraCelula(q.d.get(c)[i]))}))}};

/* ---------- 5. comandos do navegador (selenium) ----------
   O robô mexe de verdade no site de treino que está na tela. */
const HERDA={Exception:'BaseException',ArithmeticError:'Exception',ZeroDivisionError:'ArithmeticError',LookupError:'Exception',KeyError:'LookupError',IndexError:'LookupError',NameError:'Exception',TypeError:'Exception',ValueError:'Exception',UnicodeDecodeError:'ValueError',MergeError:'ValueError',AttributeError:'Exception',RuntimeError:'Exception',RecursionError:'RuntimeError',AssertionError:'Exception',OSError:'Exception',FileNotFoundError:'OSError',ImportError:'Exception',ModuleNotFoundError:'ImportError',MaxRetryError:'Exception',
 WebDriverException:'Exception',NoSuchElementException:'WebDriverException',TimeoutException:'WebDriverException',InvalidElementStateException:'WebDriverException',ElementNotInteractableException:'InvalidElementStateException',ElementClickInterceptedException:'WebDriverException',StaleElementReferenceException:'WebDriverException',InvalidArgumentException:'WebDriverException',InvalidSelectorException:'WebDriverException',InvalidSessionIdException:'WebDriverException',UnexpectedTagNameException:'WebDriverException',NoSuchWindowException:'WebDriverException',NoAlertPresentException:'WebDriverException',ElementNotVisibleException:'InvalidElementStateException',SessionNotCreatedException:'WebDriverException'};
const DO_SELENIUM=new Set(Object.keys(HERDA).slice(Object.keys(HERDA).indexOf('WebDriverException')));
const herdeiro=(t,pai)=>{for(;t;t=HERDA[t])if(t===pai)return true;return false};

class Navegador{static tipo='WebDriver';constructor(nav){this.nav=nav;this.aberto=true;this.paciencia=0}}
class Elemento{static tipo='WebElement';constructor(el,d){this.el=el;this.d=d}}
class Paciencia{static tipo='WebDriverWait';constructor(d,t,p,ig){Object.assign(this,{d,t,p,ig})}}
class Escolha{static tipo='Select';constructor(e){this.e=e}}
class Opcoes{static tipo='Options'}

const escondido=el=>!!el.closest('[hidden]'),visivel=el=>!escondido(el)&&el.getAttribute('type')!=='hidden',ligado=el=>!el.matches(':disabled');
const escrito=el=>escondido(el)?'':(el.innerText??el.textContent??'').trim();
const POR={ID:'id',NAME:'name',CLASS_NAME:'class name',TAG_NAME:'tag name',CSS_SELECTOR:'css selector',XPATH:'xpath',LINK_TEXT:'link text',PARTIAL_LINK_TEXT:'partial link text'};
const TECLAS={ENTER:'\uE007',RETURN:'\uE006',TAB:'\uE004',ESCAPE:'\uE00C',BACKSPACE:'\uE003',DELETE:'\uE017',SPACE:'\uE00D',CONTROL:'\uE009',SHIFT:'\uE008',ARROW_DOWN:'\uE015',ARROW_UP:'\uE013',ARROW_LEFT:'\uE012',ARROW_RIGHT:'\uE014',HOME:'\uE011',END:'\uE010'};
function acha(base,por,val){
 if(por?.tp)falha('InvalidArgumentException',"invalid argument: 'using' must be a string",'Aqui são dois valores soltos: find_element(By.ID, "nome"). O par com parênteses a mais é só no EC.');
 if(!Object.values(POR).includes(por)||typeof val!=='string')falha('InvalidArgumentException','invalid argument: invalid locator','Diga como procurar e o quê: find_element(By.ID, "nome").');
 const q=s=>{try{return[...base.querySelectorAll(s)]}catch{falha('InvalidSelectorException','invalid selector: An invalid or illegal selector was specified','Este endereço dentro da página não está escrito do jeito certo.')}},e=CSS.escape(val);
 switch(por){
  case'id':return q(`[id="${e}"]`);case'name':return q(`[name="${e}"]`);case'class name':return q('.'+val);case'tag name':case'css selector':return q(val);
  case'link text':return q('a').filter(a=>escrito(a)===val);case'partial link text':return q('a').filter(a=>escrito(a).includes(val));
 }
 let r;const L=[];try{r=document.evaluate(val.replace(/(^|[|(]\s*)\/\//g,'$1.//'),base,null,XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,null)}catch{falha('InvalidSelectorException',`invalid selector: Unable to locate an element with the xpath expression ${val} because of the following error:`,'Este XPath não está escrito do jeito certo.')}
 for(let i=0;i<r.snapshotLength;i++)L.push(r.snapshotItem(i));return L
}
const naoAchou=(por,val,d)=>{
 const css={id:`[id="${val}"]`,name:`[name="${val}"]`,'class name':'.'+val}[por],ids=[...d.nav.raiz().querySelectorAll('[id]')].map(x=>x.id),p=por==='id'?parecido(val,ids):null;
 falha('NoSuchElementException',`no such element: Unable to locate element: {"method":"${por==='xpath'?'xpath':'css selector'}","selector":"${css||val}"}`,por==='id'?`Não existe nada com id="${val}" nesta página.${p?' Maiúscula, acento e traço contam.':''} Toque no campo do site para ver o id certo.`:`Não achei nada com ${por} "${val}" nesta página. Toque no site para ver como cada parte se chama.`)
};
const vivo=d=>{if(!d.aberto)falha('MaxRetryError',"HTTPConnectionPool(host='localhost', port=50595): Max retries exceeded with url: /session (Caused by NewConnectionError(\"Failed to establish a new connection: [Errno 111] Connection refused\"))",'O navegador já foi fechado pelo driver.quit(). Deixe o quit por último.');d.nav.avanca(12)};
const noSite=e=>{vivo(e.d);if(!e.el.isConnected)falha('StaleElementReferenceException','stale element reference: stale element not found','A página mudou e este elemento sumiu. Procure de novo com find_element.')};
const semToque=(e,oque)=>falha('ElementNotInteractableException','element not interactable',escondido(e.el)?`Este elemento existe, mas está escondido, então não dá para ${oque}.`:`O campo está travado agora, então não dá para ${oque}. O site ainda está trabalhando: espere ele liberar.`);
function*procura(d,base,por,val,m,todos){
 vivo(d);let L=acha(base,por,val),t=0;
 while(!L.length&&t<d.paciencia*1000){yield*m.passa(250);t+=250;L=acha(base,por,val)}
 if(todos)return L.map(el=>new Elemento(el,d));
 if(!L.length)naoAchou(por,val,d);
 return new Elemento(L[0],d)
}
function enviaForm(el){const f=el.form||el.closest('form');if(!f)return;const b=f.querySelector('button[type=submit],button:not([type]),input[type=submit]');if(b)b.click();else f.requestSubmit()}
const mudouCampo=el=>{el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};

COMANDOS.WebDriver={
 get:C('url!',function*(d,a,m){
  vivo(d);if(typeof a.url!=='string'||!/^[a-z]+:/i.test(a.url))falha('InvalidArgumentException','invalid argument','O endereço precisa estar completo, começando com https://');
  yield{e:'pagina',url:a.url};if(!d.nav.vai(a.url))falha('WebDriverException','unknown error: net::ERR_NAME_NOT_RESOLVED',`Este endereço não existe no treino. Use ${d.nav.enderecos.join(' ou ')}`);
  yield*m.passa(300);yield{e:'abriu',url:a.url};return null}),
 find_element:C('by value',function*(d,a,m){return yield*procura(d,vivo(d)||d.nav.raiz(),a.by,a.value,m)}),
 find_elements:C('by value',function*(d,a,m){return yield*procura(d,vivo(d)||d.nav.raiz(),a.by,a.value,m,true)}),
 quit:C('',function*(d){if(d.aberto){d.aberto=false;d.nav.fecha();yield{e:'fecha'}}return null}),close:C('',function*(d){vivo(d);d.aberto=false;d.nav.fecha();yield{e:'fecha'};return null}),
 refresh:C('',function*(d,a,m){vivo(d);yield{e:'pagina',url:d.nav.url};d.nav.vai(d.nav.url);yield*m.passa(300);return null}),
 implicitly_wait:C('time_to_wait!',(d,a)=>{d.paciencia=nu(a.time_to_wait);return null}),maximize_window:C('',d=>(vivo(d),null)),minimize_window:C('',d=>(vivo(d),null)),set_window_size:C('width! height!',d=>(vivo(d),null)),
 save_screenshot:C('filename!',(d,a,m)=>{vivo(d);m.fila.push({e:'print',t:`(aqui o Selenium salvaria a foto da tela em ${a.filename})\n`});return true})
};
COMANDOS.WebElement={
 send_keys:{ps:null,f:function*(e,A,K,m){
  noSite(e);if(A.some(x=>x===null))falha('TypeError',"'NoneType' object is not iterable",'O valor está vazio (None). Confira a célula da planilha.');
  const t=A.map(x=>eNum(x)?(typeof x==='number'?String(x):numTexto(nu(x))):typeof x==='string'?x:falha('TypeError',`'${tipoDe(x)}' object is not iterable`,'O send_keys digita texto. Passe um valor só, como linha["Nome"].')).join('');
  const el=e.el;if(!visivel(el)||!ligado(el))semToque(e,'digitar');
  if(!('value'in el)||el.tagName==='BUTTON'){yield{e:'vai',el};return null}
  if(el.tagName==='SELECT'){const o=[...el.options].find(o=>o.text.toLowerCase().startsWith(t.toLowerCase()));if(o){el.value=o.value;mudouCampo(el)}yield{e:'vai',el};return null}
  let v=el.value,ctrl=false,tudo=false,envia=false;
  for(const c of t){
   if(c===TECLAS.CONTROL){ctrl=true;continue}
   if(ctrl&&/a/i.test(c)){tudo=true;ctrl=false;continue}
   if(c===TECLAS.ENTER||c===TECLAS.RETURN||c==='\n'){envia=true;break}
   if(c===TECLAS.BACKSPACE||c===TECLAS.DELETE){v=tudo?'':c===TECLAS.BACKSPACE?v.slice(0,-1):v;tudo=false;continue}
   if(c>='\uE000'&&c<='\uE05D'){if(c===TECLAS.SPACE)v+=' ';continue}
   v=(tudo?'':v)+c;tudo=false;
  }
  yield{e:'digita',el,de:el.value,ate:v};el.value=v;mudouCampo(el);
  if(envia){yield{e:'clica',el};enviaForm(el)}
  return null}},
 click:C('',function*(e){noSite(e);if(!visivel(e.el))semToque(e,'clicar');yield{e:'clica',el:e.el};e.el.click();return null}),
 clear:C('',function*(e){noSite(e);const el=e.el;if(!/^(INPUT|TEXTAREA)$/.test(el.tagName))falha('InvalidElementStateException','invalid element state','O clear só limpa campo de texto.');if(!visivel(el)||!ligado(el))falha('InvalidElementStateException','invalid element state: Element is not currently interactable and may not be manipulated','O campo está travado agora, então não dá para limpar. Espere o site liberar.');yield{e:'digita',el,de:el.value,ate:''};el.value='';mudouCampo(el);return null}),
 submit:C('',function*(e){noSite(e);yield{e:'clica',el:e.el};enviaForm(e.el);return null}),
 get_attribute:C('name!',(e,a)=>{noSite(e);const v=a.name in{value:1,checked:1}?e.el[a.name]:e.el.getAttribute(a.name);return v==null?null:String(v)}),
 is_displayed:C('',e=>(noSite(e),visivel(e.el))),is_enabled:C('',e=>(noSite(e),ligado(e.el))),is_selected:C('',e=>(noSite(e),!!(e.el.checked||e.el.selected))),
 find_element:C('by value',function*(e,a,m){noSite(e);return yield*procura(e.d,e.el,a.by,a.value,m)}),find_elements:C('by value',function*(e,a,m){noSite(e);return yield*procura(e.d,e.el,a.by,a.value,m,true)})
};
COMANDOS.WebDriverWait={
 until:C('method! message',(w,a,m)=>aguarda(w,a,m,true)),until_not:C('method! message',(w,a,m)=>aguarda(w,a,m,false))
};
function*aguarda(w,a,m,sim){
 for(let g=0;;){
  let v;try{v=yield*m.chama(a.method,[w.d],{})}catch(e){if(!(e instanceof Erro)||e.tipo!=='NoSuchElementException'&&!w.ig.includes(e.tipo))throw e;v=false}
  if(verdade(v)===sim)return sim?v:true;
  if(g>=w.t*1000)break;yield*m.passa(w.p*1000);g+=w.p*1000;
 }
 falha('TimeoutException',a.message||'',`Passaram ${numTexto(w.t).replace(/\.0$/,'').replace('.',',')} segundo${w.t===1?'':'s'} e a condição não aconteceu. Ou o site precisa de mais tempo, ou a condição nunca vai acontecer.`)
}
COMANDOS.Select={
 select_by_visible_text:C('text!',function*(s,a){noSite(s.e);const o=[...s.e.el.options].find(o=>o.text.trim()===a.text);if(!o)falha('NoSuchElementException',`Could not locate element with visible text: ${a.text}`,'Esta opção não existe na lista. Confira como ela está escrita.');yield{e:'clica',el:s.e.el};s.e.el.value=o.value;mudouCampo(s.e.el);return null}),
 select_by_value:C('value!',function*(s,a){noSite(s.e);const o=[...s.e.el.options].find(o=>o.value===a.value);if(!o)falha('NoSuchElementException',`Cannot locate option with value: ${a.value}`,'Esta opção não existe na lista.');yield{e:'clica',el:s.e.el};s.e.el.value=o.value;mudouCampo(s.e.el);return null}),
 select_by_index:C('index!',function*(s,a){noSite(s.e);if(!s.e.el.options[a.index])falha('NoSuchElementException',`Could not locate element with index ${a.index}`,'Esta opção não existe na lista.');yield{e:'clica',el:s.e.el};s.e.el.selectedIndex=a.index;mudouCampo(s.e.el);return null})
};
COMANDOS.Options={add_argument:C('argument!',()=>null),add_experimental_option:C('name! value!',()=>null)};

/* as condições que o robô sabe esperar (o EC) */
const condicao=(n,ps,f)=>new Nativa(n,(A,K)=>{
 if(ps==='locator!'&&A.length===2&&typeof A[0]==='string')falha('TypeError',`${n}() takes 1 positional argument but 2 were given`,`O EC recebe um par só. Coloque mais um parêntese: EC.${n}((By.ID, "salvar"))`);
 const a=encaixa(n,ps,A,K,0);
 if('locator'in a&&!a.locator?.tp&&!(a.locator instanceof Elemento))falha('TypeError',`${n}() argument must be a locator tuple, not ${tipoDe(a.locator)}`,`O EC recebe um par: EC.${n}((By.ID, "salvar"))`);
 return new Nativa(n,([d],k,m)=>f(a,d,m))});
const umEC=(d,l)=>{if(l instanceof Elemento)return noSite(l),l;vivo(d);const L=acha(d.nav.raiz(),l[0],l[1]);return L.length?new Elemento(L[0],d):null},todosEC=(d,l)=>(vivo(d),acha(d.nav.raiz(),l[0],l[1]).map(el=>new Elemento(el,d)));
const CONDICOES=[
 ['presence_of_element_located','locator!',(a,d)=>umEC(d,a.locator)||false],['visibility_of_element_located','locator!',(a,d)=>{const e=umEC(d,a.locator);return e&&visivel(e.el)?e:false}],['visibility_of','locator!',(a,d)=>{const e=umEC(d,a.locator);return e&&visivel(e.el)?e:false}],
 ['element_to_be_clickable','locator!',(a,d)=>{const e=umEC(d,a.locator);return e&&visivel(e.el)&&ligado(e.el)?e:false}],['invisibility_of_element_located','locator!',(a,d)=>{const e=umEC(d,a.locator);return!e||!visivel(e.el)?e||true:false}],['invisibility_of_element','locator!',(a,d)=>{const e=umEC(d,a.locator);return!e||!visivel(e.el)?e||true:false}],
 ['presence_of_all_elements_located','locator!',(a,d)=>todosEC(d,a.locator)],['visibility_of_all_elements_located','locator!',(a,d)=>{const L=todosEC(d,a.locator);return L.every(e=>visivel(e.el))?L:false}],
 ['text_to_be_present_in_element','locator! text_!',(a,d)=>{const e=umEC(d,a.locator);return!!e&&escrito(e.el).includes(a.text_)}],['text_to_be_present_in_element_value','locator! text_!',(a,d)=>{const e=umEC(d,a.locator);return!!e&&String(e.el.value??'').includes(a.text_)}],
 ['title_is','title!',(a,d)=>(vivo(d),d.nav.titulo===a.title)],['title_contains','title!',(a,d)=>(vivo(d),d.nav.titulo.includes(a.title))],['url_contains','url!',(a,d)=>(vivo(d),d.nav.url.includes(a.url))],['url_to_be','url!',(a,d)=>(vivo(d),d.nav.url===a.url)]
];

/* ---------- 6. nomes que já vêm prontos ---------- */
const PADRAO={};
const fn=(n,ps,f)=>{PADRAO[n]=new Nativa(n,(A,K,m)=>f(encaixa(n,ps,A,K,0),m))};
const tp=(n,f)=>{PADRAO[n]=new Tipo(n,f)};
const semLista=v=>falha('TypeError',`'${tipoDe(v)}' object is not iterable`,'Isso não é uma lista para andar item por item.');
PADRAO.print=new Nativa('print',(A,K,m)=>{for(const k in K)if(!['sep','end','flush','file'].includes(k))falha('TypeError',`print() got an unexpected keyword argument '${k}'`,'O print aceita só sep= e end=.');const t=A.map(texto).join(K.sep??' ')+(K.end??'\n');m.saida.push(t);m.fila.push({e:'print',t});return null});
PADRAO.input=new Nativa('input',(A,K,m)=>{const t=A.length?texto(A[0]):'';m.saida.push(t+'\n');m.fila.push({e:'print',t:t+' (Enter)\n'});return''});
fn('len','obj!',a=>{const v=a.obj;if(typeof v==='string'||Array.isArray(v))return v.length;if(v instanceof Quadro)return v.n;if(v instanceof Serie)return v.v.length;if(v instanceof Dic)return v.m.size;if(v instanceof Conj)return v.d.m.size;if(v instanceof Faixa)return v.lista().length;falha('TypeError',`object of type '${tipoDe(v)}' has no len()`,'O len conta itens de lista, texto ou planilha. Isso aqui é um valor só.')});
PADRAO.range=new Tipo('range',A=>{if(!A.length||A.some(x=>!eInt(x)))falha('TypeError',A.length?`'${tipoDe(A.find(x=>!eInt(x)))}' object cannot be interpreted as an integer`:'range expected at least 1 argument, got 0','O range conta com números inteiros: range(5).');const[a,b,p]=A.length===1?[0,A[0],1]:[A[0],A[1],A[2]??1];if(p===0)falha('ValueError','range() arg 3 must not be zero','O passo não pode ser zero.');return new Faixa(nu(a),nu(b),nu(p))});
PADRAO.enumerate=new Tipo('enumerate',(A,K,m)=>{const it=m.anda(A[0]);let n=nu(A[1]??K.start??0);return new Fila((function*(){for(const x of it)yield tupla([n++,x])})())});
PADRAO.zip=new Tipo('zip',(A,K,m)=>{const I=A.map(x=>m.anda(x));return new Fila((function*(){if(!I.length)return;for(;;){const L=[];for(const i of I){const r=i.next();if(r.done)return;L.push(r.value)}yield tupla(L)}})())});
fn('abs','x!',a=>a.x instanceof Dec?new Dec(Math.abs(a.x.n)):Math.abs(nu(a.x)));
fn('round','number! ndigits',a=>{if(a.number instanceof Serie)return COMANDOS.Series.round.f(a.number,{decimals:a.ndigits});if(!eNum(a.number))falha('TypeError',`type ${tipoDe(a.number)} doesn't define __round__ method`,'O round só arredonda número.');if(a.ndigits==null)return arredonda(nu(a.number),0);return a.number instanceof Dec?new Dec(arredonda(a.number.n,a.ndigits)):a.number});
fn('sum','iterable! start',(a,m)=>{ // o Python soma as casas decimais com correção, para não perder centavos
 const L=[...m.anda(a.iterable)];let t=a.start??0;
 if(!eNum(t)||L.some(x=>!eNum(x))||!L.some(x=>x instanceof Dec)){for(const x of L)t=conta('+',t,x);return t}
 let s=nu(t),c=0;for(const x of L.map(nu)){const y=s+x;c+=Math.abs(s)>=Math.abs(x)?s-y+x:x-y+s;s=y}return new Dec(s+c)});
const extremo=(n,melhor)=>{PADRAO[n]=new Nativa(n,function*(A,K,m){const L=A.length===1?[...m.anda(A[0])]:A;if(!L.length)return'default'in K?K.default:falha('ValueError',`${n}() iterable argument is empty`,'A lista está vazia.');const C=yield*comChaveL(m,K.key,L);let k=0;for(let i=1;i<L.length;i++)if(melhor(C[i],C[k]))k=i;return L[k]})};
extremo('max',(a,b)=>menor(b,a));extremo('min',(a,b)=>menor(a,b));
PADRAO.sorted=new Nativa('sorted',function*(A,K,m){const L=[...m.anda(A[0])];return ordem([yield*comChaveL(m,K.key,L)],[!(K.reverse&&verdade(K.reverse))]).map(i=>L[i])});
fn('repr','obj!',a=>repr(a.obj));fn('chr','i!',a=>String.fromCodePoint(nu(a.i)));fn('ord','c!',a=>a.c.codePointAt(0));
fn('reversed','seq!',(a,m)=>new Fila([...m.anda(a.seq)].reverse().values()));fn('any','iterable!',(a,m)=>[...m.anda(a.iterable)].some(verdade));fn('all','iterable!',(a,m)=>[...m.anda(a.iterable)].every(verdade));
PADRAO.map=new Tipo('map',function*(A,K,m){const L=[];m.mudo++;try{for(const x of m.anda(A[1]))L.push(yield*m.chama(A[0],[x],{}))}finally{m.mudo--}return new Fila(L.values())});
PADRAO.filter=new Tipo('filter',function*(A,K,m){const L=[];m.mudo++;try{for(const x of m.anda(A[1]))if(verdade(A[0]===null?x:yield*m.chama(A[0],[x],{})))L.push(x)}finally{m.mudo--}return new Fila(L.values())});
fn('type','object!',a=>PADRAO[tipoDe(a.object)] instanceof Tipo?PADRAO[tipoDe(a.object)]:new Tipo(tipoDe(a.object),()=>foraDoTreino('Criar desse jeito')));
fn('isinstance','obj! cls!',a=>[a.cls].flat().some(t=>{const n=t?.nome,v=tipoDe(a.obj);return n===v||n==='int'&&v==='bool'||a.obj instanceof Excecao&&herdeiro(v,n)}));
tp('str',A=>A.length?texto(A[0]):'');tp('int',A=>A.length?paraInt(A[0]):0);tp('float',A=>A.length?paraDec(A[0]):new Dec(0));tp('bool',A=>A.length?verdade(A[0]):false);
tp('list',(A,K,m)=>A.length?[...m.anda(A[0])]:[]);tp('tuple',(A,K,m)=>tupla(A.length?[...m.anda(A[0])]:[]));tp('set',(A,K,m)=>new Conj(A.length?[...m.anda(A[0])]:[]));
tp('dict',(A,K,m)=>{const d=new Dic(A[0] instanceof Dic?A[0].pares():A.length?[...m.anda(A[0])].map(x=>[x[0],x[1]]):[]);for(const k in K)d.poe(k,K[k]);return d});
for(const n of['BaseException',...Object.keys(HERDA)])if(!DO_SELENIUM.has(n)&&!['MergeError','MaxRetryError'].includes(n))PADRAO[n]=new Tipo(n,A=>new Excecao(new Erro(n,A.map(texto).join(', '))));
for(const n of['open','exec','eval','getattr','setattr','hasattr','vars','globals','locals','dir','help','id','iter','next','super','format','pow','divmod','slice','frozenset','bytes'])PADRAO[n]??=new Nativa(n,()=>foraDoTreino(n+'()'));

/* as bibliotecas do treino */
function bibliotecas(m){
 const c=(n,o)=>new Modulo(n,o),opc=()=>new Tipo('Options',()=>new Opcoes),nat=(n,ps,f)=>new Nativa(n,(A,K,x)=>f(encaixa(n,ps,A,K,0),x));
 const By=Object.assign(c('By',POR),{classe:true}),Keys=Object.assign(c('Keys',TECLAS),{classe:true});
 const chrome=n=>new Tipo(n,function*(A,K,x){const nav=x.mundo.nav;if(!nav)foraDoTreino('Abrir o navegador nesta missão');nav.abre();const d=new Navegador(nav);x.driver=d;yield{e:'abre'};nav.avanca(400);return d});
 const EC=c('selenium.webdriver.support.expected_conditions',Object.fromEntries(CONDICOES.map(([n,p,f])=>[n,condicao(n,p,f)])));
 const WebDriverWait=new Tipo('WebDriverWait',(A,K)=>{const a=encaixa('WebDriverWait','driver! timeout! poll_frequency ignored_exceptions',A,K,0);if(!(a.driver instanceof Navegador))falha('TypeError','WebDriverWait() needs a driver','O primeiro valor é o driver: WebDriverWait(driver, 10).');if(!eNum(a.timeout))falha('TypeError',`unsupported operand type(s) for +: 'float' and '${tipoDe(a.timeout)}'`,'O segundo valor é o tempo em segundos: WebDriverWait(driver, 10).');return new Paciencia(a.driver,nu(a.timeout),nu(a.poll_frequency??new Dec(.5)),[a.ignored_exceptions??[]].flat().map(t=>t.nome))});
 const Select=new Tipo('Select',A=>{const e=A[0];if(!(e instanceof Elemento))falha('TypeError','Select() needs a WebElement','Passe o elemento da lista: Select(driver.find_element(By.ID, "uf"))');if(e.el.tagName!=='SELECT')falha('UnexpectedTagNameException',`Select only works on <select> elements, not on ${e.el.tagName.toLowerCase()}`,'O Select só serve para lista de opções. Este campo é de outro tipo.');return new Escolha(e)});
 const Service=new Tipo('Service',()=>new Opcoes),erros=c('selenium.common.exceptions',Object.fromEntries([...DO_SELENIUM].map(n=>[n,new Tipo(n,A=>new Excecao(new Erro(n,A.map(texto).join(', '))))])));
 const ui=c('selenium.webdriver.support.ui',{WebDriverWait,Select}),by=c('selenium.webdriver.common.by',{By}),teclas=c('selenium.webdriver.common.keys',{Keys});
 const suporte=c('selenium.webdriver.support',{expected_conditions:EC,ui,wait:c('wait',{WebDriverWait}),select:c('select',{Select})}),pasta=(n,o)=>c('selenium.webdriver.'+n,{options:c('options',{Options:o}),service:c('service',{Service})}),O=opc();
 const webdriver=c('selenium.webdriver',{Chrome:chrome('Chrome'),Edge:chrome('Edge'),Firefox:chrome('Firefox'),ChromeOptions:O,EdgeOptions:O,FirefoxOptions:O,Keys,common:c('common',{by,keys:teclas}),support:suporte,chrome:pasta('chrome',O),edge:pasta('edge',O),firefox:pasta('firefox',O)});
 const selenium=c('selenium',{webdriver,common:c('selenium.common',{exceptions:erros,...erros.tem})});
 const pandas=c('pandas',{
  read_excel:nat('read_excel','io! sheet_name|usecols dtype nrows header engine index_col',(a,x)=>{if(a.sheet_name!=null&&a.sheet_name!==0&&!/^(Planilha1?|Sheet1)$/.test(a.sheet_name))falha('ValueError',`Worksheet named '${texto(a.sheet_name)}' not found`,'Este arquivo só tem uma aba. Tire o sheet_name.');if(a.index_col!=null||a.header!=null&&a.header!==0)foraDoTreino('Esta opção do read_excel');return ler(x,a.io,a,'excel')}),
  read_csv:nat('read_csv','filepath!|sep encoding decimal thousands dtype usecols nrows',(a,x)=>ler(x,a.filepath,a,'csv')),
  DataFrame:new Tipo('DataFrame',(A,K,x)=>{const a=encaixa('DataFrame','data index columns',A,K,0),D=a.data;if(D==null)return new Quadro(lista(a.columns),new Map(lista(a.columns).map(k=>[k,[]])));if(D instanceof Quadro)return D.copia();if(D instanceof Dic){const P=D.pares().map(([k,v])=>[k,v instanceof Serie?v.v.slice():typeof v==='string'||eNum(v)?v:[...x.anda(v)]]),t=P.map(p=>p[1]).filter(Array.isArray).map(v=>v.length);if(new Set(t).size>1)falha('ValueError','All arrays must be of the same length','As listas precisam ter o mesmo tamanho.');if(P.length&&!t.length)falha('ValueError','If using all scalar values, you must pass an index','Cada coluna recebe uma lista: {"Nome": ["Ana"]}');return new Quadro(P.map(p=>p[0]),new Map(P.map(([k,v])=>[k,Array.isArray(v)?v:Array(t[0]).fill(v)])))}
   const L=[...x.anda(D)];if(L.every(r=>r instanceof Dic)){const cs=[];for(const r of L)for(const[k]of r.pares())if(!cs.includes(k))cs.push(k);return new Quadro(cs,new Map(cs.map(k=>[k,ajusta(L.map(r=>r.tem(k)?r.pega(k):NADA))])))}
   const M=L.map(r=>Array.isArray(r)?r:[r]),n=Math.max(0,...M.map(r=>r.length)),cs=a.columns!=null?lista(a.columns):[...Array(n).keys()];if(cs.length!==n&&M.length)falha('ValueError',`${cs.length} columns passed, passed data had ${n} columns`,'O número de títulos não bate com o de valores em cada linha.');return new Quadro(cs,new Map(cs.map((k,i)=>[k,ajusta(M.map(r=>r[i]??NADA))])))}),
  Series:new Tipo('Series',(A,K,x)=>{const D=A[0]??K.data;return D instanceof Dic?new Serie(D.pares().map(p=>p[1]),D.pares().map(p=>p[0]),K.name??null):new Serie([...x.anda(D??[])],null,K.name??null)}),
  concat:nat('concat','objs!|ignore_index axis',(a,x)=>{if(a.axis)foraDoTreino('Juntar lado a lado com concat');if(a.objs instanceof Quadro)falha('TypeError','first argument must be an iterable of pandas objects, you passed an object of type "DataFrame"','O concat recebe uma lista: pd.concat([a, b])');const L=[...x.anda(a.objs)].filter(q=>q.cols.length);if(!L.length)falha('ValueError','No objects to concatenate','A lista está vazia.');const cs=[];for(const q of L)for(const k of q.cols)if(!cs.includes(k))cs.push(k);return new Quadro(cs,new Map(cs.map(k=>[k,ajusta(L.flatMap(q=>q.d.get(k)?.slice()??Array(q.n).fill(NADA)))])),a.ignore_index?null:L.flatMap(q=>q.idx))}),
  merge:nat('merge','left! right! how on left_on right_on|suffixes',a=>junta(a.left,a)),
  isna:nat('isna','obj!',a=>a.obj instanceof Serie?COMANDOS.Series.isna.f(a.obj,{}):a.obj instanceof Quadro?vaziasE(a.obj,eNaN):eNaN(a.obj)),notna:nat('notna','obj!',a=>a.obj instanceof Serie?COMANDOS.Series.notna.f(a.obj,{}):!eNaN(a.obj)),isnull:nat('isnull','obj!',a=>a.obj instanceof Serie?COMANDOS.Series.isna.f(a.obj,{}):eNaN(a.obj)),
  to_numeric:nat('to_numeric','arg!|errors',a=>{const f=v=>{if(eNaN(v)||eNum(v))return v;const t=String(v).trim();if(/^[+-]?\d+$/.test(t))return+t;if(/^[+-]?(\d+\.\d*|\.\d+)([eE][+-]?\d+)?$/.test(t))return new Dec(+t);return a.errors==='coerce'?NADA:falha('ValueError',`Unable to parse string "${v}"`,'Este texto não é número. Com errors="coerce" ele vira célula vazia.')};return a.arg instanceof Serie?a.arg.com(ajusta(a.arg.v.map(f))):f(a.arg)})
 });
 const time=c('time',{sleep:nat('sleep','seconds!',function*(a,x){if(!eNum(a.seconds))falha('TypeError',`'${tipoDe(a.seconds)}' object cannot be interpreted as an integer`,'O sleep recebe segundos: time.sleep(2).');if(nu(a.seconds)<0)falha('ValueError','sleep length must be non-negative','O tempo não pode ser negativo.');if(x.mundo.nav)yield*x.passa(nu(a.seconds)*1000);else yield{e:'tempo',ms:nu(a.seconds)*1000};return null}),time:nat('time','',()=>new Dec(1.8e9+(x=>x?x.agora()/1000:0)(m.mundo.nav)))});
 const T={pandas,time,selenium};
 const abre=(n,o)=>{T[n]=o;for(const k in o.tem)if(o.tem[k] instanceof Modulo&&!o.tem[k].classe)abre(n+'.'+k,o.tem[k])};abre('selenium',selenium);
 return T
}
const ajusta=L=>L.some(v=>eNum(v)&&typeof v!=='boolean')&&L.every(v=>eNum(v)||eNaN(v))&&L.some(v=>v instanceof Dec||v===null)?L.map(v=>v===null?NADA:v instanceof Dec?v:new Dec(nu(v))):L;
const CONHECIDAS=new Set('os sys re json csv math random datetime calendar pathlib shutil glob logging openpyxl xlrd xlsxwriter numpy requests bs4 pyautogui pyperclip win32com smtplib email sqlite3 tkinter threading subprocess collections itertools functools typing decimal locale string unicodedata zipfile urllib playwright webdriver_manager dotenv schedule tqdm matplotlib PyPDF2 pypdf docx xlwings'.split(' '));
const EXISTE={
 DataFrame:'abs agg aggregate align all any at applymap boxplot clip combine compare convert_dtypes corr cumsum describe diff div dot dtypes eq eval expanding explode ffill bfill filter from_dict from_records ge gt hist iat idxmax idxmin info interpolate isin itertuples join keys le lt map mask melt memory_usage mode mul ndim pct_change pipe pivot pivot_table plot pop prod quantile query rank reindex resample rolling sample select_dtypes set_axis shift size squeeze stack std style sub T take to_clipboard to_html to_json to_markdown to_numpy to_pickle to_sql transform transpose truncate unstack update value_counts values var where xs',
 Series:'add agg aggregate argmax argmin array bfill cat clip combine corr describe diff div dot dt dtypes explode ffill first_valid_index hist iat info interpolate item kurt loc mask mode mul ndim pct_change pipe plot pop prod quantile rank reindex repeat resample rolling sample shift skew squeeze sub T take to_clipboard to_json to_numpy to_sql transform update var where',
 StringMethods:'cat encode decode extract extractall findall fullmatch get_dummies index istitle match normalize pad partition repeat rfind rsplit slice slice_replace translate wrap',
 DataFrameGroupBy:'aggregate all any apply cumcount cumsum describe diff filter groups head idxmax idxmin indices ngroup nth pct_change pipe rank rolling shift tail transform value_counts var',
 WebDriver:'add_cookie back current_window_handle delete_all_cookies execute_async_script execute_script forward fullscreen_window get_cookies get_screenshot_as_file get_window_size page_source print_page set_page_load_timeout set_window_position switch_to window_handles',
 WebElement:'accessible_name aria_role get_dom_attribute get_property location rect screenshot shadow_root size value_of_css_property',
 pandas:'Categorical DateOffset ExcelFile ExcelWriter Grouper NA NaT Timedelta Timestamp crosstab cut date_range factorize get_dummies json_normalize melt pivot pivot_table qcut read_clipboard read_html read_json read_sql set_option to_datetime to_timedelta unique',
 str:'encode expandtabs format_map isidentifier isprintable istitle maketrans partition rfind rindex rpartition rsplit translate',dict:'clear fromkeys popitem',set:'clear copy difference intersection issubset issuperset pop symmetric_difference union update isdisjoint'
};
const VALORES={
 DataFrame:{columns:q=>indice(q.cols),shape:q=>tupla([q.n,q.cols.length]),index:q=>indice(q.idx),empty:q=>!q.n||!q.cols.length,loc:q=>new Lugar(q,'loc'),iloc:q=>new Lugar(q,'iloc'),at:q=>new Lugar(q,'loc'),dtypes:q=>new Serie(q.cols.map(c=>tipoCol(q.d.get(c))),q.cols)},
 Series:{str:s=>{if(s.v.length&&!s.v.some(v=>typeof v==='string'||Array.isArray(v))&&s.v.some(v=>!eNaN(v)))falha('AttributeError','Can only use .str accessor with string values, not '+({int64:'integer',float64:'floating',bool:'boolean'}[tipoCol(s.v)]||'mixed'),'O .str só funciona em coluna de texto. Esta é de número: use .astype(str) antes.');return new TextoCol(s)},index:s=>indice(s.idx),name:s=>s.nome,shape:s=>tupla([s.v.length]),size:s=>s.v.length,empty:s=>!s.v.length,values:s=>Object.assign(s.v.slice(),{np:true}),dtype:s=>tipoCol(s.v),iloc:s=>new Lugar(s,'iloc'),loc:s=>new Lugar(s,'loc'),at:s=>new Lugar(s,'loc')},
 WebDriver:{title:d=>(vivo(d),d.nav.titulo),current_url:d=>(vivo(d),d.nav.url)},
 WebElement:{text:e=>(noSite(e),escrito(e.el)),tag_name:e=>(noSite(e),e.el.tagName.toLowerCase()),id:()=>'f.6F1E4AF7DDD2E72B79E1C08F44039577.d.36C80D22.e.4'},
 Select:{first_selected_option:s=>new Elemento(s.e.el.selectedOptions[0],s.e.d),options:s=>[...s.e.el.options].map(o=>new Elemento(o,s.e.d))}
};

/* ---------- 7. a máquina que roda o script ---------- */
class Maquina{
 constructor(mundo){Object.assign(this,{mundo,passos:0,mudo:0,linha:0,fundo:0,vez:null,mexeu:null,fila:[],saida:[],salvos:{},driver:null});this.geral={v:new Map,pai:null};this.lib=bibliotecas(this)}
 *roda(fonte){
  const L=analisa(fonte);
  try{const r=yield*this.bloco(L,this.geral);if(r)throw new Erro('SyntaxError',r.t==='return'?"'return' outside function":`'${r.t}' ${r.t==='break'?'outside loop':'not properly in loop'}`,r.t==='return'?'O return só vale dentro de um def.':`O ${r.t} só vale dentro de um for ou while.`,this.linha)}
  finally{for(const e of this.fila.splice(0))yield e}
 }
 *passa(ms){while(ms>0){const p=Math.min(ms,250);this.mundo.nav.avanca(p);ms-=p;yield{e:'tempo',ms:p}}}
 *bloco(L,a){for(const s of L){const r=yield*this.faz(s,a);if(r)return r}return null}
 *faz(s,a){
  this.linha=s.l;
  if(++this.passos>40000)throw new Erro('Treino','','O script deu voltas demais e eu parei. Confira se o while tem como terminar.',s.l);
  if(!this.mudo)yield{e:'linha',l:s.l};
  try{return yield*this.instrucao(s,a)}
  catch(e){if(!(e instanceof Erro)){if(e instanceof RangeError&&/call stack/i.test(e.message))e=new Erro('RecursionError','maximum recursion depth exceeded','A função chama ela mesma sem parar.');else{const x=e;e=new Erro('Treino','','Este treino se perdeu nesta linha. No Python de verdade ela pode funcionar.');e.causa=x}}e.linha||=this.linha;throw e}
 }
 *instrucao(s,a){
  switch(s.k){
   case'pass':return null;
   case'break':case'continue':return{t:s.k};
   case'return':return{t:'return',v:s.v?yield*this.ev(s.v,a):null};
   case'import':for(const{n,como}of s.L){const mod=this.modulo(n);if(como)this.poe(como,mod,a);else{const r=n.split('.')[0];this.poe(r,this.lib[r],a)}}return null;
   case'from':{const mod=this.modulo(s.mod);for(const{n,como}of s.L){const v=mod.tem[n]??this.lib[s.mod+'.'+n];if(v===undefined){if(EXISTE[mod.nome]?.split(' ').includes(n))foraDoTreino(n);const p=parecido(n,Object.keys(mod.tem));falha('ImportError',`cannot import name '${n}' from '${s.mod}'`,p?`O nome certo é ${p}. Maiúscula conta.`:`Não existe ${n} em ${s.mod}.`)}this.poe(como||n,v,a)}return null}
   case'expr':{yield*this.ev(s.v,a);yield*this.mostra(a);return null}
   case'atrib':{const v=yield*this.ev(s.v,a);for(const x of s.L)yield*this.guarda(x,v,a);yield*this.mostra(a);if(!this.mudo)for(const x of s.L)if(x.k==='nome')yield{e:'nome',nome:x.v,v,folha:v instanceof Quadro||v instanceof Serie};return null}
   case'aug':{const v=conta(s.op,yield*this.ev(s.alvo,a),yield*this.ev(s.v,a));yield*this.guarda(s.alvo,v,a);yield*this.mostra(a);return null}
   case'if':return yield*this.bloco(verdade(yield*this.ev(s.t,a))?s.c:s.s,a);
   case'while':for(let n=0;;n++){if(n){this.linha=s.l;if(++this.passos>40000)throw new Erro('Treino','','O while não termina nunca, então eu parei. Alguma coisa dentro dele precisa mudar a condição.',s.l);if(!this.mudo)yield{e:'linha',l:s.l}}if(!verdade(yield*this.ev(s.t,a)))return yield*this.bloco(s.s,a);const r=yield*this.bloco(s.c,a);if(r?.t==='break')return null;if(r?.t==='return')return r}
   case'for':{
    const o=yield*this.ev(s.it,a),it=this.anda(o);
    for(let n=0;;n++){
     const r=it.next();
     if(n){this.linha=s.l;if(!this.mudo)yield{e:'linha',l:s.l}}
     if(r.done)return yield*this.bloco(s.s,a);
     try{yield*this.guarda(s.alvo,r.value,a)}catch(e){if(e.tipo==='ValueError'&&o instanceof Quadro)e.dica='Para andar linha por linha, use df.iterrows().';throw e}
     if(this.vez&&!this.mudo){yield{e:'vez',...this.vez};this.vez=null}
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
      if(!this.mudo)yield{e:'linha',l:achou.l,pegou:e.tipo};
      if(achou.como)this.poe(achou.como,new Excecao(e),a);
      const antes=this.pego;this.pego=e;r=yield*this.bloco(achou.c,a);this.pego=antes;
     }
     if(feito&&!r)r=yield*this.bloco(s.s,a);
    }finally{if(s.f){const l=this.linha,x=yield*this.bloco(s.f,a);this.linha=l;if(x)r=x}}
    return r
   }
   case'with':{
    const v=yield*this.ev(s.v,a);if(!(v instanceof Navegador))foraDoTreino('Este with');if(s.como)this.poe(s.como,v,a);
    try{return yield*this.bloco(s.c,a)}finally{if(v.aberto){v.aberto=false;v.nav.fecha();yield{e:'fecha'}}}
   }
   case'def':{const P=[];for(const x of s.pars)P.push({n:x.n,tem:!!x.d,d:x.d?yield*this.ev(x.d,a):null});this.poe(s.nome,new Funcao(s.nome,P,s.c,a),a);return null}
   case'raise':{if(!s.v){if(this.pego)throw this.pego;falha('RuntimeError','No active exception to reraise','O raise sozinho só vale dentro do except.')}let v=yield*this.ev(s.v,a);if(v instanceof Tipo&&HERDA[v.nome])v=new Excecao(new Erro(v.nome,''));if(!(v instanceof Excecao))falha('TypeError','exceptions must derive from BaseException','Depois do raise vem um erro: raise ValueError("mensagem")');v.er.linha=0;v.er.dica||='Este erro foi criado pelo próprio script, com raise.';throw v.er}
   case'assert':if(!verdade(yield*this.ev(s.t,a)))falha('AssertionError',s.m?texto(yield*this.ev(s.m,a)):'','A condição do assert deu falso.');return null;
   case'global':a.fora=new Set([...(a.fora||[]),...s.L]);return null;
   case'del':for(const x of s.v.k==='tupla'?s.v.v:[s.v]){if(x.k==='nome'){this.busca(x.v,a);a.v.delete(x.v)}else if(x.k==='idx'){const o=yield*this.ev(x.o,a),i=yield*this.ev(x.i,a);if(o instanceof Quadro){if(!o.d.has(i))semColuna(o,i);o.d.delete(i);o.cols=o.cols.filter(c=>c!==i);this.mexeu=o}else if(o instanceof Dic){if(!o.tira(i))falha('KeyError',repr(i))}else if(Array.isArray(o))o.splice(nu(i),1)}}yield*this.mostra(a);return null;
  }
 }
 /* avisa quando uma planilha mudou, para o palco redesenhar */
 *mostra(a){const q=this.mexeu;this.mexeu=null;if(!q||this.mudo)return;let nome='df';fora:for(let x=a;x;x=x.pai)for(const[k,v]of x.v)if(v===q){nome=k;break fora}yield{e:'quadro',nome,q}}

 modulo(n){
  if(this.lib[n])return this.lib[n];
  const r=n.split('.')[0];
  if(n.includes('.')&&this.lib[r]){const p=parecido(n,Object.keys(this.lib));falha('ModuleNotFoundError',`No module named '${n}'`,p?`O caminho certo é ${p}.`:`Confira o caminho ${n}.`)}
  if(r==='webdriver_manager')falha('Treino','','Não precisa mais do webdriver_manager: o Selenium 4 já baixa o driver sozinho. Apague esta linha.');
  if(CONHECIDAS.has(r))falha('Treino','',`A biblioteca ${r} existe de verdade, mas este treino usa só pandas, selenium e time.`);
  const p=parecido(n,Object.keys(this.lib));falha('ModuleNotFoundError',`No module named '${n}'`,p?`O nome certo é ${p}.`:`Não existe biblioteca com o nome ${n}.`)
 }
 poe(n,v,a){(a.fora?.has(n)?this.geral:a).v.set(n,v)}
 busca(n,a){
  for(let x=a;x;x=x.pai)if(x.v.has(n))return x.v.get(n);
  if(n in PADRAO)return PADRAO[n];
  const N=[];let qs=[];for(let x=a;x;x=x.pai)for(const[k,v]of x.v){N.push(k);if(v instanceof Quadro)qs.push(...v.cols)}
  const imp={pd:'import pandas as pd',pandas:'import pandas as pd',webdriver:'from selenium import webdriver',By:'from selenium.webdriver.common.by import By',Keys:'from selenium.webdriver.common.keys import Keys',EC:'from selenium.webdriver.support import expected_conditions as EC',WebDriverWait:'from selenium.webdriver.support.ui import WebDriverWait',Select:'from selenium.webdriver.support.ui import Select',time:'import time',TimeoutException:'from selenium.common.exceptions import TimeoutException',NoSuchElementException:'from selenium.common.exceptions import NoSuchElementException'}[n];
  const p=parecido(n,N)||parecido(n,Object.keys(PADRAO));
  falha('NameError',`name '${n}' is not defined`,/^_+$/.test(n)?'Ainda tem uma lacuna aqui: troque os ____ pelo código.':imp?`Faltou importar lá em cima: ${imp}`:{true:'Em Python é True, com maiúscula.',false:'Em Python é False, com maiúscula.',none:'Em Python é None, com maiúscula.',null:'Em Python o vazio é None.'}[n]||(qs.includes(n)?`${n} é o nome de uma coluna, então vai entre aspas: "${n}".`:p&&p!==n?`Não existe nada chamado ${n}. Você quis dizer ${p}?`:`O Python procurou uma variável chamada ${n} e não achou. Se é um texto, faltaram as aspas.`))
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
   case'bin':{const x=yield*this.ev(n.a,a),y=yield*this.ev(n.b,a);try{return conta(n.op,x,y)}catch(e){if('&|'.includes(n.op)&&e.tipo==='TypeError'){e.dica='Com & e |, cada comparação precisa dos próprios parênteses: (df["A"] == 1) & (df["B"] > 2)'}throw e}}
   case'un':{const v=yield*this.ev(n.a,a);if(n.op==='~'&&v instanceof Serie)return v.com(v.v.map(x=>typeof x==='boolean'?!x:~nu(x)));if(n.op==='~')return~nu(v);if(v instanceof Serie)return conta('*',v,n.op==='-'?-1:1);if(!eNum(v))falha('TypeError',`bad operand type for unary ${n.op}: '${tipoDe(v)}'`,'O sinal de menos só vale para número.');const s=n.op==='-'?-1:1;return v instanceof Dec?new Dec(s*v.n):s*nu(v)}
   case'e':case'ou':{const x=yield*this.ev(n.a,a);let t;try{t=verdade(x)}catch(e){e.dica='Para juntar dois filtros, use & (e) ou | (ou), com cada parte entre parênteses: df[(...) & (...)]';throw e}return t===(n.k==='e')?yield*this.ev(n.b,a):x}
   case'nao':{const x=yield*this.ev(n.a,a);if(x instanceof Serie)falha('ValueError','The truth value of a Series is ambiguous. Use a.empty, a.bool(), a.item(), a.any() or a.all().','Para inverter um filtro, use ~ no lugar de not.');return!verdade(x)}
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
    const b={v:new Map,pai:a},R=[],eu=this;
    const gira=function*(k){if(k===n.F.length){R.push(n.t==='dic'?[yield*eu.ev(n.v,b),yield*eu.ev(n.v2,b)]:yield*eu.ev(n.v,b));return}const f=n.F[k];for(const x of eu.anda(yield*eu.ev(f.it,b))){yield*eu.guarda(f.alvo,x,b);let ok=true;for(const c of f.C)if(!verdade(yield*eu.ev(c,b))){ok=false;break}if(ok)yield*gira(k+1)}};
    yield*gira(0);this.vez=null;return n.t==='dic'?new Dic(R):n.t==='conj'?new Conj(R):n.t==='gen'?new Fila(R.values()):R
   }
   case'at':return this.atributo(yield*this.ev(n.o,a),n.n,n);
   case'idx':return this.pega(yield*this.ev(n.o,a),yield*this.ev(n.i,a));
   case'chama':{
    const f=yield*this.ev(n.f,a),A=[],K={};
    for(const x of n.A){if(x.k==='estrela')A.push(...this.anda(yield*this.ev(x.v,a)));else A.push(yield*this.ev(x,a))}
    for(const x of n.K){const v=yield*this.ev(x.v,a);if(x.n===null)for(const[k,y]of v.pares())K[k]=y;else K[x.n]=v}
    if(!(f instanceof Nativa||f instanceof Tipo||f instanceof Funcao))falha('TypeError',`'${f instanceof Modulo?'module':tipoDe(f)}' object is not callable`,f instanceof Quadro||f instanceof Serie?'Coluna se pega com colchetes: df["Nome"].':n.f.k==='at'?`.${n.f.n} é um valor, não uma ação. Use sem os parênteses.`:'Isto não é um comando, então não leva parênteses.');
    return yield*this.chama(f,A,K)
   }
  }
 }
 *chama(f,A,K){
  if(f instanceof Funcao){
   if(++this.fundo>150){this.fundo=0;falha('RecursionError','maximum recursion depth exceeded','A função chama ela mesma sem parar.')}
   const b={v:new Map,pai:f.amb},falta=[];
   if(A.length>f.pars.length)falha('TypeError',`${f.nome}() takes ${f.pars.length} positional argument${f.pars.length===1?'':'s'} but ${A.length} ${A.length===1?'was':'were'} given`,`A função ${f.nome} recebe ${f.pars.length} valor(es) e chegaram ${A.length}.`);
   for(const k in K)if(!f.pars.some(p=>p.n===k))falha('TypeError',`${f.nome}() got an unexpected keyword argument '${k}'`,`A função ${f.nome} não tem o parâmetro ${k}.`);
   f.pars.forEach((p,i)=>{if(i<A.length)b.v.set(p.n,A[i]);else if(p.n in K)b.v.set(p.n,K[p.n]);else if(p.tem)b.v.set(p.n,p.d);else falta.push(p.n)});
   if(falta.length)falha('TypeError',`${f.nome}() missing ${falta.length} required positional argument${falta.length===1?'':'s'}: ${falta.map(x=>`'${x}'`).join(' and ')}`,`Faltou dizer: ${falta.join(', ')}.`);
   const l=this.linha;let v=null;
   if(f.expr)v=yield*this.ev(f.expr,b);else{const r=yield*this.bloco(f.corpo,b);if(r?.t==='return')v=r.v}
   this.linha=l;this.fundo--;return v
  }
  let r=f.f(A,K,this);
  if(Object.prototype.toString.call(r)==='[object Generator]')r=yield*r;
  while(this.fila.length){const e=this.fila.shift();if(!this.mudo||e.e!=='linha')yield e}
  return r===undefined?null:r
 }
 anda(o){
  if(Array.isArray(o))return o.values();if(typeof o==='string')return[...o].values();
  if(o instanceof Fila)return o.it;if(o instanceof Dic)return o.pares().map(x=>x[0]).values();if(o instanceof Conj)return o.itens().values();
  if(o instanceof Faixa)return o.lista().values();if(o instanceof Serie)return o.v.values();if(o instanceof Quadro)return o.cols.values();
  if(o instanceof Grupo)return grupos(o).map(r=>tupla([Array.isArray(r.k)||o.solto.um?r.k:tupla([r.k]),o.q.so(r.P)])).values();
  falha('TypeError',`'${tipoDe(o)}' object is not iterable`,eInt(o)?`Para repetir ${nu(o)} vezes, use range(${nu(o)}).`:o instanceof Nativa?`Faltaram os parênteses: ${o.nome}().`:o instanceof Navegador||o instanceof Elemento?'Para uma lista de elementos, use find_elements, no plural.':'Isto não é uma lista para andar item por item.')
 }
 contem(x,o){
  if(typeof o==='string'){if(typeof x!=='string')falha('TypeError',`'in <string>' requires string as left operand, not ${tipoDe(x)}`,'Só dá para procurar texto dentro de texto.');return o.includes(x)}
  if(o instanceof Dic)return o.tem(x);if(o instanceof Serie)return o.idx.some(y=>igual(x,y));
  for(const y of this.anda(o))if(igual(x,y))return true;return false
 }
 atributo(o,n,no){
  const T=o instanceof Modulo?o.nome:tipoDe(o);
  if(o instanceof Modulo){
   if(n in o.tem)return o.tem[n];
   if(EXISTE[o.nome]?.split(' ').includes(n))foraDoTreino(`${o.nome}.${n}`);
   const p=parecido(n,Object.keys(o.tem));falha('AttributeError',o.classe?`type object '${o.nome}' has no attribute '${n}'`:`module '${o.nome}' has no attribute '${n}'`,p?`O nome certo é ${p}. Maiúscula conta.`:`Não existe ${n} em ${o.nome}.`)
  }
  if(o instanceof Tipo&&COMANDOS[o.nome]?.[n]){const c=COMANDOS[o.nome][n];return new Nativa(n,(A,K,m)=>lig(`${o.nome}.${n}`,c,A[0]).f(A.slice(1),K,m))}
  if(VALORES[T]&&Object.hasOwn(VALORES[T],n))return VALORES[T][n](o,this);
  if(COMANDOS[T]&&Object.hasOwn(COMANDOS[T],n))return lig(`${T}.${n}`,COMANDOS[T][n],o);
  if(o instanceof Serie){const k=o.idx.indexOf(n);if(k>=0)return o.v[k]}
  if(o instanceof Quadro&&o.d.has(n))return o.col(n);
  if(o instanceof Excecao){if(n==='msg')return o.er.msg;if(n==='args')return tupla([o.er.msg])}
  const jeito=`'${T==='function'?'function':T}' object has no attribute '${n}'`,p=parecido(n,[...Object.keys(COMANDOS[T]||{}),...Object.keys(VALORES[T]||{})]);
  let d;
  if(o instanceof Nativa||o instanceof Funcao)d=`Faltaram os parênteses depois de ${o.nome}: .${o.nome}()`;
  else if(o===null)d='Esta variável está vazia (None): o comando que deveria preencher não devolveu nada.';
  else if(T==='WebDriver'&&/^find_elements?_by_/.test(n))d='Este jeito é do Selenium antigo. Hoje é driver.find_element(By.ID, "nome").';
  else if(o instanceof Quadro&&(n==='str'||COMANDOS.str[n]))d='Isto funciona numa coluna, não na planilha inteira: df["Nome"].str...';
  else if(o instanceof Serie&&TEXTOS[n])d=`Para mexer no texto da coluna, passe pelo .str: .str.${n}()`;
  else if(Array.isArray(o)&&/^(add|push|adicionar)$/.test(n))d='Para colocar mais um item na lista, use .append(...).';
  else if(Array.isArray(o)&&COMANDOS.WebElement[n])d='find_elements devolve uma lista. Para um elemento só, use find_element, no singular.';
  else if(p&&p!==n)d=`O nome certo é ${p}.`;
  else if((EXISTE[T]||'').split(' ').includes(n))foraDoTreino('.'+n);
  else d=`Não existe .${n} para este tipo de valor.`;
  falha('AttributeError',jeito,d)
 }
 pega(o,i){
  const pos=(n,k,o)=>{const j=k<0?n+k:k;if(!Number.isInteger(j)||j<0||j>=n)falha('IndexError',`${o} index out of range`,`Só existem ${n} itens, e a contagem começa no 0.`);return j};
  const fatia=(n,f)=>{const L=[...Array(n).keys()].slice(f.a===null?undefined:nu(f.a),f.b===null?undefined:nu(f.b));if(f.c===null||f.c===1)return L;const p=nu(f.c);if(p>0)return L.filter((_,k)=>k%p===0);const a=f.a===null?n-1:nu(f.a)<0?n+nu(f.a):nu(f.a),b=f.b===null?-1:nu(f.b)<0?n+nu(f.b):nu(f.b),R=[];for(let k=Math.min(a,n-1);k>b;k+=p)R.push(k);return R};
  if(Array.isArray(o)||typeof o==='string'){
   if(i instanceof Fatia){const P=fatia(o.length,i);return typeof o==='string'?P.map(k=>o[k]).join(''):Object.assign(P.map(k=>o[k]),o.tp&&{tp:true})}
   if(!eInt(i))falha('TypeError',typeof o==='string'?`string indices must be integers, not '${tipoDe(i)}'`:`${tipoDe(o)} indices must be integers or slices, not ${tipoDe(i)}`,'Aqui entra um número: o primeiro item é o [0].');
   return o[pos(o.length,nu(i),typeof o==='string'?'string':tipoDe(o))]
  }
  if(o instanceof Dic){if(!o.tem(i)){const e=new Erro('KeyError',repr(i),`Não existe ${texto(i)} aqui. Os nomes são: ${o.pares().map(p=>texto(p[0])).join(', ')}.`);e.chave=i;throw e}return o.pega(i)}
  if(o instanceof Quadro){
   if(i instanceof Serie||Array.isArray(i)&&i.length&&i.every(x=>typeof x==='boolean')){const v=i instanceof Serie?i.v:i;if(!v.every(x=>typeof x==='boolean'))return o.de(v);if(v.length!==o.n)falha('ValueError',`Item wrong length ${v.length} instead of ${o.n}.`,'O filtro foi feito com outra planilha.');return o.so([...v.keys()].filter(k=>v[k]))}
   if(Array.isArray(i)&&!i.tp)return o.de(i);
   if(i instanceof Fatia)return o.so(fatia(o.n,i));
   if(typeof i==='boolean')falha('KeyError',i?'True':'False','A comparação foi feita com dois textos soltos. Compare a coluna: df[df["Status"] == "Pago"]');
   return o.col(i)
  }
  if(o instanceof Serie){
   if(i instanceof Serie)return o.so([...i.v.keys()].filter(k=>i.v[k]===true));if(i instanceof Fatia)return o.so(fatia(o.v.length,i));if(Array.isArray(i)&&!i.tp)return o.so(i.map(x=>o.idx.findIndex(y=>igual(x,y))));
   const k=o.idx.findIndex(x=>igual(x,i));
   if(k<0){const nomes=o.idx.every(x=>typeof x==='string'),p=nomes&&typeof i==='string'?parecido(i,o.idx):null,e=new Erro('KeyError',repr(i),nomes?p?`Não existe a coluna ${texto(i)}. Você quis dizer ${p}? Maiúscula, acento e traço contam.`:`Não existe a coluna ${texto(i)}. As colunas são: ${o.idx.join(', ')}.`:`Não existe a linha ${texto(i)} aqui.`);e.chave=i;throw e}
   return o.v[k]
  }
  if(o instanceof Lugar)return this.lugar(o,i);
  if(o instanceof Grupo){const L=Array.isArray(i)?i:[i];L.forEach(c=>o.q.d.has(c)||semColuna(o.q,c));return new Grupo(o.q,o.por,i,o.solto)}
  if(o instanceof TextoCol)return o.s.com(o.s.v.map(x=>typeof x!=='string'&&!Array.isArray(x)?NADA:i instanceof Fatia?this.pega(x,i):x.at(nu(i))??NADA));
  falha('TypeError',`'${o instanceof Nativa?'method':tipoDe(o)}' object is not subscriptable`,o instanceof Nativa?`O comando ${o.nome} usa parênteses: ${o.nome}(...)`:'Os colchetes só servem para lista, texto, dicionário ou planilha.')
 }
 linhasDe(o,i,jeito){ // quais posições o loc ou o iloc apontam
  const I=o.idx,n=I.length;
  if(i instanceof Serie||Array.isArray(i)&&i.length&&typeof i[0]==='boolean'){const v=i instanceof Serie?i.v:i;return[...v.keys()].filter(k=>v[k]===true)}
  if(i instanceof Fatia){if(jeito==='iloc')return[...Array(n).keys()].slice(i.a===null?undefined:nu(i.a),i.b===null?undefined:nu(i.b));const a=i.a===null?0:I.findIndex(x=>igual(x,i.a)),b=i.b===null?n-1:I.findIndex(x=>igual(x,i.b));return[...Array(n).keys()].slice(a<0?n:a,b<0?n:b+1)}
  if(Array.isArray(i)&&!i.tp)return i.flatMap(x=>this.linhasDe(o,x,jeito).L);
  if(jeito==='iloc'){if(!eInt(i))falha('TypeError',`Cannot index by location index with a non-integer key`,'O iloc usa a posição, em número. Pelo nome, use loc.');const k=nu(i)<0?n+nu(i):nu(i);if(k<0||k>=n)falha('IndexError','single positional indexer is out-of-bounds',`Só existem ${n} linhas, e a contagem começa no 0.`);return{um:true,L:[k]}}
  const L=[...I.keys()].filter(k=>igual(I[k],i));return{um:L.length===1,L,nova:!L.length}
 }
 lugar(p,i){
  const o=p.o,[a,b]=i?.tp?i:[i];
  const r=this.linhasDe(o,a,p.jeito),L=r.L||r;
  if(r.nova){const e=new Erro('KeyError',repr(a),o instanceof Quadro&&o.d.has(a)?`O loc começa pela linha. Para a coluna, use df["${a}"].`:`Não existe a linha ${texto(a)}.`);e.chave=a;throw e}
  if(o instanceof Serie)return r.um?o.v[L[0]]:o.so(L);
  let q=o,c=null;
  if(b!==undefined&&!(b instanceof Fatia&&b.a===null&&b.b===null)){
   const cs=p.jeito==='iloc'?(b instanceof Fatia?o.cols.slice(b.a===null?undefined:nu(b.a),b.b===null?undefined:nu(b.b)):Array.isArray(b)?b.map(k=>o.cols[k]):[o.cols.at(nu(b))]):b instanceof Fatia?o.cols.slice(b.a===null?0:o.cols.indexOf(b.a),b.b===null?undefined:o.cols.indexOf(b.b)+1):Array.isArray(b)?b:[b];
   q=o.de(cs);if(!Array.isArray(b)&&!(b instanceof Fatia))c=cs[0];
  }
  if(c!==null)return r.um?q.d.get(c)[L[0]]:q.col(c).so(L);
  return r.um?q.linha(L[0]):q.so(L)
 }
 *guarda(x,v,a){
  if(x.k==='nome'){this.poe(x.v,v,a);return}
  if(x.k==='tupla'||x.k==='lista'){
   const L=[...this.anda(v)];
   if(L.length!==x.v.length)falha('ValueError',L.length<x.v.length?`not enough values to unpack (expected ${x.v.length}, got ${L.length})`:`too many values to unpack (expected ${x.v.length})`,`Do lado esquerdo tem ${x.v.length} nomes e chegaram ${L.length} valores.`);
   for(let i=0;i<L.length;i++)yield*this.guarda(x.v[i],L[i],a);return
  }
  const o=yield*this.ev(x.o,a);
  if(x.k==='at'){
   if(o instanceof Quadro){
    if(x.n==='columns'){const L=[...this.anda(v)];if(L.length!==o.cols.length)falha('ValueError',`Length mismatch: Expected axis has ${o.cols.length} elements, new values have ${L.length} elements`,`A planilha tem ${o.cols.length} colunas e chegaram ${L.length} nomes.`);o.d=new Map(L.map((c,i)=>[c,o.d.get(o.cols[i])]));o.cols=L;this.mexeu=o;return}
    if(o.d.has(x.n)){o.poe(x.n,valorNovo(o,v));this.mexeu=o;return}
   }
   if(o instanceof Serie&&x.n==='name'){o.nome=v;return}
   falha('AttributeError',`'${tipoDe(o)}' object has no attribute '${x.n}'`,o instanceof Quadro?`Coluna nova se cria com colchetes: df["${x.n}"] = ...`:'Não dá para guardar um valor aqui.')
  }
  const i=yield*this.ev(x.i,a);
  if(o instanceof Quadro){
   if(Array.isArray(i)&&!i.tp){if(v instanceof Quadro){if(v.cols.length!==i.length)falha('ValueError','Columns must be same length as key',`São ${i.length} colunas de um lado e ${v.cols.length} do outro.`);i.forEach((c,k)=>o.poe(c,valorNovo(o,v.col(v.cols[k]))))}else i.forEach(c=>o.poe(c,valorNovo(o,v)))}
   else if(i instanceof Serie)foraDoTreino('Mudar as linhas filtradas desse jeito. Use df.loc[filtro, "Coluna"] = valor, porque o filtro direto');
   else{const n=!o.cols.length&&Array.isArray(v)?[...v]:valorNovo(o,v);if(!o.cols.length&&Array.isArray(v))o.idx=[...v.keys()];o.poe(i,n)}
   this.mexeu=o;return
  }
  if(o instanceof Lugar)return this.noLugar(o,i,v);
  if(o instanceof Dic){o.poe(i,v);return}
  if(Array.isArray(o)&&!o.tp){if(!eInt(i))falha('TypeError',`list indices must be integers or slices, not ${tipoDe(i)}`,'Numa lista, a posição é um número.');const k=nu(i)<0?o.length+nu(i):nu(i);if(k<0||k>=o.length)falha('IndexError','list assignment index out of range','A lista não tem essa posição. Para colocar no fim, use .append(...).');o[k]=v;return}
  if(o instanceof Serie){const k=o.idx.findIndex(y=>igual(y,i));if(k<0){o.idx=[...o.idx,i];o.v.push(v)}else o.v[k]=v;return}
  falha('TypeError',`'${tipoDe(o)}' object does not support item assignment`,'Não dá para trocar um pedaço deste valor. Crie um novo.')
 }
 noLugar(p,i,v){
  const o=p.o;if(!(o instanceof Quadro))foraDoTreino('Mudar a coluna desse jeito');
  const[a,b]=i?.tp?i:[i],r=this.linhasDe(o,a,p.jeito);let L=r.L||r;
  if(r.nova){
   if(b===undefined){const V=v instanceof Dic?o.cols.map(c=>v.tem(c)?v.pega(c):NADA):v instanceof Serie?o.cols.map(c=>{const k=v.idx.indexOf(c);return k<0?NADA:v.v[k]}):Array.isArray(v)?v:o.cols.map(()=>v);if(V.length!==o.cols.length)falha('ValueError','cannot set a row with mismatched columns',`A planilha tem ${o.cols.length} colunas e chegaram ${V.length} valores.`);o.cols.forEach((c,k)=>o.d.get(c).push(V[k]));o.idx=[...o.idx,a];this.mexeu=o;return}
   o.cols.forEach(c=>o.d.get(c).push(NADA));o.idx=[...o.idx,a];L=[o.n-1]
  }
  const cs=b===undefined?o.cols:p.jeito==='iloc'?(Array.isArray(b)?b.map(k=>o.cols[k]):[o.cols.at(nu(b))]):Array.isArray(b)&&!b.tp?b:[b];
  for(const[n,c]of cs.entries()){
   const nova=!o.d.has(c),d=nova?Array(o.n).fill(NADA):o.d.get(c).slice(),t=tipoCol(d);
   L.forEach((k,j)=>{const x=v instanceof Serie?(v.idx.includes(o.idx[k])?v.v[v.idx.indexOf(o.idx[k])]:v.v[j]):Array.isArray(v)?(cs.length>1?v[n]:v[j]):v;
    if(!nova&&!eNaN(x)&&(t==='int64'||t==='float64')&&typeof x==='string')falha('TypeError',`Invalid value '${x}' for dtype '${t}'`,`A coluna ${c} é de número e recebeu um texto. Crie a coluna de texto antes: df["${c}"] = ""`);
    if(!nova&&t==='str'&&!eNaN(x)&&typeof x!=='string')falha('TypeError',`Invalid value '${texto(x)}' for dtype 'str'. Value should be a string or missing value, got '${tipoDe(x)}' instead.`,`A coluna ${c} é de texto. Transforme com str(...).`);
    d[k]=x});
   o.poe(c,ajusta(d));
  }
  this.mexeu=o
 }
}
return{Erro,analisa,Maquina,Quadro,Serie,Dec,deFolha,paraFolha,texto,DO_SELENIUM}
})();

/* ---------- o site de treino: o mesmo aqui na tela e no ar, em cstech.dev.br/miau ---------- */
const CSS_LOJA=`
.loja{font:15px/1.45 "Zen Maru Gothic",Nunito,system-ui,sans-serif;color:#24404A;background:#FBFEFF;min-height:100%;padding:0 16px 18px}
.loja *{box-sizing:border-box}
.loja [hidden]{display:none}
.lj-topo{display:flex;align-items:center;gap:8px;margin:0 -16px 14px;padding:8px 16px;background:#CDE7EF;font-size:14.5px}
.lj-topo svg{width:24px;height:24px;flex:none}
.loja h1{font-size:20px;line-height:1.15;margin:0 0 10px;font-weight:900}
.loja h2{font-size:14.5px;margin:14px 0 7px;font-weight:700}
.loja form,.loja fieldset{border:0;margin:0;padding:0;min-width:0}
.lj-linha{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px 12px}
.loja label{display:block;font-weight:700;font-size:14px;margin-bottom:3px}
.loja input{display:block;width:100%;min-height:40px;font:inherit;padding:6px 10px;border:1.5px solid #9CC5D2;border-radius:9px;background:#fff;color:inherit}
.loja button{min-height:40px;margin-top:10px;padding:6px 20px;border:0;border-radius:999px;background:#2A6B80;color:#fff;font:inherit;font-weight:700;cursor:pointer}
.loja button.aperta{transform:scale(.94);background:#184C5D}
.loja :disabled{opacity:.55;cursor:default}
.loja #aviso{margin:10px 0 0;font-weight:700;color:#1F6A4B}.loja #aviso.ruim{color:#A8322F}
.loja ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.loja li{background:#E6F3F7;border-radius:9px;padding:4px 10px;font-size:14px;line-height:1.3}.loja li small{display:block;font-size:13px;color:#4C6B76}
.lj-pe{margin-top:16px;font-size:13px;color:#4C6B76}
.lj-cartao{margin-top:12px;padding:10px 14px;border-radius:12px;background:#E6F3F7}.lj-cartao strong{display:block;font-size:17px}`;

/* op: pagina, demora (ms), pedidos {numero: situação}, depois(função, ms) */
function montaLoja(raiz,op){
 const $=s=>raiz.querySelector(s),depois=op.depois||((f,ms)=>setTimeout(f,ms)),estado={clientes:[],buscas:[],recusas:[]};
 const topo='<header class="lj-topo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9l2-5h14l2 5v1a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" fill="#2A6B80"/><path d="M5 13.5V20h14v-6.5" fill="none" stroke="#2A6B80" stroke-width="2"/></svg><strong>Loja da Leia</strong></header>';
 const aviso=(t,ruim)=>{const a=$('#aviso');a.textContent=t;a.className=ruim?'ruim':'';a.hidden=!t};
 if(op.pagina==='pedidos'){
  raiz.innerHTML=topo+'<h1>Onde está o pedido?</h1><form id="consulta" novalidate><label for="numero">Número do pedido</label><input id="numero" name="numero" type="text" autocomplete="off"><button id="buscar" type="submit">Buscar</button></form><p id="aviso" role="status" hidden></p><div id="resultado" class="lj-cartao" hidden><span id="achado"></span><strong id="situacao"></strong></div>';
  $('#consulta').onsubmit=e=>{
   e.preventDefault();const n=$('#numero').value.trim();
   estado.buscas.push(n);$('#resultado').hidden=true;aviso('Buscando...');
   depois(()=>{
    const s=op.pedidos[n];
    if(!s){aviso('Nenhum pedido com esse número.',true);return}
    aviso('');$('#achado').textContent='Pedido '+n;$('#situacao').textContent=s;$('#resultado').hidden=false;
   },op.demora);
  };
 }else{
  raiz.innerHTML=topo+'<h1>Novo cliente</h1><form id="cadastro" novalidate><fieldset id="campos"><div class="lj-linha"><div><label for="nome">Nome</label><input id="nome" name="nome" type="text" autocomplete="off"></div><div><label for="email">E-mail</label><input id="email" name="email" type="email" autocomplete="off"></div></div><button id="salvar" type="submit">Salvar</button></fieldset></form><p id="aviso" role="status" hidden></p><h2>Clientes salvos: <span id="total">0</span></h2><ul id="lista"></ul>';
  $('#cadastro').onsubmit=e=>{
   e.preventDefault();const nome=$('#nome').value.trim(),email=$('#email').value.trim();
   const recusa=t=>{estado.recusas.push(t);aviso(t,true)};
   if(!nome||!email)return recusa('Preencha o nome e o e-mail.');
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return recusa('Confira o e-mail.');
   const pronto=()=>{
    $('#campos').disabled=false;$('#salvar').textContent='Salvar';$('#cadastro').reset();
    estado.clientes.push({nome,email});$('#total').textContent=estado.clientes.length;
    const li=raiz.ownerDocument.createElement('li'),p=raiz.ownerDocument.createElement('small');li.textContent=nome;p.textContent=email;li.append(p);$('#lista').append(li);
    aviso('Salvo!');
   };
   if(!op.demora)return pronto();
   aviso('');$('#campos').disabled=true;$('#salvar').textContent='Salvando...';depois(pronto,op.demora);
  };
 }
 const pe=raiz.ownerDocument.createElement('footer');pe.className='lj-pe';pe.textContent='Site de treino da Miautomação. Nada do que se digita aqui é enviado.';raiz.append(pe);
 return estado
}
const SITE='https://cstech.dev.br/miau/';
const PEDIDOS={'PED-301':'Entregue','PED-302':'Saiu para entrega','PED-304':'Em separação'};
const PAGINAS={ // o que cada endereço do site de treino mostra
 clientes:{pagina:'clientes',titulo:'Loja da Leia: clientes',demora:0},
 'clientes-novo':{pagina:'clientes',titulo:'Loja da Leia: clientes',demora:2000},
 pedidos:{pagina:'pedidos',titulo:'Loja da Leia: pedidos',demora:1000,pedidos:PEDIDOS}
};

/* ---------- as oito missões ----------
   No script, ‹nome› é uma lacuna. lac: as opções de cada lacuna, com o que cada uma faz. */
const achaArq=(R,n)=>R.arquivos[n]||null;
const semArq=(R,n)=>{const k=Object.keys(R.arquivos);return k.length?`O arquivo saiu com o nome ${k[0]}. Precisa ser ${n}.`:`O resultado ficou só na memória. Falta salvar com to_excel("${n}", index=False).`};
const col=(T,c)=>T?V(T,c)||[]:[];
const slug=s=>semAcento(s).replace(/\s+/g,'.')+'@mail.example';
const gente=n=>[...Array(n)].map((_,k)=>`${PRE[k%PRE.length]} ${SOB[(k*3+Math.floor(k/PRE.length))%8]}`).map(x=>[x,slug(x)]);
const tabelaDe=(c,L)=>({cols:c.split('|'),rows:L.map((v,i)=>({i,v}))});
const siteCheio=R=>R.site?.clientes||[];
const recusou=R=>R.site?.recusas.at(-1)?`O site recusou e respondeu: “${R.site.recusas.at(-1)}”`:'';

const M=[
{id:'crachas',trilha:0,cor:'#F4B8C8',curto:'Nomes',titulo:'A lista digitada por cinco pessoas',
 pedido:'Os crachás vão para a gráfica hoje, e cada pessoa digitou os nomes de um jeito. Arrume a coluna Nome.',
 oi:'Está vendo os pontinhos? São espaços sobrando. Toque nas lacunas do script para escolher os comandos.',
 arquivos:{'crachas.xlsx':folha('Nome|Setor',' ana souza|Financeiro\nBRUNO LIMA|Atendimento\ncarla dias |Financeiro\n Diego Rocha|Recepção\nELISA prado|Jurídico\nfábio nunes|Atendimento')},
 cod:`import pandas as pd

df = pd.read_excel("crachas.xlsx")
df["Nome"] = df["Nome"].str.‹tira›().str.‹letra›()
df.to_excel("crachas-prontos.xlsx", index=False)
print("Crachás prontos:", len(df))`,
 lac:{tira:[['split','corta o texto em pedaços'],['strip','tira os espaços das pontas'],['lower','deixa tudo minúsculo']],letra:[['upper','DEIXA TUDO MAIÚSCULO'],['lower','deixa tudo minúsculo'],['title','Deixa Só A Inicial Maiúscula']]},
 certo:{tira:'strip',letra:'title'},
 metas:[
  ['Nomes com inicial maiúscula',R=>{const C=col(achaArq(R,'crachas-prontos.xlsx'),'Nome');return C.length===6&&C.every(v=>v&&limpa(v)===nomeProprio(v))},R=>{const T=achaArq(R,'crachas-prontos.xlsx'),C=col(T,'Nome');return!T?semArq(R,'crachas-prontos.xlsx'):C.every(vazio)?'Os nomes sumiram! O split corta cada nome em pedaços, e o comando seguinte não sabe lidar com pedaços.':C.every(v=>v===v.toUpperCase())?'Ficou TUDO MAIÚSCULO. O crachá pede só a inicial.':C.every(v=>v===v.toLowerCase())?'Ficou tudo minúsculo. O crachá pede a inicial maiúscula.':'Ainda tem nome fora do padrão.'}],
  ['Nenhum espaço sobrando',R=>{const C=col(achaArq(R,'crachas-prontos.xlsx'),'Nome');return C.length===6&&C.every(v=>v&&v===limpa(v))},'Olhe os pontinhos no resultado: ainda sobrou espaço em alguns nomes.']],
 dicas:['São duas tarefas: tirar os espaços das pontas e acertar as maiúsculas. Um comando para cada.','strip quer dizer despir: ele tira os espaços das pontas. title deixa como título, com a inicial maiúscula.'],
 fim:'Chamar o pandas, abrir, arrumar e salvar. Quase todo script de planilha tem esse formato.',
 mais:()=>({arquivos:{'crachas.xlsx':gera(240,7,'Nome|Setor',r=>[torto(r,um(r,PRE)+' '+um(r,SOB.slice(0,8))).replace(/(\S) {2,}(\S)/,'$1 $2'),um(r,['Financeiro','Atendimento','Recepção','Jurídico'])])()}})},
{id:'cobrar',trilha:0,cor:'#C6E0CD',curto:'Em aberto',titulo:'Quem ainda não pagou',
 pedido:'A reunião é em dez minutos. Precisam só das contas em aberto, sem pedido repetido.',
 oi:'Tem pedido que entrou duas vezes. E repare: o Café Aurora tem dois pedidos diferentes.',
 arquivos:{'cobrancas.xlsx':folha('Pedido|Cliente|Valor|Status','101|Café Aurora|320|Em aberto\n102|Flor de Lis|145.5|Pago\n103|Pão da Vila|210|Em aberto\n101|Café Aurora|320|Em aberto\n104|Ateliê Nuvem|98.9|Em aberto\n105|Livraria Sol|430|Pago\n104|Ateliê Nuvem|98.9|Em aberto\n106|Café Aurora|75|Em aberto')},
 cod:`import pandas as pd

df = pd.read_excel("cobrancas.xlsx")
df = df.drop_duplicates(subset="‹coluna›")
abertas = df[df["Status"] ‹sinal› "Em aberto"]
abertas.to_excel("cobrar-hoje.xlsx", index=False)
print(len(abertas), "contas em aberto")`,
 lac:{coluna:[['Cliente','compara pelo nome do cliente'],['Pedido','compara pelo número do pedido'],['Status','compara pela situação']],sinal:[['=','guarda um valor'],['==','é igual a'],['!=','é diferente de']]},
 certo:{coluna:'Pedido',sinal:'=='},
 metas:[
  ['Só contas em aberto',R=>{const C=col(achaArq(R,'cobrar-hoje.xlsx'),'Status');return C.length>0&&C.every(v=>v==='Em aberto')},R=>achaArq(R,'cobrar-hoje.xlsx')?'Veio conta que já foi paga. Confira o sinal da comparação.':semArq(R,'cobrar-hoje.xlsx')],
  ['As 4 contas, cada uma uma vez',R=>{const C=col(achaArq(R,'cobrar-hoje.xlsx'),'Pedido').map(Number).sort();return C.join()==='101,103,104,106'},R=>{const C=col(achaArq(R,'cobrar-hoje.xlsx'),'Pedido');return new Set(C).size<C.length?'Ainda tem pedido repetido na lista.':'Sumiu conta que não era repetida. Por qual coluna dá para saber que é o mesmo pedido?'}]],
 dicas:['O que identifica um pedido: o nome do cliente ou o número?','Compare pelo Pedido. E lembre: um = só guarda, dois == compara.'],
 fim:'Os colchetes com uma comparação dentro são o filtro do Excel, só que escrito. E ele não esquece de ligar.',
 mais:()=>({arquivos:{'cobrancas.xlsx':(()=>{const r=dado(11),L=[];for(let i=0;i<200;i++){const l=[201+i,um(r,LOJA),Math.round(r()*50000)/100,r()<.4?'Em aberto':'Pago'];L.push(l);while(r()<.22)L.push(l.slice())}return tabelaDe('Pedido|Cliente|Valor|Status',L)})()}})},
{id:'fechar',trilha:0,cor:'#FBDDA9',curto:'Fecha-mento',titulo:'O fechamento do mês',
 pedido:'Quanto entrou em cada categoria? A planilha só tem o preço e a quantidade de cada produto.',
 oi:'Primeiro uma conta em cada linha. Depois, um total por categoria.',
 arquivos:{'vendas.xlsx':folha('Produto|Categoria|Preço|Qtd',PROD.map((p,i)=>[...p,[12,20,30,18,6,60,9,15][i]].join('|')).join('\n'))},
 cod:`import pandas as pd

df = pd.read_excel("vendas.xlsx")
df["Total"] = df["Preço"] ‹conta› df["Qtd"]
resumo = df.groupby("‹grupo›")["Total"].‹junta›()
resumo.to_excel("fechamento.xlsx")
print(resumo)`,
 lac:{conta:[['+','soma'],['*','multiplica'],['-','subtrai']],grupo:[['Produto','uma linha por produto'],['Categoria','uma linha por categoria'],['Qtd','uma linha por quantidade']],junta:[['count','conta quantos são'],['mean','tira a média'],['sum','soma tudo']]},
 certo:{conta:'*',grupo:'Categoria',junta:'sum'},
 metas:[
  ['Uma linha por categoria',R=>{const T=achaArq(R,'fechamento.xlsx');return!!T&&T.rows.length===3&&T.cols.includes('Categoria')},R=>achaArq(R,'fechamento.xlsx')?'Ainda não está por categoria. O groupby junta as linhas pela coluna que você disser.':semArq(R,'fechamento.xlsx')],
  ['Total de preço vezes quantidade',R=>{const T=achaArq(R,'fechamento.xlsx');return!!T&&T.cols.some(c=>tipo(T,c)==='num'&&Math.abs(V(T,c).reduce((a,b)=>a+b,0)-3540.2)<.01)},'Os valores não bateram. Cada linha vale o preço vezes a quantidade, e no fim tudo se soma.']],
 dicas:['No Excel seria =C2*D2 em cada linha. O sinal de vezes é o mesmo.','Preço * Qtd dá o Total. Depois, groupby por Categoria e sum para somar.'],
 fim:'groupby é a tabela dinâmica em uma linha. E ela se refaz sozinha todo mês.',
 mais:()=>({arquivos:{'vendas.xlsx':gera(400,41,'Produto|Categoria|Preço|Qtd',r=>[...um(r,PROD),1+Math.floor(r()*12)])()}})},
{id:'juntar',trilha:0,cor:'#BCD0F5',curto:'PROCV',titulo:'Adeus, PROCV',
 pedido:'Os pedidos estão numa planilha e os e-mails em outra. Precisam aparecer juntos, sem perder nenhum pedido.',
 oi:'Veja as duas guias no pé da planilha. Que coluna existe nas duas?',
 arquivos:{'pedidos.xlsx':folha('Pedido|Cliente|Valor','PED-201|Flor de Lis|120\nPED-202|Café Aurora|86\nPED-203|Livraria Sol|210\nPED-204|Ateliê Nuvem|64\nPED-205|Café Aurora|155\nPED-206|Pão da Vila|98'),'contatos.xlsx':folha('Cliente|E-mail','Ateliê Nuvem|oi@nuvem.example\nCafé Aurora|contato@aurora.example\nFlor de Lis|ola@flordelis.example\nPão da Vila|pedidos@paodavila.example')},
 cod:`import pandas as pd

pedidos = pd.read_excel("pedidos.xlsx")
contatos = pd.read_excel("contatos.xlsx")
completo = pedidos.merge(contatos, on="‹coluna›", how="‹jeito›")
completo.to_excel("pedidos-com-email.xlsx", index=False)
print("Sem e-mail:", completo["E-mail"].isna().sum())`,
 lac:{coluna:[['Pedido','junta pelo número do pedido'],['Cliente','junta pelo nome do cliente'],['E-mail','junta pelo e-mail']],jeito:[['inner','fica só quem está nas duas'],['left','ficam todos os da esquerda'],['right','ficam todos os da direita']]},
 certo:{coluna:'Cliente',jeito:'left'},
 metas:[
  ['Cada pedido com o e-mail do cliente',R=>col(achaArq(R,'pedidos-com-email.xlsx'),'E-mail').filter(x=>!vazio(x)).length===5,R=>achaArq(R,'pedidos-com-email.xlsx')?'Os e-mails ainda não chegaram.':semArq(R,'pedidos-com-email.xlsx')],
  ['Os 6 pedidos continuam na lista',R=>col(achaArq(R,'pedidos-com-email.xlsx'),'Pedido').filter(x=>!vazio(x)).length===6,'Sumiu o pedido da Livraria Sol, que não tem contato. Escolha o jeito que mantém todos os pedidos.']],
 dicas:['A coluna que liga as duas planilhas precisa existir nas duas.','Junte por Cliente. A planilha pedidos está à esquerda do merge, e left mantém todos dela.'],
 fim:'A Livraria Sol ficou com o e-mail vazio. Isso é bom: mostra o que falta cadastrar.',
 mais:()=>({arquivos:{'pedidos.xlsx':gera(200,31,'Pedido|Cliente|Valor',(r,i)=>['PED-'+(301+i),um(r,LOJA),20+Math.floor(r()*300)])(),'contatos.xlsx':folha('Cliente|E-mail','Ateliê Nuvem|oi@nuvem.example\nCafé Aurora|contato@aurora.example\nFlor de Lis|ola@flordelis.example\nPão da Vila|pedidos@paodavila.example')}})},

{id:'clique',trilha:1,cor:'#DAD2F7',curto:'Primeiro clique',titulo:'O primeiro clique do robô',
 pedido:'O sistema da loja só aceita um cadastro por vez. Ensine o robô a abrir o site e cadastrar a Ana.',
 oi:'Todo campo de site tem um nome escondido: o id. É por ele que o robô acha as coisas.',
 site:'clientes',arquivos:{},
 cod:`from selenium import webdriver
from selenium.webdriver.common.by import By

driver = webdriver.Chrome()
driver.get("https://cstech.dev.br/miau/clientes")

driver.find_element(By.ID, "‹campo1›").send_keys("Ana Souza")
driver.find_element(By.ID, "‹campo2›").send_keys("ana@mail.example")
driver.find_element(By.ID, "salvar").‹acao›`,
 lac:{campo1:[['Nome',''],['nome',''],['cliente','']],campo2:[['email',''],['e-mail',''],['mail','']],acao:[['text','lê o que está escrito'],['click()','aperta o botão'],['clear()','limpa um campo']]},
 certo:{campo1:'nome',campo2:'email',acao:'click()'},
 metas:[
  ['Site aberto e campos preenchidos',R=>!R.erro&&(siteCheio(R).length>0||R.campos?.nome==='Ana Souza'&&!!R.campos?.email),'O robô ainda não preencheu o nome e o e-mail.'],
  ['Ana na lista de clientes salvos',R=>siteCheio(R).some(c=>c.nome==='Ana Souza'),R=>recusou(R)||'Está tudo preenchido, mas ninguém apertou o Salvar.']],
 dicas:['Toque em cada campo do site: o id aparece logo embaixo. Maiúscula conta.','Os ids são nome e email. Para apertar um botão, click().'],
 fim:'Achar, escrever e clicar. Quase todo robô de navegador é feito desses três gestos.'},
{id:'laco',trilha:1,cor:'#FFD0BE',curto:'Linha por linha',titulo:'Uma linha, um cadastro',
 pedido:'Agora são cinco clientes na planilha. Faça o robô repetir o cadastro para cada linha.',
 oi:'O bloco que se repete fica 4 espaços para dentro. Falta a palavra que faz repetir.',
 site:'clientes',arquivos:{'clientes.xlsx':tabelaDe('Nome|E-mail',gente(5))},
 cod:`import pandas as pd
from selenium import webdriver
from selenium.webdriver.common.by import By

df = pd.read_excel("clientes.xlsx")
driver = webdriver.Chrome()
driver.get("https://cstech.dev.br/miau/clientes")

‹repete› i, linha in df.iterrows():
    driver.find_element(By.ID, "nome").send_keys(linha["‹c1›"])
    driver.find_element(By.ID, "email").send_keys(linha["‹c2›"])
    driver.find_element(By.ID, "salvar").click()

driver.quit()
print(len(df), "clientes cadastrados")`,
 lac:{repete:[['if','testa uma condição'],['for','repete para cada item'],['while','repete enquanto for verdade']],c1:[['nome',''],['Nome',''],['Cliente','']],c2:[['E-mail',''],['Email',''],['Nome','']]},
 certo:{repete:'for',c1:'Nome',c2:'E-mail'},
 metas:[
  ['Os 5 clientes no site',R=>siteCheio(R).length===5,R=>recusou(R)||(R.erro?'O robô parou antes do fim.':`Chegaram ${siteCheio(R).length} de 5 clientes.`)],
  ['Cada um com o próprio e-mail',R=>gente(5).every(([n,e])=>siteCheio(R).some(c=>c.nome===n&&c.email===e)),'Os e-mails não bateram com os nomes. Confira as colunas.']],
 dicas:['iterrows entrega a planilha linha por linha. A palavra que repete é a mesma de “para cada”, em inglês.','Use for. Dentro dos colchetes vai o título da coluna, igualzinho está na planilha.'],
 fim:'O for repete o bloco de dentro uma vez por linha. Com cinco ou quinhentos clientes, o script é o mesmo.',
 mais:()=>({arquivos:{'clientes.xlsx':tabelaDe('Nome|E-mail',gente(40))}})},
{id:'espera',trilha:1,cor:'#CDE7EF',curto:'Esperar',titulo:'O site que demora',
 pedido:'O site novo leva 2 segundos para salvar, e o robô se atropela no segundo cliente. Rode, veja onde ele para e conserte.',
 oi:'Este script já vem completo, mas com defeito. Rode primeiro, conserte depois.',
 site:'clientes-novo',arquivos:{'clientes.xlsx':tabelaDe('Nome|E-mail',gente(3))},
 cod:`import pandas as pd
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

df = pd.read_excel("clientes.xlsx")
driver = webdriver.Chrome()
espera = WebDriverWait(driver, ‹tempo›)
driver.get("https://cstech.dev.br/miau/clientes-novo")

for i, linha in df.iterrows():
    driver.find_element(By.ID, "nome").send_keys(linha["Nome"])
    driver.find_element(By.ID, "email").send_keys(linha["E-mail"])
    driver.find_element(By.ID, "salvar").click()
    espera.until(EC.‹cond›((By.ID, "salvar")))

driver.quit()`,
 lac:{tempo:[['1','espera no máximo 1 segundo'],['10','espera no máximo 10 segundos']],cond:[['presence_of_element_located','o botão existe na página'],['visibility_of_element_located','o botão está aparecendo'],['element_to_be_clickable','o botão está livre para clicar']]},
 inicial:{tempo:'1',cond:'presence_of_element_located'},certo:{tempo:'10',cond:'element_to_be_clickable'},
 metas:[
  ['O robô chega ao fim sem tropeçar',R=>!R.erro,'O robô parou no meio do caminho.'],
  ['Os 3 clientes no site',R=>siteCheio(R).length===3,R=>`Chegaram ${siteCheio(R).length} de 3 clientes.`]],
 dicas:['Enquanto salva, o site trava o botão. Ele existe e aparece, mas não dá para clicar.','Espere o botão ficar clicável, e dê mais tempo: o site leva 2 segundos.'],
 fim:'Esperar pela condição certa é melhor que time.sleep(5): o robô segue assim que o site libera.',
 mais:()=>({arquivos:{'clientes.xlsx':tabelaDe('Nome|E-mail',gente(40))}})},
{id:'consulta',trilha:1,cor:'#DDE8B4',curto:'Site para planilha',titulo:'Do site para a planilha',
 pedido:'Todo mundo quer saber do seu pedido. Consulte um por um no site e anote a resposta na planilha.',
 oi:'Última pasta! Um desses pedidos não existe no site. O robô precisa saber o que fazer quando não acha.',
 site:'pedidos',arquivos:{'pedidos.xlsx':folha('Pedido|Cliente','PED-301|Café Aurora\nPED-302|Flor de Lis\nPED-399|Pão da Vila\nPED-304|Ateliê Nuvem')},
 cod:`import pandas as pd
from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

df = pd.read_excel("pedidos.xlsx")
df["Situação"] = ""
driver = webdriver.Chrome()
espera = WebDriverWait(driver, 5)
driver.get("https://cstech.dev.br/miau/pedidos")

for i, linha in df.iterrows():
    campo = driver.find_element(By.ID, "numero")
    campo.‹limpa›()
    campo.send_keys(linha["Pedido"])
    driver.find_element(By.ID, "buscar").click()
    try:
        achou = espera.until(EC.visibility_of_element_located((By.ID, "situacao")))
        df.loc[i, "Situação"] = achou.‹pega›
    except ‹erro›:
        df.loc[i, "Situação"] = "Não encontrado"

driver.quit()
df.to_excel("pedidos-atualizados.xlsx", index=False)`,
 lac:{limpa:[['click','clica no campo'],['clear','apaga o que estava escrito'],['submit','envia o formulário']],pega:[['text','o texto que aparece na tela'],['tag_name','o tipo do elemento'],['id','o código interno do elemento']],erro:[['KeyError','coluna que não existe'],['NameError','variável que não existe'],['TimeoutException','a espera acabou sem resposta']]},
 certo:{limpa:'clear',pega:'text',erro:'TimeoutException'},
 metas:[
  ['Situação dos 3 pedidos que existem',R=>{const T=achaArq(R,'pedidos-atualizados.xlsx');return!!T&&T.rows.every(r=>{const s=PEDIDOS[r.v[0]];return!s||r.v[T.cols.indexOf('Situação')]===s})},R=>{const T=achaArq(R,'pedidos-atualizados.xlsx');if(!T)return R.erro?'O robô parou antes de salvar a planilha.':semArq(R,'pedidos-atualizados.xlsx');return R.site?.buscas.some(b=>b.length>8)?`O robô buscou “${R.site.buscas.find(b=>b.length>8)}”. Faltou apagar o número anterior.`:'O que veio não é a situação do pedido. Qual parte do elemento guarda o texto da tela?'}],
  ['PED-399 marcado como Não encontrado',R=>{const T=achaArq(R,'pedidos-atualizados.xlsx');return!!T&&T.rows.some(r=>r.v[0]==='PED-399'&&r.v[T.cols.indexOf('Situação')]==='Não encontrado')},'O pedido que não existe precisa ficar como Não encontrado.']],
 dicas:['O campo guarda o que foi digitado antes. O que faz ele ficar vazio de novo?','clear apaga, text lê o que está na tela, e TimeoutException é o erro de quando a espera acaba.'],
 fim:'Leu a planilha, usou o site, tratou o erro e salvou a resposta. Isso já é um robô de trabalho completo.',
 mais:()=>{const L=[...Array(30)].map((_,k)=>['PED-'+(401+k),LOJA[k%8]]),P={};L.forEach(([p],k)=>{if(k%7!==3)P[p]=['Entregue','Saiu para entrega','Em separação','Aguardando pagamento'][k%4]});return{arquivos:{'pedidos.xlsx':tabelaDe('Pedido|Cliente',L)},pedidos:P}}}
];

/* o que cada linha faz, em português */
const EXPLICA=[
 [/^import pandas/,'Chama o pandas, a biblioteca que mexe em planilhas. O pd é o apelido dela.'],
 [/^from selenium import webdriver/,'Chama o Selenium, que controla o navegador.'],
 [/import By$/,'O By diz como procurar as coisas na página: pelo id, pelo nome, pelo texto.'],
 [/expected_conditions as EC/,'O EC é a lista de condições que o robô sabe esperar.'],
 [/import WebDriverWait/,'O WebDriverWait é a paciência do robô: ele espera até algo acontecer.'],
 [/import (TimeoutException|NoSuchElementException)/,'Traz o nome do erro, para o script poder reagir a ele.'],
 [/^import time/,'Chama o time, que serve para pausar o robô.'],
 [/=\s*pd\.read_excel\("([^"]+)"/,x=>`Abre ${x[1]} e guarda a planilha na variável.`],
 [/\.drop_duplicates\(/,'Compara pela coluna escolhida e fica só com a primeira linha de cada valor.'],
 [/\.str\./,'Pega a coluna, arruma cada texto e guarda de volta no mesmo lugar.'],
 [/\[df\["[^"]+"\]\s*\S+\s*"/,'É o filtro: ficam só as linhas em que a comparação dá certo.'],
 [/\.groupby\(/,'Junta as linhas que têm o mesmo valor e faz a conta de cada grupo.'],
 [/\.merge\(/,'Traz as colunas da outra planilha quando a coluna em comum bate. É o PROCV.'],
 [/^df\["Situação"\] = ""/,'Cria uma coluna nova, vazia, para o robô preencher depois.'],
 [/^df\["[^"]+"\] = df\[.+\] \S+ df\[/,'Faz a conta em todas as linhas de uma vez e cria a coluna.'],
 [/webdriver\.Chrome\(\)/,'Abre uma janela do Chrome. O driver é o controle remoto dela.'],
 [/WebDriverWait\(driver, (\S+)\)/,x=>`Combina a paciência: no máximo ${x[1]==='____'?'tantos':x[1]} segundos por espera.`],
 [/driver\.get\(/,'Vai para o endereço do site e espera a página abrir.'],
 [/\.iterrows\(\)/,'Pega uma linha da planilha por vez. Dentro do bloco, ela se chama linha.'],
 [/=\s*driver\.find_element\(/,'Acha o campo pelo id e guarda na variável, para usar nas linhas de baixo.'],
 [/\.send_keys\(/,'Acha o campo e digita dentro dele.'],
 [/\.until\(EC/,'Para aqui até a condição acontecer, ou até a paciência acabar.'],
 [/By\.ID, "\w+"\)\.\S+$/,'Acha o botão pelo id e faz a ação.'],
 [/^\s*campo\./,'Prepara o campo antes de digitar o próximo número.'],
 [/^\s*try:/,'Tenta fazer o bloco de dentro. Se der erro, pula para o except.'],
 [/^\s*except/,'Só roda quando esse erro acontece. O robô anota e segue a vida.'],
 [/df\.loc\[i, "([^"]+)"\]/,x=>`Escreve na linha da vez, na coluna ${x[1]}.`],
 [/driver\.quit\(\)/,'Fecha a janela do navegador.'],
 [/\.to_excel\("([^"]+)"/,x=>`Salva o resultado em ${x[1]}. A planilha original não muda.`],
 [/^\s*print\(/,'Escreve no terminal, para você conferir.'],
 [/^\s*time\.sleep\(/,'Para o robô por alguns segundos.'],
 [/^\s*for /,'Repete o bloco de dentro para cada item.'],
 [/^\s*if /,'O bloco de dentro só roda se a condição for verdade.'],
 [/^\s*def /,'Cria um comando seu, para usar quantas vezes quiser.'],
 [/^\s*#/,'É um recado para quem lê. O Python ignora.'],
 [/^\s*[\p{L}_]\w* = /u,'Guarda o valor da direita na variável da esquerda.']
];
const explica=l=>{for(const[r,t]of EXPLICA){const x=r.exec(l);if(x)return typeof t==='function'?t(x):t}return''};

/* ---------- estado ---------- */
const S={aba:0,modo:'lac',lac:{},txt:{},feitas:[],rec:{},salvas:[]};
let livre=null,livre2=null,res=null,guia='antes',rodando=false,errado={},colando=false; // o montador, na planilha da pessoa
let cartas=[],carta='',metasOk=[],nDica=0,aberta=null,explicada=0,corrida=null,rodou=false,errou=false,importsAbertos=false; // as missões
const eLivre=()=>S.aba===M.length,m=()=>M[S.aba],rec=()=>S.rec.livre??=[],base=()=>livre?.T,outra=()=>livre2;
const guarda=()=>mem.set('miautomacao',S);
let tA=0;function avisa(t,acao,f){const a=$('#aviso');clearTimeout(tA);a.replaceChildren(E('span',{textContent:t}),...(acao?[E('button',{type:'button',textContent:acao,onclick(){a.classList.remove('on');f()}})]:[]));a.classList.add('on');tA=setTimeout(()=>a.classList.remove('on'),acao?7000:3200)}
const PATA='<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.5" rx="5.2" ry="4.4"/><circle cx="5.5" cy="10" r="2.2"/><circle cx="9.5" cy="6.5" r="2.2"/><circle cx="14.5" cy="6.5" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/></svg>';
const svg=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstChild},ico=d=>E('span',{className:'ic'},svg(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`));
const X_='M7 7l10 10M17 7L7 17',ic=d=>svg(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
const nLinhas=T=>`${T.rows.length} ${T.rows.length===1?'linha':'linhas'}`;

/* ---------- a Leia ---------- */
const bicho=svg('<svg class="gata" viewBox="-98 -176 196 206" role="img" aria-label="Leia em cima de um robô aspirador"><ellipse class="robo-s" cx="0" cy="24" rx="88" ry="6"/><g class="corpo" transform="translate(0 2)"></g><path class="robo-c" d="M-84 8Q-84 -8 -66 -8H66Q84 -8 84 8V14H-84Z"/><rect class="robo-b" x="-88" y="12" width="176" height="11" rx="5.5"/><circle class="led" cx="62" cy="2" r="4"/></svg>');
bicho.querySelector('.corpo').append($('#arte').cloneNode(true));bicho.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));$('#bicho').append(bicho);
function diz(t,humor,quieta){const f=$('#fala');f.setAttribute('aria-live',quieta?'off':'polite');f.textContent=t;bicho.classList.toggle('acordada',humor!=='dorme');if(humor==='feliz'){bicho.classList.remove('pulo');void bicho.getBoundingClientRect();bicho.classList.add('pulo')}}
let lado=false;function anda(v){const p=$('#palco');if(v===false){lado=false;p.classList.remove('anda','corre');return}p.classList.add('corre');p.style.setProperty('--ate',p.clientWidth-112+'px');lado=!lado;p.classList.toggle('anda',lado)}
function chovePatas(){if(calmo)return;const c=$('#patas');for(let i=0;i<14;i++){const s=svg(PATA);s.style.cssText=`left:${Math.random()*96}%;--g:${Math.random()*300-150}deg;animation-duration:${1.8+Math.random()*1.6}s;animation-delay:${Math.random()*.5}s`;s.addEventListener('animationend',()=>s.remove());c.append(s)}}
function carinho(){const l=$('#leia');l.classList.add('acordada');l.classList.remove('pulo');void l.getBoundingClientRect();l.classList.add('pulo');$('#legenda').textContent='Prrrrr.';clearTimeout(carinho.t);carinho.t=setTimeout(()=>{l.classList.remove('acordada','pulo');balanca()},2200)}
function balanca(){
 const n=S.feitas.length,falta=M.length-n;$('#cena').style.setProperty('--t',(-13+26*n/M.length).toFixed(2)+'deg');let k=0;
 [...$('#pilha').children].reverse().forEach(g=>{const foi=S.feitas.includes(g.dataset.id);g.classList.toggle('foi',foi);if(!foi)g.style.transform=`translateY(${200-17*++k}px)`});
 $('#legenda').textContent=falta===M.length?'Cada missão tira uma pasta da balança.':falta?`${falta===1?'Falta 1 pasta':`Faltam ${falta} pastas`} para a balança ficar leve.`:'Balança leve. A Leia aprovou.';
 const prox=M.findIndex(x=>!S.feitas.includes(x.id));$('#comecar').textContent=prox<0?'Rever as missões':n?`Continuar na missão ${prox+1}`:'Começar a missão 1'
}

/* ---------- as abas das missões ---------- */
const CORES=M.map(x=>x.cor);
function abas(){
 const bot=(x,i)=>{const f=S.feitas.includes(x.id);return E('button',{type:'button',className:'aba',style:'--c:'+x.cor,'aria-pressed':String(S.aba===i),'aria-label':`Missão ${i+1}, ${x.titulo}${f?', concluída':''}`,onclick:()=>vai(i)},f?svg(PATA):E('b',{textContent:i+1}),E('span',{textContent:x.curto.replace('-','\u00AD')}))};
 $('#abas').replaceChildren(...['Planilha com Python','Navegador com Selenium'].map((t,k)=>E('div',{className:'trilha'},E('h3',{textContent:t}),E('div',{className:'abas'},M.map((x,i)=>x.trilha===k&&bot(x,i))))),
  E('button',{type:'button',className:'aba larga',style:'--c:#FFF2C6','aria-pressed':String(eLivre()),onclick:()=>vai(M.length)},svg('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h9l5 5v13H5z"/></svg>'),E('span',{textContent:'Minha planilha'})))
}
function vai(i,rola){
 if(corrida)para();if(rodando)return;
 S.aba=i;res=null;guia='antes';metasOk=[];nDica=0;errado={};aberta=null;explicada=0;guarda();tudo();
 diz(eLivre()?(livre?'Monte os passos e rode. O arquivo original não muda.':'Agora é com a sua planilha. Escolha um arquivo ou cole direto do Excel.'):m().oi,'ola');
 if(rola)$('#bancada').scrollIntoView()
}
function pedido(){
 const c=$('#ped');
 if(!eLivre()){const x=m();c.replaceChildren(E('h3',{textContent:x.titulo}),E('p',{textContent:x.pedido}),E('ul',{className:'metas'},x.metas.map((t,i)=>E('li',{className:metasOk[i]?'ok':''},E('i',{},ic('M5 12.5l4.5 4.5L19 7.5')),E('span',{textContent:t[0]}),metasOk[i]&&E('span',{className:'sr',textContent:'feito'})))));return}
 const arq=(rot,cls,f)=>E('label',{className:cls},rot,E('input',{type:'file',className:'sr',accept:'.xlsx,.xlsm,.csv,.tsv,.txt',onchange:e=>{const a=e.target.files[0];if(a)f(a)}}));
 c.replaceChildren(...[E('h3',{textContent:livre?livre.nome:'O script da sua planilha'}),livre?E('p',{textContent:`${nLinhas(livre.T)} e ${livre.T.cols.length} colunas. Ela está aberta só no seu aparelho.`}):E('p',{textContent:'Escolha os passos e o site escreve o Python para você. A planilha abre só no seu aparelho: nada é enviado nem guardado.'}),
  E('div',{className:'linha'},arq(livre?'Trocar arquivo':'Escolher arquivo','btn'+(livre?'':' p'),carrega),E('button',{type:'button',className:'btn',textContent:'Colar do Excel',onclick(){colando=!colando;pedido();if(colando)$('#cola').focus()}}),!livre&&E('button',{type:'button',className:'liga',textContent:'Usar um exemplo',onclick(){poe({...EXEMPLO})}})),
  colando&&E('div',{},E('label',{htmlFor:'cola',textContent:'Copie as células no Excel, com os títulos, e cole aqui'}),E('textarea',{id:'cola',rows:4,oninput:e=>{const t=e.target.value;if(!t.includes('\n'))return;try{poe({nome:'Planilha colada',le:'pd.read_excel("planilha.xlsx")',T:tabela(separado(t,'\t'),true)})}catch(x){avisa(frase(x))}}})),
  S.salvas.length>0&&E('div',{},E('p',{style:'font-weight:700;margin-bottom:8px',textContent:'Receitas guardadas'}),E('div',{className:'blocos'},S.salvas.map((r,i)=>E('span',{className:'linha',style:'gap:0'},E('button',{type:'button',className:'bloco',textContent:r.nome,onclick(){S.rec.livre=structuredClone(r.passos);mudou(true);avisa(`Receita “${r.nome}” na mesa.`)}}),E('button',{type:'button',className:'mini','aria-label':`Apagar a receita ${r.nome}`,onclick(){S.salvas.splice(i,1);guarda();pedido();avisa('Receita apagada.','Desfazer',()=>{S.salvas.splice(i,0,r);guarda();pedido()})}},ic(X_))))))].filter(Boolean))
}

/* ---------- a folha: a planilha e as guias no pé dela ---------- */
const celula=(T,c,v)=>{const td=E('td');const t=mostra(T,c,v);if(vazio(v)){td.append(E('span',{className:'vaz',textContent:'vazio'}));return td}if(typeof v==='number')td.className='num';else{if(t.length>42)td.className='longo';let u=0;for(const g of t.matchAll(/^\s+|\s+$|(?<=\s)\s+/g)){td.append(t.slice(u,g.index),E('i',{className:'esp',title:'espaço sobrando',textContent:'·'.repeat(g[0].length)}));u=g.index+g[0].length}td.append(t.slice(u));return td}td.append(t);return td};
function planilha(T,antes){
 const c=$('#rola');
 if(!T){c.replaceChildren(E('p',{style:'padding:38px 22px;color:var(--soft)',textContent:'Sua planilha vai aparecer aqui.'}));$('#qtd').textContent='';return}
 if(T.grupos){c.replaceChildren(E('div',{className:'pastas'},T.grupos.slice(0,60).map((g,i)=>E('div',{className:'pt',style:'--c:'+CORES[i%CORES.length]},E('b',{textContent:g.nome,title:g.nome}),E('p',{textContent:nLinhas(g.T)})))));$('#qtd').textContent=`${T.grupos.length} pastas`;return}
 const velho=antes&&new Map(antes.rows.map(r=>[String(r.i),r])),lim=120;
 c.replaceChildren(E('table',{},E('thead',{},E('tr',{},E('th',{className:'nl',textContent:'#'}),T.cols.map(x=>E('th',{scope:'col',textContent:/^Unnamed: \d+$/.test(x)?'':x})))),E('tbody',{},T.rows.slice(0,lim).map((r,n)=>{const o=velho?.get(String(r.i));return E('tr',{'data-i':r.i},E('td',{className:'nl',textContent:n+1}),T.cols.map((x,k)=>{const td=celula(T,x,r.v[k]);if(velho&&(!o||o.v[antes.cols.indexOf(x)]!==r.v[k]))td.classList.add('mudou');return td}))}))));
 if(!T.rows.length)c.append(E('p',{style:'padding:14px 16px;color:var(--soft)',textContent:'Nenhuma linha.'}));
 $('#qtd').textContent=`${T.rows.length>lim?`mostrando ${lim} de `:''}${nLinhas(T)}`
}
function guias(){
 const L=eLivre()?[['antes','Planilha'],outra()&&['outra',outra().nome],res&&['depois','Resultado']].filter(Boolean):cartas.map(c=>[c.id,c.rot]),sel=eLivre()?guia:carta;
 $('#guias').replaceChildren(...L.map(([k,t])=>E('button',{type:'button','aria-pressed':String(sel===k),textContent:t,onclick(){if(corrida)return;if(eLivre()){guia=k;guias();vista()}else mostraCarta(k)}})))
}
const vista=()=>planilha(guia==='depois'?res:guia==='outra'?outra()?.T:base());
const poeCarta=(id,rot,T)=>{const c=cartas.find(x=>x.id===id);if(c)Object.assign(c,{rot,T});else cartas.push({id,rot,T})};
function mostraCarta(id,antes){carta=id;guias();planilha(cartas.find(x=>x.id===id)?.T,antes);const b=$('#guias [aria-pressed=true]');if(b)$('#guias').scrollLeft=b.offsetLeft-20}

/* ---------- a janela do Chrome de mentirinha ---------- */
const sombra=$('#tela').attachShadow({mode:'open'});sombra.append(E('style',{textContent:CSS_LOJA}),E('div',{className:'loja'}));
const caixa=sombra.lastChild;
const nav={
 enderecos:[SITE+'clientes',SITE+'pedidos'],url:'',titulo:'',t:0,fila:[],estado:null,pedidos:null,
 raiz:()=>caixa,agora:()=>nav.t,
 depois(f,ms){nav.fila.push({em:nav.t+ms,f})},
 avanca(ms){const fim=nav.t+ms;for(;;){nav.fila.sort((a,b)=>a.em-b.em);if(!nav.fila.length||nav.fila[0].em>fim)break;const x=nav.fila.shift();nav.t=x.em;x.f()}nav.t=fim},
 abre(){nav.fila=[];nav.url='data:,';nav.titulo='';nav.estado=null;caixa.replaceChildren()},
 vai(u){
  const g=/^https?:\/\/cstech\.dev\.br\/miau\/([\w-]+)\/?$/i.exec(u)?.[1]?.toLowerCase(),p=PAGINAS[g];if(!p)return false;
  nav.fila=[];nav.url=u;nav.titulo=p.titulo;
  nav.estado=montaLoja(caixa,{...p,pedidos:nav.pedidos||p.pedidos,depois:nav.depois});return true
 },
 fecha(){nav.fila=[]}
};
const rotulo=el=>el.tagName==='BUTTON'?el.textContent:el.labels?.[0]?.textContent||el.id||el.tagName.toLowerCase();
function espias(){
 const c=$('#espias');c.replaceChildren();if(eLivre()||!m().site||corrida||rodou&&!errou)return;
 const b=$('#dentro').getBoundingClientRect();
 for(const el of caixa.querySelectorAll('input,select,button')){
  const r=el.getBoundingClientRect();if(!r.width)continue;
  c.append(E('button',{type:'button',className:'espia',style:`left:${r.left-b.left-3}px;top:${r.top-b.top-3}px;width:${r.width+6}px;height:${r.height+6}px`,'aria-label':`Espiar ${el.tagName==='BUTTON'?'o botão':'o campo'} ${rotulo(el)}`,onclick(e){
   c.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));e.currentTarget.classList.add('on');
   $('#inspetor').replaceChildren(E('code',{textContent:`<${el.tagName.toLowerCase()} id="${el.id}"${el.name?` name="${el.name}"`:''} type="${el.type}">`}),E('span',{textContent:`O id ${el.tagName==='BUTTON'?'deste botão':'deste campo'} é ${el.id}.`}))}}))
 }
}
new ResizeObserver(()=>espias()).observe($('#dentro'));
function janela(){
 const s=!eLivre()&&m().site,j=$('#janela');j.hidden=!s;$('#inspetor').hidden=!s||!!corrida;if(!s)return;
 nav.pedidos=null;nav.t=0;nav.vai(SITE+s);j.classList.remove('fechada','indo');$('#endereco').textContent=nav.url;$('#faixa').hidden=true;$('#patinha').hidden=true;$('#jrola').scrollTop=0;
 convite();espias()
}
const convite=()=>$('#inspetor').replaceChildren(E('span',{textContent:'Espie o id: toque num campo ou no botão.'}));

/* ---------- o script: com lacunas ou digitado ---------- */
const escolhas=()=>S.lac[m().id]??={...m().inicial};
const comLacunas=(f)=>m().cod.replace(/‹(\w+)›/g,(t,g)=>f(g)??'____');
const fonte=()=>S.modo==='txt'?S.txt[m().id]??(S.txt[m().id]=comLacunas(g=>escolhas()[g])):comLacunas(g=>escolhas()[g]);
const COR=/(#.*)|((?:[rfbuRFBU]{1,2})?(?:"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?))|\b(False|None|True|and|as|break|continue|def|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with)\b|\b(\d[\d_]*(?:\.\d+)?)\b|([\p{L}_][\p{L}\p{N}_]*)(?=\()/gu;
function pinta(t){const L=[];let u=0;for(const x of t.matchAll(COR)){if(x.index>u)L.push([u,x.index,'']);L.push([x.index,x.index+x[0].length,x[1]?'co':x[2]?'st':x[3]?'kw':x[4]?'nu':'fn']);u=x.index+x[0].length}if(u<t.length)L.push([u,t.length,'']);return L}
const peca=(t,c)=>c?E('span',{className:c,textContent:t}):t;
const DOBRA=/(?<=[)\]])(?=\.)|(?<=\/)(?=\w)|(?<=[([])(?=["\w])/g; // onde a linha pode dobrar no celular
const pecas=(t,a,b,c,D)=>{const L=[];let p=a;for(const d of D)if(d>=p&&d<b){if(d>p)L.push(t.slice(p,d));L.push(E('wbr'));p=d}L.push(t.slice(p,b));return c?[E('span',{className:c},L)]:L};
const p0=(a,rec)=>Math.max(a,rec);
function linhas(){ // o script com as lacunas que se tocam
 const x=m(),ch=escolhas(),ol=$('#linhas'),C=x.cod.split('\n'),im=C.findIndex(l=>!/^(import|from) /.test(l));
 const dobra=im>2&&!importsAbertos&&innerWidth<700; // no celular, os imports ficam dobrados até alguém tocar
 ol.replaceChildren(...C.map((l,i)=>{
  if(dobra&&i<im)return i?'':E('li',{'data-l':1,'data-ate':im,style:'--r:0',onclick(){importsAbertos=true;linhas()}},E('button',{type:'button',className:'ln',textContent:'1','aria-label':`Abrir as ${im} linhas de import`}),E('code',{},peca('import','kw'),' ...',peca(`  # ${im} linhas, toque para abrir`,'co')));
  const n=i+1,B=[];let t='',u=0;
  for(const g of l.matchAll(/‹(\w+)›/g)){t+=l.slice(u,g.index);const v=ch[g[1]]??'____';B.push({a:t.length,b:t.length+v.length,g:g[1]});t+=v;u=g.index+g[0].length}
  t+=l.slice(u);const rec=/^ */.exec(t)[0].length,F=[],D=[...t.matchAll(DOBRA)].map(x=>x.index);
  for(const h of B)if(t[h.a-1]==='"'&&t[h.b]==='"'){h.a--;h.b++;h.asp=true}
  for(const[a,b,c]of pinta(t)){let p=p0(a,rec);for(const h of B){if(h.a>=b||h.b<=p)continue;if(h.a>p)F.push(...pecas(t,p,h.a,c,D));if(!h.feito){h.feito=true;const v=ch[h.g],cita=h.asp&&peca('"','st');F.push(E('span',{className:h.asp&&'junto'},cita,E('button',{type:'button',className:'lac'+(v?' cheia':''),'data-g':h.g,'aria-expanded':String(aberta===h.g),'aria-label':v?`Lacuna com ${v}, trocar`:`Lacuna vazia da linha ${n}, escolher`,onclick(e){e.stopPropagation();aberta=aberta===h.g?null:h.g;explicada=0;linhas();$(`#linhas [data-g="${h.g}"]`)?.focus({preventScroll:true})}},(v||'escolha').split(/(?<=_)/).flatMap((s,k)=>k?[E('wbr'),s]:[s])),cita&&cita.cloneNode(true)))}p=Math.max(p,h.b)}if(p<b)F.push(...pecas(t,p,b,c,D))}
  const o=B.find(h=>h.g===aberta),li=E('li',{'data-l':n,style:`--r:${rec}`,onclick(e){if(!t.trim()||e.target.closest('.ops,.lac'))return;explicada=explicada===n?0:n;aberta=null;const k=e.target.closest('.ln');linhas();if(k)$(`#linhas li[data-l="${n}"] .ln`)?.focus({preventScroll:true})}},t.trim()?E('button',{type:'button',className:'ln',textContent:n,'aria-label':`Explicar a linha ${n}`,'aria-expanded':String(explicada===n)}):E('span',{className:'ln',textContent:n}),E('code',{},F));
  if(o){const curtas=x.lac[o.g].every(p=>!p[1]);li.append(E('div',{className:'ops'+(curtas?' curtas':''),role:'group','aria-label':'Opções da lacuna'},x.lac[o.g].map(([v,d])=>E('button',{type:'button',className:'op','aria-pressed':String(ch[o.g]===v),onclick(){ch[o.g]=v;const L=Object.keys(x.lac);aberta=L.find(k=>!ch[k])??null;mexeu();linhas();const f=aberta?$(`#linhas [data-g="${aberta}"]`):$('#rodar');f?.focus({preventScroll:true})}},E('code',{textContent:v}),d&&E('span',{textContent:d})))))}
  if(explicada===n){const d=explica(t.trimEnd());li.append(E('p',{className:'exp',textContent:d||'Esta linha faz parte do bloco acima.'}))}
  return li}))
}
function fundo(){$('#fundo').replaceChildren(...$('#texto').value.split('\n').map((l,i)=>E('div',{className:'l','data-l':i+1},l?pinta(l).map(([a,b,c])=>peca(l.slice(a,b),c)):'\u200b')))}
function editor(){
 const t=S.modo==='txt';$('#modoLac').setAttribute('aria-pressed',String(!t));$('#modoTxt').setAttribute('aria-pressed',String(t));
 $('#linhas').hidden=t;$('#digita').hidden=$('#teclas').hidden=!t;$('#edDica').textContent=t?'Digite à vontade: Enter mantém o recuo do bloco.':'Toque numa linha para saber o que ela faz.';
 if(t){const a=$('#texto');if(a.value!==fonte())a.value=fonte();fundo()}else linhas()
}
function mexeu(){guarda();if(rodou){rodou=false;palco()}}
function palco(){ // deixa a cena como no começo da missão
 metasOk=[];cartas=Object.entries(m().arquivos).map(([n,T])=>({id:'arq:'+n,rot:n,T}));
 $('#folha').hidden=!cartas.length;if(cartas.length)mostraCarta(cartas[0].id);else guias();
 $('#fim').hidden=$('#term').hidden=true;$('#saida').textContent='';$('#erro').textContent='';$('#irErro').hidden=true;$('#agora').hidden=true;acende(0);janela();pedido()
}
function acende(l,cls='on'){document.querySelectorAll('#linhas li,#fundo .l').forEach(x=>{const a=+x.dataset.l;x.classList.remove('on','ruim');if(l>=a&&l<=(+x.dataset.ate||a))x.classList.add(cls)})}

/* ---------- rodar o script, linha por linha ---------- */
const FIM=Symbol('fim');
const pausa=(ms,c)=>{if(c.morta)throw FIM;if(c.jeito==='instante'||calmo)return(c.n=(c.n||0)+1)%50?null:espera(0);return Promise.race([espera(c.jeito==='turbo'?Math.min(16,ms*.05):ms*(c.voltas>3?.5:c.voltas>1?.72:1)),c.pulou])}; // nas repetições ele vai mais depressa
function para(){if(!corrida)return;corrida.morta=true;corrida.pula();corrida.segue?.();corrida=null;anda(false)}
const conta=t=>{if(!corrida||corrida.jeito!=='passo')diz(t,'ola',true)};
async function passeia(c){if(c.jeito!=='normal'&&c.jeito!=='passo'||calmo){await pausa(300,c);return}anda();await pausa(620,c);anda(false);await pausa(120,c)}
async function patinha(el,c){
 if(c.jeito==='instante')return;const b=$('#dentro').getBoundingClientRect(),r=el.getBoundingClientRect(),p=$('#patinha'),y=r.top-b.top,j=$('#jrola');
 p.hidden=false;p.style.transitionDuration=c.voltas>3?'.17s':c.voltas>1?'.23s':'';p.style.translate=`${r.left-b.left+Math.min(r.width*.62,r.width-16)}px ${y+r.height*.5}px`;if(y<j.scrollTop||y+r.height>j.scrollTop+j.clientHeight-20)j.scrollTo({top:Math.max(0,y-40),behavior:calmo||c.jeito==='turbo'?'auto':'smooth'});
 await pausa(330,c)
}
const naVez=c=>{const R=$('#rola');R.querySelectorAll('.vez').forEach(x=>x.classList.remove('vez'));if(c.nova){c.nova=false;R.querySelectorAll('.mudou').forEach(x=>x.classList.remove('mudou'))}if(c.vez==null)return;const tr=R.querySelector(`tr[data-i="${CSS.escape(String(c.vez))}"]`);if(tr){tr.classList.add('vez');const a=tr.offsetTop-34;if(a<R.scrollTop||a+80>R.scrollTop+R.clientHeight)R.scrollTop=a-30}};
async function cena(e,c){
 const rapido=c.jeito==='instante';
 switch(e.e){
  case'linha':{
   c.linha=e.l;if(rapido)return pausa(0,c);acende(e.l);const l=c.L[e.l-1]||'';$('#agoraL').replaceChildren(E('b',{textContent:e.l+' '}),...pinta(l.trim()).map(([a,b,k])=>peca(l.trim().slice(a,b),k)));
   if(c.jeito==='passo'){diz((e.pegou?`Aconteceu um ${e.pegou}, e este except segura. `:'')+(explica(l)||'Continua o que veio antes.'),'ola');await new Promise(r=>c.segue=r);c.segue=null;if(c.morta)throw FIM;return}
   return pausa(/^\s*(import|from)\b/.test(l)?130:260,c)
  }
  case'le':poeCarta('arq:'+e.nome,e.nome,e.T);c.leu=true;if(rapido)return;mostraCarta('arq:'+e.nome);conta(`Abri ${e.nome}: ${nLinhas(e.T)}.`);return passeia(c);
  case'nome':if(!e.folha)return;
  case'quadro':{
   const N=Py.paraFolha(e.q||e.v),velha=c.mem;c.mem=N;c.memNome=`${e.nome} na memória`;
   if(c.leu&&e.e==='nome'){c.leu=false;c.quieta=true;return}
   if(rapido){c.quieta=false;return}
   const saem=velha?velha.rows.filter(r=>!N.rows.some(x=>String(x.i)===String(r.i))):[];
   if(saem.length&&c.jeito!=='turbo'&&!calmo){const R=$('#rola');for(const r of saem)R.querySelector(`tr[data-i="${CSS.escape(String(r.i))}"]`)?.classList.add('sai');await pausa(600,c)}
   poeCarta('mem',c.memNome,N);mostraCarta('mem',velha);naVez(c);c.quieta=false;return c.vez==null?passeia(c):pausa(420,c)
  }
  case'vez':c.vez=e.i;c.nova=true;c.voltas=(c.voltas||0)+1;if(rapido)return;naVez(c);return pausa(160,c);
  case'salva':poeCarta('sai:'+e.nome,e.nome,e.T);c.vez=null;c.salvou='sai:'+e.nome;if(rapido)return;mostraCarta('sai:'+e.nome);conta(`Salvei ${e.nome}.`);return passeia(c);
  case'print':$('#saida').textContent+=e.t;$('#term').hidden=false;return pausa(200,c);
  case'abre':$('#endereco').textContent='Nova guia';$('#faixa').hidden=false;$('#faixa').textContent='O Chrome está sendo controlado por um script.';conta('Abri uma janela do Chrome.');return pausa(500,c);
  case'pagina':$('#endereco').textContent=e.url;$('#janela').classList.add('indo');conta('Indo para o site...');return pausa(420,c);
  case'abriu':$('#janela').classList.remove('indo');return pausa(260,c);
  case'vai':return patinha(e.el,c);
  case'digita':{
   conta(e.ate?`Digitando ${e.ate.slice(e.ate.startsWith(e.de)?e.de.length:0)}`:'Limpando o campo.');await patinha(e.el,c);
   if(c.jeito==='normal'||c.jeito==='passo'){if(!calmo){const i=e.ate.startsWith(e.de)?e.de.length:0;for(let k=i;k<=e.ate.length&&c.jeito!=='instante';k++){e.el.value=e.ate.slice(0,k);await pausa(Math.min(30,430/(e.ate.length-i+1)),c)}}}
   return pausa(120,c)
  }
  case'clica':conta(`Cliquei em ${rotulo(e.el)}.`);await patinha(e.el,c);if(rapido)return;e.el.classList.add('aperta');await pausa(170,c);e.el.classList.remove('aperta');return;
  case'tempo':c.esperou=(c.linhaT===c.linha?c.esperou:0)+e.ms;c.linhaT=c.linha;if(!rapido)conta(`Esperando... ${(c.esperou/1000).toLocaleString('pt-BR',{minimumFractionDigits:1})} s`);return pausa(e.ms*.7,c);
  case'fecha':$('#janela').classList.add('fechada');$('#faixa').textContent='Janela fechada pelo driver.quit().';$('#patinha').hidden=true;conta('Fechei a janela.');return pausa(420,c)
 }
}
async function rodarScript(jeito,extra){
 if(corrida)return;const x=m();
 if(S.modo==='lac'){const g=Object.keys(x.lac).find(k=>!escolhas()[k]);if(g){aberta=g;explicada=0;linhas();const b=$(`#linhas [data-g="${g}"]`),l=b.closest('li').dataset.l;diz(`Falta completar a lacuna da linha ${l}.`,'ola');avisa(`Falta completar a lacuna da linha ${l}.`);b.scrollIntoView({block:'center'});b.focus({preventScroll:true});return}}
 aberta=null;explicada=0;if(S.modo==='lac')linhas();if(!$('#aviso button'))$('#aviso').classList.remove('on');
 rodou=errou=false;palco();rodou=true;const f=fonte(),arquivos=structuredClone({...x.arquivos,...extra?.arquivos});nav.pedidos=extra?.pedidos||null;
 for(const[n,T]of Object.entries(extra?.arquivos||{}))if(cartas.some(c=>c.id==='arq:'+n))poeCarta('arq:'+n,n,T);
 let pula;const c=corrida={jeito,L:f.split('\n'),pulou:new Promise(r=>pula=r),vez:null};c.pula=()=>{c.jeito='instante';pula();c.segue?.()};
 $('#inspetor').hidden=true;espias();botoes();$('#agora').hidden=false;$('#agoraL').textContent='';
 const p=$('#pla').getBoundingClientRect();if(p.top<0||p.top>innerHeight*.35)$('#pla').scrollIntoView({block:'start',behavior:calmo?'auto':'smooth'});
 if(jeito==='passo')$('#proxima').focus({preventScroll:true});
 const mq=new Py.Maquina({arquivos,nav:x.site?nav:null});let erro=null;
 try{const g=mq.roda(f);for(let r=g.next();!r.done;r=g.next())await cena(r.value,c)}
 catch(e){if(e===FIM||c.morta)return;if(!(e instanceof Py.Erro)){corrida=null;botoes();throw e}erro=e}
 if(c.morta)return;
 corrida=null;anda(false);$('#agora').hidden=true;acende(0);botoes();c.vez=null;$('#janela').classList.remove('indo');$('#patinha').hidden=true;
 if(c.mem&&!c.quieta&&!c.salvou){poeCarta('mem',c.memNome,c.mem);mostraCarta('mem')}else{if(c.salvou)cartas=cartas.filter(k=>k.id!=='mem');if(c.salvou)mostraCarta(c.salvou);else guias()}
 const R={arquivos:mq.salvos,site:nav.estado,erro,saida:mq.saida.join(''),campos:{nome:caixa.querySelector('#nome')?.value,email:caixa.querySelector('#email')?.value}};
 if(!x.site)R.site=null;
 if(erro)return falhou(erro,R,c);
 if(extra)return deuConta(R,extra);
 avalia(R)
}
const CAMINHO=t=>Py.DO_SELENIUM.has(t)?`selenium.common.exceptions.${t}: Message`:({MaxRetryError:'urllib3.exceptions.MaxRetryError',MergeError:'pandas.errors.MergeError'}[t]||t);
function falhou(e,R,c){
 errou=true;if(m().site){convite();$('#inspetor').hidden=false;espias()}
 metasOk=m().metas.map(([,f])=>{try{return!!f(R)}catch{return false}});pedido();acende(e.linha,'ruim');
 const l=(c.L[e.linha-1]||'').trim(),sint=/^(Syntax|Indentation)Error$/.test(e.tipo);
 if(e.tipo!=='Treino'){$('#term').hidden=false;$('#erro').textContent=`${sint?'':'Traceback (most recent call last):\n'}  File "robo.py", line ${e.linha}${sint?'':', in <module>'}\n    ${l}\n${CAMINHO(e.tipo)}: ${e.msg}`}else if(e.causa)console.error(e.causa);
 $('#term').hidden=false;$('#irErro').hidden=false;$('#irErro').textContent=`Ir para a linha ${e.linha}`;$('#irErro').onclick=()=>{const b=$(S.modo==='txt'?`#fundo .l[data-l="${e.linha}"]`:`#linhas li[data-l="${e.linha}"]`);b?.scrollIntoView({block:'center'});if(S.modo==='txt'){const a=$('#texto'),i=c.L.slice(0,e.linha).join('\n').length;a.focus({preventScroll:true});a.setSelectionRange(i,i)}else(b?.querySelector('.lac')||b?.querySelector('.ln'))?.focus({preventScroll:true})};
 diz(`Parei na linha ${e.linha}. ${/_{3,}/.test(l)?'Ainda tem uma lacuna aqui: troque os ____ pelo código.':e.dica||'Leia a última linha do erro: ela diz o que aconteceu.'}`,'ola')
}
function avalia(R){
 const x=m();metasOk=x.metas.map(([,f])=>{try{return!!f(R)}catch{return false}});pedido();
 const k=metasOk.indexOf(false);
 if(k>=0){const d=x.metas[k][2];let t;try{t=typeof d==='function'?d(R):d}catch{t='Ainda não chegou lá. Confira a lista do bilhete.'}diz(t,'ola');return}
 const nova=!S.feitas.includes(x.id);if(nova){S.feitas.push(x.id);guarda();abas();balanca();chovePatas()}
 diz(S.feitas.length===M.length&&nova?'As oito pastas saíram da balança! Você já sabe fazer um robô inteiro.':x.site?'Isso! O robô fez tudo sozinho.':'Isso! A planilha ficou do jeito que pediram.','feliz');
 const prox=M.findIndex((y,i)=>i>S.aba&&!S.feitas.includes(y.id)),alvo=prox>=0?prox:M.findIndex(y=>!S.feitas.includes(y.id)),f=$('#fim');f.hidden=false;
 f.replaceChildren(E('p',{textContent:x.fim}),E('div',{className:'linha'},
  E('button',{type:'button',className:'btn p',textContent:alvo<0?'Montar o script da minha planilha':`Ir para a missão ${alvo+1}`,onclick:()=>vai(alvo<0?M.length:alvo,true)}),
  x.mais&&E('button',{type:'button',className:'btn',textContent:x.site?`Chegaram mais ${x.id==='consulta'?'30 pedidos':'40 clientes'}`:'Chegou uma planilha maior',onclick:()=>rodarScript(x.site?'turbo':'instante',x.mais())}),
  E('button',{type:'button',className:'btn','data-baixa':'',textContent:'Levar este robô (.zip)',onclick:()=>baixar(`robo-missao-${S.aba+1}.zip`,kit(x,fonte()))}),E('button',{type:'button',className:'liga',textContent:'Copiar o script',onclick:()=>copiar(fonte(),'Script copiado.')})));
 podeBaixar()
}
function deuConta(R,extra){
 const x=m(),n=Object.values(extra.arquivos)[0].rows.length,k=x.id==='consulta'?`${n} pedidos consultados`:x.site?`${siteCheio(R).length} clientes cadastrados`:`Chegaram ${n} linhas e o mesmo script resolveu`;
 metasOk=x.metas.map(()=>true);pedido();$('#fim').hidden=false;$('#fim').scrollIntoView({block:'nearest'});diz(x.site?`${k}, sem mudar uma letra do script.`:`${k}, sem mudar uma letra.`,'feliz')
}

/* ---------- o kit: o mesmo robô, para rodar no computador ---------- */
function scriptDoKit(x,txt){
 const n=M.indexOf(x)+1,libs=x.site?(/pandas/.test(txt)?'pandas openpyxl selenium':'selenium'):'pandas openpyxl';let f=txt.trimEnd()+'\n';
 if(x.site){ // uma pausa antes de fechar, para dar tempo de olhar a janela
  const p='input("Olhe a janela do Chrome e aperte Enter para fechar. ")',v=/^(\w+) *= *webdriver\.\w+\(/m.exec(f)?.[1];
  if(/^[ \t]*\w+\.quit\(\)/m.test(f))f=f.replace(/^([ \t]*)(\w+\.quit\(\))/m,`$1${p}\n$1$2`);else if(v)f+=`\n${p}\n${v}.quit()\n`
 }
 return`# Miautomação, missão ${n}: ${x.titulo}\n# Antes, uma vez só: python -m pip install ${libs}\n# Para rodar, dentro desta pasta: python robo.py\n\n${f}`
}
function kit(x,txt){
 const A=Object.entries(x.arquivos).map(([n,T])=>[n,xlsx(T)]);
 const leia=`MIAUTOMAÇÃO: ${x.titulo}\r\n${SITE}\r\n\r\n1. Instale o Python em python.org. No Windows, ele vem pelo Python install manager.\r\n   Para conferir, abra o terminal e digite python (no Mac, python3).\r\n2. Extraia este .zip e abra o terminal dentro da pasta.\r\n3. Instale as bibliotecas: python -m pip install pandas openpyxl${x.site?' selenium':''}\r\n4. Rode: python robo.py\r\n\r\n${x.site?'O Selenium usa o Chrome que você já tem e abre o site de treino, que está na internet.\r\nNo seu trabalho, troque o endereço do driver.get pelo do seu site.\r\n':''}${A.length?'A planilha original não muda. O resultado sai num arquivo novo.\r\n':''}\r\nDesenvolvido por Giovanna Pellegrini Penteado Braga\r\n`;
 return zip([['robo.py',scriptDoKit(x,txt)],...A,['LEIA-ME.txt','\uFEFF'+leia]])
}
function podeBaixar(){const s=!emClaude||!!dl;$('#levarT').textContent=s?'Terminou uma missão? Baixe o kit dela, com o script e a planilha. O site de treino está na internet: é o mesmo robô, agora no seu Chrome de verdade.':'Copie o script de qualquer missão e rode no seu computador, com a sua planilha.';document.querySelectorAll('[data-baixa]').forEach(b=>b.hidden=!s);document.querySelectorAll('[data-copia]').forEach(b=>b.classList.toggle('p',!s))}

/* ---------- o montador: blocos que escrevem o script da planilha da pessoa ---------- */
async function carrega(f){try{poe(await abreArquivo(f))}catch(e){avisa(typeof e==='string'?e:'Não consegui ler esse arquivo. Tente salvar de novo como .xlsx.')}}
function poe(x){livre=x;colando=false;res=null;guia='antes';errado={};tudo();diz(`Abri ${nLinhas(x.T)}. Escolha o primeiro passo.`,'feliz')}
function receita(){
 const ps=rec(),T0=base(),ol=$('#passos');
 if(!T0){ol.replaceChildren(E('li',{className:'vazia',textContent:'Abra uma planilha para começar.'}));$('#blocos').replaceChildren();$('#addT').hidden=true;return}
 $('#addT').hidden=false;let T=T0;const est=[];ps.forEach((p,i)=>{est[i]=T;try{T=aplica(p,T,outra())}catch{}});
 ol.replaceChildren(...(ps.length?ps.map((p,i)=>{const X=est[i],bl=B[p.t],f=k=>`${i}:${k}`;
  const c={sel:(o,k,ops,rot,d)=>{const L=ops.map(a=>Array.isArray(a)?a:[a,a]),s=E('select',{'aria-label':rot,'data-f':f(k),onchange(){o[k]=s.value;d?.();mudou(true)}},L.map(([v,t])=>E('option',{value:v,textContent:t})));if(!L.some(([v])=>v===o[k]))s.prepend(E('option',{value:o[k]??'',textContent:o[k]?`${o[k]} (sumiu)`:'escolha'}));if(!o[k]||!L.some(([v])=>v===o[k]))s.classList.add('falta');s.value=o[k]??'';return s},
   col:(o,k,t,d,rot='Coluna')=>{const L=t?X.cols.filter(x=>tipo(X,x)===t):X.cols;return c.sel(o,k,L,rot,d)},
   txt:(o,k,rot,at)=>{const n=E('input',{value:o[k]??'','aria-label':rot,'data-f':f(k),autocomplete:'off',oninput(){o[k]=n.value;mudou(false)},onchange(){mudou(true)},...at});return n},
   data:(o,k,rot)=>{const n=E('input',{type:'date','aria-label':rot,'data-f':f(k),value:o[k]?o[k].split('/').reverse().join('-'):'',onchange(){o[k]=n.value?n.value.split('-').reverse().join('/'):'';mudou(true)}});return n},
   area:(o,k,cols)=>{const n=E('textarea',{rows:3,value:o[k],'aria-label':'Texto da mensagem','data-f':f(k),oninput(){o[k]=n.value;mudou(false)}});return E('div',{style:'width:100%;display:grid;gap:8px'},n,E('div',{className:'blocos'},cols.map(x=>E('button',{type:'button',className:'bloco pq',textContent:x,'aria-label':`Encaixar ${x} no texto`,onclick(){const a=n.selectionStart??n.value.length;n.setRangeText(`{${x}}`,a,n.selectionEnd??a,'end');o[k]=n.value;mudou(false);n.focus()}}))))},
   outra:()=>E('label',{className:'btn'},livre2?'Trocar a outra':'Escolher a outra planilha',E('input',{type:'file',className:'sr',accept:'.xlsx,.xlsm,.csv,.tsv,.txt',async onchange(e){try{livre2=await abreArquivo(e.target.files[0]);const L=X.cols.filter(z=>livre2.T.cols.includes(z));if(!L.length)avisa('As duas planilhas precisam ter uma coluna com o mesmo título.');if(L.length===1)p.col=L[0];mudou(true)}catch(z){avisa(frase(z))}}}))};
  const seta=(d,rot,j)=>E('button',{type:'button',className:'mini','aria-label':`${rot} o passo ${i+1}`,disabled:j<0||j>=ps.length,onclick(){[ps[i],ps[j]]=[ps[j],ps[i]];mudou(true)}},ic(d));
  return E('li',{className:'passo'+(errado[i]?' erro':'')},E('h4',{},ico(bl.ic),`${i+1}. ${bl.nome}`),E('div',{},ps.length>1&&seta('M6 14l6-6 6 6','Subir',i-1),ps.length>1&&seta('M6 10l6 6 6-6','Descer',i+1),E('button',{type:'button',className:'mini','aria-label':`Tirar o passo ${i+1}`,onclick(){const[x]=ps.splice(i,1);mudou(true);avisa('Passo removido.','Desfazer',()=>{ps.splice(i,0,x);mudou(true)})}},ic(X_))),E('div',{className:'fz'},bl.fz(p,X,c,outra())),errado[i]&&E('p',{className:'erro-t',textContent:errado[i][0].toUpperCase()+errado[i].slice(1)}))}):[E('li',{className:'vazia',textContent:'Vazio por enquanto. Toque num bloco para colocar o primeiro passo.'})]));
 $('#blocos').replaceChildren(...Object.keys(B).map(t=>E('button',{type:'button',className:'bloco',onclick(){ps.push({t,...B[t].novo(T,outra())});mudou(true);const s=$('#passos').lastElementChild;s.querySelector('select,input,textarea')?.focus({preventScroll:true});if(s.getBoundingClientRect().bottom>innerHeight)s.scrollIntoView({block:'nearest'})}},ico(B[t].ic),B[t].nome)))
}
function codigo(){const T=base(),pre=$('#py');$('#cod').hidden=!T;if(!T)return;const t=python(rec(),T,outra(),{le:'df = '+livre.le});pre.dataset.t=t;pre.replaceChildren(...t.split('\n').flatMap(l=>[...pinta(l).map(([a,b,c])=>peca(l.slice(a,b),c)),'\n']))}
function mudou(redesenha){res=null;errado={};if(guia==='depois')guia='antes';$('#fim').hidden=true;guarda();const f=document.activeElement?.dataset?.f;if(redesenha){receita();if(f)$(`[data-f="${f}"]`)?.focus({preventScroll:true});vista()}codigo();guias()}
async function rodarBlocos(){
 if(rodando||!base())return;const ps=rec();if(!ps.length){diz('Ainda não tem nenhum passo. Toque num bloco para colocar o primeiro.','ola');return}
 rodando=true;$('#rodarB').disabled=true;$('#fim').hidden=true;errado={};res=null;guia='antes';guias();let T=base();planilha(T);
 const p=$('#palco').getBoundingClientRect();if(p.top<0||p.top>innerHeight*.55)$('#palco').scrollIntoView({block:'start',behavior:calmo?'auto':'smooth'});
 const L=[...$('#passos').children];
 try{
  for(let i=0;i<ps.length;i++){
   L.forEach((x,k)=>x.classList.toggle('on',k===i));if(!calmo){anda();await espera(180)}
   let N;try{N=aplica(ps[i],T,outra())}catch(e){errado[i]=frase(e);anda(false);receita();diz(`O passo ${i+1} parou: ${errado[i]}`,'ola');return}
   if(!calmo&&!N.grupos){const fica=new Set(N.rows.map(r=>String(r.i)));let sai=0;$('#rola').querySelectorAll('tr[data-i]').forEach(tr=>{if(!fica.has(tr.dataset.i)){tr.classList.add('sai');sai++}});await espera(sai?650:200)}
   planilha(N,T);T=N;if(!calmo)await espera(620)
  }
  anda(false);res=T;guia='depois';guias();fimLivre()
 }finally{rodando=false;$('#rodarB').disabled=false;L.forEach(x=>x.classList.remove('on'))}
}
function fimLivre(){
 const T=res,f=$('#fim'),nome=livre.nome.replace(/\.[^.]+$/,'');diz(T.grupos?`Pronto: ${T.grupos.length} pastas.`:`Pronto: ${nLinhas(base())} viraram ${T.rows.length}.`,'feliz');f.hidden=false;
 const campo=E('input',{id:'nomeRec','aria-label':'Nome da receita',placeholder:'Nome da receita',maxLength:40});
 f.replaceChildren(E('div',{className:'linha'},T.grupos?E('button',{type:'button',className:'btn p','data-baixa':'',textContent:'Baixar as pastas (.zip)',onclick:()=>{const v={};baixar(`${nome}-pastas.zip`,zip(T.grupos.map(g=>{let n=g.nome.replace(/[\\/:*?"<>|]/g,'-').trim()||'Sem nome';v[n]=(v[n]||0)+1;if(v[n]>1)n+=` (${v[n]})`;return[n+'.xlsx',xlsx(g.T)]})))}}):[E('button',{type:'button',className:'btn p','data-baixa':'',textContent:'Baixar .xlsx',onclick:()=>baixar(`${nome}-pronta.xlsx`,xlsx(T))}),E('button',{type:'button',className:'btn','data-copia':'',textContent:'Copiar para o Excel',onclick:()=>copiar(paraColar(T),'Copiado. Agora é só colar no Excel.')})],E('button',{type:'button',className:'btn',textContent:'Copiar o script',onclick:()=>copiar($('#py').dataset.t,'Script copiado.')})),
  E('p',{textContent:'Vai repetir isso no mês que vem? Guarde a receita: só os passos ficam salvos, a planilha não.'}),E('form',{className:'linha',onsubmit(e){e.preventDefault();const n=campo.value.trim();if(!n){campo.focus();return}const x={nome:n,passos:structuredClone(rec())},k=S.salvas.findIndex(r=>r.nome===n);k<0?S.salvas.push(x):S.salvas[k]=x;guarda();pedido();campo.value='';avisa(`Receita “${n}” guardada neste navegador.`)}},campo,E('button',{className:'btn',textContent:'Guardar receita'})));
 podeBaixar()
}

/* ---------- juntar tudo ---------- */
function botoes(){const c=!!corrida,p=corrida?.jeito==='passo';for(const i of['#rodar','#passo','#dica','#solucao','#recomeca','#modoLac','#modoTxt'])$(i).disabled=c;$('#texto').readOnly=c;$('#proxima').hidden=$('#resto').hidden=!p;$('#pular').hidden=p}
function tudo(){
 const l=eLivre();abas();$('#oficina').hidden=l;$('#montador').hidden=!l;$('#folha').hidden=false;$('#rodarB').disabled=!base();
 $('#tituloB').textContent=l?'Agora é a sua vez':'Escolha uma missão';rodou=false;$('#dicaT').hidden=$('#fim').hidden=$('#term').hidden=$('#agora').hidden=true;
 if(l){pedido();receita();codigo();guias();vista();janela()}else{editor();palco();botoes()}
}
$('#gotas').append(...[...Array(20)].map((_,i)=>{const l=document.createElementNS('http://www.w3.org/2000/svg','line'),x=130+((i*83)%440),y=-40-((i*57)%120);for(const[k,v]of Object.entries({x1:x,y1:y,x2:x-5,y2:y+18}))l.setAttribute(k,v);l.style.animationDuration=1.5+(i*37%90)/100+'s';l.style.animationDelay=-(i*53%200)/100+'s';return l}));
$('#pilha').append(...M.map((x,i)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g'),d=[-4,5,-2,6,-6,2,-1,4][i];g.dataset.id=x.id;g.setAttribute('class','pst');g.innerHTML=`<rect x="${-76+d}" y="3" width="152" height="12" rx="2" fill="#FFF7F9"/><path d="M${-70+d} 7H${70+d}M${-70+d} 11H${70+d}" stroke="#E8BCC8" stroke-width="1.4"/><path d="M${-80+d} 18V3a3 3 0 0 1 3-3H${79+d}V5H${-72+d}V13H${79+d}V18Z" fill="${x.cor}" stroke="#3F2433" stroke-opacity=".18"/>`;return g}).reverse());

/* o caderninho: comandos inteiros, para copiar e colar no script */
const COMANDO={
 limpar:'df["Nome"] = df["Nome"].str.strip().str.title()',
 duplicadas:'df = df.drop_duplicates(subset="Pedido")',
 filtrar:'df = df[df["Status"] == "Em aberto"]',
 ordenar:'df = df.sort_values("Valor")',
 juntar:'df = df.merge(contatos, on="Cliente", how="left")',
 calcular:'df["Total"] = df["Preço"] * df["Qtd"]',
 prazo:'datas = pd.to_datetime(df["Compra"], dayfirst=True)\ndf["Vence"] = datas + pd.Timedelta(days=30)',
 resumir:'resumo = df.groupby("Categoria")["Total"].sum()',
 mensagem:'df["Aviso"] = "Oi, " + df["Nome"] + "!"',
 separar:'for nome, parte in df.groupby("Cliente"):\n    parte.to_excel(f"{nome}.xlsx", index=False)'
};
const COLA=[
 ['Na planilha',[['M4 5h6l2 2h8v12H4zM12 10v6M9.5 13.500l2.500 2.500 2.500-2.500','Abrir e salvar','Dois cliques, esperar abrir, Salvar como.','df = pd.read_excel("planilha.xlsx")\ndf.to_excel("resultado.xlsx", index=False)'],...Object.entries(B).map(([k,b])=>[b.ic,b.nome,b.mao,COMANDO[k]])]],
 ['No navegador',[
  ['M4 5h16v14H4zM4 9h16M7 7h.01M10 7h.01','Abrir um site','Abrir o Chrome e digitar o endereço.','driver = webdriver.Chrome()\ndriver.get("https://...")'],
  ['M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L20 20','Achar um campo','Procurar com os olhos. Para ver o id: botão direito no campo, Inspecionar.','campo = driver.find_element(By.ID, "nome")'],
  ['M4 7h16v10H4zM8 10v4M7 10h2M7 14h2','Escrever','Clicar no campo e digitar.','campo.send_keys(linha["Nome"])'],
  ['M9 4l9 9-4 .6 2.2 4.4-2 1-2.2-4.5L9 17z','Clicar','Mirar no botão e clicar.','driver.find_element(By.ID, "salvar").click()'],
  ['M5 6h14v5H5zM15 7.5l1.5 2 1.5-2M7 14h10M7 17h10','Escolher na lista','Abrir a lista e procurar a opção.','Select(campo).select_by_visible_text("SP")'],
  ['M7 4h10M7 20h10M8 4c0 5 8 6 8 11v5M16 4c0 5-8 6-8 11v5','Esperar o site','Ficar olhando a bolinha girar.','WebDriverWait(driver, 10).until(\n    EC.element_to_be_clickable((By.ID, "salvar")))'],
  ['M5 5h14v14H5zM8 9h8M8 12h8M8 15h5','Ler um texto','Selecionar, copiar e colar na planilha.','texto = driver.find_element(By.ID, "situacao").text'],
  ['M12 16V5M8 9l4-4 4 4M5 15v4h14v-4','Anexar um arquivo','Clicar em anexar e procurar na pasta.','campo.send_keys(r"C:\\pasta\\contrato.pdf")'],
  ['M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4','Repetir por linha','Voltar para a planilha e começar de novo.','for i, linha in df.iterrows():\n    print(linha["Nome"])'],
  ['M12 4l9 16H3zM12 10v4M12 17h.01','Seguir após erro','Parar tudo e anotar num papel.','try:\n    campo.click()\nexcept Exception as erro:\n    df.loc[i, "Status"] = "Erro"']]]];
$('#cad').append(...COLA.map(([t,L])=>E('section',{},E('h3',{textContent:t}),E('ul',{className:'cad'},E('li',{className:'cab'},E('span',{textContent:'O que fazer'}),E('span',{textContent:'Na mão'}),E('span',{textContent:'Em Python'})),L.map(([i,n,h,p])=>E('li',{},E('h4',{},ico(i),n),E('p',{textContent:h}),E('div',{className:'cmd'},E('span',{textContent:p}))))))));
document.querySelectorAll('.cmd').forEach(d=>d.append(E('button',{type:'button',className:'mini','aria-label':'Copiar',onclick:()=>copiar(d.querySelector('span').textContent,'Copiado.')},ic('M8 8h11v11H8zM5 15V5h10'))));

/* botões */
$('#rodar').onclick=()=>rodarScript('normal');$('#passo').onclick=()=>rodarScript('passo');
$('#proxima').onclick=()=>corrida?.segue?.();$('#resto').onclick=()=>{if(corrida){corrida.jeito='normal';botoes();corrida.segue?.()}};$('#pular').onclick=()=>corrida?.pula();
$('#dica').onclick=()=>{const d=m().dicas;const t=d[Math.min(nDica++,d.length-1)];diz(t,'ola');$('#dicaT').textContent=t;$('#dicaT').hidden=false};
const trocaScript=(novo,msg)=>{const x=m(),a=structuredClone(S.lac[x.id]),b=S.txt[x.id],modo=S.modo;novo(x);aberta=null;explicada=0;rodou=false;guarda();editor();palco();avisa(msg,'Desfazer',()=>{S.lac[x.id]=a;S.txt[x.id]=b;if(m()===x&&S.modo===modo){editor();palco()}guarda()})};
$('#solucao').onclick=()=>{trocaScript(x=>{if(S.modo==='txt')S.txt[x.id]=x.cod.replace(/‹(\w+)›/g,(t,g)=>x.certo[g]);else S.lac[x.id]={...x.certo}},'Coloquei a solução no script.');diz('Montei o script para você. Leia linha por linha e rode para ver.','ola')};
$('#recomeca').onclick=()=>trocaScript(x=>{S.lac[x.id]={...x.inicial};if(S.modo==='txt')S.txt[x.id]=x.cod.replace(/‹(\w+)›/g,(t,g)=>x.inicial?.[g]??'____')},'Script do começo.');
$('#copiaS').onclick=()=>copiar(fonte(),'Script copiado.');
$('#modoLac').onclick=()=>{S.modo='lac';aberta=null;guarda();editor();if(rodou){rodou=false;palco()}};$('#modoTxt').onclick=()=>{const t=comLacunas(g=>escolhas()[g]);S.modo='txt';S.txt[m().id]??=t;guarda();editor();if(rodou){rodou=false;palco()}};
const ta=$('#texto');
ta.oninput=()=>{const a=ta.selectionStart,v=ta.value.replace(/[“”„]/g,'"').replace(/[‘’]/g,"'").replace(/\u00a0/g,' ');if(v!==ta.value){ta.value=v;ta.setSelectionRange(a,a)}S.txt[m().id]=v;mexeu();fundo()};
const insere=(t,sel=0)=>{ta.setRangeText(t,ta.selectionStart,ta.selectionEnd,'end');if(sel)ta.setSelectionRange(ta.selectionStart-sel,ta.selectionStart-sel);ta.dispatchEvent(new Event('input'))};
ta.onkeydown=e=>{
 if(ta.readOnly)return;const i=ta.selectionStart,ini=ta.value.lastIndexOf('\n',i-1)+1,l=ta.value.slice(ini,i);
 if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.isComposing){e.preventDefault();insere('\n'+' '.repeat(/^ */.exec(l)[0].length+(/:\s*(#.*)?$/.test(l)?4:0)))}
 else if(e.key==='Tab'&&!e.shiftKey&&!ta.dataset.sai){e.preventDefault();insere(' '.repeat(4-l.length%4))}
 else if(e.key==='Escape')ta.dataset.sai='1';
 else if(e.key==='Backspace'&&i===ta.selectionEnd&&l&&/^( {4})+$/.test(l)){e.preventDefault();ta.setSelectionRange(i-4,i);insere('')}
};
ta.onblur=()=>delete ta.dataset.sai;
$('#teclas').append(...[['recuo','    ',0],['"','""',1],['( )','()',1],['[ ]','[]',1],['=','=',0],[':',':',0],['.','.',0],['_','_',0],['{ }','{}',1]].map(([r,t,s])=>E('button',{type:'button',textContent:r,'aria-label':r==='recuo'?'Quatro espaços':`Inserir ${r}`,onpointerdown:e=>e.preventDefault(),onclick(){ta.focus({preventScroll:true});insere(t,s)}})));
$('#rodarB').onclick=rodarBlocos;$('#limpar').onclick=()=>{const v=S.rec.livre;if(!v?.length)return;S.rec.livre=[];mudou(true);avisa('Passos limpos.','Desfazer',()=>{S.rec.livre=v;mudou(true)})};
$('#copiaPy').onclick=()=>copiar($('#py').dataset.t,'Script copiado.');if(!emClaude){$('#baixaPy').hidden=false;$('#baixaPy').onclick=()=>baixar('robo.py',$('#py').dataset.t)}
$('#comecar').onclick=()=>{const p=M.findIndex(x=>!S.feitas.includes(x.id));vai(p<0?0:p)};$('#irLivre').onclick=()=>vai(M.length,true);
$('#leia').onclick=carinho;$('#leia').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();carinho()}};
addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&e.target.closest?.('#mesa')){e.preventDefault();eLivre()?rodarBlocos():rodarScript('normal')}});
const mesa=$('#mesa');mesa.addEventListener('dragover',e=>{if(eLivre()&&e.dataTransfer.types.includes('Files')){e.preventDefault();mesa.classList.add('solta')}});mesa.addEventListener('dragleave',e=>{if(!mesa.contains(e.relatedTarget))mesa.classList.remove('solta')});mesa.addEventListener('drop',e=>{if(!eLivre())return;e.preventDefault();mesa.classList.remove('solta');const f=e.dataTransfer.files[0];if(f)carrega(f)});
function start(d){
 const v=d?._||mem.get('miautomacao',{}),id=x=>M.some(y=>y.id===x);
 if(Array.isArray(v.feitas))S.feitas=v.feitas.filter(id);if(Array.isArray(v.salvas))S.salvas=v.salvas;if(v.modo==='txt')S.modo='txt';
 for(const k of['lac','txt'])if(v[k]&&typeof v[k]==='object')for(const i in v[k])if(id(i)&&v[k][i])S[k][i]=v[k][i];
 for(const x of M)if(S.lac[x.id])for(const g in S.lac[x.id])if(!x.lac[g]?.some(o=>o[0]===S.lac[x.id][g]))delete S.lac[x.id][g];
 if(Array.isArray(v.rec?.livre))S.rec.livre=v.rec.livre.filter(p=>B[p?.t]);
 S.aba=Number.isInteger(v.aba)&&v.aba>=0&&v.aba<=M.length&&(v.lac||v.txt)?v.aba:0;balanca();vai(S.aba)
}
window.claude?.hot?.snapshot?.(()=>({_:S}));window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
