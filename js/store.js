/* Storefront: loads data/*.json (edited from /admin) and draws every page. */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cedi=n=>'GH₵ '+Number(n||0).toLocaleString('en-GH');
const SAFE=u=>/^(https?:\/\/|[a-z0-9_\-./]+$)/i.test(u||'')?u:'';

let S={},P=[],POSTS=[],CATS=[],GROUPS=[];
const catOf=name=>CATS.find(c=>c.name==name)||{art:'phone',group:'Other'};
const groupOf=p=>catOf(p.category).group;
const artOf=p=>art(catOf(p.category).art,p.color);
const pic=p=>p.images&&p.images[0]?`<img src="${esc(SAFE(p.images[0]))}" alt="${esc(p.name)}" loading="lazy">`:artOf(p);
const isDeal=p=>p.oldPrice&&+p.oldPrice>+p.price;

/* ---------- static data ---------- */
const OFFER=[
 ['Laptops','Business, student and gaming laptops, new and quality-checked.','laptop','#shop'],
 ['Accessories','Chargers, bags, mice, keyboards, SSDs and RAM.','plug','#shop'],
 ['Phones & accessories','Smartphones, cases, screen guards, earbuds and power banks.','phone','#shop'],
 ['Repair and upgrades','Screens, batteries, boards, SSD and RAM upgrades.','wrench','#repairs'],
 ['Software installation','Windows, Office, antivirus, drivers and data backup.','code','#repairs']
];
const REPAIRS=[
 ['Screen replacement','Laptop and phone screens, cracked or flickering.','phone'],
 ['Battery replacement','For laptops that die fast or phones that swell.','bolt'],
 ['SSD and RAM upgrades','Make an old laptop boot in seconds.','chip'],
 ['Board and charging repairs','Power faults, charging ports, water damage.','wrench'],
 ['Software installation','Windows, Office, antivirus and drivers.','code'],
 ['Data backup and recovery','Move files to a new device or rescue them.','shield']
];
const PERKS=[['Wholesale and retail','Single units or bulk orders','box'],['Tested before sale','Every device checked on the bench','check'],['Repairs in-house','Screens, batteries, upgrades','wrench'],['Pay on pickup','Cash or mobile money','wallet']];
const IC={
 laptop:'<path d="M4 6h16v10H4zM2 18h20"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',plug:'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4"/>',bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',shield:'<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/>',
 box:'<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M16 12h2M3 9h18"/>'
};
const ic=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- cart ---------- */
let cart={};
try{cart=JSON.parse(localStorage.getItem('gitc-cart')||'{}')||{}}catch(e){cart={}}
const save=()=>{try{localStorage.setItem('gitc-cart',JSON.stringify(cart))}catch(e){}};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1800)};
const byId=id=>P.find(p=>p.id==id);
function drawCart(){
  const ids=Object.keys(cart).filter(k=>cart[k]>0&&byId(k));
  const n=ids.reduce((s,k)=>s+cart[k],0),tot=ids.reduce((s,k)=>s+cart[k]*byId(k).price,0);
  $('#count').textContent=n;
  $('#total').textContent=cedi(tot);
  $('#items').innerHTML=ids.length?ids.map(k=>{const p=byId(k);return `<div class="ci"><div class="pic">${pic(p)}</div><div><b>${esc(p.name)}</b><span style="color:var(--mute);font-size:14px">${cedi(p.price)}</span><div class="qty"><button data-q="${esc(p.id)}" data-d="-1" aria-label="One less">−</button><span>${cart[k]}</span><button data-q="${esc(p.id)}" data-d="1" aria-label="One more">+</button></div></div><b>${cedi(p.price*cart[k])}</b></div>`}).join(''):'<div class="empty">Your cart is empty.<br><a class="more" href="#shop" data-close>Start shopping &rarr;</a></div>';
  const msg=`Hello ${S.name}, I would like to order:\n`+ids.map(k=>{const p=byId(k);return `• ${cart[k]} × ${p.name} (${cedi(p.price)})`}).join('\n')+`\nTotal: ${cedi(tot)}`;
  const co=$('#checkout');co.href=wa(msg);co.style.pointerEvents=ids.length?'':'none';co.style.opacity=ids.length?1:.5;
}
const wa=t=>'https://wa.me/'+String(S.whatsapp||'').replace(/\D/g,'')+(t?'?text='+encodeURIComponent(t):'');

