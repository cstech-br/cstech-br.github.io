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
montaLoja(document.querySelector('main'),{"pagina":"pedidos","titulo":"Loja da Leia: pedidos","demora":1000,"pedidos":{"PED-301":"Entregue","PED-302":"Saiu para entrega","PED-304":"Em separação"}});
