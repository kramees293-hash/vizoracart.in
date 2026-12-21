/* Products are written in js/products.js. Edit them there, not here.
   Every page (index, about, shop, gallery, product, contact, cart) loads products.js and then this file. */
const P=(window.PRODUCTS||[]).map((d,i)=>{
  const p={id:i,name:(d.name||"").trim()||"Product "+(i+1),desc:(d.desc||"").trim(),price:parseFloat(d.price),mrp:parseFloat(d.mrp)||0,rate:String(d.rating||"").trim(),cnt:String(d.reviews||"").trim(),cat:(d.category||"Other").trim(),show:String(d.show||"").toLowerCase().split(/\s+/).filter(Boolean)};
  if(isNaN(p.price))console.warn("Product "+(i+1)+" ("+p.name+") has no valid price in js/products.js");
  return p;
});
const $=s=>document.querySelector(s);
const inr=n=>"₹"+n.toLocaleString("en-IN");
const WA=(document.body.dataset.whatsapp||"").replace(/\D/g,"");
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a=>{a.href="https://wa.me/"+WA});
const qs=new URLSearchParams(location.search);
const TRUCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>';
function pricing(p){
  const sale=p.price,mrp=p.mrp>sale?p.mrp:0;
  return {sale,mrp,disc:mrp?Math.round((1-sale/mrp)*100):0,save:mrp?mrp-sale:0,rate:p.rate,cnt:p.cnt};
}
/* Photos: images/product<N>-1 ... product<N>-4 (jpg, png or webp). N = product number in the list P (1 = first product). */
const EXT=["jpg","png","webp","jpeg"];
const probe=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(u);i.onerror=()=>r(null);i.src=u});
const slotMemo={};
const slots=n=>slotMemo[n]||(slotMemo[n]=(async()=>{const out=[];for(let k=1;k<=4;k++){const f=(await Promise.all(EXT.map(e=>probe(`images/product${n}-${k}.${e}`)))).find(Boolean);if(!f)break;out.push(f)}return out})());
function hydrate(){
  document.querySelectorAll(".media:not([data-done])").forEach(m=>{m.dataset.done=1;slots(m.dataset.n).then(u=>{if(!u.length)return;const im=new Image();im.className="ph";im.alt=P[m.dataset.n-1].name;im.decoding="async";im.src=u[0];m.append(im);m.classList.add("has")})});
  document.querySelectorAll("img[data-n]:not([data-done])").forEach(im=>{im.dataset.done=1;slots(im.dataset.n).then(u=>{if(u[0])im.src=u[0];else im.removeAttribute("src")})});
}
function card(p,o={}){
  const {sale,mrp,disc,save,rate,cnt}=pricing(p),n=p.id+1;
  const tag=o.tag?`<span class="tag2">${o.tag}</span>`:"";
  const off=disc?`<span class="tag">${disc}% off</span>`:"";
  const stars=rate?`<span class="rate"><i>★</i> ${rate}${cnt?` <em>(${cnt})</em>`:""}</span>`:"";
  return `<article class="card">${off}${tag}<a class="media" href="product.html?id=${n}" data-n="${n}" aria-label="View ${p.name}"><span class="phf"><b>${p.name}</b><small>Product photo</small></span></a>
  <div>${stars}<h3><a href="product.html?id=${n}">${p.name}</a></h3>
  <span class="price"><b>${inr(sale)}</b>${mrp?` <s>${inr(mrp)}</s>`:""}</span>
  ${save?`<span class="save">Save ${inr(save)}</span>`:""}
  <span class="free">${TRUCK} FREE DELIVERY</span>
  <div class="acts"><button class="btn buy" data-add="${p.id}" data-price="${sale}" data-buy="1">Buy Now</button></div></div></article>`;
}
const fill=(id,list,o)=>{const e=$(id);if(!e)return;e.innerHTML=list.map(p=>card(p,o)).join("");const s=e.closest(".sec");if(s)s.style.display=list.length?"":"none";hydrate()};

