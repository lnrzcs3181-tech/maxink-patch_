// MaxInk 0.14.8 patch:
// 1. Paste web HTML as Markdown.
// 2. Preserve reading position when switching reading mode.
// 3. Show source line numbers in reading mode, including every line of a
//    multi-line paragraph in "preserve source line breaks" mode.
// 4. Insert four spaces when Tab is pressed in the editor.
// 5. Add "preserve source line breaks" and all-whitespace display settings.
// 6. Hide the file tab bar in reading mode so it cannot switch to a stale tab.
// 7. Keep the reading view scrollable.
// 8. Back up the original maxink.exe and replace it automatically.
//
// Usage:
//   node maxink_fix.js "<MaxInk installation directory>\maxink.exe"

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");

const input = process.argv[2];
if (!input) {
  console.error('Usage: node maxink_fix.js "path\\to\\maxink.exe"');
  process.exit(1);
}

const file = path.resolve(input);
if (!fs.existsSync(file)) {
  throw new Error(`File not found: ${file}`);
}

const marker = Buffer.from("/assets/index-DZKi0ld4.js");
const src = fs.readFileSync(file);
const assetAt = src.indexOf(marker);
if (assetAt < 0) {
  throw new Error("MaxInk 0.14.8 main script marker not found");
}

const script = zlib
  .brotliDecompressSync(src.subarray(assetAt + marker.length))
  .toString("utf8");

if (script.includes("maxink-editor-whitespace-v1")) {
  console.log(`Already patched: ${file}`);
  process.exit(0);
}

const pasteOld =
  'ys.paste=(e,t)=>{if(e.state.readOnly)return!0;e.observer.flush();let r=p8?null:t.clipboardData;return r?(m8(e,r.getData("text/plain")||r.getData("text/uri-list")),!0):(XQ(e),!1)};';
const pasteNew =
  'ys.paste=async(e,t)=>{if(e.state.readOnly)return!0;e.observer.flush();let r=p8?null:t.clipboardData;if(!r)return XQ(e),!1;let a=r.getData("text/plain")||r.getData("text/uri-list"),h=r.getData("text/html");if(h&&a&&/<\\/?(?:p|h[1-6]|ul|ol|li|blockquote|pre|code|table|tr|td|th|strong|b|em|i|a|img|br)\\b/i.test(h)){try{let m=await import("./turndown.browser.es-kLzRgxYD.js"),T=m.default??m,{gfm:G}=await import("./turndown-plugin-gfm.es-DzXe-JUf.js");if(T&&G){let s=new T({headingStyle:"atx",codeBlockStyle:"fenced",bulletListMarker:"-",emDelimiter:"*",strongDelimiter:"**",hr:"---",linkStyle:"inlined"});s.use(G);let d=new DOMParser().parseFromString(h,"text/html"),u=s.turndown(d.body).trim();if(u){m8(e,u);return!0}}}catch(n){console.warn("网页粘贴转换失败，已回退为纯文本",n)}}return m8(e,a),!0};';

const tabOld =
  'eu.of([{key:"Mod-s",preventDefault:!0,run:()=>(Su(),!0)},{key:"Mod-Shift-s",preventDefault:!0,run:()=>(XN(),!0)},{key:"Mod-o",preventDefault:!0,run:()=>(yS(),!0)},{key:"Mod-b",run:()=>(_n("**","**"),!0)},{key:"Mod-i",run:()=>(_n("*","*"),!0)},{key:"Mod-k",run:()=>(ry(),!0)}])';
const tabNew =
  'eu.of([{key:"Tab",preventDefault:!0,run:e=>{if(e.state.readOnly)return!1;const t=e.state.replaceSelection("    ");return t.scrollIntoView=!0,e.dispatch(t),!0}},{key:"Mod-s",preventDefault:!0,run:()=>(Su(),!0)},{key:"Mod-Shift-s",preventDefault:!0,run:()=>(XN(),!0)},{key:"Mod-o",preventDefault:!0,run:()=>(yS(),!0)},{key:"Mod-b",run:()=>(_n("**","**"),!0)},{key:"Mod-i",run:()=>(_n("*","*"),!0)},{key:"Mod-k",run:()=>(ry(),!0)}])';

