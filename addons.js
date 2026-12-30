/* ═══════════════════════════════════════════════════════════
   addons.js r3 · Super Code IDE · Backup · Timer · Rust Accelerator
   PrimeOS 1010+ · подключение после основного скрипта
   ═══════════════════════════════════════════════════════════ */
(()=>{

/* ── Утилиты ── */
const row=(...c)=>{const d=el('div',{className:'row'});d.style.paddingTop='10px';d.append(...c);return d};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('Нет места: '+e.message)}};
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');

/* ═══════════════════════════════════════════════════════════
   WEBGPU · добавляем в видеодвижки если нет
   ═══════════════════════════════════════════════════════════ */
if(!veng.find(e=>e.id==='webgpu')){
  veng.push({id:'webgpu',name:'WebGPU 🦀',ver:'1.0',builtin:true,on:true});
  saveVeng();
}
const webgpuOK=()=>!!navigator.gpu;
const webgpuOn=()=>veng.some(e=>e.id==='webgpu'&&e.on);

/* ═══════════════════════════════════════════════════════════
   RUST ACCELERATOR · WebGPU-ускоритель для ThreeBooster
   Подменяет WebGLRenderer → WebGPURenderer автоматически
   ═══════════════════════════════════════════════════════════ */
const RustAccelerator={
  available:false,
  adapterName:'WebGPU',
  async check(){
    if(!navigator.gpu){this.available=false;return false}
    try{
      const adapter=await navigator.gpu.requestAdapter();
      this.available=!!adapter;
      if(adapter){
        const info=await adapter.requestAdapterInfo?.();
        this.adapterName=info?.vendor||info?.description||'WebGPU';
      }
      return this.available;
    }catch(e){this.available=false;return false}
  },
  /* Скрипт, который внедряется в приложение */
  script(){
    const ver=cfg.threeVer||'0.160.0';
    return `<style>
@keyframes raSlide{from{transform:translateX(-50%) translateY(-46px);opacity:0}to{transform:translateX(-50%) translateY(0);opacity:1}}
@keyframes raFade{to{opacity:0;transform:translateX(-50%) translateY(-24px)}}
@keyframes raGlow{0%,100%{box-shadow:0 0 22px #ff6b0055,0 12px 40px #000b}50%{box-shadow:0 0 46px #ff6b0099,0 12px 40px #000b}}
@keyframes raPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
</style><script>
(function(){
  if(window.__raDone)return;window.__raDone=1;
  var ENABLED=${cfg.booster.rust?'true':'false'};
  if(!ENABLED)return;
  var shown=false;
  function show(){
    if(shown)return;shown=true;
    var n=document.createElement('div');
    n.style.cssText='position:fixed;top:18px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:13px 28px;border-radius:14px;font:800 14px Manrope,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#fff;z-index:2147483647;pointer-events:none;background:linear-gradient(135deg,#2d1a00e6,#4a1a00e6);border:1px solid #ff6b0066;backdrop-filter:blur(10px);animation:raSlide .55s cubic-bezier(.2,1.4,.4,1) forwards,raGlow 2s 1s ease-in-out infinite,raFade .5s 4s forwards;';
    n.innerHTML='<span style="font-size:20px;filter:drop-shadow(0 0 10px #ff6b00);animation:raPulse 1s ease-in-out infinite">🦀</span><span style="display:flex;flex-direction:column;gap:2px"><span>RUST ACCELERATOR</span><span style="font-size:10px;letter-spacing:.22em;opacity:.7;font-weight:600">WebGPU · NATIVE SPEED</span></span><span style="width:70px;height:6px;border-radius:3px;overflow:hidden;background:#ffffff22;position:relative"><span style="position:absolute;inset:0;background:linear-gradient(90deg,transparent,#ff6b00,transparent);animation:raScan 1.2s linear infinite"></span></span>';
    (document.body||document.documentElement).appendChild(n);
    setTimeout(function(){n.remove()},5200);
  }
  /* Ждём Three.js и подменяем рендерер */
  var iv=setInterval(function(){
    if(window.THREE&&window.THREE.WebGPURenderer&&!window.THREE.__raPatched){
      clearInterval(iv);
      window.THREE.__raPatched=1;
      var Orig=window.THREE.WebGLRenderer;
      var WGPU=window.THREE.WebGPURenderer;
      window.THREE.WebGLRenderer=function(p){
        p=p||{};
        if(p.antialias===undefined)p.antialias=false;
        if(!p.powerPreference)p.powerPreference='high-performance';
        try{
          return new WGPU(p);
        }catch(e){
          return new Orig(p);
        }
      };
      window.THREE.WebGLRenderer.prototype=Orig.prototype;
      show();
    }
  },150);
  setTimeout(function(){clearInterval(iv)},30000);
})();
<\/script>`;
  }
};

/* Проверяем WebGPU при загрузке */
RustAccelerator.check().then(ok=>{
  if(ok)console.log('[RustAccelerator] WebGPU доступен:',RustAccelerator.adapterName);
});

