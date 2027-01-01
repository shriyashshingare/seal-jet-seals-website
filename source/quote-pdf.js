/* Turns the quote form into an A4 PDF in the visitor's own browser. Nothing is uploaded.
   The page is drawn as a picture first, so names in Hindi or Marathi and the seal drawings come out right. */
const QP={W:1240,H:1754,S:1.5,M:100,img:{}};
const qpReady=list=>Promise.all(['img/logo.svg',...list.map(x=>`img/${BY[x.c.toLowerCase()].k}.webp`)].map(s=>{if(!QP.img[s]){QP.img[s]=new Image();QP.img[s].src=s}return QP.img[s].decode().catch(()=>{})}).concat(["600 30px 'Saira Semi Condensed'","400 30px 'IBM Plex Sans'","500 30px 'IBM Plex Sans'","600 30px 'IBM Plex Sans'"].map(f=>document.fonts?.load(f).catch(()=>{}))));
/* The request travels inside its own link, after the #, which browsers never send to a server.
   - and . replace + and / so that WhatsApp does not read the link as bold or italic; the last z keeps a dot off the end. */
const qpPack=d=>{const e=n=>{const b=new TextEncoder().encode(JSON.stringify([1,d.day,d.name,d.company,d.reply,n,d.items.map(x=>{const m=MT.findIndex(m=>m.nm===x.mat||m.was===x.mat);return[x.c,sizesOf(x),m,x.q||'']})]));return btoa(Array.from(b,c=>String.fromCharCode(c)).join('')).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'.')+'z'},s=e(d.note);return s.length>1800?e(d.note?'Please see the message.':''):s};
function qpUnpack(h){try{const s=h.replace(/^#/,'').replace(/z$/,'').replace(/-/g,'+').replace(/\./g,'/'),a=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))),t=(v,n)=>String(v??'').slice(0,n);if(a[0]!==1||!/^\d{4}-\d\d-\d\d$/.test(a[1]))return null;
 const items=a[6].slice(0,40).filter(x=>BY[t(x[0],20).toLowerCase()]).map(x=>{const it={c:BY[t(x[0],20).toLowerCase()].c,q:t(x[3],30),mat:MT[x[2]]?.nm};for(const k of SIZES[it.c].f)if(x[1]?.[k])it[k]=t(x[1][k],30);return it});return{day:a[1],name:t(a[2],120),company:t(a[3],120),reply:t(a[4],120),note:t(a[5],3000),items}}catch{return null}}
const qpDate=d=>{const[y,m,n]=d.split('-');return new Date(y,m-1,n).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})};
const qpShow=(el,d)=>{const pages=qpPages(d);el.replaceChildren(...pages.map((c,i)=>{const m=new Image();m.src=c.toDataURL('image/jpeg',.88);m.width=c.width;m.height=c.height;m.alt=i?`Request for quotation, page ${i+1}`:`Request for quotation from ${d.name}. ${d.items.map(x=>x.c+': '+lines(x).join(', ')).join('. ')} ${d.note}`;return m}));return pages};
function qpPages(d){const{W,H,S,M}=QP,R=W-M,pages=[],INK='#14212B',MUT='#5B6B76',RED='#D0121F',LINE='#D5DEE3',T="'IBM Plex Sans',Arial,sans-serif",D="'Saira Semi Condensed',Arial,sans-serif";let g,y;
 const t=(s,x,Y,font,c=INK,al='left')=>{g.font=font;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,Y)},rule=(Y,c=LINE,h=2)=>{g.fillStyle=c;g.fillRect(M,Y,R-M,h)};
 const wrap=(s,font,w)=>{g.font=font;const out=[];for(const para of String(s).split(/\r?\n/)){let l='';for(let word of para.split(/\s+/)){while(g.measureText(word).width>w){let n=word.length;while(n>1&&g.measureText(word.slice(0,n)).width>w)n--;if(l){out.push(l);l=''}out.push(word.slice(0,n));word=word.slice(n)}const q=l?l+' '+word:word;if(g.measureText(q).width>w){out.push(l);l=word}else l=q}out.push(l)}return out};
 const page=()=>{const c=document.createElement('canvas');c.width=W*S;c.height=H*S;g=c.getContext('2d');g.scale(S,S);g.fillStyle='#fff';g.fillRect(0,0,W,H);pages.push(c);y=M;if(pages.length>1){t('Request for quotation, continued',M,y+10,`500 22px ${T}`,MUT);y+=50}};
 const room=h=>{if(y+h>H-170)page()};
 page();const lg=QP.img['img/logo.svg'];if(lg?.complete&&lg.naturalWidth)g.drawImage(lg,M,M,280,92);
 t('Request for quotation',R,M+44,`600 42px ${D}`,INK,'right');t(qpDate(d.day),R,M+82,`500 24px ${T}`,MUT,'right');y=M+150;rule(y,RED,4);y+=56;
 const mid=M+(R-M)/2+20,cw=(R-M)/2-40,y0=y;t('From',M,y,`500 22px ${T}`,MUT);t('To',mid,y,`500 22px ${T}`,MUT);
 const col=(x,rows)=>{let Y=y0+40;rows.forEach(([s,b])=>{for(const l of wrap(s,`${b?600:400} ${b?28:24}px ${T}`,cw)){t(l,x,Y,`${b?600:400} ${b?28:24}px ${T}`);Y+=b?40:34}});return Y};
 y=Math.max(col(M,[[d.name,1],...(d.company?[[d.company]]:[]),[d.reply]]),col(mid,[['Seal Jet Seals',1],['MIDC, Bhosari, Pune 411026'],[CO.mail],[CO.m1]]))+30;
 if(d.items.length){t(d.items.length===1?'Seal needed':'Seals needed',M,y+30,`600 32px ${D}`);y+=56;rule(y);
  d.items.forEach((x,n)=>{const p=BY[x.c.toLowerCase()],rows=lines(x).map(l=>{const i=l.indexOf(': ');return[l.slice(0,i),l.slice(i+2)]});g.font=`400 24px ${T}`;
   const body=rows.map(([a,b])=>[a,wrap(b,`600 24px ${T}`,R-M-560)]),h=Math.max(230,98+body.reduce((s,b)=>s+b[1].length*36,0)+24);room(h);
   const im=QP.img[`img/${p.k}.webp`];if(im?.complete&&im.naturalWidth){const w=im.naturalWidth/p.n,k=im.naturalHeight/p.r;g.drawImage(im,(p.i%p.n)*w,Math.floor(p.i/p.n)*k,w,k,M,y+24,210,210*k/w)}
   t(`${n+1}. ${p.c}`,M+250,y+56,`600 32px ${D}`);t(FM[p.k][2],R,y+54,`400 24px ${T}`,MUT,'right');let Y=y+102;for(const[a,b]of body){t(a,M+250,Y,`400 24px ${T}`,MUT);for(const l of b){t(l,M+560,Y,`600 24px ${T}`);Y+=36}}y+=h;rule(y)})}
 if(d.note){const ls=wrap(d.note,`400 26px ${T}`,R-M);room(140);y+=60;t(d.items.length?'Other details':'What is needed',M,y,`600 32px ${D}`);y+=46;for(const l of ls){room(40);t(l,M,y,`400 26px ${T}`);y+=38}}
 pages.forEach((c,i)=>{g=c.getContext('2d');rule(H-130);t('Made on the Seal Jet Seals website. Seal Jet Seals will reply with price and delivery.',M,H-88,`400 21px ${T}`,MUT);t(`${i+1}/${pages.length}`,R,H-88,`400 21px ${T}`,MUT,'right')});
 return pages}