const breaksOld = "let a=rr.parse(s);a=Bxt(a);";
const breaksNew =
  'let a=rr.parse(s,{breaks:localStorage.getItem("maxink.strictLineBreaks")==="1"});a=Bxt(a);';

const lineToggleOld =
  'function pxt(){pd=!pd,localStorage.setItem("maxink.lineNumbers",pd?"1":"0"),YN(),ae.textContent=pd?"行号 显示":"行号 隐藏"}';
const lineToggleNew =
  'function pxt(){pd=!pd,localStorage.setItem("maxink.lineNumbers",pd?"1":"0"),YN(),$t("#reading-view").classList.toggle("show-lines",pd),ae.textContent=pd?"行号 显示":"行号 隐藏"}';

const editorWhitespaceOld = "const WOt=3e6;function XOt(e){";
const editorWhitespaceNew =
  'const WOt=3e6;const maxinkWhitespaceExtension=(()=>{const style=document.createElement("style");style.textContent="/* maxink-editor-whitespace-v1 */#editor.show-whitespace .cm-maxink-ws{position:relative;color:transparent;white-space:pre;tab-size:4}#editor.show-whitespace .cm-maxink-ws::before{content:attr(data-ws);position:absolute;left:50%;top:0;transform:translateX(-50%);color:var(--muted);opacity:.38;font-family:var(--mono);pointer-events:none}",document.head.appendChild(style);const plugin=hr.fromClass(class{constructor(e){this.decorations=this.build(e)}update(e){(e.docChanged||e.viewportChanged)&&(this.decorations=this.build(e.view))}build(e){const t=[];for(const{from:n,to:s}of e.visibleRanges){const a=e.state.doc.sliceString(n,s),o=/[ \\t\\u00a0\\u3000]/g;let l;for(;l=o.exec(a);){const c=a[l.index];t.push(Ft.mark({class:"cm-maxink-ws",attributes:{"data-ws":c==="\\t"?"→":c==="\\u3000"?"□":"·"}}).range(n+l.index,n+l.index+1))}}return Ft.set(t,!0)}},{decorations:e=>e.decorations});return plugin})();function XOt(e){';

const whitespaceExtensionOld =
  'return e?t:[...t,QA({base:Xl,codeLanguages:qA}),O0t,j1.of(bo?[]:V1),H1.of(Oo?fS:[]),GV,Xl.data.of({autocomplete:qOt})]}';
const whitespaceExtensionNew =
  'return e?t:[...t,QA({base:Xl,codeLanguages:qA}),O0t,j1.of(bo?[]:V1),H1.of(Oo?fS:[]),GV,maxinkWhitespaceExtension,Xl.data.of({autocomplete:qOt})]}';

const whitespaceStartupOld = "YN();function GN(){";
const whitespaceStartupNew =
  'YN();$t("#editor").classList.toggle("show-whitespace",localStorage.getItem("maxink.showWhitespace")!=="0");function GN(){';

function maxinkSourceLineCount(raw) {
  const text = String(raw || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n+$/g, "");
  return text ? text.split("\n").length : 1;
}

function maxinkMarkWhitespace(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) textNodes.push(node);

  for (const textNode of textNodes) {
    if (!textNode.isConnected) continue;
    const parent = textNode.parentElement;
    if (!parent) continue;
    if (parent.closest("svg,math,.katex,.mermaid-fig,.rv-code-lines")) {
      continue;
    }

    const value = textNode.nodeValue || "";
    const matches = Array.from(value.matchAll(/[ \t\u00a0\u3000]+/g));
    if (!matches.length) continue;

    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of matches) {
      if (match.index > cursor) {
        fragment.appendChild(
          document.createTextNode(value.slice(cursor, match.index)),
        );
      }
      for (const character of match[0]) {
        const placeholder = document.createElement("span");
        placeholder.className = "rv-ws";
        placeholder.dataset.mark =
          character === "\t"
            ? "→"
            : character === "\u3000"
              ? "□"
              : "·";
        placeholder.textContent = character;
        fragment.appendChild(placeholder);
      }
      cursor = match.index + match[0].length;
    }
    if (cursor < value.length) {
      fragment.appendChild(document.createTextNode(value.slice(cursor)));
    }
    textNode.parentNode.replaceChild(fragment, textNode);
  }
}

