"use strict";
(() => {
  const enabled = new URLSearchParams(location.search).get("qa") !== "0";
  if (!enabled) return;
  const logs=[]; const started=performance.now();
  const record=(type,message,detail)=>{logs.push({time:new Date().toISOString(),type,message:String(message),detail:detail||null});if(logs.length>300)logs.shift();};
  addEventListener("error",e=>record("error",e.message,{file:e.filename,line:e.lineno,column:e.colno}));
  addEventListener("unhandledrejection",e=>record("promise",e.reason?.message||String(e.reason)));
  const originalConsole={}; ["log","warn","error"].forEach(level=>{originalConsole[level]=console[level];console[level]=(...args)=>{record(`console-${level}`,args.map(v=>typeof v==="string"?v:JSON.stringify(v)).join(" "));originalConsole[level](...args);};});
  function el(tag,attrs={},text=""){const node=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>{if(k==="class")node.className=v;else node.setAttribute(k,v)});if(text)node.textContent=text;return node;}
  function storageSummary(){let bytes=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);bytes+=(k?.length||0)+(localStorage.getItem(k)?.length||0);}return {keys:localStorage.length,estimatedBytes:bytes};}
  async function swSummary(){if(!('serviceWorker' in navigator))return {supported:false};const reg=await navigator.serviceWorker.getRegistration();return {supported:true,controller:!!navigator.serviceWorker.controller,scope:reg?.scope||null,active:reg?.active?.state||null,waiting:reg?.waiting?.state||null};}
  async function cacheSummary(){if(!('caches' in window))return [];const names=await caches.keys();const out=[];for(const name of names){const cache=await caches.open(name);out.push({name,entries:(await cache.keys()).length});}return out;}
  function menuCheck(){const b=document.getElementById('moreActionsButton'),m=document.getElementById('moreActionsMenu');return {buttonPresent:!!b,menuPresent:!!m,expanded:b?.getAttribute('aria-expanded'),hidden:m?.hidden,items:m?.querySelectorAll('[data-more-action]').length||0};}
  async function diagnostics(){return {generatedAt:new Date().toISOString(),url:location.href,userAgent:navigator.userAgent,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},release:window.ANIMUS_RELEASE_IDENTITY||null,integrity:window.ANIMUS_INTEGRITY||null,serviceWorker:await swSummary(),caches:await cacheSummary(),storage:storageSummary(),moreActions:menuCheck(),document:{readyState:document.readyState,hidden:document.hidden},uptimeMs:Math.round(performance.now()-started),logs};}
  function download(name,data){const a=el('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);}
  const button=el('button',{id:'qaModeButton','aria-label':'Open QA diagnostics','aria-expanded':'false'},'QA');
  const panel=el('section',{id:'qaModePanel','aria-label':'QA diagnostics','role':'dialog','aria-modal':'false',hidden:''});
  const header=el('div',{class:'qa-header'});header.append(el('div',{},'Animus QA Mode'));const close=el('button',{'aria-label':'Close QA diagnostics'},'×');header.append(close);panel.append(header);
  const status=el('pre',{id:'qaStatus'},'Loading diagnostics…');panel.append(status);
  const actions=el('div',{class:'qa-actions'});
  const refresh=el('button',{},'Refresh');const testMenu=el('button',{},'Test ••• Menu');const exportBtn=el('button',{},'Export Report');const clear=el('button',{},'Clear Logs');
  actions.append(refresh,testMenu,exportBtn,clear);panel.append(actions);
  document.body.append(button,panel);
  async function render(){status.textContent=JSON.stringify(await diagnostics(),null,2);}
  function open(){panel.hidden=false;button.setAttribute('aria-expanded','true');render();}
  function shut(){panel.hidden=true;button.setAttribute('aria-expanded','false');button.focus();}
  button.addEventListener('click',()=>panel.hidden?open():shut());close.addEventListener('click',shut);refresh.addEventListener('click',render);
  clear.addEventListener('click',()=>{logs.length=0;record('qa','Logs cleared');render();});
  exportBtn.addEventListener('click',async()=>download(`animus-qa-${Date.now()}.json`,JSON.stringify(await diagnostics(),null,2)));
  testMenu.addEventListener('click',()=>{const b=document.getElementById('moreActionsButton'),m=document.getElementById('moreActionsMenu');if(!b||!m){record('qa-test','More Actions elements missing');render();return;}b.click();setTimeout(()=>{const pass=!m.hidden&&b.getAttribute('aria-expanded')==='true'&&m.querySelectorAll('[data-more-action]').length===5;record(pass?'qa-pass':'qa-fail','More Actions open test',{hidden:m.hidden,expanded:b.getAttribute('aria-expanded'),items:m.querySelectorAll('[data-more-action]').length});render();},150);});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)shut();});
  record('qa','QA Mode initialized');
})();
