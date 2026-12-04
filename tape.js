(function(){
var D=document,isStudio=!!D.getElementById('go'),isBooth=!!D.getElementById('r')&&!isStudio;
if(!isStudio&&!isBooth)return;
var box=D.createElement('div');
box.id='fgt';
box.style.cssText='box-sizing:border-box;display:flex;align-items:center;gap:6px;flex-wrap:wrap;width:max-content;max-width:100%;margin:4px 0;background:#1b1b22;border:2px solid #f80;border-radius:10px;padding:4px 6px;color:#f80;font:700 10px sans-serif';
box.innerHTML='<style>@keyframes fgsp{to{transform:rotate(360deg)}}#fgt .fgr{transform-origin:center;transform-box:fill-box}#fgt.fgon .fgr{animation:fgsp 1.2s linear infinite}#fgt button,#fgt label{background:#000;color:#f80;border:2px solid #f80;border-radius:99px;padding:3px 8px;margin:2px;font:700 10px sans-serif;cursor:pointer;display:inline-block}</style>'
+'<svg viewBox="0 0 200 120" width="48"><rect x="4" y="4" width="192" height="112" rx="10" fill="#f80"/><rect x="18" y="14" width="164" height="40" rx="6" fill="#fff"/><text x="100" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#000">fogyglow tape</text><rect x="30" y="62" width="140" height="40" rx="20" fill="#222"/>'
+'<g class="fgr"><circle cx="68" cy="82" r="14" fill="#eee"/><path d="M68 70v24M56 82h24" stroke="#222" stroke-width="3"/></g>'
+'<g class="fgr"><circle cx="132" cy="82" r="14" fill="#eee"/><path d="M132 70v24M120 82h24" stroke="#222" stroke-width="3"/></g></svg>'
+'<div id="fgs">'+(isStudio?'Tape ready':'No tape')+'</div><div id="fgb"></div>';
var tk=D.getElementById('tracks'),lv=D.getElementById('lv');
if(tk)tk.appendChild(box);
else if(lv&&lv.parentNode)lv.parentNode.insertBefore(box,lv.nextSibling);
else D.body.appendChild(box);
var b=D.getElementById('fgb'),s=D.getElementById('fgs');
function on(x){box.classList.toggle('fgon',!!x)}
if(isStudio){
var rec=null,ch=[],url=null,bt=D.createElement('button'),sv=D.createElement('button');
bt.textContent='REC tape';sv.textContent='Save tape';sv.style.display='none';
bt.onclick=function(){
if(rec){rec.stop();return}
try{
if(!ctx)setupAudio();
ctx.resume();
if(!running)D.getElementById('go').click();
var dst=ctx.createMediaStreamDestination();
master.connect(dst);
ch=[];
rec=new MediaRecorder(dst.stream);
rec.ondataavailable=function(e){ch.push(e.data)};
rec.onstop=function(){
try{master.disconnect(dst)}catch(e){}
on(0);
var bl=new Blob(ch,{type:rec.mimeType});
rec=null;
bt.textContent='REC tape';
url=URL.createObjectURL(bl);
s.textContent='Tape recorded. Tap Save tape.';
sv.style.display='inline-block'};
rec.start();
on(1);
bt.textContent='Stop tape';
s.textContent='Recording the instruments...';
}catch(e){rec=null;s.textContent='Tape problem: '+e.message}};
sv.onclick=function(){
var a=D.createElement('a');
a.href=url;a.download='fogyglow-tape.webm';
D.body.appendChild(a);a.click();a.remove();
s.textContent='Saved as fogyglow-tape.webm. Check your Downloads.'};
b.appendChild(bt);b.appendChild(sv);
}
if(isBooth){
var tp=new Audio(),fi=D.createElement('input'),lb=D.createElement('label'),pb=D.createElement('button');
fi.type='file';fi.accept='audio/*,.webm';fi.style.display='none';
lb.textContent='Insert tape';lb.appendChild(fi);
pb.textContent='Play tape';
fi.onchange=function(){
var f=fi.files[0];
if(!f)return;
tp.src=URL.createObjectURL(f);
tp.load();
s.textContent='Tape loaded: '+f.name.slice(0,22)};
pb.onclick=function(){
if(!tp.src){s.textContent='Insert a tape first';return}
if(tp.paused){tp.play();on(1);pb.textContent='Stop tape'}
else{tp.pause();on(0);pb.textContent='Play tape'}};
tp.onended=function(){on(0);pb.textContent='Play tape'};
b.appendChild(lb);b.appendChild(pb);
D.getElementById('r').addEventListener('click',function(){
if(!tp.src)return;
if(window.rc){tp.pause();on(0)}
else{tp.currentTime=0;tp.play();on(1)}},true);
D.getElementById('h').addEventListener('click',function(){
if(tp.src){tp.currentTime=0;tp.play();on(1)}},true);
}
})();