const card=p=>{
  const badge=isDeal(p)?`<span class="badge">-${Math.round(100-p.price/p.oldPrice*100)}%</span>`:p.tag?`<span class="badge n">${esc(p.tag)}</span>`:'';
  return `<article class="p"><a class="lk pic" href="#p-${esc(p.id)}">${badge}${p.inStock===false?'<span class="out">Sold out</span>':''}${pic(p)}</a><div class="bd"><span class="cat">${esc(p.brand?p.brand+' · ':'')}${esc(p.category)}</span><a class="lk" href="#p-${esc(p.id)}"><h4>${esc(p.name)}</h4></a><div class="price"><b>${cedi(p.price)}</b>${isDeal(p)?`<s>${cedi(p.oldPrice)}</s>`:''}</div><button class="add" data-add="${esc(p.id)}"${p.inStock===false?' disabled':''}>${p.inStock===false?'Sold out':'Add to cart'}</button></div></article>`;
};
const catTile=c=>{const n=P.filter(p=>p.category==c.name).length;return `<a class="c" href="#shop" data-cat="${esc(c.name)}"><div class="pic">${c.image?`<img src="${esc(SAFE(c.image))}" alt="" style="width:80%;height:80%;object-fit:contain">`:art(c.art,c.color)}</div><b>${esc(c.name)}</b><span>${n?n+' product'+(n>1?'s':''):'Ask us'}</span></a>`};
const postCard=p=>`<article class="post"><div class="pic" style="background:${p.image?'#0b1c57':'var(--soft)'}">${p.image?`<img src="${esc(SAFE(p.image))}" alt="" loading="lazy">`:art(p.art||'laptop')}</div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><button class="r" data-post="${esc(p.id)}">Read article &rarr;</button></article>`;

function tabs(el,grid,list){
  const names=['All',...GROUPS];
  const go=c=>{el.innerHTML=names.map(x=>`<button class="tab" aria-pressed="${x==c}" data-c="${esc(x)}">${esc(x)}</button>`).join('');grid.innerHTML=list(c).map(card).join('')||'<p class="empty">Nothing here yet.</p>'};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)go(b.dataset.c)});
  go('All');return go;
}
let shopFilter=null;
function shopList(){
  const q=($('#q').value||'').trim().toLowerCase();
  let l=P;
  if(shopFilter)l=l.filter(p=>p.category==shopFilter||p.brand==shopFilter);
  if(q)l=l.filter(p=>[p.name,p.category,p.brand,p.description].join(' ').toLowerCase().includes(q));
  $('#allTitle').textContent=q?`Results for “${q}”`:shopFilter?shopFilter:'All products';
  $('#shopGrid').innerHTML=l.map(card).join('')||'<p class="empty">No products match. Try another word, or ask us on WhatsApp.</p>';
}

