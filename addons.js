(()=>{
const row=(...c)=>{const d=el('div',{className:'row'});d.style.paddingTop='10px';d.append(...c);return d};

async function makeBackup(){
  const data={format:'primeos-backup',ls:{},meta:[],vfs:[]};
  Object.keys(localStorage).filter(k=>k.startsWith('prime')).forEach(k=>data.ls[k]=localStorage.getItem(k));
  try{
    await vfs.open();
    for(const k of await vfs.keys('meta'))data.meta.push([k,await vfs.get('meta',k)]);
    for(const k of await vfs.keys('vfs')){
      const r=await vfs.get('vfs',k);
      data.vfs.push([k,{...r,blob:r.blob&&await blobToData(r.blob)}]);
    }
  }catch(e){logs.push('Бэкап дисков: '+e.message)}
  const u=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  el('a',{href:u,download:'primeos-backup-'+new Date().toISOString().slice(0,10)+'.json'}).click();
  setTimeout(()=>URL.revokeObjectURL(u),1000);
}
async function restoreBackup(file){
  const data=JSON.parse(await file.text());
  if(data.format!=='primeos-backup')throw Error('Это не бэкап PrimeOS');
  if(!confirm('Заменить текущие данные PrimeOS данными из бэкапа?'))return;
  const mine=()=>Object.keys(localStorage).filter(k=>k.startsWith('prime'));
  const old=mine().map(k=>[k,localStorage.getItem(k)]);
  const put=list=>{mine().forEach(k=>localStorage.removeItem(k));list.forEach(([k,v])=>localStorage.setItem(k,v))};
  try{put(Object.entries(data.ls).filter(([k])=>k.startsWith('prime')))}
  catch(e){put(old);throw e}
  if(data.vfs.length||data.meta.length){
    await vfs.open();
    for(const [k,v] of data.meta)await vfs.put('meta',k,v);
    for(const [k,r] of data.vfs)await vfs.put('vfs',k,{...r,blob:r.blob&&await(await fetch(r.blob)).blob()});
  }
  location.reload();
}
function backup(){
  const a=win('Бэкап','💾'),info=el('div',{className:'glinfo',textContent:'Приложения, файлы, настройки, заметки, рисунки и диски.'});
  const file=el('input',{type:'file',accept:'.json',hidden:true,onchange:()=>file.files[0]&&restoreBackup(file.files[0]).catch(e=>info.textContent='Ошибка: '+e.message)});
  a.body.append(info,row(bt('⬇️ Сохранить',makeBackup),bt('⬆️ Восстановить',()=>file.click()),file));
}

const DEMO={
  html:'<h2>Super Code</h2>\n<input id="n" type="number" value="7">\n<button onclick="go()">Квадрат</button>\n<p id="r"></p>\n<script>\nasync function go(){\n  r.textContent=await py("square",+n.value);\n}\n<\/script>',
  py:'def square(x):\n    return x * x\n\nprint("Python подключён")\n'
};
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
function build({html,py}){
  const boot=`<pre id="__out" style="position:fixed;left:0;right:0;bottom:0;max-height:30%;overflow:auto;margin:0;padding:6px;background:#111;color:#7dffc4;font:12px monospace">Загрузка Python…</pre><script>
window.py=(()=>{
const out=s=>{__out.textContent+='\\n'+s};
addEventListener('error',e=>out(e.message));
addEventListener('unhandledrejection',e=>out(e.reason));
const ready=new Promise((ok,no)=>{const s=document.createElement('script');s.src='${PYODIDE}pyodide.js';s.onload=ok;s.onerror=()=>no('Нет доступа к Pyodide');document.head.append(s)})
.then(async()=>{
  const p=await loadPyodide({indexURL:'${PYODIDE}',stdout:out,stderr:out}),code=${json(py)},libs=${json(cfg.libs)};
  if(libs.length){await p.loadPackage('micropip');for(const l of libs)await p.pyimport('micropip').install(l)}
  await p.loadPackagesFromImports(code);
  await p.runPythonAsync(code);
  out('Готово');
  return p;
});
ready.catch(out);
return async(name,...args)=>{
  const p=await ready,r=p.globals.get(name)(...args.map(x=>p.toPy(x)));
  return r?.toJs?r.toJs({dict_converter:Object.fromEntries}):r;
};
})();
<\/script>`;
  return '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+boot+html;
}

function superCode(){
  const a=win('Super Code','💻');
  const open=()=>{
    a.body.replaceChildren();
    if(!load('primepy',false)){
      a.body.append(el('div',{className:'glinfo',textContent:'Super Code требует Python.'}),row(bt('⬇️ Скачать Python',()=>terminal('install python')),bt('Проверить снова',open)));
      return;
    }
    let all=load('primeide',{'Проект 1':{...DEMO}}),name=Object.keys(all)[0],lang='html';
    const list=el('select',{style:'flex:1;min-width:0'}),code=el('textarea',{spellcheck:false,wrap:'off'}),tabs=el('div',{className:'chips'});
    const keep=()=>store('primeide',all);
    const draw=()=>{
      list.replaceChildren(...Object.keys(all).map(k=>new Option(k,k)));list.value=name;
      code.value=all[name][lang];
      tabs.replaceChildren(...[['html','index.html'],['py','main.py']].map(([k,t])=>el('button',{className:'chip'+(k===lang?' on':''),textContent:t,onclick:()=>{lang=k;draw()}})));
    };
    list.onchange=()=>{name=list.value;draw()};
    code.oninput=()=>{all[name][lang]=code.value;keep()};
    const run=()=>runHTML(name,build(all[name]));
    code.onkeydown=e=>{
      const s=code.selectionStart,line=code.value.slice(0,s).split('\n').pop();
      let add;
      if(e.key==='Enter'&&e.ctrlKey){e.preventDefault();run();return}
      if(e.key==='Tab')add=lang==='py'?'    ':'  ';
      else if(e.key==='Enter')add='\n'+line.match(/^\s*/)[0]+(lang==='py'&&line.trim().endsWith(':')?'    ':'');
      else return;
      e.preventDefault();code.setRangeText(add,s,code.selectionEnd,'end');code.oninput();
    };
    const create=()=>{
      const v=prompt('Имя проекта','Проект '+(Object.keys(all).length+1))?.trim();
      if(v&&!all[v]){all[v]={...DEMO};name=v;keep();draw()}
    };
    const remove=()=>{
      if(!confirm('Удалить проект '+name+'?'))return;
      delete all[name];
      if(!Object.keys(all).length)all['Проект 1']={...DEMO};
      name=Object.keys(all)[0];keep();draw();
    };
    const install=()=>{
      const app={name,code:build(all[name])},i=apps.findIndex(p=>p.name===name);
      i<0?apps.push(app):apps[i]=app;
      saveApps();buzz(15);
    };
    a.body.append(row(list,bt('＋',create),bt('🗑',remove)),tabs,code,row(bt('▶ Запустить',run),bt('📌 На рабочий стол',install)));
    draw();
  };
  open();
}

function timer(){
  const a=win('Таймер','⏱️'),view=el('div',{style:'flex:1;display:grid;place-content:center;font:800 56px Manrope,sans-serif'}),min=el('input',{type:'number',min:1,value:25});
  let start=0,end=0,id,ctx;
  const show=ms=>{const s=Math.max(0,Math.round(ms/1000));view.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
  const stop=()=>clearInterval(id);
  const beep=()=>{
    const o=ctx.createOscillator();o.connect(ctx.destination);o.frequency.value=880;o.start();o.stop(ctx.currentTime+1);
    buzz([300,100,300]);
  };
  const run=down=>{
    stop();ctx=ctx||new AudioContext();
    start=Date.now();end=start+min.value*60000;
    const step=()=>{
      show(down?end-Date.now():Date.now()-start);
      if(down&&Date.now()>=end){stop();beep();view.textContent='Время!'}
    };
    step();id=setInterval(step,250);
  };
  a.body.append(view,row(min,bt('⏳ Таймер',()=>run(true)),bt('⏱️ Секундомер',()=>run(false)),bt('■ Стоп',stop)));
  a.onclose=()=>{stop();ctx?.close()};
  show(0);
}

system.splice(system.length-1,0,
  ['💻','Super Code',once('Super Code',superCode),'#f97316,#db2777'],
  ['💾','Бэкап',once('Бэкап',backup),'#38bdf8,#4f46e5'],
  ['⏱️','Таймер',once('Таймер',timer),'#a3e635,#059669']
);
desk();
})();
