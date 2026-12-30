(()=>{
/* ═══ SUPER CODE IDE r2 · полноценная IDE ═══ */
const row=(...c)=>{const d=el('div',{className:'row'});d.style.paddingTop='10px';d.append(...c);return d};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('Нет места: '+e.message)}};
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');

/* ═══ ШАБЛОНЫ ПРОЕКТОВ ═══ */
const TEMPLATES={
  'Пустой HTML':{files:{'index.html':'<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title>Мой проект</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Привет!</h1>\n  <script src="app.js"></script>\n</body>\n</html>','style.css':'body {\n  font-family: system-ui;\n  background: #0d1210;\n  color: #e8f3ea;\n  padding: 20px;\n}\nh1 { color: #8fd694; }','app.js':'console.log("Приложение запущено");','readme.txt':'Описание проекта\n================\n\nЗдесь описание.'},mainFile:'index.html'},
  'Калькулятор Python':{files:{'index.html':'<h2>Калькулятор</h2>\n<input id="a" type="number" value="5">\n<input id="b" type="number" value="7">\n<div id="ops">\n  <button onclick="calc(\'add\')">+</button>\n  <button onclick="calc(\'mul\')">*</button>\n  <button onclick="calc(\'pow\')">^</button>\n</div>\n<p id="r" style="font-size:20px;color:#8fd694"></p>','main.py':'def add(a,b): return a+b\ndef mul(a,b): return a*b\ndef pow_(a,b): return a**b\nprint("Python готов")','app.js':'async function calc(op) {\n  const a=+document.getElementById("a").value;\n  const b=+document.getElementById("b").value;\n  const r=await py(op==="pow"?"pow_":op,a,b);\n  document.getElementById("r").textContent="Результат: "+r;\n}','style.css':'body{font-family:system-ui;padding:20px;background:#0d1210;color:#e8f3ea}\ninput{padding:8px;margin:4px;background:#0a0f0d;color:#fff;border:1px solid #2c4436;border-radius:6px}\nbutton{padding:8px 16px;margin:4px;background:#2c5a3c;color:#fff;border:0;border-radius:6px;cursor:pointer}'},mainFile:'index.html'},
  'Текстовый файл':{files:{'readme.txt':'# Мой документ\n\nНачните писать здесь...\n\n## Раздел 1\n\nТекст раздела.\n\n## Раздел 2\n\nЕщё текст.'},mainFile:'readme.txt'},
  'JSON конфиг':{files:{'config.json':'{\n  "name": "my-app",\n  "version": "1.0.0",\n  "author": "prime"\n}','readme.txt':'Конфигурация приложения'},mainFile:'config.json'},
  'Markdown':{files:{'doc.md':'# Документ\n\n## Введение\n\nТекст введения.\n\n## Заключение\n\nТекст заключения.'},mainFile:'doc.md'}
};

/* ═══ МЕНЕДЖЕР ПРОЕКТОВ ═══ */
let allProjects=ld('primeide_v2',{});
let curProject=null,curFile=null,openTabs=[],tabHistory=[];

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
function renameProject(oldName,newName){
  if(!newName||newName===oldName)return;
  if(allProjects[newName]){alert('Проект с таким именем уже существует');return}
  allProjects[newName]={...allProjects[oldName],name:newName,modified:Date.now()};
  delete allProjects[oldName];
  if(curProject===oldName)curProject=newName;
  save('primeide_v2',allProjects);
}
function getFileType(name){
  const ext=name.split('.').pop().toLowerCase();
  const map={html:'📄',htm:'📄',css:'🎨',js:'⚡',py:'🐍',json:'📋',md:'📝',txt:'📃',xml:'🔷',svg:'🖼️',sql:'🗃️',sh:'⚙️',yml:'⚙️',yaml:'⚙️'};
  return map[ext]||'📄';
}
function isTextFile(name){
  const ext=name.split('.').pop().toLowerCase();
  return ['html','htm','css','js','py','json','md','txt','xml','svg','sql','sh','yml','yaml','log','ini','cfg','conf','env','gitignore','dockerfile','makefile'].includes(ext)||!ext;
}

