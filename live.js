/* fogyglow studio v33 live.js (v2): ONE player uses the studio, everyone else watches live.
   Watchers see: tracks, patterns, sounds, volumes, mute/solo/pan, modular synth knobs and cables, piano and drum key presses, Play/Stop, and recorded takes (up to 40 seconds each, sent while they are watching).
   Same file for the Wix embed and the GitHub page. */
(function(){
if(window.__fgLive)return;window.__fgLive=1;
var BASE='fogyglow/studio/v33/',role='?',opSeen=0,rawState='',lastTr='',lastPub='',lastPubT=0,cs=[],sent=[],sentMX=null,asm={},lastKeyTi=null;
var bn=document.createElement('div');
bn.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:50;padding:6px 14px;border-radius:999px;background:rgba(0,0,0,.75);border:1px solid #ff8a00;color:#ff8a00;font-size:12px;cursor:pointer';
bn.textContent='connecting...';document.body.appendChild(bn);
var sy=document.createElement('style');
sy.textContent='body.fgw #ui{pointer-events:none}body.fgw #piano{pointer-events:none}';
document.head.appendChild(sy);
bn.onclick=function(){if(role==='watch'){try{if(!ctx)setupAudio();ctx.resume()}catch(e){}}};
function pub(t,m,r){cs.forEach(function(c){if(c.connected){try{c.publish(BASE+t,m,{retain:!!r})}catch(e){}}})}
/* ---- state ---- */
function modOf(t){if(t.k!=='mod'||!t.mod)return null;var P=t.mod;return {n:P.n,mods:P.mods.map(function(m){return {id:m.id,p:m.p}}),cables:P.cables.map(function(c){return {f:c.f,t:c.t,c:c.c}})}}
function snap(){try{return JSON.stringify({run:!!running,tr:TR.map(function(t){return {k:t.k,sel:t.sel,vol:t.vol,mut:t.mut,solo:t.solo||0,pan:t.pan||0,pat:t.pat,tk:t.take?1:0,mod:modOf(t)}}),mx:MX&&MX.take?1:0})}catch(e){return lastPub}}
function showPn(){if(lastKeyTi!=null&&TR[lastKeyTi]&&typeof showPiano==='function'){try{showPiano(TR[lastKeyTi])}catch(e){}}}
function apply(s){var o;try{o=JSON.parse(s)}catch(e){return}
var trs=JSON.stringify(o.tr);
if(trs!==lastTr){lastTr=trs;
var same=TR.length===o.tr.length&&o.tr.every(function(x,i){return TR[i].k===x.k});
if(!same){while(TR.length){var x=TR.pop();if(x.g){try{x.g.disconnect()}catch(e){}}}o.tr.forEach(function(x){addTrack(x.k,false)})}
o.tr.forEach(function(x,i){var t=TR[i];if(!t)return;var ps=t.sel;t.sel=x.sel;t.vol=x.vol;t.mut=x.mut;t.solo=x.solo;t.pan=x.pan;t.pat=x.pat;
if(t.k==='mod'&&ps!==t.sel&&typeof newPatch==='function')t.mod=newPatch(t.sel);
if(t.k==='mod'&&x.mod&&t.mod){t.mod.n=x.mod.n;t.mod.cables=x.mod.cables;x.mod.mods.forEach(function(m){t.mod.mods.forEach(function(q){if(q.id===m.id)q.p=Object.assign(q.p||{},m.p)})})}
if(!x.tk&&t.take)t.take=null;
if(t.pn&&t.pn.pan)t.pn.pan.value=t.pan||0});
if(!o.mx&&MX&&MX.take)MX.take=null;
render();applyAll();showPn()}
if(!!o.run!==!!running){document.getElementById('go').click()}}
function become(r){role=r;document.body.classList.toggle('fgw',r==='watch');
bn.textContent=r==='op'?'You are using the studio. Everyone else watches you live.':'Watching live. Someone else is playing. Tap here for sound.';
if(r==='op'){TR.forEach(function(t,i){sent[i]=t.take});sentMX=MX&&MX.take;pub('op',JSON.stringify({id:myId,t:Date.now()}))}
if(r==='watch'&&rawState)apply(rawState)}
/* ---- piano and drum keys ---- */
var kn0=window.keyNote;
if(typeof kn0==='function'){window.keyNote=function(t,m){
if(role!=='watch'){var i=TR.indexOf(t);if(i>=0)pub('key',JSON.stringify({i:i,m:m}))}
return kn0.apply(this,arguments)}}
/* ---- takes ---- */
function toWav(b){var n=b.numberOfChannels,f=Math.max(1,Math.round(b.sampleRate/16000)),sr=Math.round(b.sampleRate/f),len=Math.min(Math.floor(b.length/f),40*sr),ch=[],c,i,k;
for(c=0;c<n;c++)ch.push(b.getChannelData(c));
var ab=new ArrayBuffer(44+len*2),v=new DataView(ab);
function w(o,s){for(var j=0;j<s.length;j++)v.setUint8(o+j,s.charCodeAt(j))}
w(0,'RIFF');v.setUint32(4,36+len*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*2,true);
for(i=0;i<len;i++){var s=0;for(k=0;k<f;k++)for(c=0;c<n;c++)s+=ch[c][i*f+k];s/=f*n;s=Math.max(-1,Math.min(1,s));v.setInt16(44+i*2,s<0?s*32768:s*32767,true)}
return ab}
function b64(ab){var u=new Uint8Array(ab),o='',i;for(i=0;i<u.length;i+=8192)o+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(o)}
function sendTake(ti,buf){try{var d=b64(toWav(buf)),id=Math.random().toString(36).slice(2,8),SZ=48000,n=Math.ceil(d.length/SZ);
for(var i=0;i<n;i++)(function(i){setTimeout(function(){pub('take',JSON.stringify({id:id,ti:ti,n:n,i:i,d:d.slice(i*SZ,(i+1)*SZ)}))},i*60)})(i)}catch(e){}}
function gotTake(m){var o;try{o=JSON.parse(m)}catch(e){return}
var a=asm[o.id]||(asm[o.id]={n:o.n,ti:o.ti,p:[],c:0});
if(a.p[o.i]!=null)return;a.p[o.i]=o.d;a.c++;
if(a.c<a.n)return;delete asm[o.id];
try{var s=atob(a.p.join('')),u=new Uint8Array(s.length);for(var j=0;j<s.length;j++)u[j]=s.charCodeAt(j);
if(!ctx)setupAudio();
ctx.decodeAudioData(u.buffer).then(function(b){
if(a.ti==='m'){MX.take=b;MX.pk=null;if(typeof renderMixer==='function')renderMixer()}
else{var t=TR[a.ti];if(t){t.take=b;t.pk=null;render();applyAll();showPn()}}}).catch(function(){})}catch(e){}}
/* ---- messages ---- */
function onMsg(t,m){
if(t==='op'){var o;try{o=JSON.parse(m)}catch(e){return}if(o.id===myId)return;
if(role==='op'){if(o.id<myId){opSeen=Date.now();become('watch')}return}
opSeen=Date.now();if(role!=='watch')become('watch')}
else if(t==='state'){rawState=m;if(role==='watch')apply(m)}
else if(t==='key'&&role==='watch'){var k;try{k=JSON.parse(m)}catch(e){return}var tr=TR[k.i];if(!tr)return;lastKeyTi=k.i;
if(typeof curPiano!=='undefined'&&curPiano!==tr&&typeof showPiano==='function'){try{showPiano(tr)}catch(e){}}
try{kn0(tr,k.m)}catch(e){}}
else if(t==='take'&&role==='watch')gotTake(m)}
['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'].forEach(function(u){try{
var c=mqtt.connect(u,{reconnectPeriod:3000});cs.push(c);
c.on('connect',function(){c.subscribe(BASE+'op');c.subscribe(BASE+'state');c.subscribe(BASE+'key');c.subscribe(BASE+'take')});
c.on('message',function(t,m){onMsg(t.slice(BASE.length),m.toString())})}catch(e){}});
setTimeout(function(){if(role==='?')become('op')},3500);
setInterval(function(){
if(role==='watch'&&Date.now()-opSeen>7000)become('op');
else if(role==='op')pub('op',JSON.stringify({id:myId,t:Date.now()}))},2000);
setInterval(function(){if(role!=='op')return;
TR.forEach(function(t,i){if(t.take&&t.take!==sent[i]){sent[i]=t.take;sendTake(i,t.take)}if(!t.take)sent[i]=null});
if(MX&&MX.take&&MX.take!==sentMX){sentMX=MX.take;sendTake('m',MX.take)}
var s=snap();if(s!==lastPub||Date.now()-lastPubT>3000){lastPub=s;lastPubT=Date.now();pub('state',s,true)}},700);
})();