function renderAll(){
  document.title=S.name;
  $('#announce').textContent=S.announcement||'';
  $('#heroT').textContent=S.heroTitle||'';$('#heroP').textContent=S.heroText||'';
  $('#heroPh').textContent=(S.phones||[])[0]||'';
  $('#heroPhone').innerHTML=art('phoneback','#5b4b8a');
  $('#artLaptop').innerHTML=art('laptop');$('#artPhone').innerHTML=art('phoneback','#d94a5a');$('#artBuds').innerHTML=art('buds');
  $('#strip').innerHTML=(S.brands||[]).slice(0,12).map(b=>`<a class="wm" href="#shop" data-cat="${esc(b)}">${esc(b)}</a>`).join('');
  $('#brandGrid').innerHTML=(S.brands||[]).map(b=>`<a class="bt" href="#shop" data-cat="${esc(b)}">${esc(b)}</a>`).join('');
  const item=(t,s,k,h)=>`<a class="li" href="${h}"><span class="ic">${ic(k)}</span><span><b>${t}</b><span>${s}</span></span></a>`;
  $('#offerList').innerHTML=OFFER.map(o=>item(...o)).join('');
  $('#repairList').innerHTML=REPAIRS.map(o=>`<div class="li"><span class="ic">${ic(o[2])}</span><span><b>${o[0]}</b><span>${o[1]}</span></span></div>`).join('');
  $('#perks').innerHTML=PERKS.map(p=>`<div>${ic(p[2])}<span><b>${p[0]}</b><span>${p[1]}</span></span></div>`).join('');
  const shown=CATS.filter(c=>P.some(p=>p.category==c.name));
  $('#catsHome').innerHTML=(shown.length>=6?shown:CATS).slice(0,12).map(catTile).join('');
  $('#shopGroups').innerHTML=GROUPS.map(g=>`<div class="group"><h3>${esc(g)}</h3><div class="cats">${CATS.filter(c=>c.group==g).map(catTile).join('')}</div></div>`).join('');
  const deals=P.filter(isDeal);
  $('#dealsHome').innerHTML=deals.slice(0,5).map(card).join('')||'<p class="empty">New deals coming soon.</p>';
  $('#dealsGrid').innerHTML=deals.map(card).join('')||'<p class="empty">New deals coming soon.</p>';
  $('#postsHome').innerHTML=POSTS.slice(0,3).map(postCard).join('');
  $('#postsAll').innerHTML=POSTS.map(postCard).join('');
  $('#faq').innerHTML=(S.faq||[]).map((f,n)=>`<details${n?'':' open'}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  $('#storeBand').innerHTML=storeHTML(false);
  $('#footVisit').innerHTML=`<li>${esc(S.address)}</li>`+(S.phones||[]).map(p=>`<li><a href="tel:+233${esc(p.replace(/\D/g,'').replace(/^0/,''))}">${esc(p)}</a></li>`).join('')+'<li><a href="#contact">Contact &amp; FAQ</a></li>';
  const so=S.social||{};
  $('#soc').innerHTML=[['TikTok','M14 3v10.5a3.5 3.5 0 1 1-3-3.46V7a6.5 6.5 0 1 0 6 6.48V8.5A6 6 0 0 0 20 10V7a3 3 0 0 1-3-3z',so.tiktok],['Instagram','M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5-1.5h.01',so.instagram],['Facebook','M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z',so.facebook]].filter(s=>/^https:\/\//.test(s[2]||'')).map(s=>`<a href="${esc(s[2])}" target="_blank" rel="noopener" aria-label="${s[0]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${s[1]}"/></svg></a>`).join('');
  $('#yr').textContent=new Date().getFullYear();
  $('#sampleNote').hidden=!P.some(p=>/^Sample product/.test(p.description||''));
  tabs($('#tabs'),$('#discover'),g=>[...P].filter(p=>g=='All'||groupOf(p)==g).sort((a,b)=>(b.featured?1:0)-(a.featured?1:0)||String(b.updated).localeCompare(String(a.updated))).slice(0,10));
  $('#shopTabs').innerHTML='';
  shopList();
  drawCart();
}
function storeHTML(small){
  const ph=(S.phones||[]).map(p=>`<a href="tel:+233${esc(p.replace(/\D/g,'').replace(/^0/,''))}">${esc(p)}</a>`).join(' &middot; ');
  return `<div class="store"><div class="tx"><h2${small?' style="font-size:28px"':''}>Visit the shop</h2><dl><div><dt>Address</dt><dd>${esc(S.address)}</dd></div><div><dt>Call or WhatsApp</dt><dd>${ph}</dd></div><div><dt>Social</dt><dd>@Greatness_It_Complex on TikTok, Instagram and Facebook</dd></div></dl><div class="cta"><a class="btn b-wa" href="${wa('')}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="btn b-gh" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(S.mapsQuery||S.address||'')}" target="_blank" rel="noopener">Get directions</a></div></div><div class="vis">${shopFront()}</div></div>`;
}
function inner(k,c){return art(k,c).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}
function shopFront(){return `<svg viewBox="0 0 400 300" role="img" aria-label="Drawing of the shop front"><defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect x="0" y="250" width="400" height="50" fill="#08133d"/><rect x="40" y="70" width="320" height="185" fill="#f4f6fb"/><rect x="30" y="40" width="340" height="44" rx="4" fill="#f28c1b"/><text x="200" y="69" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="19" fill="#0b1c57">${esc((S.name||'').toUpperCase())}</text>${Array.from({length:8},(_,n)=>`<path d="M${30+n*42.5} 84h42.5l-6 18h-30.5z" fill="${n%2?'#1747c9':'#fff'}"/>`).join('')}<rect x="62" y="118" width="150" height="120" fill="#bcd0ff"/><rect x="62" y="118" width="150" height="120" fill="url(#gl)"/><g transform="translate(72 168) scale(.32)">${inner('laptop')}</g><g transform="translate(140 150) scale(.36)">${inner('phoneback','#d94a5a')}</g><rect x="232" y="118" width="100" height="132" fill="#0b1c57"/><rect x="240" y="126" width="84" height="124" fill="#1747c9"/><circle cx="314" cy="190" r="4" fill="#f28c1b"/><rect x="250" y="140" width="64" height="26" rx="3" fill="#fff"/><text x="282" y="158" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="12" fill="#0b1c57">OPEN</text></svg>`}

/* ---------- product page ---------- */
function showProduct(id){
  const p=byId(id);
  if(!p){$('#pd').innerHTML='<p class="empty">This product is no longer listed. <a class="more" href="#shop">Back to the shop</a></p>';$('#related').innerHTML='';$('#pdCrumb').textContent='Not found';return}
  $('#pdCrumb').textContent=p.name;
  const imgs=(p.images||[]).map(SAFE).filter(Boolean);
  const vid=SAFE(p.video);
  const ask=`Hello ${S.name}, is this available? ${p.name} (${cedi(p.price)})`;
  $('#pd').innerHTML=`<div class="gal"><div class="main" id="pdMain">${imgs[0]?`<img src="${esc(imgs[0])}" alt="${esc(p.name)}">`:artOf(p)}</div>${imgs.length>1?`<div class="thumbs">${imgs.map((u,n)=>`<button data-img="${esc(u)}" aria-pressed="${!n}" aria-label="Photo ${n+1}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>`:''}${vid?`<video src="${esc(vid)}" controls playsinline preload="metadata"></video>`:''}</div>
  <div class="info"><span class="cat" style="color:var(--mute)">${esc(p.brand?p.brand+' · ':'')}${esc(p.category)}</span><h1>${esc(p.name)}</h1><div class="price"><b>${cedi(p.price)}</b>${isDeal(p)?`<s>${cedi(p.oldPrice)}</s> <span class="badge" style="position:static">Save ${cedi(p.oldPrice-p.price)}</span>`:''}</div>
  <span class="stock${p.inStock===false?' no':''}">${p.inStock===false?'Sold out, ask us when it is back':'In stock at the shop'}</span>
  <div class="desc">${String(p.description||'').split(/\n\s*\n|\n/).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('')}</div>
  <div class="cta"><button class="btn b-bl" data-add="${esc(p.id)}"${p.inStock===false?' disabled':''}>Add to cart</button><a class="btn b-wa" href="${wa(ask)}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>`;
  $('#related').innerHTML=P.filter(x=>x.id!=p.id&&(x.category==p.category||groupOf(x)==groupOf(p))).slice(0,5).map(card).join('');
}

/* ---------- routing ---------- */
const VIEWS=['home','shop','brands','deals','repairs','blog','contact','product'];
function route(){
  const h=location.hash.slice(1);
  const v=h.startsWith('p-')?'product':VIEWS.includes(h)?h:'home';
  VIEWS.forEach(x=>$('#v-'+x).hidden=x!=v);
  document.querySelectorAll('nav.main a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')=='#'+v));
  $('#storeBand').hidden=v=='contact';
  if(v=='contact')$('#contactStore').innerHTML=storeHTML(true);
  if(v=='product')showProduct(h.slice(2));
  if(v=='shop')shopList();
  $('#nav').classList.remove('on');$('#menuBtn').setAttribute('aria-expanded','false');
  if(h)window.scrollTo(0,0);
}
addEventListener('hashchange',route);

