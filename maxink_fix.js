// MaxInk 0.14.8 patch:
// 1. Paste web HTML as Markdown.
// 2. Keep the reading position when switching reading mode.
// 3. Show source line numbers in reading mode.
// 4. Insert four spaces when Tab is pressed in the editor.
// 5. Back up the original maxink.exe and replace it automatically.
//
// Usage:
//   node maxink_fix.js "<MaxInk installation directory>\maxink.exe"

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const input = process.argv[2];
if (!input) {
  console.error('Usage: node maxink_fix.js "path\\to\\maxink.exe"');
  process.exit(1);
}

const file = path.resolve(input);
if (!fs.existsSync(file)) {
  throw new Error(`File not found: ${file}`);
}

const marker = Buffer.from('/assets/index-DZKi0ld4.js');
const src = fs.readFileSync(file);
const assetAt = src.indexOf(marker);
if (assetAt < 0) {
  throw new Error('MaxInk 0.14.8 main script marker not found');
}

const script = zlib
  .brotliDecompressSync(src.subarray(assetAt + marker.length))
  .toString('utf8');

const pasteOld =
  'ys.paste=(e,t)=>{if(e.state.readOnly)return!0;e.observer.flush();let r=p8?null:t.clipboardData;return r?(m8(e,r.getData("text/plain")||r.getData("text/uri-list")),!0):(XQ(e),!1)};';
const pasteNew =
  'ys.paste=async(e,t)=>{if(e.state.readOnly)return!0;e.observer.flush();let r=p8?null:t.clipboardData;if(!r)return XQ(e),!1;let a=r.getData("text/plain")||r.getData("text/uri-list"),h=r.getData("text/html");if(h&&a&&/<\\/?(?:p|h[1-6]|ul|ol|li|blockquote|pre|code|table|tr|td|th|strong|b|em|i|a|img|br)\\b/i.test(h)){try{let m=await import("./turndown.browser.es-kLzRgxYD.js"),T=m.default??m,{gfm:G}=await import("./turndown-plugin-gfm.es-DzXe-JUf.js");if(T&&G){let s=new T({headingStyle:"atx",codeBlockStyle:"fenced",bulletListMarker:"-",emDelimiter:"*",strongDelimiter:"**",hr:"---",linkStyle:"inlined"});s.use(G);let d=new DOMParser().parseFromString(h,"text/html"),u=s.turndown(d.body).trim();if(u){m8(e,u);return!0}}}catch(n){console.warn("网页粘贴转换失败，已回退为纯文本",n)}}return m8(e,a),!0};';

const readingOld =
  'async function sy(){Fd=!Fd;const e=document.getElementById("app");if(Fd){ae.textContent="渲染阅读视图…";try{const t=Uxt(await Fg());$t("#reading-view").innerHTML=`<article class="rv-article">${t}</article>`}catch(t){$t("#reading-view").innerHTML=`<article class="rv-article"><p class="rv-err">渲染失败：${an(String(t))}</p></article>`}e.classList.add("reading"),$t("#reading-view").scrollTop=0,ae.textContent="阅读模式（Esc 退出）"}else e.classList.remove("reading"),$t("#reading-view").innerHTML="",ae.textContent="",_t.focus()}';
const readingProgress =
  'async function sy(){Fd=!Fd;const e=document.getElementById("app");if(Fd){const n=_t.scrollDOM,i=Math.max(0,n.scrollHeight-n.clientHeight),s=i>0?n.scrollTop/i:0;ae.textContent="渲染阅读视图…";try{const t=Uxt(await Fg());$t("#reading-view").innerHTML=`<article class="rv-article">${t}</article>`}catch(t){$t("#reading-view").innerHTML=`<article class="rv-article"><p class="rv-err">渲染失败：${an(String(t))}</p></article>`}e.classList.add("reading");const r=$t("#reading-view");requestAnimationFrame(()=>{r.scrollTop=s*Math.max(0,r.scrollHeight-r.clientHeight)}),ae.textContent="阅读模式（Esc 退出）"}else{const r=$t("#reading-view"),n=Math.max(0,r.scrollHeight-r.clientHeight),i=n>0?r.scrollTop/n:0;e.classList.remove("reading"),r.innerHTML="",ae.textContent="",_t.focus(),requestAnimationFrame(()=>{const n=_t.scrollDOM;n.scrollTop=i*Math.max(0,n.scrollHeight-n.clientHeight)})}}';
const readingNew =
  'async function sy(){Fd=!Fd;const e=document.getElementById("app");if(Fd){const n=_t.scrollDOM,i=Math.max(0,n.scrollHeight-n.clientHeight),s=i>0?n.scrollTop/i:0,v=$t("#reading-view"),o=_t.state.doc.toString();ae.textContent="渲染阅读视图…";try{const t=Uxt(await Fg());v.innerHTML=`<style>#reading-view .rv-article{position:relative}#reading-view .rv-article>[data-source-line]{position:relative}#reading-view.show-lines .rv-article{padding-left:5.1rem}#reading-view.show-lines .rv-article>[data-source-line]::before{content:attr(data-source-line);position:absolute;right:calc(100% + 1rem);width:3rem;text-align:right;color:var(--muted);opacity:.5;font:11px/1.8 var(--mono);font-variant-numeric:tabular-nums;user-select:none;pointer-events:none}</style><article class="rv-article">${t}</article>`}catch(t){v.innerHTML=`<article class="rv-article"><p class="rv-err">渲染失败：${an(String(t))}</p></article>`}v.classList.toggle("show-lines",pd);const a=v.querySelector(".rv-article");if(a){const t=rr.lexer(o),l=[];let c=1;for(const h of t){h.type!=="space"&&h.type!=="def"&&l.push(c),c+=(String(h.raw||"").match(/\\n/g)||[]).length}let d=0;for(const h of a.children)h.dataset.sourceLine=String(l[d++]??c)}e.classList.add("reading"),requestAnimationFrame(()=>{v.scrollTop=s*Math.max(0,v.scrollHeight-v.clientHeight)}),ae.textContent="阅读模式（Esc 退出）"}else{const r=$t("#reading-view"),n=Math.max(0,r.scrollHeight-r.clientHeight),i=n>0?r.scrollTop/n:0;e.classList.remove("reading"),r.innerHTML="",ae.textContent="",_t.focus(),requestAnimationFrame(()=>{const n=_t.scrollDOM;n.scrollTop=i*Math.max(0,n.scrollHeight-n.clientHeight)})}}';
