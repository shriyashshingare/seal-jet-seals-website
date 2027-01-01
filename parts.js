/* A customer's own parts list: [their number, description or size, quantity]. Typed in rows, or pasted from Excel or an email. */
const PMAX=60,UOM=/^(ea|each|nos?|numbers?|pcs?|pieces?|sets?|kits?|pairs?|prs?|m|mtrs?|meters?|metres?|mm|kgs?|pkt|box|rolls?|au|st)\.?$/i,QTY=/^\d+([.,]\d+)?$/;
function partsCells(text){const rows=[];let row=[],c='',q=false;text=text.replace(/\r\n?/g,'\n');
 if(!text.includes('\t'))return text.split('\n').map(l=>{l=l.trim();if(/\|/.test(l))return l.split('|').map(x=>x.trim()).filter(Boolean);return l.split(/ {2,}/)});
 for(let i=0;i<text.length;i++){const h=text[i];if(q){if(h==='"'){if(text[i+1]==='"'){c+='"';i++}else q=false}else c+=h}else if(h==='"'&&!c&&/"\s*(\t|\n|$)/.test(text.slice(i+1)))q=true;else if(h==='\t'){row.push(c);c=''}else if(h==='\n'){row.push(c);rows.push(row);row=[];c=''}else c+=h}
 row.push(c);rows.push(row);return rows}
function partsParse(text,html){let rows=null;
 if(html&&/<table/i.test(html)){const t=[...new DOMParser().parseFromString(html,'text/html').querySelectorAll('table')].filter(t=>!t.querySelector('table')).sort((a,b)=>b.rows.length-a.rows.length)[0];if(t)rows=[...t.rows].map(r=>[...r.cells].map(c=>c.textContent))}
 rows=(rows||partsCells(text)).map(r=>r.map(x=>x.replace(/\s+/g,' ').trim())).filter(r=>r.some(Boolean));if(!rows.length)return[];
 /* a heading row tells us which column is which */
 let map=null;const H=rows[0];if(H.length>1&&H.every(x=>!/\d{2}/.test(x))){const f=re=>H.findIndex(x=>re.test(x)),m={q:f(/qty|quantity|required|reqd/i),u:f(/^(uom|unit|units|u\/m|um)$|unit of/i),d:f(/desc|short ?text|particular|specification|size|details/i),n:f(/material|item|part|code|number/i)};if(m.d<0&&m.n>=0&&H.length<4&&m.q>=0){m.d=m.n;m.n=-1}if(m.d>=0||m.q>=0){map=m;rows=rows.slice(1)}}
 /* a line break inside a cell can split one row in two: join the halves */
 if(map)for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1];if(a.length<H.length&&a.length+b.length-1===H.length)rows.splice(i,2,[...a.slice(0,-1),a.at(-1)+' '+b[0],...b.slice(1)])}
 const serial=rows.length>1&&rows.every((r,i)=>r.length>2&&parseInt(r[0],10)===i+1&&/^\d+[.)]?$/.test(r[0])),out=[];
 for(let r of rows){let n='',d='',q='',u='';
  if(map&&r.length>1){const used=Object.values(map).filter(x=>x>=0);n=r[map.n]||'';q=r[map.q]||'';u=r[map.u]||'';d=map.d>=0?r[map.d]||'':r.filter((_,i)=>!used.includes(i)).join(' ')}
  else if(r.length>1){if(serial)r=r.slice(1);else r=[...r];for(let i=r.length-1;i>0&&!(q&&u);i--){const m=r[i].match(/^(\d+(?:[.,]\d+)?)\s*([a-z]+\.?)$/i);if(!q&&QTY.test(r[i])){q=r[i];r.splice(i,1)}else if(!u&&UOM.test(r[i])){u=r[i];r.splice(i,1)}else if(!q&&m&&UOM.test(m[2])){q=m[1];u=m[2];r.splice(i,1)}}r=r.filter(Boolean);if(r.length>1&&/\d/.test(r[0])&&!/\s/.test(r[0]))n=r.shift();d=r.join(' ')}
  else{d=r[0];let m=d.match(/^(.+?)[\s,:-]+(ea|each|nos?|pcs?|sets?|kits?)\.?\s+(\d+)$/i);if(m){d=m[1];u=m[2];q=m[3]}else if(m=d.match(/^(.+?)[\s,:-]+(\d+)\s*(ea|each|nos?|pcs?|sets?|kits?)\.?$/i)){d=m[1];q=m[2];u=m[3]}
   if(q&&(m=d.match(/^((?=\S*\d)[A-Z0-9][A-Z0-9/.-]{5,})\s+(.+)$/i))&&!/^\d+([.,]\d+)?[x*×]/i.test(m[1])){n=m[1];d=m[2]}}
  if(n||d)out.push([n.slice(0,40),d.slice(0,160),[q,u].filter(Boolean).join(' ').slice(0,20)])}
 return out}
const partsLine=p=>[p[0],p[1],p[2]&&'quantity '+p[2]].filter(Boolean).join(', ');
function partsUI(dr,keep){const box=document.querySelector('#parts'),rows=box.querySelector('#prs'),pa=box.querySelector('#ppa'),note=box.querySelector('#pno');if(!Array.isArray(dr.parts))dr.parts=[];
 const clean=()=>dr.parts.filter(p=>p[0].trim()||p[1].trim()),F=[['Your item number','pn'],['Description, part code or size','pd'],['Quantity','pq']];
 const draw=()=>{if(!dr.parts.length)dr.parts=[['','','']];rows.replaceChildren(...dr.parts.map((p,i)=>{const d=document.createElement('div');d.className='prw';d.setAttribute('role','group');d.setAttribute('aria-label','Part '+(i+1));F.forEach(([t,c],k)=>{const l=document.createElement('label'),s=document.createElement('span'),n=document.createElement('input');l.className=c;s.textContent=t;n.value=p[k];n.maxLength=[40,160,20][k];n.autocomplete='off';n.oninput=()=>{p[k]=n.value;keep()};n.onpaste=paste;l.append(s,n);d.append(l)});const x=document.createElement('button');x.type='button';x.textContent='Remove';x.setAttribute('aria-label','Remove part '+(i+1));x.onclick=()=>{dr.parts.splice(i,1);keep();draw()};d.append(x);return d}))};
 const add=got=>{const old=clean(),all=[...old,...got];dr.parts=all.slice(0,PMAX);keep();draw();note.textContent=all.length>PMAX?`Only the first ${PMAX} parts fit here. Please send the full list as a file with your message.`:`${got.length} ${got.length===1?'part':'parts'} added. Please check the rows.`};
 function paste(e){const c=e.clipboardData,t=c?.getData('text/plain')||'',h=c?.getData('text/html')||'';if(e.currentTarget!==pa&&!/[\t\n]/.test(t.trim()))return;const got=partsParse(t,h);if(got.length){e.preventDefault();pa.value='';add(got)}}
 pa.onpaste=paste;box.querySelector('#pad').onclick=()=>{const got=partsParse(pa.value,'');if(got.length){pa.value='';add(got)}else pa.focus()};
 box.querySelector('#par').onclick=()=>{if(dr.parts.length<PMAX)dr.parts.push(['','','']);draw();rows.lastChild.querySelector('input').focus()};
 const jump=()=>{if(location.hash==='#parts'){box.open=true;box.scrollIntoView()}};draw();if(clean().length)box.open=true;jump();addEventListener('hashchange',jump);return clean}