function qpFile(pages){const parts=[],off=[];let len=0;const enc=new TextEncoder(),put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length},obj=(n,f)=>{off[n]=len;put(`${n} 0 obj\n`);f();put('\nendobj\n')};
 put('%PDF-1.4\n');obj(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>put(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`));
 pages.forEach((c,i)=>{const n=3+i*3,b=Uint8Array.from(atob(c.toDataURL('image/jpeg',.88).split(',')[1]),x=>x.charCodeAt(0)),s='q 595.28 0 0 841.89 0 0 cm /I Do Q';
  obj(n,()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n+1} 0 R>>>>/Contents ${n+2} 0 R>>`));
  obj(n+1,()=>{put(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`);put(b);put('\nendstream')});
  obj(n+2,()=>put(`<</Length ${s.length}>>\nstream\n${s}\nendstream`))});
 const x=len,N=3+pages.length*3;put(`xref\n0 ${N}\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 return new File(parts,'Seal Jet quotation request.pdf',{type:'application/pdf'})}
async function request(){const $=s=>document.querySelector(s),d=qpUnpack(location.hash);$('#rq0').hidden=!!d;$('#rq1').hidden=!d;if(!d)return;await qpReady(d.items);const pages=qpShow($('#rqp'),d);$('#rqs').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(qpFile(pages));a.href=u;a.download='Seal Jet quotation request.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}}