/* Добавляем переключатель Rust в настройки ThreeBooster */
const origBoosterSettings=boosterSettings;
boosterSettings=function(){
  const a=win('ThreeBooster + Rust','⚡'),box=el('div',{className:'page'});
  a.body.append(box);
  const draw=()=>{
    const B=cfg.booster;
    box.replaceChildren(el('h2',{textContent:'⚡ ThreeBooster + Rust Accelerator'}));
    box.append(el('p',{textContent:'ThreeBooster оптимизирует WebGL. Rust Accelerator подменяет его на WebGPU (нативная скорость, реализация на Rust в Firefox).',style:'opacity:.65;margin-bottom:12px'}));
    const chk=(label,k)=>{const d=el('div',{className:'item'});d.append(el('span',{textContent:label}),el('input',{type:'checkbox',checked:B[k],onchange:e=>{B[k]=e.target.checked;saveCfg()}}));box.append(d)};
    chk('Включить ThreeBooster','on');
    chk('Киберспортивное уведомление (баннер)','banner');
    chk('Отключать антиалиасинг (прирост FPS)','noaa');
    chk('Высокий приоритет GPU (high-performance)','hp');
    const lab=el('span',{textContent:'Лимит разрешения (pixelRatio): ×'+B.pr});
    const pr=el('input',{type:'range',min:1,max:2,step:0.25,value:B.pr,oninput:e=>{B.pr=+e.target.value;lab.textContent='Лимит разрешения (pixelRatio): ×'+B.pr;saveCfg()}});
    const dpr=el('div',{className:'item'});dpr.append(lab,pr);box.append(dpr);
    const sel=el('select',{onchange:e=>{B.detect=e.target.value;saveCfg()}});
    [['auto','Авто (все датчики)'],['ctx','По WebGL-контексту (любой сборщик)'],['script','По подключению three.js'],['global','По объекту window.THREE']].forEach(([v,t])=>sel.append(new Option(t,v)));
    sel.value=B.detect;
    const dd=el('div',{className:'item'});dd.append(el('span',{textContent:'Детекция three.js'}),sel);box.append(dd);
    /* Rust Accelerator */
    const rustItem=el('div',{className:'item'});
    rustItem.append(
      el('span',{textContent:'🦀 Rust Accelerator (WebGPU)'+(RustAccelerator.available?' · '+RustAccelerator.adapterName:' · недоступен')}),
      el('input',{type:'checkbox',checked:B.rust,disabled:!RustAccelerator.available,onchange:e=>{B.rust=e.target.checked;saveCfg()}})
    );
    box.append(rustItem);
    if(!RustAccelerator.available){
      box.append(el('p',{textContent:'WebGPU не поддерживается этим браузером. Используйте Firefox 113+ или Chrome 113+.',style:'opacity:.5;font-size:12px'}));
    }
    const row2=el('div',{className:'row'});
    row2.append(bt('▶ Тест ThreeBooster',boosterDemo),bt('Сбросить',()=>{cfg.booster={on:true,banner:true,noaa:true,hp:true,pr:1.5,detect:'auto',rust:false};saveCfg();draw()}));
    box.append(row2);
  };
  draw();
};

/* Модифицируем boosterScript чтобы включать Rust */
const origBoosterScript=boosterScript;
boosterScript=function(){
  let s=origBoosterScript();
  if(cfg.booster.rust&&RustAccelerator.available){
    s+=RustAccelerator.script();
  }
  return s;
};

/* ═══════════════════════════════════════════════════════════
   SUPER CODE IDE r2
   ═══════════════════════════════════════════════════════════ */
const TEMPLATES={
  'Пустой HTML':{
    files:{
      'index.html':'<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title>Мой проект</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Привет!</h1>\n  <script src="app.js"><\/script>\n</body>\n</html>',
      'style.css':'body {\n  font-family: system-ui;\n  background: #0d1210;\n  color: #e8f3ea;\n  padding: 20px;\n}\nh1 { color: #8fd694; }',
      'app.js':'console.log("Приложение запущено");',
      'readme.txt':'Описание проекта\n================\n\nЗдесь описание.'
    },
    mainFile:'index.html'
  },
  'Калькулятор Python':{
    files:{
      'index.html':'<h2>Калькулятор</h2>\n<input id="a" type="number" value="5">\n<input id="b" type="number" value="7">\n<div id="ops">\n  <button onclick="calc(\'add\')">+</button>\n  <button onclick="calc(\'mul\')">*</button>\n  <button onclick="calc(\'pow\')">^</button>\n</div>\n<p id="r" style="font-size:20px;color:#8fd694"></p>',
      'main.py':'def add(a,b): return a+b\ndef mul(a,b): return a*b\ndef pow_(a,b): return a**b\nprint("Python готов")',
      'app.js':'async function calc(op) {\n  const a=+document.getElementById("a").value;\n  const b=+document.getElementById("b").value;\n  const r=await py(op==="pow"?"pow_":op,a,b);\n  document.getElementById("r").textContent="Результат: "+r;\n}',
      'style.css':'body{font-family:system-ui;padding:20px;background:#0d1210;color:#e8f3ea}\ninput{padding:8px;margin:4px;background:#0a0f0d;color:#fff;border:1px solid #2c4436;border-radius:6px}\nbutton{padding:8px 16px;margin:4px;background:#2c5a3c;color:#fff;border:0;border-radius:6px;cursor:pointer}'
    },
    mainFile:'index.html'
  },
  'WebGPU 🦀':{
    files:{
      'index.html':'<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title>WebGPU Demo</title>\n</head>\n<body>\n  <canvas id="c" width="800" height="600"></canvas>\n  <p id="status">Инициализация WebGPU...</p>\n  <script src="app.js"><\/script>\n</body>\n</html>',
      'app.js':'async function init() {\n  if(!navigator.gpu) {\n    document.getElementById("status").textContent="WebGPU не поддерживается";\n    return;\n  }\n  const adapter=await navigator.gpu.requestAdapter();\n  const device=await adapter.requestDevice();\n  const canvas=document.getElementById("c");\n  const ctx=canvas.getContext("webgpu");\n  const format=navigator.gpu.getPreferredCanvasFormat();\n  ctx.configure({device,format});\n  document.getElementById("status").textContent="WebGPU инициализирован! Adapter: "+adapter.features.size+" features";\n  \n  function frame() {\n    const encoder=device.createCommandEncoder();\n    const pass=encoder.beginRenderPass({\n      colorAttachments:[{\n        view:ctx.getCurrentTexture().createView(),\n        clearValue:{r:0.1,g:0.1,b:0.2,a:1},\n        loadOp:"clear",storeOp:"store"\n      }]\n    });\n    pass.end();\n    device.queue.submit([encoder.finish()]);\n    requestAnimationFrame(frame);\n  }\n  frame();\n}\ninit();',
      'readme.txt':'WebGPU проект · работает в Firefox 113+ и Chrome 113+\nНативная скорость через Rust (wgpu в Firefox)'
    },
    mainFile:'index.html'
  },
  'Текстовый файл':{
    files:{
      'readme.txt':'# Мой документ\n\nНачните писать здесь...\n\n## Раздел 1\n\nТекст раздела.\n\n## Раздел 2\n\nЕщё текст.'
    },
    mainFile:'readme.txt'
  },
  'JSON конфиг':{
    files:{
      'config.json':'{\n  "name": "my-app",\n  "version": "1.0.0",\n  "author": "prime"\n}',
      'readme.txt':'Конфигурация приложения'
    },
    mainFile:'config.json'
  },
  'Markdown':{
    files:{
      'doc.md':'# Документ\n\n## Введение\n\nТекст введения.\n\n## Заключение\n\nТекст заключения.'
    },
    mainFile:'doc.md'
  }
};