/* ---------- Gallery: category chips, search, sort ---------- */
const cats=["All",...new Set(P.map(p=>p.cat))];
let cat="All";
{const cp=qs.get("cat");if(cp&&cats.includes(cp))cat=cp}
const chipsEl=$("#chips");
if(chipsEl)chipsEl.innerHTML=cats.map(c=>`<button class="chip${c===cat?" on":""}" type="button" data-chip="${c.replace(/&/g,"&amp;").replace(/"/g,"&quot;")}" aria-pressed="${c===cat}">${c.replace(/&/g,"&amp;")}</button>`).join("");
const wish=new Set();
function applyWish(){document.querySelectorAll("[data-wish]").forEach(x=>{const on=wish.has(+x.dataset.wish);x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)})}
function renderShop(){
  const all=$("#all");if(!all)return;
  const q=($("#q")?$("#q").value:"").trim().toLowerCase(),so=$("#sort")?$("#sort").value:"";
  let l=P.filter(p=>(cat==="All"||p.cat===cat)&&p.name.toLowerCase().includes(q));
  if(so==="lo")l=[...l].sort((a,b)=>a.price-b.price);
  if(so==="hi")l=[...l].sort((a,b)=>b.price-a.price);
  if(so==="az")l=[...l].sort((a,b)=>a.name.localeCompare(b.name));
  const sc=$("#shopcount");if(sc)sc.textContent="Showing "+l.length+(l.length===1?" product":" products");
  all.innerHTML=l.length?l.map(p=>card(p)).join(""):"<p>No products found. Try a different search or category.</p>";
  applyWish();renderCmp();hydrate();
}
if($("#q"))$("#q").oninput=renderShop;
if($("#sort"))$("#sort").onchange=renderShop;
document.addEventListener("click",e=>{
  const c=e.target.closest("[data-chip]");if(!c)return;
  cat=c.dataset.chip;if($("#q"))$("#q").value="";
  document.querySelectorAll("#chips .chip").forEach(x=>{const on=x.dataset.chip===cat;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});renderShop();
});

/* ---------- Home and Shop product rows ---------- */
const by=k=>P.filter(p=>p.show.includes(k));
fill("#trending",by("trending"),{tag:"Trending"});
fill("#best",by("best"),{tag:"Best seller"});
fill("#shopbest",by("best"),{tag:"Best seller"});
fill("#shoptrend",by("trending"),{tag:"Trending"});
fill("#fresh",by("new"),{tag:"New"});
fill("#offers",by("offer"));

/* ---------- Cart (saved in the browser, so it stays when you move between pages) ---------- */
const CART_KEY="vizoracart_cart";
let cart={};
try{
  const raw=JSON.parse(localStorage.getItem(CART_KEY)||"{}")||{};
  Object.keys(raw).forEach(k=>{if(P[k]&&raw[k]&&raw[k].q>0&&!isNaN(raw[k].price))cart[k]={q:Math.floor(raw[k].q),price:+raw[k].price}});
}catch(e){cart={}}
const saveCart=()=>{try{localStorage.setItem(CART_KEY,JSON.stringify(cart))}catch(e){}};
const cmp=[];
function renderCart(){
  const ids=Object.keys(cart);
  const cn=$("#count");if(cn)cn.textContent=ids.reduce((t,k)=>t+cart[k].q,0);
  const items=$("#items");if(!items)return;
  items.innerHTML=ids.length?ids.map(k=>{
    const p=P[k],c=cart[k];
    return `<div class="row"><img data-n="${p.id+1}" alt="">
    <div><strong>${p.name}</strong><br><span class="price">${inr(c.price)}</span></div>
    <div class="qty"><button data-dec="${k}" aria-label="Decrease">−</button><span>${c.q}</span><button data-inc="${k}" aria-label="Increase">+</button></div>
    <button class="rm" data-rm="${k}" aria-label="Remove ${p.name}">✕</button></div>`;
  }).join(""):"<p>Your cart is empty. <a href='shop.html'>Start shopping</a></p>";
  hydrate();
  const t=ids.reduce((s,k)=>s+cart[k].price*cart[k].q,0);
  const tt=$("#total");if(tt)tt.textContent=ids.length?"Total: "+inr(t):"";
  const co=$("#checkout");
  if(co){
    co.style.display=ids.length?"":"none";
    const lines=ids.map(k=>"- "+P[k].name+" x"+cart[k].q+" = "+inr(cart[k].price*cart[k].q)).join("\n");
    co.href="https://wa.me/"+WA+"?text="+encodeURIComponent("Hi, I want to order:\n"+lines+"\nTotal: "+inr(t));
  }
}
function renderCmp(){
  const b=$("#cmp");if(!b)return;
  b.hidden=!cmp.length;
  b.innerHTML="<strong>Compare</strong>"+cmp.map(k=>`<span>${P[k].name}: ${inr(P[k].price)}</span>`).join("")+(cmp.length>1?"":"<em>Pick one more to compare</em>")+`<button data-cmpclear="1">Clear</button>`;
  document.querySelectorAll("[data-cmp]").forEach(x=>{const on=cmp.includes(+x.dataset.cmp);x.classList.toggle("on",on);x.setAttribute("aria-pressed",on)});
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const d=b.dataset;
  if(d.add!==undefined){
    const c=cart[d.add];if(c)c.q++;else cart[d.add]={q:1,price:+d.price};
    saveCart();
    if(d.buy){location.href="cart.html";return}
    b.textContent="Added ✓";setTimeout(()=>b.textContent="Add to cart",1200);
  }
  else if(d.inc!==undefined)cart[d.inc].q++;
  else if(d.dec!==undefined){if(--cart[d.dec].q<1)delete cart[d.dec];}
  else if(d.rm!==undefined)delete cart[d.rm];
  else if(d.wish!==undefined){const k=+d.wish;wish.has(k)?wish.delete(k):wish.add(k);applyWish();return}
  else if(d.cmp!==undefined){const id=+d.cmp,i=cmp.indexOf(id);if(i>=0)cmp.splice(i,1);else{if(cmp.length>=3)cmp.shift();cmp.push(id)}renderCmp();return}
  else if(d.cmpclear!==undefined){cmp.length=0;renderCmp();return}
  else return;
  saveCart();renderCart();
});

