(()=>{
/* ═══ УТИЛИТЫ ═══ */
const row=(...c)=>{const d=el('div',{className:'row'});d.style.paddingTop='10px';d.append(...c);return d};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('Нет места: '+e.message)}};
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};

/* ═══ SUPER CODE IDE ═══ */
const TEMPLATES={
  'Пустой':{html:'<h1>Привет!</h1>',py:'',css:'',js:''},
  'Калькулятор':{
    html:'<h2>Калькулятор</h2>\n<input id="a" type="number" value="5">\n<input id="b" type="number" value="7">\n<div id="r"></div>\n<button onclick="calc()">Посчитать</button>',
    py:'def add(a,b): return a+b\ndef mul(a,b): return a*b\nprint("Python готов")',
    js:'async function calc(){\n  const a=+document.getElementById("a").value;\n  const b=+document.getElementById("b").value;\n  const sum=await py("add",a,b);\n  const prod=await py("mul",a,b);\n  document.getElementById("r").innerHTML=`Сумма: <b>${sum}</b><br>Произведение: <b>${prod}</b>`;\n}',
    css:'body{font-family:system-ui;padding:20px}\nbutton{padding:8px 16px;border-radius:8px;background:#7c5cff;color:#fff;border:0}'
  },
  'График':{
    html:'<h2>График функции</h2>\n<canvas id="c" width="400" height="300"></canvas>\n<button onclick="draw()">Нарисовать x²</button>',
    py:'def f(x): return x*x\nprint("Функция загружена")',
    js:'async function draw(){\n  const c=document.getElementById("c"),x=c.getContext("2d");\n  x.clearRect(0,0,400,300);x.strokeStyle="#7c5cff";x.lineWidth=2;x.beginPath();\n  for(let i=-10;i<=10;i+=0.5){\n    const y=await py("f",i);\n    const px=(i+10)*20,py2=300-y*3;\n    i===-10?x.moveTo(px,py2):x.lineTo(px,py2);\n  }\n  x.stroke();\n}',
    css:'canvas{border:1px solid #333;border-radius:8px;background:#0a0f0d}'
  }
};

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
    stats.textContent=`localStorage: ${(ls/1024).toFixed(1)} КБ · Диски: ${vfsCount} файлов, ${(vfsSize/1024).toFixed(1)} КБ`;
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

/* Экспорт проекта в standalone HTML */
function exportProject(project,name){
  const html=build(project,true);
  const blob=new Blob([html],{type:'text/html'});
  const u=URL.createObjectURL(blob);
  const a=el('a',{href:u,download:(name||'project')+'.html'});
  a.click();
  setTimeout(()=>URL.revokeObjectURL(u),1000);
}

/* Сборка HTML с опцией скрытия консоли */
function build({html,py,css,js},opts={}){
  const hideConsole=opts.hideConsole||false;
  const boot=`<style>
${css||''}
body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:#0d1210;color:#e8f3ea}
#__out{position:fixed;left:8px;right:8px;bottom:8px;max-height:25vh;overflow:auto;margin:0;padding:8px 12px;background:#050616ee;color:#7dffc4;font:12px 'JetBrains Mono',monospace;border:1px solid #2c4436;border-radius:10px;z-index:9999;backdrop-filter:blur(8px);${hideConsole?'display:none':''}
}
#__out.hidden{display:none}
#__toggle{position:fixed;right:16px;bottom:16px;z-index:10000;background:#16211c;border:1px solid #3f6b4d;color:#8fd694;padding:6px 12px;border-radius:20px;font:11px system-ui;cursor:pointer}
</style>
<pre id="__out">${hideConsole?'':'Загрузка Python…'}</pre>
<button id="__toggle" onclick="__out.classList.toggle('hidden');this.textContent=__out.classList.contains('hidden')?'Показать консоль':'Скрыть консоль'">${hideConsole?'Показать консоль':'Скрыть консоль'}</button>
<script>
window.py=(()=>{
const out=s=>{const el=document.getElementById('__out');if(el&&!el.classList.contains('hidden'))el.textContent+='\\n'+s};
addEventListener('error',e=>out('⚠ '+e.message));
addEventListener('unhandledrejection',e=>out('⚠ '+e.reason));
const ready=(async()=>{
  out('⏳ Загрузка Python…');
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='${PYODIDE}pyodide.js';s.onload=ok;s.onerror=()=>no('Нет доступа к Pyodide');document.head.append(s)});
  const p=await loadPyodide({indexURL:'${PYODIDE}',stdout:out,stderr:out});
  out('🐍 Python '+p.runPython('import sys;sys.version.split()[0]')+' готов');
  const code=${json(py||'')},libs=${json(cfg?.libs||[])};
  if(libs.length){out('📦 Установка библиотек: '+libs.join(', '));await p.loadPackage('micropip');for(const l of libs)await p.pyimport('micropip').install(l)}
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
<\/script>
${js?'<script>'+js+'<\/script>':''}`;
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHtml(name||'Project')+'</title></head><body>'+boot+html+'</body></html>';
}

function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');