let allProjects=ld('primeide_v2',{});
let curProject=null,curFile=null,openTabs=[];

function newProject(name,template){
  const tpl=TEMPLATES[template]||TEMPLATES['Пустой HTML'];
  allProjects[name]={
    name,
    files:JSON.parse(JSON.stringify(tpl.files)),
    mainFile:tpl.mainFile||'index.html',
    created:Date.now(),
    modified:Date.now()
  };
  save('primeide_v2',allProjects);
  return name;
}
function deleteProject(name){
  if(!confirm('Удалить проект "'+name+'" безвозвратно?'))return;
  delete allProjects[name];
  if(curProject===name){curProject=null;curFile=null;openTabs=[]}
  save('primeide_v2',allProjects);
}
function getFileType(name){
  const ext=name.split('.').pop().toLowerCase();
  const map={html:'📄',htm:'📄',css:'🎨',js:'⚡',py:'🐍',json:'📋',md:'📝',txt:'📃',xml:'🔷',svg:'🖼️',sql:'🗃️',sh:'⚙️',yml:'⚙️',yaml:'⚙️',wasm:'🦀'};
  return map[ext]||'📄';
}

/* ── Билд-система ── */
function buildProject(project,opts={}){
  const hideConsole=opts.hideConsole||false;
  const files=project.files;
  let html=files['index.html']||files['main.html']||'<html><body><h1>'+esc(project.name)+'</h1></body></html>';
  
  /* Инлайним CSS */
  Object.keys(files).forEach(f=>{
    if(f.endsWith('.css')&&files[f]){
      ['<link rel="stylesheet" href="'+f+'">','<link rel="stylesheet" href="./'+f+'">',"<link rel='stylesheet' href='"+f+"'>"].forEach(tag=>{
        html=html.split(tag).join('<style>/* '+f+' */\n'+files[f]+'\n</style>');
      });
    }
  });
  
  /* Инлайним JS (кроме pyodide) */
  Object.keys(files).forEach(f=>{
    if(f.endsWith('.js')&&files[f]&&!f.includes('pyodide')){
      ['<script src="'+f+'"><\/script>','<script src="./'+f+'"><\/script>',"<script src='"+f+"'><\/script>"].forEach(tag=>{
        html=html.split(tag).join('<script>/* '+f+' */\n'+files[f]+'\n<\/script>');
      });
    }
  });
  
  /* Если есть Python — оборачиваем в Pyodide */
  const py=files['main.py']||files['app.py']||files['script.py'];
  if(py){
    const pyLibs=[];
    if(files['requirements.txt']){
      files['requirements.txt'].split('\n').forEach(l=>{
        l=l.trim();if(l&&!l.startsWith('#'))pyLibs.push(l);
      });
    }
    const boot='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(project.name)+'</title>'+
      '<style>body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:#0d1210;color:#e8f3ea}'+
      '#__out{position:fixed;left:8px;right:8px;bottom:8px;max-height:25vh;overflow:auto;margin:0;padding:8px 12px;background:#050616ee;color:#7dffc4;font:12px monospace;border:1px solid #2c4436;border-radius:10px;z-index:9999;backdrop-filter:blur(8px);'+(hideConsole?'display:none':'')+'}'+
      '#__out.hidden{display:none}'+
      '#__toggle{position:fixed;right:16px;bottom:16px;z-index:10000;background:#16211c;border:1px solid #3f6b4d;color:#8fd694;padding:6px 12px;border-radius:20px;font:11px system-ui;cursor:pointer}'+
      '</style>'+
      '<pre id="__out">'+(hideConsole?'':'⏳ Загрузка Python…')+'</pre>'+
      '<button id="__toggle" onclick="document.getElementById(\'__out\').classList.toggle(\'hidden\');this.textContent=document.getElementById(\'__out\').classList.contains(\'hidden\')?\'Показать консоль\':\'Скрыть консоль\'">'+(hideConsole?'Показать консоль':'Скрыть консоль')+'</button>'+
      '<script>'+
      'window.py=(()=>{'+
      'const out=s=>{const el=document.getElementById("__out");if(el&&!el.classList.contains("hidden"))el.textContent+="\\n"+s};'+
      'addEventListener("error",e=>out("⚠ "+e.message));'+
      'addEventListener("unhandledrejection",e=>out("⚠ "+e.reason));'+
      'const PYODIDE="https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";'+
      'const ready=(async()=>{'+
      'out("⏳ Загрузка Python…");'+
      'await new Promise((ok,no)=>{const s=document.createElement("script");s.src=PYODIDE+"pyodide.js";s.onload=ok;s.onerror=()=>no("Нет доступа к Pyodide");document.head.append(s)});'+
      'const p=await loadPyodide({indexURL:PYODIDE,stdout:out,stderr:out});'+
      'out("🐍 Python "+p.runPython("import sys;sys.version.split()[0]")+" готов");'+
      'const code='+json(py)+',libs='+json(pyLibs)+';'+
      'if(libs.length){out("📦 Установка: "+libs.join(", "));await p.loadPackage("micropip");for(const l of libs)await p.pyimport("micropip").install(l)}'+
      'if(code){await p.loadPackagesFromImports(code);await p.runPythonAsync(code)}'+
      'return p;'+
      '})();'+
      'ready.catch(e=>out("❌ "+e.message));'+
      'return async(name,...args)=>{'+
      'const p=await ready;'+
      'if(!p.globals.get(name))throw Error("Функция "+name+" не найдена");'+
      'const r=p.globals.get(name)(...args.map(x=>p.toPy(x)));'+
      'return r?.toJs?r.toJs({dict_converter:Object.fromEntries}):r;'+
      '};'+
      '})();<\/script>';
    if(/<\/head>/i.test(html))html=html.replace(/<\/head>/i,boot+'</head>');
    else html='<head>'+boot+'</head>'+html;
  }else{
    if(!/<meta charset/i.test(html))html=html.replace('<head>','<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(project.name)+'</title>');
  }
  return '<!DOCTYPE html>\n'+html;
}

function exportProject(project,format){
  if(format==='html'){
    const html=buildProject(project);
    const u=URL.createObjectURL(new Blob([html],{type:'text/html'}));
    el('a',{href:u,download:project.name+'.html'}).click();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
    return 'HTML';
  }
  if(format==='json'){
    const u=URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}));
    el('a',{href:u,download:project.name+'.json'}).click();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
    return 'JSON';
  }
  if(format==='zip'){
    let i=0;
    Object.keys(project.files).forEach(f=>{
      setTimeout(()=>{
        const u=URL.createObjectURL(new Blob([project.files[f]],{type:'text/plain'}));
        el('a',{href:u,download:f}).click();
        setTimeout(()=>URL.revokeObjectURL(u),1000);
      },i*300);
      i++;
    });
    return 'Файлы ('+i+')';
  }
}