function maxinkParagraphToRows(paragraph, startLine) {
  const hasBreak = Array.from(paragraph.childNodes).some(
    (node) => node.nodeType === 1 && node.tagName === "BR",
  );
  if (!hasBreak) return paragraph;

  const body = document.createElement("div");
  body.className = "rv-lines-body";
  let lineNumber = startLine;
  let currentText;

  const appendRow = () => {
    const row = document.createElement("div");
    row.className = "rv-line-row";
    row.dataset.sourceLine = String(lineNumber);

    currentText = document.createElement("span");
    currentText.className = "rv-line-text";
    row.appendChild(currentText);
    body.appendChild(row);
    lineNumber += 1;
  };

  appendRow();
  let skipBreakNewline = false;
  for (const node of Array.from(paragraph.childNodes)) {
    if (node.nodeType === 1 && node.tagName === "BR") {
      appendRow();
      skipBreakNewline = true;
      continue;
    }

    const clone = node.cloneNode(true);
    if (skipBreakNewline && clone.nodeType === 3) {
      clone.nodeValue = String(clone.nodeValue || "").replace(/^\r?\n/, "");
      skipBreakNewline = clone.nodeValue.length === 0;
    } else if (skipBreakNewline && clone.nodeType === 1) {
      skipBreakNewline = false;
    }
    currentText.appendChild(clone);
  }

  paragraph.replaceWith(body);
  return body;
}

function maxinkCollectListLines(items, startLine, output) {
  let line = startLine;
  for (const token of items || []) {
    if (token.type === "list") {
      let itemLine = line;
      for (const item of token.items || []) {
        output.push(itemLine);
        maxinkCollectListLines(item.tokens || [], itemLine, output);
        itemLine += (String(item.raw || "").match(/\n/g) || []).length;
      }
    }
    line += (String(token.raw || "").match(/\n/g) || []).length;
  }
}