const lineToggleOld =
  'function pxt(){pd=!pd,localStorage.setItem("maxink.lineNumbers",pd?"1":"0"),YN(),ae.textContent=pd?"行号 显示":"行号 隐藏"}';
const lineToggleNew =
  'function pxt(){pd=!pd,localStorage.setItem("maxink.lineNumbers",pd?"1":"0"),YN(),$t("#reading-view").classList.toggle("show-lines",pd),ae.textContent=pd?"行号 显示":"行号 隐藏"}';
const tabOld =
  'eu.of([{key:"Mod-s",preventDefault:!0,run:()=>(Su(),!0)},{key:"Mod-Shift-s",preventDefault:!0,run:()=>(XN(),!0)},{key:"Mod-o",preventDefault:!0,run:()=>(yS(),!0)},{key:"Mod-b",run:()=>(_n("**","**"),!0)},{key:"Mod-i",run:()=>(_n("*","*"),!0)},{key:"Mod-k",run:()=>(ry(),!0)}])';
const tabNew =
  'eu.of([{key:"Tab",preventDefault:!0,run:e=>{if(e.state.readOnly)return!1;const t=e.state.replaceSelection("    ");return t.scrollIntoView=!0,e.dispatch(t),!0}},{key:"Mod-s",preventDefault:!0,run:()=>(Su(),!0)},{key:"Mod-Shift-s",preventDefault:!0,run:()=>(XN(),!0)},{key:"Mod-o",preventDefault:!0,run:()=>(yS(),!0)},{key:"Mod-b",run:()=>(_n("**","**"),!0)},{key:"Mod-i",run:()=>(_n("*","*"),!0)},{key:"Mod-k",run:()=>(ry(),!0)}])';

function replaceOnce(text, before, after, label) {
  const at = text.indexOf(before);
  if (at < 0) {
    throw new Error(`${label} target not found (is this MaxInk 0.14.8?)`);
  }
  return text.slice(0, at) + after + text.slice(at + before.length);
}

let patched = script;

if (!patched.includes(pasteNew)) {
  patched = replaceOnce(patched, pasteOld, pasteNew, 'Paste handler');
}

if (!patched.includes(readingNew)) {
  patched = replaceOnce(
    patched,
    patched.includes(readingProgress) ? readingProgress : readingOld,
    readingNew,
    'Reading mode handler',
  );
}

if (!patched.includes(lineToggleNew)) {
  patched = replaceOnce(patched, lineToggleOld, lineToggleNew, 'Line number toggle');
}

if (!patched.includes(tabNew)) {
  patched = replaceOnce(patched, tabOld, tabNew, 'Tab key binding');
}

const compressed = zlib.brotliCompressSync(Buffer.from(patched), {
  params: {
    [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
    [zlib.constants.BROTLI_PARAM_LGWIN]: 22,
  },
});

const output = Buffer.from(src);
compressed.copy(output, assetAt + marker.length);
const compressedEnd = assetAt + marker.length + compressed.length;
const nextAssetAt = src.indexOf(Buffer.from('/assets/'), compressedEnd);
const clearEnd = Math.min(
  output.length,
  compressedEnd + 4096,
  nextAssetAt > compressedEnd ? nextAssetAt - 4096 : compressedEnd,
);
if (clearEnd > compressedEnd) {
  output.fill(0, compressedEnd, clearEnd);
}

if (output.equals(src)) {
  console.log(`Already patched: ${file}`);
  process.exit(0);
}

const verify = zlib
  .brotliDecompressSync(output.subarray(assetAt + marker.length))
  .toString('utf8');
if (
  !verify.includes(pasteNew) ||
  !verify.includes(readingNew) ||
  !verify.includes(lineToggleNew) ||
  !verify.includes(tabNew)
) {
  throw new Error('Patch verification failed');
}

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const backup = `${file}.bak`;
const temp = `${file}.maxink-patch.tmp`;

try {
  fs.writeFileSync(temp, output, { mode: fs.statSync(file).mode });

  if (!fs.existsSync(backup)) {
    fs.copyFileSync(file, backup);
    console.log(`Backup created: ${backup}`);
  } else {
    console.log(`Backup kept: ${backup}`);
  }

  const beforeHash = sha256(fs.readFileSync(file));
  fs.copyFileSync(temp, file);
  const afterHash = sha256(fs.readFileSync(file));

  console.log(`Patched: ${file}`);
  console.log(`SHA-256 before: ${beforeHash}`);
  console.log(`SHA-256 after:  ${afterHash}`);
  console.log(
    'Patches: web HTML paste + reading-mode scroll preservation + reading line numbers + Tab four spaces',
  );
} finally {
  if (fs.existsSync(temp)) {
    fs.unlinkSync(temp);
  }
}