function importProject(file){
  return new Promise((ok,no)=>{
    const r=new FileReader();
    r.onload=async()=>{
      try{
        const text=r.result;
        if(file.name.endsWith('.json')){
          const data=JSON.parse(text);
          const name=prompt('Имя проекта',data.name||'Импорт')?.trim();
          if(!name)return no(Error('Отмена'));
          if(allProjects[name]){if(!confirm('Перезаписать существующий проект?'))return no()}
          allProjects[name]={name,files:data.files||{},mainFile:data.mainFile||Object.keys(data.files||{})[0]||'index.html',created:Date.now(),modified:Date.now()};
          save('primeide_v2',allProjects);
          ok(name);
        }else if(file.name.endsWith('.html')){
          const name=prompt('Имя проекта',file.name.replace(/\.html?$/i,''))?.trim();
          if(!name)return no();
          allProjects[name]={name,files:{'index.html':text},mainFile:'index.html',created:Date.now(),modified:Date.now()};
          save('primeide_v2',allProjects);
          ok(name);
        }else{
          no(Error('Неподдерживаемый формат: '+file.name));
        }
      }catch(e){no(e)}
    };
    r.onerror=()=>no(Error('Ошибка чтения'));
    r.readAsText(file);
  });
}

/* ── Главное окно IDE ── */
function superCode(){
  const a=win('Super Code IDE','🛠️');
  const open=()=>{
    a.body.replaceChildren();
    if(!load('primepy',false)){
      a.body.append(el('div',{className:'glinfo',textContent:'IDE требует Python для Python-проектов (HTML/JS/CSS работают без него).'}),
        row(bt('⬇️ Установить Python',()=>terminal('install python')),bt('Продолжить без Python',open)));
      return;
    }
    
    const ide=el('div',{style:'display:flex;flex-direction:column;flex:1;min-height:0'});
    
    /* Верхняя панель */
    const topBar=el('div',{style:'display:flex;gap:6px;padding:8px 10px;background:#101a15;border-bottom:1px solid #223629;flex:none;flex-wrap:wrap;align-items:center'});
    const projSel=el('select',{style:'flex:1;min-width:120px;max-width:200px'});
    const refreshProj=()=>{projSel.replaceChildren(...Object.keys(allProjects).map(k=>new Option(k,k)));projSel.value=curProject||Object.keys(allProjects)[0]};
    refreshProj();
    projSel.onchange=()=>{curProject=projSel.value;curFile=null;openTabs=[];drawTree();drawEditor()};
    topBar.append(projSel,
      bt('＋ Новый',()=>{const n=prompt('Имя проекта');if(n){const t=prompt('Шаблон: '+Object.keys(TEMPLATES).join(', '),'Пустой HTML')||'Пустой HTML';newProject(n,t);refreshProj();curProject=n;drawTree();drawEditor()}}),
      bt('📥 Импорт',()=>{const inp=el('input',{type:'file',accept:'.json,.html'});inp.onchange=()=>importProject(inp.files[0]).then(name=>{refreshProj();curProject=name;drawTree();drawEditor()}).catch(e=>alert(e.message));inp.click()}),
      bt('📤 Экспорт',()=>{if(!curProject)return;const f=prompt('Формат: html / json / zip','html');if(f)exportProject(allProjects[curProject],f.toLowerCase())}),
      bt('🗑',()=>{if(curProject&&confirm('Удалить проект?')){deleteProject(curProject);refreshProj();curProject=Object.keys(allProjects)[0]||null;drawTree();drawEditor()}})
    );
    
    /* Основная область */
    const main=el('div',{style:'display:flex;flex:1;min-height:0;overflow:hidden'});
    
    /* Дерево файлов */
    const tree=el('div',{style:'width:200px;flex:none;background:#0d1210;border-right:1px solid #223629;overflow:auto;padding:8px'});
    const drawTree=()=>{
      tree.replaceChildren();
      if(!curProject||!allProjects[curProject]){tree.innerHTML='<p style="opacity:.5;padding:10px">Нет проекта</p>';return}
      const p=allProjects[curProject];
      const head=el('div',{style:'font-weight:700;padding:6px;color:#8fd694'});head.textContent='📁 '+p.name;
      tree.appendChild(head);
      Object.keys(p.files).sort().forEach(f=>{
        const d=el('div',{style:'display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:6px;cursor:pointer;font-size:12px'});
        if(f===curFile)d.style.background='#1d2f24';
        d.onmouseover=()=>{if(f!==curFile)d.style.background='#16211c'};
        d.onmouseout=()=>{if(f!==curFile)d.style.background=''};
        d.innerHTML='<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+getFileType(f)+' '+esc(f)+'</span>';
        d.onclick=()=>{curFile=f;if(!openTabs.includes(f))openTabs.push(f);drawTree();drawEditor()};
        const del=el('span',{textContent:'✕',style:'opacity:.4;font-size:11px'});
        del.onclick=e=>{e.stopPropagation();if(confirm('Удалить '+f+'?')){delete p.files[f];p.modified=Date.now();save('primeide_v2',allProjects);if(curFile===f){curFile=openTabs.find(x=>p.files[x])||null}drawTree();drawEditor()}};
        d.appendChild(del);
        tree.appendChild(d);
      });
      tree.append(
        el('button',{style:'width:100%;margin-top:8px;padding:6px;border-radius:6px;background:#16211c;font-size:11px',textContent:'＋ Файл',onclick:()=>{
          const n=prompt('Имя файла (с расширением: .html .css .js .py .txt .json .md)');
          if(n&&!p.files[n]){p.files[n]='';p.modified=Date.now();save('primeide_v2',allProjects);curFile=n;if(!openTabs.includes(n))openTabs.push(n);drawTree();drawEditor()}
        }}),
        el('button',{style:'width:100%;margin-top:4px;padding:6px;border-radius:6px;background:#16211c;font-size:11px',textContent:'📋 Из буфера',onclick:async()=>{
          const n=prompt('Имя файла');if(!n)return;
          try{const t=await navigator.clipboard.readText();p.files[n]=t;p.modified=Date.now();save('primeide_v2',allProjects);curFile=n;if(!openTabs.includes(n))openTabs.push(n);drawTree();drawEditor()}catch(e){alert('Нет доступа к буферу')}
        }})
      );
    };
    
    /* Редактор */
    const editorArea=el('div',{style:'flex:1;display:flex;flex-direction:column;min-width:0'});
    const tabsBar=el('div',{style:'display:flex;gap:2px;padding:4px 4px 0;background:#101a15;border-bottom:1px solid #223629;overflow-x:auto;flex:none'});
    const drawTabs=()=>{
      tabsBar.replaceChildren();
      openTabs.forEach(f=>{
        const b=el('button',{style:'padding:5px 10px;border-radius:8px 8px 0 0;background:'+(f===curFile?'#1d2f24':'#16211c')+';border:1px solid #223629;border-bottom:0;font-size:11px;display:flex;align-items:center;gap:5px;white-space:nowrap'});
        b.innerHTML='<span>'+getFileType(f)+' '+esc(f)+'</span><b style="opacity:.5;font-size:12px">✕</b>';
        b.onclick=e=>{if(e.target.tagName==='B'){openTabs=openTabs.filter(x=>x!==f);if(curFile===f)curFile=openTabs[openTabs.length-1]||null;drawTabs();drawEditor()}else{curFile=f;drawTabs();drawEditor()}};
        tabsBar.appendChild(b);
      });
    };
    
    const editorBox=el('div',{style:'flex:1;display:flex;flex-direction:column;min-height:0;position:relative'});
    const code=el('textarea',{spellcheck:false,wrap:'off',style:'flex:1;width:100%;border:0;background:#0a0f0d;color:#e8f3ea;padding:12px 12px 12px 48px;font:13px "JetBrains Mono",monospace;resize:none;outline:none;line-height:1.5'});
    const lineNums=el('div',{style:'position:absolute;left:0;top:0;bottom:0;width:40px;background:#070a09;color:#3f6b4d;padding:12px 4px;text-align:right;font:13px "JetBrains Mono",monospace;line-height:1.5;pointer-events:none;overflow:hidden;user-select:none'});
    editorBox.append(lineNums,code);
    const updateLines=()=>{const n=(code.value.match(/\n/g)||[]).length+1;lineNums.textContent=Array.from({length:n},(_,i)=>i+1).join('\n')};
    code.oninput=()=>{if(curProject&&curFile){allProjects[curProject].files[curFile]=code.value;allProjects[curProject].modified=Date.now();save('primeide_v2',allProjects)}updateLines()};
    code.onscroll=()=>{lineNums.scrollTop=code.scrollTop};
    code.onkeydown=e=>{
      const s=code.selectionStart,line=code.value.slice(0,s).split('\n').pop();
      let add;
      if(e.key==='Enter'&&e.ctrlKey){e.preventDefault();runProject();return}
      if(e.key==='s'&&e.ctrlKey){e.preventDefault();installProject();return}
      if(e.key==='Tab'){e.preventDefault();add=e.shiftKey?'':(curFile&&curFile.endsWith('.py')?'    ':'  ');if(add){code.setRangeText(add,s,code.selectionEnd,'end');code.oninput()}}
      else if(e.key==='Enter'){add='\n'+line.match(/^\s*/)[0]+(curFile&&curFile.endsWith('.py')&&line.trim().endsWith(':')?'    ':'');code.setRangeText(add,s,code.selectionEnd,'end');code.oninput();e.preventDefault()}
    };
    
    const preview=el('iframe',{style:'height:200px;min-height:100px;width:100%;border:0;border-top:2px solid #223629;background:#fff;flex:none'});
    const previewBar=el('div',{style:'display:flex;gap:4px;padding:4px 8px;background:#101a15;border-top:1px solid #223629;align-items:center;flex:none'});
    const previewLabel=el('span',{style:'font-size:11px;opacity:.6;flex:1'});
    previewBar.append(previewLabel,
      bt('📺 Превью',()=>{previewLabel.textContent='Превью';preview.style.display='';preview.style.height='200px'}),
      bt('🖥 Консоль',()=>{previewLabel.textContent='Консоль';preview.style.display='';preview.style.height='200px';preview.srcdoc=buildConsole(allProjects[curProject])}),
      bt('🙈 Скрыть',()=>{preview.style.display='none';previewLabel.textContent='Панель скрыта'}),
      bt('⛶ Развернуть',()=>{preview.style.height=preview.style.height==='400px'?'200px':'400px'})
    );
    
    const actions=el('div',{style:'display:flex;gap:5px;padding:6px 10px;background:#101a15;border-top:1px solid #223629;flex:none;flex-wrap:wrap'});
    actions.append(
      bt('▶ Запустить (Ctrl+R)',()=>runProject()),
      bt('🔨 Билд HTML',()=>{if(!curProject)return;const html=buildProject(allProjects[curProject]);const u=URL.createObjectURL(new Blob([html],{type:'text/html'}));el('a',{href:u,download:curProject+'.html'}).click();setTimeout(()=>URL.revokeObjectURL(u),1000);buzz(10)}),
      bt('📌 На рабочий стол',()=>installProject()),
      bt('📤 HTML',()=>exportProject(allProjects[curProject],'html')),
      bt('📤 JSON',()=>exportProject(allProjects[curProject],'json'))
    );
    
    editorArea.append(tabsBar,editorBox,previewBar,preview);
    main.append(tree,editorArea);
    ide.append(topBar,main,actions);
    a.body.append(ide);
    
    const drawEditor=()=>{
      drawTabs();
      if(!curProject||!curFile||!allProjects[curProject]?.files[curFile]){
        code.value='';updateLines();
        if(curProject&&!Object.keys(allProjects[curProject].files).length)code.placeholder='Нажмите "＋ Файл" чтобы создать первый файл';
        else if(!curFile)code.placeholder='Выберите файл из дерева слева';
        else code.placeholder='Файл не найден';
        return;
      }
      code.value=allProjects[curProject].files[curFile];
      updateLines();
    };
    
    const runProject=()=>{
      if(!curProject||!curFile)return;
      const p=allProjects[curProject];
      const ext=curFile.split('.').pop().toLowerCase();
      if(ext==='py'){
        terminal('python '+curFile);
      }else if(['html','htm'].includes(ext)){
        const html=buildProject(p);
        preview.srcdoc=html;preview.style.display='';previewLabel.textContent='Превью: '+curFile;
      }else if(ext==='js'){
        const html='<html><body style="background:#0a0f0d;color:#e8f3ea;padding:12px"><pre id="out" style="background:#050616;color:#7dffc4;padding:12px;font:12px monospace;white-space:pre-wrap;border-radius:8px"></pre><script>const out=document.getElementById("out");const log=(...a)=>out.textContent+=a.join(" ")+"\\n";console.log=log;try{\\n'+p.files[curFile]+'\\n}catch(e){log("⚠ "+e.message)}</script></body></html>';
        preview.srcdoc=html;preview.style.display='';previewLabel.textContent='JS: '+curFile;
      }else if(ext==='json'){
        try{const obj=JSON.parse(p.files[curFile]);preview.srcdoc='<html><body style="background:#0a0f0d;color:#e8f3ea;padding:20px;font:13px monospace"><pre>'+esc(JSON.stringify(obj,null,2))+'</pre></body></html>';preview.style.display='';previewLabel.textContent='JSON: '+curFile}catch(e){preview.srcdoc='<html><body style="background:#0a0f0d;color:#ff6b6b;padding:20px"><pre>Ошибка JSON: '+esc(e.message)+'</pre></body></html>';preview.style.display=''}
      }else if(ext==='md'){
        const md=p.files[curFile].replace(/^# (.+)$/gm,'<h1>$1</h1>').replace(/^## (.+)$/gm,'<h2>$1</h2>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/\n/g,'<br>');
        preview.srcdoc='<html><body style="background:#0a0f0d;color:#e8f3ea;padding:20px;font:system-ui">'+md+'</body></html>';preview.style.display='';previewLabel.textContent='MD: '+curFile;
      }else{
        preview.srcdoc='<html><body style="background:#0a0f0d;color:#e8f3ea;padding:20px;font:13px monospace;white-space:pre-wrap">'+esc(p.files[curFile])+'</body></html>';preview.style.display='';previewLabel.textContent=curFile;
      }
    };
    
    const installProject=()=>{
      if(!curProject)return;
      const p=allProjects[curProject];
      const html=buildProject(p);
      const app={name:p.name,code:html,modified:Date.now()};
      const i=apps.findIndex(x=>x.name===p.name);
      if(i<0)apps.push(app);else apps[i]=app;
      saveApps();buzz(15);
      alert('✅ Установлено на рабочий стол: '+p.name);
    };
    
    const buildConsole=(project)=>{
      const py=project.files['main.py']||project.files['app.py']||'';
      return '<!DOCTYPE html><html><body style="margin:0;background:#050616;color:#7dffc4;font:12px monospace;padding:12px"><pre id="out">⏳ Загрузка…</pre><script>const out=document.getElementById("out");const PYODIDE="https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";(async()=>{await new Promise((ok,no)=>{const s=document.createElement("script");s.src=PYODIDE+"pyodide.js";s.onload=ok;s.onerror=no;document.head.append(s)});const p=await loadPyodide({indexURL:PYODIDE,stdout:s=>out.textContent+="\\n"+s,stderr:s=>out.textContent+="\\n⚠ "+s});out.textContent="🐍 Python готов\\n";await p.runPythonAsync('+json(py)+');out.textContent+="\\n✅ Готово";})().catch(e=>out.textContent="❌ "+e.message);<\/script></body></html>';
    };
    
    curProject=Object.keys(allProjects)[0]||null;
    if(curProject){const p=allProjects[curProject];curFile=p.mainFile||Object.keys(p.files)[0]||null;if(curFile&&!openTabs.includes(curFile))openTabs.push(curFile)}
    drawTree();drawEditor();
  };
  open();
}

/* ═══════════════════════════════════════════════════════════
   BACKUP r2
   ═══════════════════════════════════════════════════════════ */
async function makeBackup(){
  const data={format:'primeos-backup',v:2,ts:Date.now(),ls:{},meta:[],vfs:[]};
  Object.keys(localStorage).filter(k=>k.startsWith('prime')).forEach(k=>data.ls[k]=localStorage.getItem(k));
  try{
    await vfs.open();
    for(const k of await vfs.keys('meta'))data.meta.push([k,await vfs.get('meta',k)]);
    for(const k of await vfs.keys('vfs')){
      const r=await vfs.get('vfs',k);
      if(r&&r.blob)data.vfs.push([k,{...r,blob:await blobToData(r.blob)}]);
    }
  }catch(e){logs.push('Бэкап дисков: '+e.message)}
  const total=new Blob([JSON.stringify(data)]).size;
  const u=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  const fn='primeos-backup-'+new Date().toISOString().slice(0,10)+'-'+Math.round(total/1024)+'kb.json';
  el('a',{href:u,download:fn}).click();
  setTimeout(()=>URL.revokeObjectURL(u),1000);
  return total;
}

async function restoreBackup(file,onProgress){
  const text=await file.text();
  const data=JSON.parse(text);
  if(data.format!=='primeos-backup')throw Error('Это не бэкап PrimeOS');
  const lsSize=new Blob([text]).size;
  onProgress&&onProgress('LS: '+(lsSize/1024).toFixed(1)+' КБ · '+(data.vfs?.length||0)+' файлов на дисках');
  if(!confirm('Заменить текущие данные PrimeOS данными из бэкапа?\n\nПриложения, файлы, настройки, заметки, рисунки и диски будут перезаписаны.'))return false;
  const mine=()=>Object.keys(localStorage).filter(k=>k.startsWith('prime'));
  const old=mine().map(k=>[k,localStorage.getItem(k)]);
  const put=list=>{mine().forEach(k=>localStorage.removeItem(k));list.forEach(([k,v])=>localStorage.setItem(k,v))};
  try{put(Object.entries(data.ls||{}).filter(([k])=>k.startsWith('prime')))}
  catch(e){put(old);throw e}
  if(data.vfs?.length||data.meta?.length){
    await vfs.open();
    for(const [k,v] of (data.meta||[]))await vfs.put('meta',k,v);
    for(const [k,r] of (data.vfs||[])){
      if(r.blob){
        const resp=await fetch(r.blob);
        await vfs.put('vfs',k,{...r,blob:await resp.blob()});
      }
    }
  }
  return true;
}

function backup(){
  const a=win('Бэкап и восстановление','💾'),info=el('div',{className:'glinfo',style:'white-space:pre-wrap'});
  const file=el('input',{type:'file',accept:'.json',hidden:true});
  const stats=el('div',{style:'font:11px monospace;opacity:.6;margin-top:6px'});
  const refreshStats=async()=>{
    const ls=Object.keys(localStorage).filter(k=>k.startsWith('prime')).reduce((n,k)=>n+(localStorage.getItem(k)?.length||0),0);
    let vfsSize=0,vfsCount=0;
    try{await vfs.open();const keys=await vfs.keys('vfs');vfsCount=keys.length;for(const k of keys){const r=await vfs.get('vfs',k);if(r)vfsSize+=r.size||0}}catch(e){}
    stats.textContent='localStorage: '+(ls/1024).toFixed(1)+' КБ · Диски: '+vfsCount+' файлов, '+(vfsSize/1024).toFixed(1)+' КБ';
  };
  file.onchange=async()=>{
    if(!file.files[0])return;
    info.textContent='⏳ Чтение бэкапа…';
    try{
      const ok=await restoreBackup(file.files[0],m=>info.textContent='⏳ '+m);
      if(ok){info.textContent='✅ Восстановлено. Перезагрузка…';setTimeout(()=>location.reload(),800)}
    }catch(e){info.textContent='❌ Ошибка: '+e.message}
  };
  info.textContent='Приложения, файлы, настройки, заметки, рисунки и диски.\n\n';
  a.body.append(info,stats,row(
    bt('⬇️ Сохранить бэкап',async()=>{
      info.textContent='⏳ Создание бэкапа…';
      try{
        const sz=await makeBackup();
        info.textContent='✅ Сохранено: '+(sz/1024).toFixed(1)+' КБ';
      }catch(e){info.textContent='❌ '+e.message}
    }),
    bt('⬆️ Восстановить',()=>file.click())
  ),file);
  refreshStats();
}

/* ═══════════════════════════════════════════════════════════
   TIMER r2
   ═══════════════════════════════════════════════════════════ */
function timer(){
  const a=win('Таймер и секундомер','⏱️'),view=el('div',{style:'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px'});
  const ring=el('canvas',{width:200,height:200,style:'max-width:80%'}),ctx=ring.getContext('2d');
  const label=el('div',{style:'font:800 48px Manrope,sans-serif;letter-spacing:-.02em'});
  const min=el('input',{type:'number',min:1,max:180,value:25,style:'width:80px;text-align:center'});
  let start=0,end=0,id,totalMs=0,mode='timer',laps=[];
  const presets=[['Помодоро',25],['Короткий перерыв',5],['Длинный перерыв',15],['Фокус',50]];
  const drawRing=progress=>{
    ctx.clearRect(0,0,200,200);
    ctx.beginPath();ctx.arc(100,100,90,0,Math.PI*2);ctx.strokeStyle='#223629';ctx.lineWidth=12;ctx.stroke();
    ctx.beginPath();ctx.arc(100,100,90,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);ctx.strokeStyle='#8fd694';ctx.lineWidth=12;ctx.lineCap='round';ctx.stroke();
  };
  const show=ms=>{
    const s=Math.max(0,Math.round(ms/1000));
    label.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
    const progress=mode==='timer'?Math.max(0,1-ms/totalMs):Math.min(1,(ms%60000)/60000);
    drawRing(progress);
  };
  const stop=()=>clearInterval(id);
  const beep=()=>{
    try{
      const ac=new AudioContext(),o=ac.createOscillator();o.connect(ac.destination);o.frequency.value=880;o.start();o.stop(ac.currentTime+.3);
      setTimeout(()=>{const o2=ac.createOscillator();o2.connect(ac.destination);o2.frequency.value=1100;o2.start();o2.stop(ac.currentTime+.3)},350);
    }catch(e){}
    buzz([300,100,300]);
  };
  const run=(m,down)=>{
    mode=m;stop();
    if(down){totalMs=min.value*60000;start=Date.now();end=start+totalMs}
    else{start=Date.now();end=0;totalMs=60000}
    const step=()=>{
      const ms=down?end-Date.now():Date.now()-start;
      show(ms);
      if(down&&Date.now()>=end){stop();beep();label.textContent='00:00';
        if('Notification' in window&&Notification.permission==='granted')new Notification('⏱️ Таймер',{body:'Время вышло!'});
        else alert('⏰ Время вышло!');
      }
    };
    step();id=setInterval(step,100);
  };
  const lap=()=>{
    if(mode!=='stopwatch')return;
    const ms=Date.now()-start;
    laps.unshift(ms);
    drawLaps();
  };
  const drawLaps=()=>{
    const existing=view.querySelector('.laps');
    if(existing)existing.remove();
    if(!laps.length)return;
    const wrap=el('div',{className:'laps',style:'width:100%;max-height:120px;overflow:auto;font:12px monospace'});
    laps.forEach((ms,i)=>{
      const s=Math.round(ms/1000);
      const d=el('div',{style:'padding:4px 8px;border-bottom:1px solid #223629;display:flex;justify-content:space-between'});
      d.append(el('span',{textContent:'Круг '+(laps.length-i)}),el('span',{textContent:String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}));
      wrap.appendChild(d);
    });
    view.appendChild(wrap);
  };
  view.append(ring,label);
  const controls=row(min,bt('⏳ Таймер',()=>run('timer',true)),bt('⏱️ Секундомер',()=>run('stopwatch',false)),bt('■ Стоп',stop));
  const lapsBtn=bt('🏁 Круг',lap);
  const presetsRow=el('div',{className:'chips',style:'flex-wrap:wrap'});
  presets.forEach(([t,m])=>{
    const b=el('button',{className:'chip',textContent:t+' ('+m+')',onclick:()=>{min.value=m;run('timer',true)}});
    presetsRow.appendChild(b);
  });
  a.body.append(view,presetsRow,controls,row(lapsBtn));
  a.onclose=()=>{stop()};
  show(0);
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
}

/* ═══════════════════════════════════════════════════════════
   РЕГИСТРАЦИЯ В СИСТЕМЕ
   ═══════════════════════════════════════════════════════════ */
system=system.filter(x=>x[1]!=='Super Code'&&x[1]!=='Super Code IDE'&&x[1]!=='Бэкап'&&x[1]!=='Таймер');
system.splice(system.length-1,0,
  ['🛠️','Super Code IDE',once('Super Code IDE',superCode),'#f97316,#db2777'],
  ['💾','Бэкап',once('Бэкап',backup),'#38bdf8,#4f46e5'],
  ['⏱️','Таймер',once('Таймер',timer),'#a3e635,#059669']
);
desk();
})();