function maxinkApplyLineDecorations(view, source) {
  const article = view.querySelector(".rv-article");
  if (!article) return;

  const tokens = rr.lexer(source);
  const blocks = [];
  let sourceLine = 1;
  for (const token of tokens) {
    const raw = String(token.raw || "");
    if (token.type !== "space" && token.type !== "def") {
      blocks.push({
        token,
        line: sourceLine,
        lines: maxinkSourceLineCount(raw),
      });
    }
    sourceLine += (raw.match(/\n/g) || []).length;
  }

  const strict = localStorage.getItem("maxink.strictLineBreaks") === "1";
  let blockIndex = 0;
  for (const element of Array.from(article.children)) {
    const info = blocks[blockIndex++] || {
      token: null,
      line: sourceLine,
      lines: 1,
    };

    if (info.token && info.token.type === "list") {
      const listLines = [];
      maxinkCollectListLines([info.token], info.line, listLines);
      let listIndex = 0;
      for (const item of article.querySelectorAll("li")) {
        const line = listLines[listIndex++];
        if (line) item.dataset.sourceLine = String(line);
      }
    } else if (info.token && info.token.type !== "list") {
      element.dataset.sourceLine = String(info.line);
    }

    if (info.token && info.token.type === "code") {
      const pre = element.matches("pre")
        ? element
        : element.querySelector("pre");
      if (pre) {
        const codeLines = String(pre.textContent || "")
          .replace(/\n$/, "")
          .split("\n");
        if (codeLines.length > 1) {
          element.removeAttribute("data-source-line");
          const body = document.createElement("div");
          const gutter = document.createElement("div");
          body.className = "rv-code-body";
          gutter.className = "rv-code-lines";
          const fenced = /^(?:`{3,}|~{3,})/.test(
            String(info.token.raw || ""),
          );
          gutter.textContent = codeLines
            .map((_, index) => info.line + (fenced ? 1 : 0) + index)
            .join("\n");
          pre.parentNode.insertBefore(body, pre);
          body.appendChild(gutter);
          body.appendChild(pre);
        }
      }
    }

    if (
      strict &&
      info.token &&
      info.token.type === "paragraph" &&
      info.lines > 1 &&
      element.tagName === "P"
    ) {
      maxinkParagraphToRows(element, info.line);
    }
  }
  maxinkMarkWhitespace(article);
}

async function sy() {
  Fd = !Fd;
  const app = document.getElementById("app");

  if (Fd) {
    const editorScroll = _t.scrollDOM;
    const editorMax = Math.max(
      0,
      editorScroll.scrollHeight - editorScroll.clientHeight,
    );
    const scrollRatio = editorMax > 0 ? editorScroll.scrollTop / editorMax : 0;
    const view = $t("#reading-view");
    const source = _t.state.doc.toString();
    const strict = localStorage.getItem("maxink.strictLineBreaks") === "1";
    const showWhitespace =
      localStorage.getItem("maxink.showWhitespace") !== "0";

    ae.textContent = "渲染阅读视图…";
    let rendered;
    try {
      rendered = Uxt(await Fg());
    } catch (error) {
      rendered = `<p class="rv-err">渲染失败：${an(String(error))}</p>`;
    }

    view.innerHTML = `<style id="maxink-reading-v3">
#app.reading #reading-view{display:block!important;flex:1;min-height:0;overflow-y:auto!important;overflow-x:auto!important;overscroll-behavior:contain;scrollbar-gutter:stable}
#reading-view{min-height:0;scrollbar-color:var(--border) transparent}
#reading-view::-webkit-scrollbar{width:10px;height:10px}
#reading-view::-webkit-scrollbar-thumb{background:var(--border);border-radius:10px}
#reading-view::-webkit-scrollbar-track{background:transparent}
#reading-view .rv-article{position:relative}
#reading-view .rv-article [data-source-line]{position:relative}
#reading-view.show-lines .rv-article{padding-left:5.1rem}
#reading-view.show-lines .rv-article [data-source-line]::before{content:attr(data-source-line);position:absolute;right:calc(100% + 1rem);width:3rem;text-align:right;color:var(--muted);opacity:.55;font:11px var(--mono);line-height:inherit;font-variant-numeric:tabular-nums;user-select:none;pointer-events:none}
#reading-view .rv-code-lines{display:none}
#reading-view.show-lines .rv-code-body{display:flex;align-items:stretch}
#reading-view.show-lines .rv-code-body>pre{flex:1;min-width:0;border-radius:0 8px 8px 0}
#reading-view.show-lines .rv-code-lines{display:block;flex:none;white-space:pre;text-align:right;padding:14px 8px 14px 10px;border-right:1px solid var(--border);color:var(--muted);opacity:.45;font:.88em/1.8 var(--mono);font-variant-numeric:tabular-nums;user-select:none;pointer-events:none}
.rv-lines-body{margin:.8em 0}
.rv-line-row{display:flex;align-items:flex-start;min-height:1.8em}
.rv-line-text{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:break-word}
.rv-ws{position:relative;color:transparent;white-space:pre;tab-size:4}
.rv-ws::before{content:attr(data-mark);display:none;position:absolute;left:50%;top:0;transform:translateX(-50%);color:var(--muted);opacity:.32;font-family:var(--mono);pointer-events:none}
#reading-view.show-whitespace .rv-ws::before{display:block}
</style><article class="rv-article">${rendered}</article>`;

    view.classList.toggle("show-lines", pd);
    view.classList.toggle("strict-lines", strict);
    view.classList.toggle("show-whitespace", showWhitespace);
    maxinkApplyLineDecorations(view, source);

    app.classList.add("reading");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        view.scrollTop =
          scrollRatio * Math.max(0, view.scrollHeight - view.clientHeight);
      });
    });
    ae.textContent = "阅读模式（Esc 退出）";
  } else {
    const view = $t("#reading-view");
    const readingMax = Math.max(
      0,
      view.scrollHeight - view.clientHeight,
    );
    const scrollRatio = readingMax > 0 ? view.scrollTop / readingMax : 0;
    app.classList.remove("reading");
    view.innerHTML = "";
    ae.textContent = "";
    _t.focus();
    requestAnimationFrame(() => {
      const editorScroll = _t.scrollDOM;
      editorScroll.scrollTop =
        scrollRatio *
        Math.max(0, editorScroll.scrollHeight - editorScroll.clientHeight);
    });
  }
}

function maxinkInstallWritingSettings() {
  const pane = document.querySelector(
    '#settings-overlay .tab-pane[data-pane="appearance"] .sp-sec',
  );
  if (!pane) return;

  const fontRow = pane.querySelector("#seg-font")?.closest(".sp-row");
  let breakRow = document.getElementById("maxink-break-row");
  if (!breakRow) {
    breakRow = document.createElement("div");
    breakRow.className = "sp-row";
    breakRow.id = "maxink-break-row";
    breakRow.innerHTML =
      '<label>换行方式</label><div class="seg" id="maxink-breaks"><button data-break="soft">标准</button><button data-break="strict">保留源码换行</button></div>';
    if (fontRow) fontRow.after(breakRow);
    else pane.appendChild(breakRow);

    const controls = breakRow.querySelector("#maxink-breaks");
    const sync = () => {
      const strict =
        localStorage.getItem("maxink.strictLineBreaks") === "1";
      controls.querySelectorAll("button").forEach((button) => {
        button.classList.toggle(
          "active",
          (button.dataset.break === "strict") === strict,
        );
      });
    };
    controls.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-break]");
      if (!button) return;
      const strict = button.dataset.break === "strict";
      localStorage.setItem("maxink.strictLineBreaks", strict ? "1" : "0");
      sync();
      ae.textContent = strict
        ? "阅读模式：保留源码换行"
        : "阅读模式：标准 Markdown 换行";
    });
    sync();
  }

  let spacesRow = document.getElementById("maxink-space-row");
  if (!spacesRow) {
    spacesRow = document.createElement("div");
    spacesRow.className = "sp-row";
    spacesRow.id = "maxink-space-row";
    spacesRow.innerHTML =
      '<label>空白字符</label><div class="seg" id="maxink-spaces"><button data-spaces="hide">隐藏</button><button data-spaces="show">淡灰占位</button></div>';
    breakRow.after(spacesRow);

    const controls = spacesRow.querySelector("#maxink-spaces");
    const sync = () => {
      const show =
        localStorage.getItem("maxink.showWhitespace") !== "0";
      controls.querySelectorAll("button").forEach((button) => {
        button.classList.toggle(
          "active",
          (button.dataset.spaces === "show") === show,
        );
      });
    };
    controls.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-spaces]");
      if (!button) return;
      const show = button.dataset.spaces === "show";
      localStorage.setItem("maxink.showWhitespace", show ? "1" : "0");
      const view = document.getElementById("reading-view");
      if (view) view.classList.toggle("show-whitespace", show);
      const editor = document.getElementById("editor");
      if (editor) editor.classList.toggle("show-whitespace", show);
      sync();
      ae.textContent = show ? "阅读模式：显示空白字符" : "阅读模式：隐藏空白字符";
    });
    sync();
  }
}

function replaceOnce(text, before, after, label) {
  const at = text.indexOf(before);
  if (at < 0) {
    throw new Error(`${label} target not found (is this MaxInk 0.14.8?)`);
  }
  return text.slice(0, at) + after + text.slice(at + before.length);
}

function removePreviousReadingLayout(text) {
  const start = text.indexOf(",maxinkDocCol=(()=>{");
  if (start < 0) return text;
  const end = text.indexOf(",_N=", start);
  if (end < 0) {
    throw new Error("Previous reading layout block is incomplete");
  }
  return text.slice(0, start) + text.slice(end);
}

function replaceReadingHandler(text) {
  const start = text.indexOf("async function sy(){");
  if (start < 0) {
    throw new Error("Reading mode handler not found");
  }
  const endMarker =
    'window.addEventListener("keydown",e=>{e.key==="Escape"&&Fd';
  const end = text.indexOf(endMarker, start);
  if (end < 0) {
    throw new Error("Reading mode handler end marker not found");
  }

  const helperSource = [
    maxinkSourceLineCount,
    maxinkMarkWhitespace,
    maxinkParagraphToRows,
    maxinkCollectListLines,
    maxinkApplyLineDecorations,
  ]
    .map((helper) => helper.toString())
    .join("\n");
  return (
    text.slice(0, start) +
    `${helperSource}\n${sy.toString()}\n` +
    text.slice(end)
  );
}

let patched = removePreviousReadingLayout(script);

if (!patched.includes('getData("text/html")')) {
  patched = replaceOnce(patched, pasteOld, pasteNew, "Paste handler");
}

if (!patched.includes('key:"Tab",preventDefault:!0,run:e=>')) {
  patched = replaceOnce(patched, tabOld, tabNew, "Tab key binding");
}

if (!patched.includes("maxink.strictLineBreaks")) {
  patched = replaceOnce(patched, breaksOld, breaksNew, "Strict line breaks");
}

if (!patched.includes('classList.toggle("show-lines",pd)')) {
  patched = replaceOnce(patched, lineToggleOld, lineToggleNew, "Line toggle");
}

if (!patched.includes("maxink-editor-whitespace-v1")) {
  patched = replaceOnce(
    patched,
    editorWhitespaceOld,
    editorWhitespaceNew,
    "Editor whitespace extension",
  );
  patched = replaceOnce(
    patched,
    whitespaceExtensionOld,
    whitespaceExtensionNew,
    "Editor whitespace extension registration",
  );
  patched = replaceOnce(
    patched,
    whitespaceStartupOld,
    whitespaceStartupNew,
    "Editor whitespace startup state",
  );
}

patched = replaceReadingHandler(patched);

if (!patched.includes("maxink-writing-settings-v2")) {
  const settingsAnchor = "function Kh(e){";
  const settingsCode =
    `/* maxink-writing-settings-v2 */\n${maxinkInstallWritingSettings.toString()}\n` +
    "maxinkInstallWritingSettings();\n";
  patched = replaceOnce(
    patched,
    settingsAnchor,
    settingsCode + settingsAnchor,
    "Writing settings",
  );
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
const nextAssetAt = src.indexOf(Buffer.from("/assets/"), compressedEnd);
const clearEnd = Math.min(
  output.length,
  compressedEnd + 4096,
  nextAssetAt > compressedEnd ? nextAssetAt - 4096 : compressedEnd,
);
if (clearEnd > compressedEnd) {
  output.fill(0, compressedEnd, clearEnd);
}

const verify = zlib
  .brotliDecompressSync(output.subarray(assetAt + marker.length))
  .toString("utf8");
const verifyChecks = {
  paste: verify.includes('getData("text/html")'),
  reading: verify.includes("maxink-reading-v3"),
  paragraphRows: verify.includes("maxinkParagraphToRows"),
  lineNumbers: verify.includes("content:attr(data-source-line)"),
  allWhitespace: verify.includes("maxinkMarkWhitespace"),
  editorWhitespace: verify.includes("maxink-editor-whitespace-v1"),
  editorWhitespaceExtension: verify.includes("maxinkWhitespaceExtension"),
  scrollbar: verify.includes("#reading-view::-webkit-scrollbar"),
  nativeReadingLayout: !verify.includes("#app.reading #tabbar"),
  noOldLayout: !verify.includes("maxinkDocCol="),
  lineToggle: verify.includes('classList.toggle("show-lines",pd)'),
  tab: verify.includes('key:"Tab",preventDefault:!0,run:e=>'),
  breaks: verify.includes("maxink.strictLineBreaks"),
  settings: verify.includes("maxink-writing-settings-v2"),
  spacesSetting: verify.includes("maxink-space-row"),
};
if (Object.values(verifyChecks).some((ok) => !ok)) {
  throw new Error(`Patch verification failed: ${JSON.stringify(verifyChecks)}`);
}

const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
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
    "Patches: web HTML paste + reading scroll/native-style line numbers + per-line paragraph numbers + all whitespace + Tab four spaces + native reading layout",
  );
} finally {
  if (fs.existsSync(temp)) fs.unlinkSync(temp);
}