/* ---------- Forms ---------- */
const cf=$("#cform");
if(cf)cf.onsubmit=e=>{
  e.preventDefault();
  const f=e.target,v=n=>f.elements[n].value.trim();
  const t="Hi, I am "+v("n")+(v("p")?" ("+v("p")+")":"")+". "+v("s")+": "+v("m")+" (Email: "+v("e")+")";
  window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(t),"_blank","noopener");
  f.reset();
  $("#sent").textContent="Opening WhatsApp so you can send your message.";
};
const nf=$("#nform");
if(nf)nf.onsubmit=e=>{e.preventDefault();e.target.reset();$("#nmsg").textContent="You are subscribed. Check your inbox for your code."};

/* ---------- Product page (product.html?id=3) ---------- */
function renderProduct(n){
  const p=P[n-1];if(!p){location.replace("gallery.html");return}
  const {sale,mrp,disc,save,rate,cnt}=pricing(p);
  document.title=p.name+" | vizoracart";
  $("#pcrumb").textContent=p.name;
  $("#pdp").innerHTML=`<div class="pg"><div class="pg-main">${disc?`<span class="tag">${disc}% off</span>`:""}
    <div class="pg-track" id="pgtrack" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${p.name} photos"><div class="pg-slide"><span class="phf"><b>${p.name}</b><small>Product photo</small></span></div></div></div>
    <div class="pg-thumbs" id="pgthumbs" hidden></div></div>
  <div class="pi"><h1>${p.name}</h1>
    ${rate?`<div class="prate"><span class="rate"><i>★</i> ${rate}</span>${cnt?`<span class="rv">${cnt} reviews</span>`:""}</div>`:""}
    <div class="pprice"><b>${inr(sale)}</b>${mrp?`<s>${inr(mrp)}</s><span class="save">Save ${inr(save)}</span>`:""}</div>
    ${p.desc?`<p class="pdesc">${p.desc}</p>`:""}
    <span class="free">${TRUCK} FREE DELIVERY</span>
    <div class="pbuy"><button class="btn buy" data-add="${p.id}" data-price="${sale}" data-buy="1">Buy Now</button><button class="btn ghost" data-add="${p.id}" data-price="${sale}">Add to cart</button></div>
    <ul class="pnotes">${($("#pdpnotes")||{}).innerHTML||""}</ul></div>`;
  slots(n).then(u=>{
    if(!u.length)return;
    const tr=$("#pgtrack"),th=$("#pgthumbs"),main=tr.parentElement,m=u.length;
    tr.innerHTML=u.map((x,i)=>`<div class="pg-slide"><img src="${x}" alt="${p.name}, photo ${i+1} of ${m}" decoding="async"></div>`).join("");
    if(m<2)return;
    th.innerHTML=u.map((x,i)=>`<button type="button" class="pt${i?"":" on"}" data-i="${i}" aria-label="Show photo ${i+1} of ${m}" aria-current="${i?"false":"true"}"><img src="${x}" alt=""></button>`).join("");
    th.hidden=false;
    main.insertAdjacentHTML("beforeend",'<button type="button" class="pg-a pg-p" aria-label="Previous photo">&#8249;</button><button type="button" class="pg-a pg-n" aria-label="Next photo">&#8250;</button>');
    const beh=matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
    const cur=()=>Math.round(tr.scrollLeft/tr.clientWidth);
    const go=i=>tr.scrollTo({left:((i%m)+m)%m*tr.clientWidth,behavior:beh});
    tr.addEventListener("scroll",()=>{const c=cur();th.querySelectorAll(".pt").forEach((b,i)=>{b.classList.toggle("on",i===c);b.setAttribute("aria-current",i===c)})},{passive:true});
    th.onclick=e=>{const b=e.target.closest(".pt");if(b)go(+b.dataset.i)};
    main.querySelector(".pg-p").onclick=()=>go(cur()-1);
    main.querySelector(".pg-n").onclick=()=>go(cur()+1);
    tr.onkeydown=e=>{if(e.key==="ArrowLeft"){e.preventDefault();go(cur()-1)}else if(e.key==="ArrowRight"){e.preventDefault();go(cur()+1)}};
  });
}

/* ---------- Start ---------- */
const pageName=document.body.dataset.page;
const navKey=pageName==="product"?"gallery":pageName;
document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",!!a.dataset.p&&a.dataset.p===navKey));
if(pageName==="product")renderProduct(parseInt(qs.get("id"),10));
renderCart();renderShop();