/* ═══ БИЛД-СИСТЕМА ═══ */
function buildProject(project,opts={}){
  const hideConsole=opts.hideConsole||false;
  const files=project.files;
  let html=files['index.html']||files['main.html']||'<html><body><h1>'+esc(project.name)+'</h1></body></html>';
  
  // Инлайним CSS
  Object.keys(files).forEach(f=>{
    if(f.endsWith('.css')&&files[f]){
      const tag=`<link rel="stylesheet" href="${f}">`;
      const tag2=`<link rel="stylesheet" href='./${f}'>`;
      const tag3=`<link rel="stylesheet" href="./${f}">`;
      html=html.split(tag).join(`<style>/* ${f} */\n${files[f]}\n</style>`);
      html=html.split(tag2).join(`<style>/* ${f} */\n${files[f]}\n</style>`);
      html=html.split(tag3).join(`<style>/* ${f} */\n${files[f]}\n</style>`);
    }
  });
  
  // Инлайним JS (кроме Pyodide)
  Object.keys(files).forEach(f=>{
    if(f.endsWith('.js')&&files[f]&&!f.includes('pyodide')){
      const tag=`<script src="${f}"></script>`;
      const tag2=`<script src="./${f}"></script>`;
      html=html.split(tag).join(`<script>/* ${f} */\n${files[f]}\n<\/script>`);
      html=html.split(tag2).join(`<script>/* ${f} */\n${files[f]}\n<\/script>`);
    }
  });
  
  // Если есть Python — оборачиваем в Pyodide
  const py=files['main.py']||files['app.py']||files['script.py'];
  if(py){
    const pyLibs=[];
    if(files['requirements.txt']){
      files['requirements.txt'].split('\n').forEach(l=>{
        l=l.trim();if(l&&!l.startsWith('#'))pyLibs.push(l);
      });
    }
    const boot=`<style>body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:#0d1210;color:#e8f3ea}
#__out{position:fixed;left:8px;right:8px;bottom:8px;max-height:25vh;overflow:auto;margin:0;padding:8px 12px;background:#050616ee;color:#7dffc4;font:12px 'JetBrains Mono',monospace;border:1px solid #2c4436;border-radius:10px;z-index:9999;backdrop-filter:blur(8px);${hideConsole?'display:none':''}}
#__out.hidden{display:none}
#__toggle{position:fixed;right:16px;bottom:16px;z-index:10000;background:#16211c;border:1px solid #3f6b4d;color:#8fd694;padding:6px 12px;border-radius:20px;font:11px system-ui;cursor:pointer}
</style>
<pre id="__out">${hideConsole?'':'⏳ Загрузка Python…'}</pre>
<button id="__toggle" onclick="document.getElementById('__out').classList.toggle('hidden');this.textContent=document.getElementById('__out').classList.contains('hidden')?'Показать консоль':'Скрыть консоль'">${hideConsole?'Показать консоль':'Скрыть консоль'}</button>
<script>
window.py=(()=>{
const out=s=>{const el=document.getElementById('__out');if(el&&!el.classList.contains('hidden'))el.textContent+='\\n'+s};
addEventListener('error',e=>out('⚠ '+e.message));
addEventListener('unhandledrejection',e=>out('⚠ '+e.reason));
const PYODIDE='https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';
const ready=(async()=>{
  out('⏳ Загрузка Python…');
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src=PYODIDE+'pyodide.js';s.onload=ok;s.onerror=()=>no('Нет доступа к Pyodide');document.head.append(s)});
  const p=await loadPyodide({indexURL:PYODIDE,stdout:out,stderr:out});
  out('🐍 Python '+p.runPython('import sys;sys.version.split()[0]')+' готов');
  const code=${json(py)},libs=${json(pyLibs)};
  if(libs.length){out('📦 Установка: '+libs.join(', '));await p.loadPackage('micropip');for(const l of libs)await p.pyimport('micropip').install(l)}
  if(code){await p.loadPackagesFromImports(code);await p.runPythonAsync(code)}
  return p;
})();
ready.catch(e=>out('❌ '+e.message));
return async(name,...args)=>{
  const p=await ready;
  if(!p.globals.get(name))throw Error('Функция '+name+' не найдена');
  const r=p.globals.get(name)(...args.map(x=>p.toPy(x)));
  return r?.toJs?r.toJs({dict_converter:Object.fromEntries}):r;
};
})();
<\/script>`;
    html=html.replace('</head>','<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(project.name)+'</title>'+boot+'</head>');
    if(!/<\/head>/i.test(html))html='<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(project.name)+'</title>'+boot+'</head>'+html;
  }else{
    if(!/<meta charset/i.test(html))html=html.replace('<head>','<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(project.name)+'</title>');
  }
  return '<!DOCTYPE html>\n'+html;
}

function exportProject(project,format){
  if(format==='html'){
    const html=buildProject(project);
    const blob=new Blob([html],{type:'text/html'});
    const u=URL.createObjectURL(blob);
    el('a',{href:u,download:project.name+'.html'}).click();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
    return 'HTML';
  }
  if(format==='json'){
    const blob=new Blob([JSON.stringify(project,null,2)],{type:'application/json'});
    const u=URL.createObjectURL(blob);
    el('a',{href:u,download:project.name+'.json'}).click();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
    return 'JSON';
  }
  if(format==='zip'){
    // Простой "zip" — скачиваем все файлы по отдельности
    let i=0;
    Object.keys(project.files).forEach(f=>{
      setTimeout(()=>{
        const blob=new Blob([project.files[f]],{type:'text/plain'});
        const u=URL.createObjectURL(blob);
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

/* ═══ ГЛАВНОЕ ОКНО IDE ═══ */
function superCode(){
  const a=win('Super Code IDE','🛠️');
  const open=()=>{
    a.body.replaceChildren();
    if(!load('primepy',false)){
      a.body.append(el('div',{className:'glinfo',textContent:'IDE требует Python для Python-проектов (HTML/JS/CSS работают без него).'}),
        row(bt('⬇️ Установить Python',()=>terminal('install python')),bt('Продолжить без Python',open)));
      return;
    }
    
    /* ── Макет IDE ── */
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
    
    /* Основная область: дерево + редактор */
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
    
    /* Вкладки */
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
    
    /* Область редактора */
    const editorBox=el('div',{style:'flex:1;display:flex;flex-direction:column;min-height:0;position:relative'});
    const code=el('textarea',{spellcheck:false,wrap:'off',style:'flex:1;width:100%;border:0;background:#0a0f0d;color:#e8f3ea;padding:12px;font:13px "JetBrains Mono",monospace;resize:none;outline:none;line-height:1.5'});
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
    
    /* Превью/консоль */
    const preview=el('iframe',{style:'height:200px;min-height:100px;width:100%;border:0;border-top:2px solid #223629;background:#fff;flex:none'});
    const previewBar=el('div',{style:'display:flex;gap:4px;padding:4px 8px;background:#101a15;border-top:1px solid #223629;align-items:center;flex:none'});
    const previewLabel=el('span',{style:'font-size:11px;opacity:.6;flex:1'});
    previewBar.append(previewLabel,
      bt('📺 Превью',()=>{previewLabel.textContent='Превью';preview.style.display='';preview.style.height='200px'}),
      bt('🖥 Консоль',()=>{previewLabel.textContent='Консоль';preview.style.display='';preview.style.height='200px';preview.srcdoc=buildConsole(allProjects[curProject])}),
      bt('🙈 Скрыть',()=>{preview.style.display='none';previewLabel.textContent='Панель скрыта'}),
      bt('⛶ Развернуть',()=>{preview.style.height=preview.style.height==='400px'?'200px':'400px'})
    );
    
    /* Нижняя панель действий */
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
        if(curProject&&!Object.keys(allProjects[curProject].files).length){code.placeholder='Нажмите "＋ Файл" чтобы создать первый файл'}
        else if(!curFile){code.placeholder='Выберите файл из дерева слева'}
        else{code.placeholder='Файл не найден'}
        return;
      }
      code.value=allProjects[curProject].files[curFile];
      updateLines();
      code.focus();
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
        // Запускаем JS в контексте превью
        const html='<html><body><pre id="out" style="background:#0a0f0d;color:#7dffc4;padding:12px;font:12px monospace;white-space:pre-wrap"></pre><script>const out=document.getElementById("out");const log=(...a)=>out.textContent+=a.join(" ")+"\\n";console.log=log;try{\\n'+p.files[curFile]+'\\n}catch(e){log("⚠ "+e.message)}</script></body></html>';
        preview.srcdoc=html;preview.style.display='';previewLabel.textContent='JS: '+curFile;
      }else if(ext==='json'){
        try{const obj=JSON.parse(p.files[curFile]);preview.srcdoc='<html><body style="background:#0a0f0d;color:#e8f3ea;padding:20px;font:13px monospace"><pre>'+esc(JSON.stringify(obj,null,2))+'</pre></body></html>';preview.style.display='';previewLabel.textContent='JSON: '+curFile}catch(e){preview.srcdoc='<html><body style="background:#0a0f0d;color:#ff6b6b;padding:20px"><pre>Ошибка JSON: '+esc(e.message)+'</pre></body></html>';preview.style.display=''}
      }else if(ext==='md'){
        // Простой рендер markdown
        const md=p.files[curFile].replace(/^# (.+)$/gm,'<h1>$1</h1>').replace(/^## (.+)$/gm,'<h2>$1</h2>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/\n/g,'<br>');
        preview.srcdoc='<html><body style="background:#0a0f0d;color:#e8f3ea;padding:20px;font:system-ui">'+md+'</body></html>';preview.style.display='';previewLabel.textContent='MD: '+curFile;
      }else{
        // Текстовый просмотр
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

/* ═══ РЕГИСТРАЦИЯ В СИСТЕМЕ ═══ */
/* Удаляем старую запись Super Code если есть */
system=system.filter(x=>x[1]!=='Super Code');
system.splice(system.length-1,0,
  ['🛠️','Super Code IDE',once('Super Code IDE',superCode),'#f97316,#db2777']
);
desk();
})();