/* ---------- events ---------- */
$('#menuBtn').addEventListener('click',()=>{const on=$('#nav').classList.toggle('on');$('#menuBtn').setAttribute('aria-expanded',on)});
$('#searchBtn').addEventListener('click',()=>{$('#searchBox').classList.toggle('on');if($('#searchBox').classList.contains('on'))$('#q').focus()});
$('#q').addEventListener('input',()=>{shopFilter=null;if(location.hash!='#shop')location.hash='shop';else shopList()});
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]');
  if(a&&!a.disabled){const id=a.dataset.add;cart[id]=(cart[id]||0)+1;save();drawCart();toast('Added to cart')}
  const q=e.target.closest('[data-q]');
  if(q){const id=q.dataset.q;cart[id]=Math.max(0,(cart[id]||0)+ +q.dataset.d);if(!cart[id])delete cart[id];save();drawCart()}
  if(e.target.closest('[data-close]'))$('#drawer').classList.remove('on');
  const c=e.target.closest('[data-cat]');
  if(c){shopFilter=c.dataset.cat;$('#q').value='';setTimeout(shopList,0)}
  if(e.target.closest('nav.main a[href="#shop"]')){shopFilter=null;$('#q').value=''}
  const im=e.target.closest('[data-img]');
  if(im){$('#pdMain').innerHTML=`<img src="${esc(im.dataset.img)}" alt="">`;document.querySelectorAll('[data-img]').forEach(b=>b.setAttribute('aria-pressed',b==im))}
  const po=e.target.closest('[data-post]');
  if(po){const p=POSTS.find(x=>x.id==po.dataset.post);if(p){$('#postT').textContent=p.title;$('#postB').innerHTML=(p.image?`<img src="${esc(SAFE(p.image))}" alt="" style="border-radius:14px;margin-bottom:14px">`:'')+String(p.body||'').split(/\n\s*\n|\n/).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('')+`<a class="btn b-bl" href="#contact" data-pclose>Ask us a question</a>`;$('#postDlg').classList.add('on');$('#postDlg .x').focus()}}
  if(e.target.closest('[data-pclose]')||e.target.id=='postDlg')$('#postDlg').classList.remove('on');
});
$('#cartBtn').addEventListener('click',()=>{drawCart();$('#drawer').classList.add('on');$('#drawer .ib[data-close]').focus()});
addEventListener('keydown',e=>{if(e.key=='Escape'){$('#drawer').classList.remove('on');$('#postDlg').classList.remove('on')}});
function waForm(f,ok,build){
  $(f).addEventListener('submit',e=>{e.preventDefault();const o=$(ok);o.innerHTML=`Your message is ready. <a href="${esc(wa(build()))}" target="_blank" rel="noopener" style="font-weight:700">Open WhatsApp to send it</a>, or call ${esc((S.phones||[])[0]||'')}.`;o.classList.add('on')});
}
waForm('#repairForm','#rOk',()=>`Repair booking\nName: ${$('#rName').value}\nPhone: ${$('#rPhone').value}\nDevice: ${$('#rDevice').value}\nService: ${$('#rService').value}\nIssue: ${$('#rIssue').value}`);
waForm('#contactForm','#cOk',()=>`Hello ${S.name},\n${$('#cMsg').value}\n— ${$('#cName').value} ${$('#cPhone').value}`);
$('#newsForm').addEventListener('submit',e=>{e.preventDefault();const o=$('#nOk');o.textContent='Thanks. Email sign-up is not connected yet, so nothing was saved. Follow @Greatness_It_Complex for new stock.';o.classList.add('on');e.target.reset()});

/* ---------- load data ---------- */
const get=f=>fetch(f+'?v='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.json()});
Promise.all([get('data/site.json'),get('data/products.json'),get('data/posts.json')]).then(([s,p,b])=>{
  S=s;P=(p.products||[]).filter(x=>!x.hidden);POSTS=(b.posts||[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  CATS=S.categories||[];GROUPS=[...new Set(CATS.map(c=>c.group))];
  renderAll();route();
}).catch(err=>{
  document.querySelector('main').insertAdjacentHTML('afterbegin',`<p class="loading">The shop could not load its product list (${esc(err.message)}). Refresh the page, or call us.</p>`);
});
}