function superCode(){
  const a=win('Super Code IDE','💻');
  const open=()=>{
    a.body.replaceChildren();
    if(!load('primepy',false)){
      a.body.append(el('div',{className:'glinfo',textContent:'Super Code требует Python.'}),row(bt('⬇️ Скачать Python',()=>terminal('install python')),bt('Проверить снова',open)));
      return;
    }
    let all=ld('primeide',{'Проект 1':{...TEMPLATES['Калькулятор'],name:'Проект 1'}}),name=Object.keys(all)[0],lang='html',showConsole=true,showPreview=true;
    const list=el('select',{style:'flex:1;min-width:0'}),code=el('textarea',{spellcheck:false,wrap:'off',style:'flex:1;font:13px "JetBrains Mono",monospace;min-height:200px'}),tabs=el('div',{className:'chips'});
    const preview=el('iframe',{style:'flex:1;min-height:200px;border:1px solid #223629;border-radius:10px;background:#fff'});
    const splitter=el('div',{style:'height:6px;background:#223629;cursor:row-resize;border-radius:3px'});
    const keep=()=>save('primeide',all);
    const draw=()=>{
      list.replaceChildren(...Object.keys(all).map(k=>new Option(k,k)));list.value=name;
      code.value=all[name][lang]||'';
      tabs.replaceChildren(...[['html','📄 HTML'],['css','🎨 CSS'],['js','⚡ JS'],['py','🐍 Python']].map(([k,t])=>el('button',{className:'chip'+(k===lang?' on':''),textContent:t,onclick:()=>{lang=k;draw()}})));
    };
    list.onchange=()=>{name=list.value;draw()};
    code.oninput=()=>{all[name][lang]=code.value;keep()};
    const run=()=>{
      const html=build(all[name],{hideConsole:!showConsole});
      preview.srcdoc=html;
      if(!showPreview)preview.style.display='none';
    };
    code.onkeydown=e=>{
      const s=code.selectionStart,line=code.value.slice(0,s).split('\n').pop();
      let add;
      if(e.key==='Enter'&&e.ctrlKey){e.preventDefault();run();return}
      if(e.key==='s'&&e.ctrlKey){e.preventDefault();install();return}
      if(e.key==='Tab')add=lang==='py'?'    ':'  ';
      else if(e.key==='Enter')add='\n'+line.match(/^\s*/)[0]+(lang==='py'&&line.trim().endsWith(':')?'    ':'');
      else return;
      e.preventDefault();code.setRangeText(add,s,code.selectionEnd,'end');code.oninput();
    };
    const create=()=>{
      const v=prompt('Имя проекта','Проект '+(Object.keys(all).length+1))?.trim();
      if(v&&!all[v]){
        const tpl=prompt('Шаблон: Пустой / Калькулятор / График','Пустой')||'Пустой';
        all[v]={...(TEMPLATES[tpl]||TEMPLATES['Пустой']),name:v};
        name=v;keep();draw();
      }
    };
    const remove=()=>{
      if(!confirm('Удалить проект '+name+'?'))return;
      delete all[name];
      if(!Object.keys(all).length)all['Проект 1']={...TEMPLATES['Пустой'],name:'Проект 1'};
      name=Object.keys(all)[0];keep();draw();
    };
    const install=()=>{
      const app={name,code:build(all[name])},i=apps.findIndex(p=>p.name===name);
      i<0?apps.push(app):apps[i]=app;
      saveApps();buzz(15);
      alert('✅ Установлено на рабочий стол: '+name);
    };
    const exportApp=()=>{
      exportProject(all[name],name);
      buzz(10);
    };
    const importApp=()=>{
      const inp=el('input',{type:'file',accept:'.html,.json'});
      inp.onchange=async()=>{
        const f=inp.files[0];if(!f)return;
        const text=await f.text();
        try{
          if(f.name.endsWith('.json')){
            const data=JSON.parse(text);
            const v=prompt('Имя проекта',data.name||'Импорт')?.trim();
            if(v){all[v]=data;name=v;keep();draw()}
          }else{
            const v=prompt('Имя проекта',f.name.replace(/\.html?$/i,''))?.trim();
            if(v){all[v]={html:text,py:'',css:'',js:'',name:v};name=v;keep();draw()}
          }
        }catch(e){alert('Ошибка импорта: '+e.message)}
      };
      inp.click();
    };
    const toggleConsole=()=>{showConsole=!showConsole;run()};
    const togglePreview=()=>{showPreview=!showPreview;preview.style.display=showPreview?'':'none'};
    a.body.append(
      row(list,bt('＋',create),bt('🗑',remove),bt('📥',importApp)),
      tabs,
      code,
      splitter,
      preview,
      row(
        bt('▶ Запустить (Ctrl+R)',run),
        bt('📌 На рабочий стол (Ctrl+S)',install),
        bt('📤 Экспорт HTML',exportApp),
        bt(showConsole?'🙈 Скрыть консоль':'👁 Показать консоль',toggleConsole),
        bt(showPreview?'🙈 Скрыть превью':'👁 Показать превью',togglePreview)
      )
    );
    draw();
    run();
  };
  open();
}

/* ═══ TIMER ═══ */
function timer(){
  const a=win('Таймер и секундомер','⏱️'),view=el('div',{style:'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px'});
  const ring=el('canvas',{width:200,height:200,style:'max-width:80%'}),ctx=ring.getContext('2d');
  const label=el('div',{style:'font:800 48px Manrope,sans-serif;letter-spacing:-.02em'});
  const min=el('input',{type:'number',min:1,max:180,value:25,style:'width:80px;text-align:center'});
  let start=0,end=0,id,ctx2,totalMs=0,mode='timer',laps=[];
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

/* ═══ РЕГИСТРАЦИЯ В СИСТЕМЕ ═══ */
system.splice(system.length-1,0,
  ['💻','Super Code',once('Super Code',superCode),'#f97316,#db2777'],
  ['💾','Бэкап',once('Бэкап',backup),'#38bdf8,#4f46e5'],
  ['⏱️','Таймер',once('Таймер',timer),'#a3e635,#059669']
);
desk();
})();
