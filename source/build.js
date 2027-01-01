// Run "node build.js" in this folder. It writes one .html file per page into the folder above, which GitHub Pages serves.
const fs=require('fs'),vm=require('vm'),path=require('path');process.chdir(__dirname);
const OUT=path.join(__dirname,'..'),JS=["data.js","art.js","guides.js","parts.js","site.js"];
const FONT='<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Saira+Semi+Condensed:wght@500;600&family=Share+Tech&display=swap">';
const NOINDEX=true; // keeps search engines away from this sample. Set to false when it becomes the real website.
for(const f of fs.readdirSync(OUT))if(f.endsWith('.html'))fs.unlinkSync(path.join(OUT,f));
for(const f of[...JS,'site.css'])fs.copyFileSync(f,path.join(OUT,f));
fs.cpSync('img',path.join(OUT,'img'),{recursive:true});
// the address of each file changes with its contents, so browsers never use an old saved copy
const V={},ver=f=>V[f]??=require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0,8);
const ctx=vm.createContext({});
vm.runInContext(['sizes.js',...JS].map(f=>fs.readFileSync(f,'utf8')).join('\n')+';globalThis.X={ROUTES,page,shell,L,esc}',ctx);
const{ROUTES,page,shell,L,esc}=ctx.X;
for(const r of ROUTES){const p=page(r);fs.writeFileSync(path.join(OUT,L(r)),`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(r==='home'?p.t:p.t+' | Seal Jet Seals')}</title><meta name="description" content="${esc(p.d)}"><meta name="viewport" content="width=device-width,initial-scale=1">${NOINDEX?'<meta name="robots" content="noindex">':''}${FONT}<link rel="stylesheet" href="site.css?v=${ver('site.css')}"></head>
<body data-route="${r}">${shell(r,p.h)}${JS.map(f=>`<script src="${f}?v=${ver(f)}"></script>`).join('')}</body></html>`)}
// the lists were called "-shapes" at first: old links go on to the new pages
for(const r of ROUTES.filter(r=>r.endsWith('-profiles')))fs.writeFileSync(path.join(OUT,L(r.replace('-profiles','-shapes'))),`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Seal Jet Seals</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${L(r)}"><a href="${L(r)}">This page has moved</a></html>`);
console.log(ROUTES.length,'pages');
