/* MÉTRICA DE VISITAS (Google Analytics 4)
   O Analytics só carrega depois que o visitante clica em Aceitar no aviso de cookies (LGPD).
   O ID fica no Analytics, em Administrador > Streams de dados > ID de medição. */
(function(){
var ID='G-4R4CFCG7DJ',K='cookies',w=window,d=document,on=false,carregou=false,barra=null,volta=null,usar={'#simulacoes':'usar_simulacao'};
w.dataLayer=w.dataLayer||[];
function gtag(){w.dataLayer.push(arguments)}
w.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
function ler(){try{return localStorage.getItem(K)}catch(e){return null}}
function guardar(v){try{localStorage.setItem(K,v)}catch(e){}}
function ligar(){
  on=true;w['ga-disable-'+ID]=false;
  gtag('consent','update',{analytics_storage:'granted'});
  if(carregou)return;carregou=true;
  var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;d.head.appendChild(s);
  gtag('js',new Date());
  gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
}
function desligar(){
  on=false;
  if(carregou){gtag('consent','update',{analytics_storage:'denied'});w['ga-disable-'+ID]=true}
  var h=location.hostname.split('.');
  d.cookie.split(';').forEach(function(c){
    var n=c.split('=')[0].trim();if(n.indexOf('_ga')!==0)return;
    d.cookie=n+'=;max-age=0;path=/';
    for(var i=0;i<h.length-1;i++)d.cookie=n+'=;max-age=0;path=/;domain=.'+h.slice(i).join('.');
  });
}
w.medir=function(nome,p){if(on)gtag('event',nome,p||{})};
function decidir(v){
  guardar(v);barra.hidden=true;
  if(v==='y')ligar();else desligar();
  if(volta){volta.focus();volta=null}
}
function aviso(de){
  if(!barra){
    barra=d.createElement('div');barra.className='ck';barra.setAttribute('role','region');barra.setAttribute('aria-label','Aviso de cookies');
    barra.innerHTML='<p>Usamos cookies do Google Analytics só para contar as visitas e melhorar o site, nunca para anúncios. Dá para mudar depois em <b>Preferências de cookies</b>, no rodapé. <a href="/privacidade/#cookies">Saiba mais</a></p><div class="ck-b"><button type="button" data-v="n">Recusar</button><button type="button" data-v="y">Aceitar</button></div>';
    barra.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(b)decidir(b.getAttribute('data-v'))});
    d.body.insertBefore(barra,d.body.firstChild);
  }
  barra.hidden=false;
  if(de){volta=de;barra.querySelector('button').focus()}
}
var escolha=ler();if(escolha==='y')ligar();
function iniciar(){
  [].forEach.call(d.querySelectorAll('[data-ck]'),function(el){
    el.hidden=false;var b=el.matches('button')?el:el.querySelector('button');
    if(b)b.addEventListener('click',function(){aviso(b)});
  });
  if(escolha!=='y'&&escolha!=='n')aviso();
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',iniciar);else iniciar();
d.addEventListener('click',function(e){
  if(!on||!e.target.closest)return;
  var a=e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href'),c=/wa\.me|whatsapp\.com/i.test(h)?'whatsapp':/^mailto:/i.test(h)?'email':/instagram\.com/i.test(h)?'instagram':/linkedin\.com/i.test(h)?'linkedin':'';
  var s=a.closest('section[id],dialog[id]'),l=a.closest('footer')?'rodape':a.closest('header')?'menu':s?s.id:'pagina';
  if(c)w.medir('contato_'+c,{local:l});
  else if(/calendar\.google\.com|calendar\.app\.google/i.test(h))w.medir('agendar_reuniao',{local:l});
},true);
d.addEventListener('input',function(e){
  if(!on||!e.target.closest)return;
  for(var q in usar)if(usar[q]&&e.target.closest(q)){w.medir(usar[q]);usar[q]=''}
},true);
})();
