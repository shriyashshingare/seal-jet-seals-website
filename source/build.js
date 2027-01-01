// Run "node build.js" in this folder. It writes one .html file per page into the folder above, which GitHub Pages serves.
const fs=require('fs'),vm=require('vm'),path=require('path');process.chdir(__dirname);
const OUT=path.join(__dirname,'..'),JS=["data.js","art.js","guides.js","size-check.js","parts.js","quote-pdf.js","site.js"];
const FONT='<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Saira+Semi+Condensed:wght@500;600&family=Share+Tech&display=swap">';
const SITE='https://shriyashshingare.github.io/seal-jet-seals-website/'; // the address of the website. Change it when the website moves.
const NOINDEX=true; // keeps search engines away from this sample. Set to false when it becomes the real website.
for(const f of fs.readdirSync(OUT))if(f.endsWith('.html'))fs.unlinkSync(path.join(OUT,f));
for(const f of[...JS,'site.css'])fs.copyFileSync(f,path.join(OUT,f));
fs.cpSync('img',path.join(OUT,'img'),{recursive:true});
const ctx=vm.createContext({});
vm.runInContext(JS.map(f=>fs.readFileSync(f,'utf8')).join('\n')+';globalThis.X={ROUTES,page,shell,L,esc}',ctx);
const{ROUTES,page,shell,L,esc}=ctx.X;
for(const r of ROUTES){const p=page(r);fs.writeFileSync(path.join(OUT,L(r)),`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(r==='home'?p.t:p.t+' | Seal Jet Seals')}</title><meta name="description" content="${esc(p.d)}"><meta name="viewport" content="width=device-width,initial-scale=1">${NOINDEX||r==='request'?'<meta name="robots" content="noindex">':''}${r==='request'?`<meta property="og:title" content="Request for quotation"><meta property="og:description" content="Open to see the seals, sizes and drawings, and save the PDF."><meta property="og:image" content="${SITE}img/request-card.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`:''}${FONT}<link rel="stylesheet" href="site.css"></head>
<body data-route="${r}">${shell(r,p.h)}${JS.map(f=>`<script src="${f}"></script>`).join('')}</body></html>`)}
// the lists were called "-shapes" at first: old links go on to the new pages
for(const r of ROUTES.filter(r=>r.endsWith('-profiles')))fs.writeFileSync(path.join(OUT,L(r.replace('-profiles','-shapes'))),`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Seal Jet Seals</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${L(r)}"><a href="${L(r)}">This page has moved</a></html>`);
console.log(ROUTES.length,'pages');
