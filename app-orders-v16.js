'use strict';
const $=id=>document.getElementById(id), {cats,items,phone}=menu, mobile=matchMedia('(max-width:800px)');
// Keep routing and the test notice in the same version, even with a cached menu.

const testWhatsApp='';

const testMode=Boolean(testWhatsApp);
const whatsappNumber=testWhatsApp||phone;
const whatsappUrl='https://wa.me/'+whatsappNumber;
const whatsappLink=message=>whatsappUrl+(message||testMode?'?text='+encodeURIComponent((testMode?'[TEST] ':'')+(message||'Merhaba Ahmedos Döner')):'');
// Older cached HTML contains the number inside an unlabelled bold element.
$('saveJpg')?.remove();
const recipient=$('recipient')||document.querySelector('#review p b');
if(recipient)recipient.textContent=whatsappNumber.replace(/^90(\d{3})(\d{3})(\d{2})(\d{2})$/, '0$1 $2 $3 $4');
let notice=$('testNotice');
if(!notice){
 notice=document.createElement('p');
 notice.id='testNotice';
 $('details').before(notice);
}
notice.hidden=!testMode;
if(testMode)notice.textContent='WhatsApp siparişleri deneme aşamasında. Gerçek ad ve adres yerine örnek bilgiler kullanın.';
if(testMode){$('reviewHead').textContent='Test siparişi'; $('send').textContent='WhatsApp’ta test et';}
let cart={}, category=0;
const key='ahmedosBasketV1';
try{for(let [id,n] of Object.entries(JSON.parse(localStorage.getItem(key)||'{}')))if(items[id]?.price && Number.isInteger(n)&&n>0&&n<=99)cart[id]=n}catch{}
const money=v=>v.toLocaleString('tr-TR')+' TL', subset=()=>Object.keys(cart).map(Number), total=()=>subset().reduce((t,i)=>t+cart[i]*items[i].price,0);
const itemName=i=>items[i].name+(items[i].detail?' ('+items[i].detail+')':'');
const normalize=s=>s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').trim();
function contactPanel(){
 const icon=k=>'<img alt="" src="icons/'+k+'.svg">';
 const tap=icon('tap');
 const link=(url,cls,html)=>'<a class="'+cls+'" href="'+url+'" '+(url.startsWith('tel:')?'':'target="_blank" rel="noopener noreferrer"')+'>'+html+'</a>';
 const call=(num,url)=>link(url,'line','<i>'+icon('call')+'</i><b>'+num+'</b>'+tap);
 return `<div id="links">
 <div class="hotline">
 <h2>${icon('cloche')} SİPARİŞ HATTI</h2>
 ${call(contact.telefon_sabit,'tel:+902324870063')}
 ${call(contact.telefon_cep,'tel:+'+phone)}
 <div class="hours">${icon('delivery')} Paket Servis <b>${contact.servis_saatleri}</b></div>
 </div>
 ${link(contact.konum,'location',icon('map')+'<div><h3>Konum ve Yol Tarifi ›</h3><span>Vali Rahmi Bey Mah. Forbes Cad.<br>No: 189/A · Buca / İzmir</span></div>'+tap)}
 <div class="social">
 ${link(contact.instagram,'insta',icon('ig')+'<div><b>@ahmedosbucaa</b><span>Bizi takip edin</span></div>'+tap)}
 ${link(contact.google.yorum_yaz,'google',icon('google')+'<div><b>Bizi değerlendirin</b><em aria-hidden="true">★★★★★</em><span>Google’da yorum yazın</span></div>'+tap)}
 </div>
 <div class="quick">
 ${link(whatsappLink(''),'whatsapp','<svg aria-hidden="true"><use href="#chat"/></svg> WhatsApp')}
 </div>
 <p>Bizi seçtiğiniz için teşekkür ederiz</p>
 </div>`
}
function controls(i){
 const n=cart[i], name=itemName(i);
 if(!items[i].price)return '<a class="no-price" target="_blank" rel="noreferrer" href="'+whatsappLink("Merhaba, açık ayran fiyatını öğrenebilir miyim?")+'">Fiyat sorunuz</a>';
 return n?'<div class="step"><button data-minus="'+i+'" aria-label="'+name+' azalt">−</button><b>'+n+'</b><button data-plus="'+i+'" aria-label="'+name+' artır" '+(n>=99?'disabled':'')+'>+</button></div>':'<button class="add" data-plus="'+i+'" aria-label="'+name+' sepete ekle"><span>+</span> Sepete ekle</button>'
}
function description(i){
 const p=items[i];return '<h3>'+p.name+'</h3>'+(p.detail?'<small>'+p.detail+'</small>':'')
}
const titles=groups.map(([t])=>t.toLocaleLowerCase('tr-TR').replace(/^./,c=>c.toLocaleUpperCase('tr-TR')));
const deck=$('products'), tabs=$('tabs'),header=document.querySelector('header');
const clipIndex=j=>Math.min(groups.length-1,Math.max(0,j));
const pageOf=j=>titles.indexOf(titles[j]);
const banners=groups.map(g=>'album/banner'+g[3]+'.webp');
banners.forEach(url=>{const preload=new Image();preload.src=url});
function card(i){
 const p=items[i];
 return '<article class="card" data-id="'+i+'"><div class="spec">'+description(i)+'</div><div class="dish"><img loading="lazy" decoding="async" src="photos/'+(i===30?'new-30.svg':[11,12,13,14,16,28,29,31].includes(i)?'new-'+i+'.webp':i+'.webp')+'" alt=""></div><div class="buy">'+(p.price?'<strong>'+p.price+' <span>TL</span></strong>':'')+'<div class="act" data-act="'+i+'">'+controls(i)+'</div></div></article>'
}
tabs.innerHTML=titles.map((t,n)=>pageOf(n)!==n?'':'<button data-cat="'+n+'">'+t+'</button>').join('');
deck.innerHTML=groups.map(([name,start,len],j)=>'<section aria-label="'+name+'" class="sheet n'+len+'">'+(len?Array.from({length:len},(_,k)=>card(start+k)).join(''):contactPanel())+'</section>').join('');
function activate(j){
 category=j;
 const selected=pageOf(j);
 for(const btn of tabs.children)btn.setAttribute('aria-pressed',String(Number(btn.dataset.cat)===selected));
 const b=tabs.querySelector('[data-cat="'+selected+'"]');
 tabs.scrollLeft=b.offsetLeft-(tabs.clientWidth-b.offsetWidth)/2;
 header.style.backgroundImage='url('+banners[j]+')';
 header.setAttribute('aria-label','Ahmedos Döner 19809 '+titles[j]);
 $('next').textContent=j===groups.length-1?'Menüye dön':titles[j]===titles[j+1]?'Diğer '+titles[j].toLocaleLowerCase('tr-TR'):'Sıradaki · '+titles[j+1];
}
let openingPage=null;
function go(n){
 openingPage=null;
 const j=clipIndex(n);
 activate(j);
 deck.scrollTop=deck.children[j].offsetTop;
}
let frame=0;
deck.onscroll=()=>{
 if(frame)return;
 frame=requestAnimationFrame(()=>{
 frame=0;
 if(!deck.clientHeight || openingPage!==null)return;
 const n=clipIndex(Math.round(deck.scrollTop/deck.clientHeight));
 if(n!==category)activate(n)
 })
};
new ResizeObserver(()=>{if(deck.clientHeight)deck.scrollTop=deck.children[openingPage??category].offsetTop}).observe(deck);
function searching(on){
 $('finder').hidden=!on;$('result').hidden=!on;deck.hidden=on;
 document.querySelector('.tools').hidden=on;
 $('find').setAttribute('aria-expanded',String(on));
 if(on){$('query').focus();showResults()}else{$('query').value='';$('result').replaceChildren();go(category)}
}
function showResults(){
 const q=normalize($('query').value);
 $('result').innerHTML=items.map((p,i)=>normalize(itemName(i)).includes(q)?card(i):'').join('')||'<p>Eşleşen ürün bulunamadı.</p>';
 $('result').scrollTop=0;
}
$('query').oninput=showResults;
$('find').onclick=()=>searching(true);
$('cancel').onclick=()=>searching(false);
tabs.onclick=e=>{const b=e.target.closest('button[data-cat]');if(b)go(+b.dataset.cat)};
$('next').onclick=()=>go((category+1)%groups.length);
$('prior').onclick=()=>{if(category)go(category-1);else intro(true)};
deck.onkeydown=e=>{
 if(['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)){
 e.preventDefault();go(category+(e.key.endsWith('Up')?-1:1))
 }
};
function update(){
 const ids=subset(),n=ids.reduce((t,i)=>t+cart[i],0);
 $('empty').hidden=!!n;$('filled').hidden=!n;
 $('barCount').textContent=n?'Sepetim ('+n+')':'Sepetim';
 $('barTotal').textContent=$('sum').textContent=money(total());
 $('rows').innerHTML=ids.map(i=>'<div class="entry"><div>'+description(i)+'<strong>'+money(cart[i]*items[i].price)+'</strong></div>'+controls(i)+'</div>').join('');
 $('live').textContent=n+' ürün, '+money(total());
 try{localStorage.setItem(key,JSON.stringify(cart))}catch{}
}
function panel(open){
 open=open&&mobile.matches;document.body.classList.toggle('open',open);$('shade').hidden=!open;
 $('catalog').inert=$('bar').inert=open;
 if(open){$('cart').scrollTop=0;$('close').focus({preventScroll:true})}else if(mobile.matches)$('bar').focus({preventScroll:true})
}
mobile.onchange=()=>panel(false);
$('bar').onclick=()=>panel(true);$('close').onclick=$('shade').onclick=$('more').onclick=()=>panel(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('review').open&&document.body.classList.contains('open'))panel(false)});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-plus],button[data-minus]');if(!b)return;
 const i=Number(b.dataset.plus??b.dataset.minus),inc=b.hasAttribute('data-plus');
 if(!items[i]?.price)return;
 const amount=Math.min(99,(cart[i]||0)+(inc?1:-1)); if(amount>0)cart[i]=amount;else delete cart[i];
 const scope=$('cart').contains(b)?$('cart'):$('products');
 document.querySelectorAll('[data-act="'+i+'"]').forEach(el=>el.innerHTML=controls(i));update();
 if(!e.detail)(scope.querySelector('[data-'+(inc?'plus':'minus')+'="'+i+'"]')||scope.querySelector('button'))?.focus({preventScroll:true})
});
const method=()=>$('details').elements.method.value;
const delivery=()=>method()==='Paket servis';
const dining=()=>method()==='Masaya sipariş';
function methodChange(){
 $('addr').hidden=$('address').disabled=!delivery();$('address').required=delivery();
 $('pickup').hidden=method()!=='Gel al';
 $('tableLabel').hidden=$('tableNo').disabled=!dining();$('tableNo').required=dining();
}
$('details').onchange=methodChange;
const tableValue=()=>$('tableNo').value.trim();
const payment=()=>$('details').elements.payment.value;
function packedReceipt(){
 const raw=JSON.stringify({v:1,method:method(),table:dining()?tableValue():'',address:delivery()?$('address').value.trim():'',payment:payment(),lines:subset().map(i=>[itemName(i),cart[i],Number(items[i].price)]),note:$('note').value.trim()});
 return btoa(Array.from(new TextEncoder().encode(raw),n=>String.fromCharCode(n)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function compose(){
 const orderId = 'AH-' + Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
 const customerPhone = $('customerPhone').value.trim();
 const panel = new URL('siparis-fis.html', location.href);
 panel.search = '?v=2';
 panel.hash = new URLSearchParams({
   phone: customerPhone,
   order: orderId,
   fis:packedReceipt()
 }).toString();

 return [
 'Merhaba Ahmedos Döner, sipariş vermek istiyorum.',
 'Sipariş No: ' + orderId,
 '',
 ...subset().map(i=>cart[i]+' × '+itemName(i)+' — '+money(cart[i]*items[i].price)),
 '',
 'Ürün toplamı '+money(total()),
 method(),
 'Ödeme şekli: '+payment(),
 ...(dining()?['Masa No: '+tableValue()]:[]),
 'Adım '+$('customer').value.trim(),
 'Telefonum '+customerPhone,
 ...(delivery()?['Adresim '+$('address').value.trim()]:[]),
 ...($('note').value.trim()?['Sipariş notum '+$('note').value.trim()]:[]),
 '',
 'Siparişimi ve ödenecek tutarı teyit eder misiniz?',
 '',
 'İŞLETME İÇİN SİPARİŞ ONAY VE FİŞ YAZDIRMA PANELİ:',
 panel.href
 ].join('\n');
}

for(const id of ['customer','address','tableNo'])$(id).oninput=()=>$(id).setCustomValidity('');
$('details').onsubmit=e=>{
 e.preventDefault();if(!subset().length)return;
 if(!['Kredi kartı','Nakit'].includes(payment())){ $('details').reportValidity();return; }
 for(const id of delivery()?['customer','address']:dining()?['customer','tableNo']:['customer'])if(!$(id).value.trim()){$(id).setCustomValidity('Lütfen bu alanı doldurun.');$(id).reportValidity();return}
 if(dining()&&!/^[0-9]{1,4}$/.test(tableValue())){$('tableNo').setCustomValidity('Lütfen geçerli bir masa numarası girin.');$('tableNo').reportValidity();return}
 const msg=compose();$('message').textContent=(testMode?'[TEST] ':'')+msg;$('send').href=whatsappLink(msg);$('copy').textContent='Mesajı kopyala';$('review').showModal();$('review').scrollTop=0
};
$('edit').onclick=()=>$('review').close();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('message').textContent);$('copy').textContent='Mesaj kopyalandı'}catch{window.getSelection().selectAllChildren($('message'));$('copy').textContent='Seçili metni kopyalayın'}};
function intro(show){
 $('intro').hidden=!show;document.querySelector('main').inert=show;
 document.body.classList.toggle('welcome',show);
 if(show&&!matchMedia('(prefers-reduced-motion: reduce)').matches){$('film').currentTime=0;$('film').play().catch(()=>{})}else $('film').pause();
}
$('start').onclick=()=>{intro(false);go(0)};
let originY;
$('start').ontouchstart=e=>originY=e.touches[0].clientY;
$('start').ontouchend=e=>{if(originY-e.changedTouches[0].clientY>36)$('start').click()};
$('intro').onwheel=e=>{if(e.deltaY>20)$('start').click()};
function startMenu(){
 const hash=location.hash,match=hash.match(/^#album-(\d+)$/);
 if(match||hash==='#menu'||hash==='#iletisim'||subset().length){
 intro(false);
 const target=clipIndex(match?Number(match[1])-2:hash==='#iletisim'?groups.length-1:0);
 go(target);
 // Keep deep links aligned across the first layout, font swap and scroll restoration.
 if(target){
  openingPage=target;
  const align=()=>{
   if(openingPage!==target)return;
   deck.scrollTop=deck.children[target].offsetTop;
   activate(target);
  };
  requestAnimationFrame(()=>{align();requestAnimationFrame(align)});
  Promise.all([document.fonts.ready, document.readyState==='complete'?Promise.resolve():new Promise(resolve=>window.addEventListener('load',resolve,{once:true}))])
    .then(()=>requestAnimationFrame(()=>{if(openingPage===target){align();openingPage=null}}));
 }
 }else{go(0);intro(true)}
}
for(const event of ['pointerdown','touchstart','wheel','keydown'])document.addEventListener(event,()=>{openingPage=null},{capture:true,passive:true});
update();methodChange();
window.addEventListener('hashchange',startMenu);startMenu();
