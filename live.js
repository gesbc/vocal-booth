/* fogyglow studio v33 live.js (v2): ONE player uses the studio, everyone else watches live.
   Watchers see: tracks, patterns, sounds, volumes, mute/solo/pan, modular synth knobs and cables, piano and drum key presses, Play/Stop, and recorded takes (up to 40 seconds each, sent while they are watching).
   Same file for the Wix embed and the GitHub page. */
(function(){
if(window.__fgLive)return;window.__fgLive=1;
/* v42: the player is the DEVICE, not the page. Every page on this device shares one id, so going to another page keeps the board. */
var pageId=Math.random().toString(36).slice(2,8),sameDev=0,curName='',watchName='';try{curName=localStorage.getItem('fgName')||''}catch(e){}
try{var sd=localStorage.getItem('fgDev');if(!sd){sd=myId;localStorage.setItem('fgDev',sd)}myId=sd}catch(e){}
function recentOp(){try{return Date.now()-(+localStorage.getItem('fgOpT')||0)<300000}catch(e){return false}}
var BASE='fogyglow/studio/v33/',posT0=0,lastOpA=0,role='?',opSeen=0,rawState='',lastTr='',lastPub='',lastPubT=0,cs=[],sent=[],sentMX=null,asm={},lastKeyTi=null,myAct=0,holdPub=0,doneTk={},pend={},lastRec='';
var bn=document.createElement('div');
bn.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:50;padding:6px 14px;border-radius:999px;background:rgba(0,0,0,.75);border:1px solid #ff8a00;color:#ff8a00;font-size:12px;cursor:pointer;display:none!important';
bn.textContent='connecting...';document.body.appendChild(bn);try{if(/debug/.test(location.hash))bn.style.setProperty('display','block','important')}catch(e){}
var sy=document.createElement('style');
sy.textContent='body.fgw #go{pointer-events:auto}#rect{padding:2px 6px!important;margin-top:4px!important;background:transparent!important;border:0!important;box-shadow:none!important}#rect .th{font-size:9px!important;gap:4px!important}#rect .th b{font-size:9px!important}#rec,#mic{padding:3px 10px!important;font-size:10px!important}#play{height:22px!important;width:190px!important;max-width:60%!important;margin-top:2px!important;opacity:.4!important;background:transparent!important}#dl{font-size:10px!important;opacity:.6}#fgva{height:22px!important;width:190px!important;opacity:.4!important}';
document.head.appendChild(sy);
/* v62: while you are not the player, nothing on the board can be touched at all (sliders, knobs, keys, selects). Only the name box works. Starts locked until the page knows it is the player. */
var lk=document.createElement('style');lk.textContent='body.fgw *{pointer-events:none!important}body.fgw #fgname{pointer-events:auto!important}body.fgw #fgbye,body.fgw #fgnt{pointer-events:auto!important}body:not(.fgw) #fgname{pointer-events:none!important}body.fgw #fgnt{cursor:pointer}';document.head.appendChild(lk);
try{document.body.classList.add('fgw')}catch(e){}
/* v71: when the studio is shown inside the vocal booth page, keep the board long ways (stacked) */
try{var inBooth=false;try{inBooth=(window.parent!==window&&!!window.parent.document)}catch(x){inBooth=false}if(inBooth){var lw=document.createElement('style');lw.textContent='#tracks{display:flex!important;flex-direction:column!important}#tracks .trk{grid-column:auto!important}#tracks .trk.modt{order:-1;height:460px;overflow:auto;-webkit-overflow-scrolling:touch;display:block!important;grid-row:auto!important}#tracks .trk.modt .strip.mini{display:none}#tracks .trk.modt .rack .mrow{grid-template-columns:repeat(auto-fit,minmax(80px,1fr))}';document.head.appendChild(lw)}}catch(e){}
function wipeLocal(){try{if(running){window.__fgA=1;document.getElementById('go').click();window.__fgA=0}
while(TR.length){var x=TR.pop();if(x.g){try{x.g.disconnect()}catch(e){}}}
['drums','piano','bass','pad','mod'].forEach(function(k){addTrack(k,false)});
if(MX)MX.take=null;sentMX=null;sent={};lastTr='';pend={};
try{render();applyAll();if(typeof drawTL==='function')drawTL()}catch(e){}
clearVox(1)}catch(e){lastErr='wipe '+e.message}}
function newSession(){try{wipeLocal();
for(var j=0;j<160;j++){for(var ti=0;ti<5;ti++)pub('tk/'+ti+'/'+j,'',true);pub('tk/m/'+j,'',true)}
clearVox(0);lastPub='';pub('state','',true);try{vv={vol:1,mut:0,pan:0};applyVv();pubVv()}catch(x){}}catch(e){lastErr='new '+e.message}}
try{if(sessionStorage.getItem('fgIdle')){sessionStorage.removeItem('fgIdle');window.__fgIdle=1}}catch(e){}
function rl(){try{sessionStorage.setItem('fgIdle','1')}catch(e){}setTimeout(function(){location.reload()},900)}
var T1=60000,T2=70000,opT=0;try{if(/cdtest/.test(location.hash)){T1=5000;T2=15000}}catch(e){}
var lastTouch=0,cdSeen=0,lastCd='',ov=document.createElement('div');
ov.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:9999;display:none;background:radial-gradient(ellipse at center,#7a0f1c 0%,#3d0610 60%,#14020a 100%);color:#f6e3a1;text-align:center;font-family:"Bodoni MT","Playfair Display","Didot",Georgia,"Times New Roman",serif;box-shadow:inset 0 0 0 1.4vmin #14020a,inset 0 0 0 1.9vmin #d9a93a';
ov.innerHTML='<div style="margin-top:10vh;font-size:5vmin;letter-spacing:.5em;color:#f6e3a1;text-transform:uppercase">Still there?</div><div id="fgcd" style="font-size:46vmin;line-height:1.05;color:#ffd36a;font-weight:900;font-style:italic;text-shadow:0 0 1.5vmin #ffb300,0 0 4vmin #ff8a00,0.8vmin 0.8vmin 0 #5a3a00">10</div><div style="margin-top:2vh"><button id="fgcon" style="font-family:inherit;font-size:6vmin;letter-spacing:.2em;text-transform:uppercase;padding:2vmin 6vmin;margin:1vmin;border:.6vmin double #ffd36a;background:#a3162a;color:#ffe9a8;text-shadow:0 0 1vmin #ffb300">Continue</button><button id="fgbye" style="font-family:inherit;font-size:6vmin;letter-spacing:.2em;text-transform:uppercase;padding:2vmin 6vmin;margin:1vmin;border:.6vmin double #ffd36a;background:transparent;color:#ffe9a8">Goodbye</button></div>';
ov.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:9999;display:none;background:transparent;pointer-events:none;text-align:center;font-family:"Special Elite","Courier New",Courier,monospace';
var sk=document.createElement('style');sk.textContent='@keyframes fgsh{0%{transform:translate(0,0) rotate(0)}10%{transform:translate(-1.4vmin,.8vmin) rotate(-1.6deg)}20%{transform:translate(1.2vmin,-1vmin) rotate(1.4deg)}30%{transform:translate(-.8vmin,-1.2vmin) rotate(-.8deg)}40%{transform:translate(1.6vmin,.6vmin) rotate(1.8deg)}50%{transform:translate(-1.2vmin,1vmin) rotate(-1.4deg)}60%{transform:translate(.8vmin,-.6vmin) rotate(1deg)}70%{transform:translate(-1.6vmin,-.4vmin) rotate(-1.8deg)}80%{transform:translate(1vmin,1.2vmin) rotate(.8deg)}90%{transform:translate(-.6vmin,-1vmin) rotate(-1deg)}100%{transform:translate(0,0) rotate(0)}}';document.head.appendChild(sk);
ov.innerHTML='<div id="fgcd" style="position:absolute;left:0;right:0;top:50%;margin-top:-28vmin;font-size:56vmin;line-height:1;color:#000;opacity:.78;font-weight:400;letter-spacing:-.04em;filter:blur(.25vmin) contrast(1.4);text-shadow:.5vmin .3vmin 0 rgba(0,0,0,.55),-.4vmin -.3vmin 0 rgba(255,255,255,.35),0 0 1.4vmin rgba(255,255,255,.55);-webkit-text-stroke:.35vmin rgba(0,0,0,.6);animation:fgsh .22s linear infinite">10</div>';
document.body.appendChild(ov);
/* v45: tiny Goodbye on the board, same look as the countdown (shaky black blurred type). Only the player sees it. */
var gb=document.createElement('div');gb.textContent='Goodbye';
gb.style.cssText='display:none;margin-left:14px;vertical-align:middle;cursor:pointer;font-family:"Special Elite","Courier New",Courier,monospace;font-size:15px;line-height:1;color:#000;opacity:.78;font-weight:400;letter-spacing:-.04em;padding:6px;filter:blur(.3px) contrast(1.4);text-shadow:1px .6px 0 rgba(0,0,0,.55),-.8px -.6px 0 rgba(255,255,255,.35),0 0 3px rgba(255,255,255,.55);-webkit-text-stroke:.6px rgba(0,0,0,.6);animation:fgsh3 .12s linear infinite';
var gsy=document.createElement('style');gsy.textContent='@keyframes fgsh3{0%{transform:translate(0,0)}12%{transform:translate(-.6px,.4px)}25%{transform:translate(.6px,-.5px)}37%{transform:translate(-.4px,-.6px)}50%{transform:translate(.7px,.3px)}62%{transform:translate(-.7px,.5px)}75%{transform:translate(.4px,-.3px)}87%{transform:translate(-.6px,-.2px)}100%{transform:translate(0,0)}}';document.head.appendChild(gsy);
gb.onclick=function(e){e.stopPropagation();bye()};gb.id='fgbye';
/* v46: the player types a name or a letter; everyone sees who is playing */
var CS='font-family:"Special Elite","Courier New",Courier,monospace;font-size:15px;line-height:1;color:#000;opacity:.78;font-weight:400;letter-spacing:-.04em;filter:blur(.3px) contrast(1.4);text-shadow:1px .6px 0 rgba(0,0,0,.55),-.8px -.6px 0 rgba(255,255,255,.35),0 0 3px rgba(255,255,255,.55);-webkit-text-stroke:.6px rgba(0,0,0,.6);animation:fgsh .22s linear infinite';
var PU='font-family:"Special Elite","Courier New",Courier,monospace;font-size:15px;line-height:1;color:#c77dff;opacity:1;font-weight:400;letter-spacing:-.04em;text-shadow:0 0 4px #b44dff,0 0 9px #a020f0,0 0 16px #8a2be2;-webkit-text-stroke:0;animation:fgsh2 .09s linear infinite';
var psy=document.createElement('style');psy.textContent='@keyframes fgsh2{0%{transform:translate(0,0) rotate(0)}12%{transform:translate(-2px,1px) rotate(-2deg)}25%{transform:translate(2px,-2px) rotate(2deg)}37%{transform:translate(-1px,-2px) rotate(-1deg)}50%{transform:translate(3px,1px) rotate(2.4deg)}62%{transform:translate(-2px,2px) rotate(-2deg)}75%{transform:translate(1px,-1px) rotate(1.4deg)}87%{transform:translate(-3px,0) rotate(-2.4deg)}100%{transform:translate(0,0) rotate(0)}}#fgname::placeholder{color:#c77dff;opacity:.6;text-shadow:0 0 6px #a020f0}';document.head.appendChild(psy);
var nm=document.createElement('div');nm.style.cssText='display:none;margin-left:10px;vertical-align:middle';
var ni=document.createElement('input');ni.id='fgname';ni.type='text';ni.maxLength=12;ni.placeholder='your name or letter';ni.value=curName;ni.style.cssText='width:190px;background:transparent;border:0;border-bottom:1px solid rgba(180,77,255,.6);outline:0;padding:6px;display:none;caret-color:#c77dff;'+PU;
var nt=document.createElement('span');nt.style.cssText='display:none;'+PU;
/* v72: in the other room the player taps the purple name, types the same name once, and the board moves there. No box is open on any screen. */
nt.id='fgnt';nt.onclick=function(e){e.stopPropagation();if(role!=='watch'||!watchName)return;var q='';try{q=(window.prompt('Type the player name to play here')||'').trim()}catch(x){}if(q&&q.toLowerCase()===watchName.toLowerCase()){ni.value=q;tryCont()}};
['keydown','keyup','keypress'].forEach(function(ev){ni.addEventListener(ev,function(e){e.stopPropagation()})});
ni.oninput=function(){if(role==='op'){curName=ni.value.slice(0,12);try{localStorage.setItem('fgName',curName)}catch(e){}if(!curName){bye()}}};
/* v52: travel between rooms. Type the player's name on the other page to carry on with the board. */
function tryCont(){var v=ni.value.trim();if(!v||role!=='watch')return;if(watchName&&v.toLowerCase()===watchName.toLowerCase()){curName=v.slice(0,12);try{localStorage.setItem('fgName',curName)}catch(e){}window.__fgIdle=0;adopt();myAct=lastTouch=Date.now();become('op');ni.value=curName}else if(!watchName){curName=v.slice(0,12);try{localStorage.setItem('fgName',curName)}catch(e){}window.__fgIdle=0;newSession();pub('cmd','new:'+myId);myAct=lastTouch=Date.now();become('op');ni.value=curName}else{ni.value='';ni.placeholder='someone is playing'}}
ni.addEventListener('keydown',function(e){if(e.key==='Enter')tryCont()});ni.addEventListener('change',tryCont);
nm.appendChild(ni);nm.appendChild(nt);nm.appendChild(gb);var wt0=document.getElementById('watch');if(wt0&&wt0.parentNode)wt0.parentNode.insertBefore(nm,wt0.nextSibling);else document.body.appendChild(nm);nm.style.whiteSpace='nowrap';nm.style.display='inline-block';
function bye(){try{try{localStorage.removeItem('fgOpT');localStorage.removeItem('fgName');localStorage.setItem('fgOutT',Date.now())}catch(x){}curName='';role='watch';ov.style.display='none';gb.style.display='none';ni.value='';newSession();pub('cmd','bye');pub('op',JSON.stringify({id:'free',t:Date.now(),released:1}),true);window.__fgIdle=1;lastOpA=0;myAct=0;lastTouch=0;rawState='';opSeen=Date.now();become('watch');rl()}catch(e){}}

setInterval(function(){try{gb.style.display=role==='op'?'inline-block':'none';try{var openBox=(role==='watch'&&!watchName);ni.style.setProperty('display',openBox?'inline-block':'none','important');ni.readOnly=!openBox;ni.style.pointerEvents=openBox?'auto':'none';ni.placeholder='type your name + Enter to play';nt.style.display=(role==='op'||watchName)?'inline-block':'none';nt.textContent=role==='op'?curName:(watchName?'playing: '+watchName:'');nt.style.cursor=(role==='watch'&&watchName)?'pointer':'default';nm.style.display='inline-block'}catch(x){}if(role!=='op'){lastTouch=0;ov.style.display=(Date.now()-cdSeen<2500)?'block':'none';return}
if(!lastTouch)lastTouch=Date.now();try{var rbs=document.querySelectorAll('#tracks .trk .th button'),rnow=false;for(var ri=0;ri<rbs.length;ri++){if(/^Stop/.test(rbs[ri].textContent)){rnow=true;break}}if(rnow)lastTouch=Date.now()}catch(x){}var idle=Date.now()-lastTouch;
if(idle>=T2){bye();return}
if(idle>=T1){var cdn=Math.max(0,Math.ceil((T2-idle)/1000));ov.style.display='block';ov.querySelector('#fgcd').textContent=cdn;if(String(cdn)!==lastCd){lastCd=String(cdn);pub('cmd','cd:'+cdn)}}else{ov.style.display='none';lastCd=''}}catch(e){}},300);
function devOp(){try{return !!curName&&Date.now()-(+localStorage.getItem('fgOpT')||0)<25000}catch(e){return false}}
function backHere(){try{if(document.visibilityState==='hidden')return;if(role==='watch'&&(Date.now()-sameDev<6000||devOp())){window.__fgIdle=0;adopt();myAct=Date.now();lastTouch=Date.now();become('op')}}catch(x){}}
document.addEventListener('visibilitychange',backHere);window.addEventListener('focus',backHere);window.addEventListener('pageshow',backHere);
function actNow(){if(role==='op'){myAct=lastTouch=Date.now()}}
document.addEventListener('pointerdown',function(e){if(e.target===bn)return;if(role==='watch'){if(devOp()){window.__fgIdle=0;adopt();myAct=lastTouch=Date.now();become('op');return}if(curName&&watchName&&curName.toLowerCase()===watchName.toLowerCase()){window.__fgIdle=0;adopt();myAct=lastTouch=Date.now();become('op');return}var outT=0;try{outT=+localStorage.getItem('fgOutT')||0}catch(x){}if(!watchName&&Date.now()-outT>20000&&curName&&((opSeen>0&&Date.now()-opSeen>900000)||(opSeen===0&&window.__fgIdle))){window.__fgIdle=0;newSession();pub('cmd','new:'+myId);myAct=lastTouch=Date.now();become('op')}}else if(role==='op'){if(ov.style.display==='block'&&ov.contains(e.target)&&e.target.id==='fgbye')return;myAct=lastTouch=Date.now()}},true);
['keydown','touchstart','input','wheel'].forEach(function(ev){document.addEventListener(ev,actNow,{capture:true,passive:true})});
document.addEventListener('click',function(e){var g=document.getElementById('go');if(role==='watch'&&!window.__fgA&&g&&(e.target===g||g.contains(e.target))){e.stopImmediatePropagation();e.preventDefault()}},true);
function fixAudio(){try{if(!ctx)return;TR.forEach(function(t){if(!t.g&&typeof mkGain==='function')mkGain(t)});if(typeof KIT!=='undefined'&&!KIT.kick&&typeof loadKit==='function'&&!window.__fgKitT){window.__fgKitT=1;loadKit();setTimeout(function(){window.__fgKitT=0},8000)}}catch(e){}}
function unlock(){try{if(!ctx)setupAudio();if(ctx.state!=='running')ctx.resume();fixAudio()}catch(e){}}
['pointerdown','touchend','click','keydown','wheel'].forEach(function(ev){document.addEventListener(ev,unlock,{capture:true,passive:true})});
bn.onclick=unlock;
var stAt=0,mxSent=0,lastErr='',rx={};
window.addEventListener('error',function(e){lastErr=String(e.message||'error').slice(0,60)+' '+String(e.filename||'').split('/').pop()+':'+e.lineno});
function ago(t){return t?Math.round((Date.now()-t)/1000)+'s':'never'}
setInterval(function(){var on=false,lk=0;try{on=ctx&&ctx.state==='running'}catch(e){}cs.forEach(function(c){if(c.connected)lk++});
if(role==='watch'){unlock();bn.textContent='WATCHING | link '+lk+'/2 | state '+ago(stAt)+' | mix '+ago(mixAt)+' | sound '+(on?'on':'touch screen once')}
else if(role==='op'){bn.textContent='PLAYING | link '+lk+'/2 | mix tap '+(mxT?'on':'off')+' | sound '+(on?'on':'off')}
else bn.textContent='connecting... link '+lk+'/2';
if(lastErr)bn.textContent+=' | ERR '+lastErr;
bn.textContent+=' | js10c | id '+myId.slice(0,4)+' rx '+JSON.stringify(rx).replace(/["{}]/g,'')},1000);
setTimeout(function(){try{if(!vBuf)vst('no saved vocal on the live line yet: record one on the vocal booth page')}catch(e){}},15000);
/* ---- live voice: the player's mic goes to every watcher ---- */
var vseq=0,vseen={},vnext=0;
function mu(x){var s=x<0?128:0;x=Math.abs(x);if(x>1)x=1;return s|Math.round(Math.log(1+255*x)/Math.log(256)*127)}
function demu(b){var s=b&128?-1:1,y=(b&127)/127;return s*(Math.pow(256,y)-1)/255}
function tapMic(st){try{if(st.__fgTap)return;st.__fgTap=1;
var AC=window.AudioContext||window.webkitAudioContext,vc=new AC(),src=vc.createMediaStreamSource(st),pr=vc.createScriptProcessor(4096,1,1),f=Math.max(1,Math.round(vc.sampleRate/11025)),sr=Math.round(vc.sampleRate/f),acc=[],zg=vc.createGain();zg.gain.value=0;
pr.onaudioprocess=function(e){if(!st.active){try{pr.disconnect();src.disconnect();vc.close()}catch(x){}return}
if(role==='watch')return;var d=e.inputBuffer.getChannelData(0),i,k;try{var pk1=0;for(i=0;i<d.length;i+=16){var a1=Math.abs(d[i]);if(a1>pk1)pk1=a1}liveP(pk1)}catch(x){}
for(i=0;i+f<=d.length;i+=f){var s=0;for(k=0;k<f;k++)s+=d[i+k];acc.push(mu(s/f))}
if(acc.length>=2200){var u=new Uint8Array(acc);acc=[];var o='';for(i=0;i<u.length;i+=4096)o+=String.fromCharCode.apply(null,u.subarray(i,i+4096));pub('voice',JSON.stringify({q:++vseq,r:sr,d:btoa(o)}))}};
src.connect(pr);pr.connect(zg);zg.connect(vc.destination);if(vc.state!=='running')vc.resume()}catch(e){}}
var md=navigator.mediaDevices;
if(md&&md.getUserMedia){var g0=md.getUserMedia.bind(md);md.getUserMedia=function(c){return g0(c).then(function(s){if(c&&c.audio&&role!=='watch')tapMic(s);return s})}}
function gotVoice(m){var o;try{o=JSON.parse(m)}catch(e){return}if(vseen[o.q])return;vseen[o.q]=1;delete vseen[o.q-60];
try{unlock();if(!ctx||ctx.state!=='running')return;var s=atob(o.d),n=s.length,b=ctx.createBuffer(1,n,o.r),ch=b.getChannelData(0),i;
for(i=0;i<n;i++)ch[i]=demu(s.charCodeAt(i));
for(var q0=0;q0+1024<=n;q0+=1024){var pk0=0;for(var q1=0;q1<1024;q1+=8){var a0=Math.abs(ch[q0+q1]);if(a0>pk0)pk0=a0}liveP(pk0)}
var src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);var t=ctx.currentTime;if(vnext<t+0.05||vnext>t+3)vnext=t+0.8;src.start(vnext);vnext+=n/o.r}catch(e){}}
/* ---- live mix: everything the player's studio plays (every instrument, module, pad, tape, radio) goes to every watcher ---- */
var mseq=0,mseen={},mnext=0,mixAt=0,mg0=null,mxT=0;
function tapMaster(){if(mxT||typeof ctx==='undefined'||!ctx||typeof master==='undefined'||!master||!master.connect)return;mxT=1;
try{var pr=ctx.createScriptProcessor(4096,2,1),f=Math.max(1,Math.round(ctx.sampleRate/22050)),sr=Math.round(ctx.sampleRate/f),acc=[],pk=0,zg=ctx.createGain();zg.gain.value=0;
pr.onaudioprocess=function(e){if(role==='watch')return;var a=e.inputBuffer.getChannelData(0),b=e.inputBuffer.numberOfChannels>1?e.inputBuffer.getChannelData(1):a,i,k;
for(i=0;i+f<=a.length;i+=f){var s=0;for(k=0;k<f;k++)s+=a[i+k]+b[i+k];s/=2*f;var m=Math.abs(s);if(m>pk)pk=m;acc.push(mu(s))}
if(acc.length>=4400){if(pk>0.002){var u=new Uint8Array(acc),o='';for(i=0;i<u.length;i+=4096)o+=String.fromCharCode.apply(null,u.subarray(i,i+4096));pub('mix',JSON.stringify({q:++mseq,r:sr,d:btoa(o)}))}acc=[];pk=0}};
master.connect(pr);pr.connect(zg);zg.connect(ctx.destination)}catch(e){mxT=0}}
function gotMix(m){var o;try{o=JSON.parse(m)}catch(e){return}if(mseen[o.q])return;mseen[o.q]=1;delete mseen[o.q-60];mixAt=Date.now();
try{unlock();if(!ctx||ctx.state!=='running')return;var s=atob(o.d),n=s.length,b=ctx.createBuffer(1,n,o.r),ch=b.getChannelData(0),i;
for(i=0;i<n;i++)ch[i]=demu(s.charCodeAt(i));
var src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);var t=ctx.currentTime;if(mnext<t+0.05||mnext>t+3.5)mnext=t+1.0;src.start(mnext);mnext+=n/o.r}catch(e){}}
function mixGate(){try{if(typeof master==='undefined'||!master||!master.gain)return;
if(role==='watch'){if(mg0===null)mg0=master.gain.value;master.gain.value=0}
else if(mg0!==null){master.gain.value=mg0;mg0=null}}catch(e){}}
setInterval(function(){if(role!=='watch')tapMaster();mixGate()},400);
function pub(t,m,r){if(t==='op'){try{var oo=JSON.parse(m);oo.p=pageId;oo.n=curName;m=JSON.stringify(oo);localStorage.setItem('fgOpT',Date.now())}catch(e){}}cs.forEach(function(c){if(c.connected){try{c.publish(BASE+t,m,{retain:!!r})}catch(e){}}})}
/* ---- state ---- */
function modOf(t){if(t.k!=='mod'||!t.mod)return null;var P=t.mod;return {n:P.n,mods:P.mods.map(function(m){return {id:m.id,p:m.p}}),cables:P.cables.map(function(c){return {f:c.f,t:c.t,c:c.c}})}}
function snap(){try{return JSON.stringify({run:!!running,tr:TR.map(function(t){return {k:t.k,sel:t.sel,vol:t.vol,mut:t.mut,solo:t.solo||0,pan:t.pan||0,pat:t.pat,tk:t.take?1:0,mod:modOf(t)}}),mx:MX&&MX.take?1:0})}catch(e){lastErr='snap '+e.message;return lastPub}}
function showPn(){if(lastKeyTi!=null&&TR[lastKeyTi]&&typeof showPiano==='function'){try{showPiano(TR[lastKeyTi])}catch(e){}}}
function apply(s){var o;try{o=JSON.parse(s)}catch(e){return}
var trs=JSON.stringify(o.tr);
if(trs!==lastTr){lastTr=trs;
var same=TR.length===o.tr.length&&o.tr.every(function(x,i){return TR[i].k===x.k});
if(!same){while(TR.length){var x=TR.pop();if(x.g){try{x.g.disconnect()}catch(e){}}}o.tr.forEach(function(x){addTrack(x.k,false)})}
o.tr.forEach(function(x,i){var t=TR[i];if(!t)return;var ps=t.sel;t.sel=x.sel;t.vol=x.vol;t.mut=x.mut;t.solo=x.solo;t.pan=x.pan;t.pat=x.pat;
if(t.k==='mod'&&ps!==t.sel&&typeof newPatch==='function')t.mod=newPatch(t.sel);
if(t.k==='mod'&&x.mod&&t.mod){t.mod.n=x.mod.n;t.mod.cables=x.mod.cables;x.mod.mods.forEach(function(m){t.mod.mods.forEach(function(q){if(q.id===m.id)q.p=Object.assign(q.p||{},m.p)})})}
if(t.pn&&t.pn.pan)t.pn.pan.value=t.pan||0});
for(var pk in pend){var tt=TR[pk];if(tt){tt.take=pend[pk];tt.pk=null;sent[pk]=pend[pk];delete pend[pk]}}
fixAudio();
var vkb=null;try{[].forEach.call(document.querySelectorAll('#tracks .trk'),function(e){var b=e.querySelector('.th b');if(b&&b.textContent==='Vocals')vkb=e})}catch(e){}
render();applyAll();showPn();
try{var tk0=document.getElementById('tracks');if(vkb&&tk0&&vkb.parentNode!==tk0)tk0.appendChild(vkb);if(vkb&&tk0&&tk0.firstChild!==vkb)tk0.insertBefore(vkb,tk0.firstChild)}catch(e){}}
if(!!o.run!==!!running){var off=0;if(o.run&&posT0&&Date.now()-posT0<290000)off=Math.max(0,(Date.now()-posT0)/1000);window.__fgOff=off>1?off:0;window.__fgA=1;document.getElementById('go').click();window.__fgA=0;if(window.__fgOff>0){try{pT0-=window.__fgOff}catch(e){}}window.__fgOff=0}}
function become(r){role=r;if(r==='op')window.__fgOpSince=Date.now();document.body.classList.toggle('fgw',r==='watch');
bn.textContent=r==='op'?'PLAYING':'WATCHING';
if(r==='watch')unlock();
if(r==='op'){try{if(mg0!==null&&master&&master.gain){master.gain.value=mg0;mg0=null}}catch(e){}}
if(r==='op'){TR.forEach(function(t,i){sent[i]=t.take});sentMX=MX&&MX.take;pub('op',JSON.stringify({id:myId,t:Date.now(),a:myAct}),true)}
if(r==='watch'&&rawState)apply(rawState)}
/* ---- piano and drum keys ---- */
var kn0=window.keyNote;
if(typeof kn0==='function'){window.keyNote=function(t,m){
if(role!=='watch'){var i=TR.indexOf(t);if(i>=0)pub('key',JSON.stringify({i:i,m:m}))}
return kn0.apply(this,arguments)}}
/* ---- takes ---- */
function toWav(b){var n=b.numberOfChannels,f=Math.max(1,Math.round(b.sampleRate/(b.duration>40?8000:16000))),sr=Math.round(b.sampleRate/f),len=Math.min(Math.floor(b.length/f),300*sr),ch=[],c,i,k;
for(c=0;c<n;c++)ch.push(b.getChannelData(c));
var ab=new ArrayBuffer(44+len*2),v=new DataView(ab);
function w(o,s){for(var j=0;j<s.length;j++)v.setUint8(o+j,s.charCodeAt(j))}
w(0,'RIFF');v.setUint32(4,36+len*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*2,true);
for(i=0;i<len;i++){var s=0;for(k=0;k<f;k++)for(c=0;c<n;c++)s+=ch[c][i*f+k];s/=f*n;s=Math.max(-1,Math.min(1,s));v.setInt16(44+i*2,s<0?s*32768:s*32767,true)}
return ab}
function b64(ab){var u=new Uint8Array(ab),o='',i;for(i=0;i<u.length;i+=8192)o+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(o)}
function sendTake(ti,buf){try{var d=b64(toWav(buf)),id=Math.random().toString(36).slice(2,8),SZ=48000,n=Math.ceil(d.length/SZ);doneTk[id]=1;
for(var j=n;j<160;j++)pub('tk/'+ti+'/'+j,'',true);
for(var i=0;i<n;i++)(function(i){setTimeout(function(){var p=JSON.stringify({id:id,ti:ti,n:n,i:i,d:d.slice(i*SZ,(i+1)*SZ)});pub('take',p);pub('tk/'+ti+'/'+i,p,true)},i*60)})(i)}catch(e){}}
function gotTake(m){var o;try{o=JSON.parse(m)}catch(e){return}
if(doneTk[o.id])return;
var a=asm[o.id]||(asm[o.id]={n:o.n,ti:o.ti,p:[],c:0});
if(a.p[o.i]!=null)return;a.p[o.i]=o.d;a.c++;
if(a.c<a.n)return;delete asm[o.id];doneTk[o.id]=1;
try{var s=atob(a.p.join('')),u=new Uint8Array(s.length);for(var j=0;j<s.length;j++)u[j]=s.charCodeAt(j);
if(!ctx)setupAudio();
if(a.ti==='r'){var bu=URL.createObjectURL(new Blob([u],{type:'audio/wav'})),p2=document.getElementById('play'),d2=document.getElementById('dl');lastRec=bu;p2.src=bu;p2.style.display='block';d2.href=bu;d2.download='fogyglow-take.wav';d2.style.display='inline';var cpy=u.buffer.slice(0);ctx.decodeAudioData(u.buffer).then(function(b){showVox(bu,b)}).catch(function(){showVox(bu,null)});try{window.__fgSkip=Date.now()+4000;var rc=new BroadcastChannel('fgv');rc.postMessage(cpy);setTimeout(function(){try{rc.close()}catch(e){}},2000)}catch(e){}return}
ctx.decodeAudioData(u.buffer).then(function(b){
if(a.ti==='m'){MX.take=b;sentMX=b;MX.pk=null;if(typeof renderMixer==='function')renderMixer()}
else{var t=TR[a.ti];if(t){t.take=b;sent[a.ti]=b;t.pk=null;render();applyAll();showPn()}else pend[a.ti]=b}}).catch(function(){})}catch(e){}}
/* ---- messages ---- */
function onMsg(t,m){rx[t]=(rx[t]||0)+1;
if(t==='op'){var o;try{o=JSON.parse(m)}catch(e){return}if(o.released){if(role==='watch'){opSeen=0;lastOpA=0;watchName='';window.__fgIdle=1}return}if(o.t&&Date.now()-o.t>900000)return;if(o.t&&performance.now()<5000&&Date.now()-o.t>30000)return;if(o.id===myId){if(o.p===pageId)return;sameDev=Date.now();if(role==='op'){if((o.a||0)>myAct)become('watch')}else{watchName=o.n||'';opSeen=Date.now()}return}if(role==='op'&&curName&&o.n&&o.n.toLowerCase()===curName.toLowerCase()&&(o.a||0)>myAct){opSeen=Date.now();watchName=o.n;become('watch');return}lastOpA=o.a||0;watchName=o.n||'';
if(role==='op'){if(Date.now()-(window.__fgOpSince||0)<8000&&((o.a||0)>myAct||((o.a||0)===myAct&&o.id<myId))){opSeen=Date.now();become('watch')}return}
opSeen=Date.now();if(role!=='watch')become('watch')}
else if(t==='state'){rawState=m;stAt=Date.now();if(role==='watch')apply(m)}
else if(t==='key'&&role==='watch'){var k;try{k=JSON.parse(m)}catch(e){return}var tr=TR[k.i];if(!tr)return;lastKeyTi=k.i;
if(typeof curPiano!=='undefined'&&curPiano!==tr&&typeof showPiano==='function'){try{showPiano(tr)}catch(e){}}
setTimeout(function(){try{var KK=document.getElementById('keys'),ix=tr.k==='drums'?((k.m-48)%8+8)%8:(k.m-48),el=KK&&KK.children[ix];if(!el)return;if(tr.k==='drums'){el.style.background='#ff8a00';setTimeout(function(){el.style.background='rgba(255,138,0,.25)'},200)}else{el.classList.add('dn');setTimeout(function(){el.classList.remove('dn')},220)}}catch(e){}},1000)}
else if(t==='take'&&role==='watch')gotTake(m)
else if(t.indexOf('tk/')===0){if(m)gotTake(m)}
else if(t==='voice'&&role==='watch')gotVoice(m)
else if(t==='pos'){try{var po=JSON.parse(m);posT0=po.run?po.t0:0}catch(e){}}
else if(t==='vox'){gotVv(m)}
else if(t==='cmd'&&m.indexOf('cd:')===0){if(role!=='op'){cdSeen=Date.now();ov.querySelector('#fgcd').textContent=m.slice(3);ov.style.display='block'}}
else if(t==='cmd'&&m==='bye'){try{wipeLocal()}catch(x){}rl()}
else if(t==='cmd'&&m.indexOf('new:')===0&&m!=='new:'+myId){rl()}
else if(t==='cmd'&&m==='clearvox'){clearVox(1)}
else if(t==='cmd'&&m==='go'&&role==='op'){window.__fgA=1;try{document.getElementById('go').click()}catch(e){}window.__fgA=0}
else if(t==='mix'&&role==='watch')gotMix(m)}
['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'].forEach(function(u){try{
var c=mqtt.connect(u,{reconnectPeriod:3000});cs.push(c);
c.on('connect',function(){c.subscribe(BASE+'op');c.subscribe(BASE+'state');c.subscribe(BASE+'key');c.subscribe(BASE+'take');c.subscribe(BASE+'voice');c.subscribe(BASE+'mix');c.subscribe(BASE+'cmd');c.subscribe(BASE+'vox');c.subscribe(BASE+'pos');c.subscribe(BASE+'tk/#')});
c.on('message',function(t,m){onMsg(t.slice(BASE.length),m.toString())})}catch(e){}});
function adopt(){if(!rawState||window.__fgAd)return;window.__fgAd=1;holdPub=Date.now()+2500;try{var o=JSON.parse(rawState);o.run=!!running;apply(JSON.stringify(o))}catch(e){lastErr='adopt '+e.message}}
setTimeout(function(){if(role==='?'){if(devOp()){window.__fgIdle=0;adopt();become('op')}else if(window.__fgIdle||!curName){become('watch')}else if(recentOp()){adopt();become('op')}else if(rawState&&Date.now()-opT>T2){newSession();become('op')}else{adopt();become('op')}}},3500);
setInterval(function(){
if(watchName&&opSeen>0&&Date.now()-opSeen>900000)watchName='';
if(role==='watch'&&!watchName&&curName&&opSeen>0&&Date.now()-opSeen>900000&&!window.__fgIdle){adopt();become('op')}
else if(role==='op')pub('op',JSON.stringify({id:myId,t:Date.now(),a:myAct}),true)},1000);
setInterval(function(){try{var pl=document.getElementById('play');if(pl&&pl.src&&pl.src.indexOf('blob:')===0&&pl.src!==lastRec){lastRec=pl.src;var mine=pl.src;if(!ctx)setupAudio();vst('new recording found, reading it...');fetch(mine).then(function(r){return r.arrayBuffer()}).then(function(ab){return ctx.decodeAudioData(ab)}).then(function(b){sendVocal(mine,b)}).catch(function(e){lastErr='rec '+e.message;vst('could not read the recording: '+e.message)})}}catch(e){}},1000);
setInterval(function(){if(role!=='op'||Date.now()<holdPub)return;
TR.forEach(function(t,i){if(t.take&&t.take!==sent[i]){sent[i]=t.take;sendTake(i,t.take)}if(!t.take)sent[i]=null});
if(MX&&MX.take&&MX.take!==sentMX){sentMX=MX.take;sendTake('m',MX.take)}
var s=snap();if(s!==lastPub||Date.now()-lastPubT>3000){lastPub=s;lastPubT=Date.now();pub('state',s,true)}},700);
/* ---- v36: watcher sound switch. Phones keep web sound off until a tap on a real button ---- */
/* v38: no hear button. Sound starts by itself; the first touch of any kind (tap, drag or pinch) turns it on. */
function hearAuto(){try{if(role!=='watch')return;if(!ctx)setupAudio();if(ctx&&ctx.state!=='running')ctx.resume();fixAudio()}catch(x){}}
setInterval(hearAuto,500);
['touchstart','touchmove','touchend','pointerdown','pointerup','mousedown','click','keydown','wheel','scroll'].forEach(function(ev){window.addEventListener(ev,hearAuto,{capture:true,passive:true})});
/* ---- v35: a watcher cannot touch the board; only the Take over button gives it control ---- */
['click','pointerdown','mousedown','mouseup','touchstart','touchend','keydown','keyup','input','change'].forEach(function(ev){document.addEventListener(ev,function(e){
if(role!=='watch'||window.__fgA)return;var t=e.target;if(t&&t.closest&&t.closest('#fgname,#fgbye,#fgnt'))return;
if(ev==='touchend'||ev==='touchmove'||ev==='touchstart'){if(e.touches&&e.touches.length>=2)return;if(ev==='touchend')return;if(t&&t.closest&&!t.closest('button,input,select,canvas,.kn,.jack,.wk,.bk,label,[data-j],.trk'))return}
e.stopImmediatePropagation()},true)});
/* ---- Vocal take box: sits above the drum box on both pages and shows the vocal recording ---- */
var vUrl='',vBuf=null,lastLive=0;
function vbox(){var tr=document.getElementById('tracks');if(!tr)return null;var v=document.getElementById('fgvox');
if(!v){v=document.createElement('div');v.id='fgvox';v.className='trk';v.style.cssText='grid-column:2;--ac:#ff6ec7;padding:8px';
v.innerHTML='<div class="th"><b style="color:#ff6ec7">Vocal take</b><span id="fgvs" style="font-size:11px;color:#9cf">waiting for a vocal recording</span><button id="fgvm" class="sm" style="margin-left:auto">Mute</button><input id="fgvv" type="range" min="0" max="1.5" step="0.01" value="1" style="width:64px"><input id="fgvp" type="range" min="-1" max="1" step="0.05" value="0" style="width:44px"><button id="fgvx" class="sm">Clear</button></div><canvas id="fgvc" width="600" height="60" style="width:100%;height:60px;display:block;margin-top:6px;background:transparent"></canvas><audio id="fgva" style="display:none"></audio>';
v.querySelector('#fgvx').onclick=function(){clearVox(0)};
v.querySelector('#fgvv').oninput=function(){vv.vol=+this.value;applyVv();pubVv()};
v.querySelector('#fgvp').oninput=function(){vv.pan=+this.value;applyVv();pubVv()};
v.querySelector('#fgvm').onclick=function(){vv.mut=vv.mut?0:1;applyVv();pubVv()}}
if(tr.firstChild!==v)tr.insertBefore(v,tr.firstChild);return v}
function showVox(url,buf){vUrl=url;vBuf=buf;paintVox()}
function paintVox(){try{if(Date.now()-lastLive<1500)return;var v=vbox();if(!v||!vUrl)return;var a=v.querySelector('audio');
if(a.getAttribute('data-u')!==vUrl){a.setAttribute('data-u',vUrl);a.src=vUrl}
if(v.getAttribute('data-d')===vUrl+(vBuf?'1':'0'))return;v.setAttribute('data-d',vUrl+(vBuf?'1':'0'));
vPk=null;document.getElementById('fgvs').textContent=vBuf?'vocal take '+vBuf.duration.toFixed(1)+' s':'vocal take'}catch(e){}}
var vPk=null;
/* the vocal track keeps time like the instrument tracks: same time marks and the same white needle while Play all runs */
function drawVox(){try{var v=vbox(),cv=v&&v.querySelector('#fgvc');
if(cv&&Date.now()-lastLive>=1500){var g=cv.getContext('2d'),w=cv.width,h=cv.height,mx=0,i,s,x;g.clearRect(0,0,w,h);
TR.forEach(function(T){if(T.take&&T.take.duration>mx)mx=T.take.duration});if(vBuf&&vBuf.duration>mx)mx=vBuf.duration;
var rc=(typeof tRec!=='undefined'&&tRec)?(Date.now()-tStart)/1000:null,ph=null;
if(rc!==null)ph=rc;else if(ctx&&typeof pT0!=='undefined'&&((typeof playing!=='undefined'&&playing.length)||running)){ph=Math.max(0,ctx.currentTime-pT0);if(ph>mx+0.3)ph=null}
var span=Math.min(300,Math.ceil(Math.max(30,mx,rc||0)/10)*10),stp=span<=60?5:span<=120?10:30;
g.font='10px sans-serif';g.fillStyle='#7f8ca3';g.strokeStyle='rgba(255,255,255,.08)';
for(s=0;s<=span;s+=stp){x=s/span*w;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();g.fillText(Math.floor(s/60)+':'+('0'+s%60).slice(-2),x+2,10)}
if(vBuf){if(!vPk){var d=vBuf.getChannelData(0),N=600,b=Math.floor(d.length/N)||1;vPk=new Float32Array(N);for(i=0;i<N;i++){var m=0,s0=i*b;for(var j=0;j<b&&s0+j<d.length;j+=8){var q=Math.abs(d[s0+j]);if(q>m)m=q}vPk[i]=m}}
g.fillStyle='#ff6ec7';var tw=vBuf.duration/span*w,N2=vPk.length;for(i=0;i<N2;i++){var hh=Math.max(1,vPk[i]*(h-18));g.fillRect(i/N2*tw,h/2+6-hh/2,Math.max(1,tw/N2),hh)}}
if(ph!==null){var px=Math.min(1,ph/span)*w;g.shadowColor='#fff';g.shadowBlur=8;g.fillStyle='#fff';g.fillRect(px-1,0,2,h);g.shadowBlur=0}}}catch(e){}requestAnimationFrame(drawVox)}
requestAnimationFrame(drawVox);
setInterval(paintVox,1000);
/* live vocal line: a moving pink line that follows the voice while someone sings, on both pages */
var vpk=[],vdirty=0;
function liveP(p){vpk.push(Math.min(1,p*4));if(vpk.length>300)vpk.shift();vdirty=1;lastLive=Date.now()}
setInterval(function(){try{if(!vdirty)return;vdirty=0;var v=vbox();if(!v)return;var cv=v.querySelector('#fgvc');if(!cv)return;v.removeAttribute('data-d');var g=cv.getContext('2d'),h=cv.height,x;g.clearRect(0,0,cv.width,h);g.fillStyle='#ff6ec7';
for(x=0;x<vpk.length;x++){var m=Math.max(1,vpk[x]*h*.95);g.fillRect(x*2,(h-m)/2,1.5,m)}}catch(e){}},80);
/* vocals recorded on the vocal booth page arrive here, show in the pink box and go to the other page */
try{new BroadcastChannel('fgv').addEventListener('message',function(e){try{var raw=e.data;if(!raw||!raw.byteLength||Date.now()<(window.__fgSkip||0))return;var cp=raw.slice(0),u2=URL.createObjectURL(new Blob([raw.slice(0)],{type:'audio/webm'}));
if(!ctx)setupAudio();vst('vocal from the booth found, reading it...');
ctx.decodeAudioData(cp).then(function(b){lastRec=u2;sendVocal(u2,b)}).catch(function(er){vst('could not read the booth vocal: '+er.message)})}catch(x){}})}catch(e){}
/* vocal track dials: volume, mute and pan work like the other tracks and are shared by both pages */
var vv={vol:1,mut:0,pan:0},vG=null,vP=null;
function vchain(){try{if(vG||!ctx)return vG;vG=ctx.createGain();if(ctx.createStereoPanner){vP=ctx.createStereoPanner();vG.connect(vP);vP.connect(typeof master!=='undefined'&&master?master:ctx.destination)}else vG.connect(typeof master!=='undefined'&&master?master:ctx.destination)}catch(e){}return vG}
function applyVv(){try{if(vG)vG.gain.value=vv.mut?0:vv.vol;if(vP)vP.pan.value=vv.pan;var v=document.getElementById('fgvox');if(v){v.querySelector('#fgvv').value=vv.vol;v.querySelector('#fgvp').value=vv.pan;var m=v.querySelector('#fgvm');m.textContent=vv.mut?'Muted':'Mute';m.style.opacity=vv.mut?'.5':'1'}}catch(e){}}
function pubVv(){pub('vox',JSON.stringify(vv),true)}
function gotVv(m){try{var o=JSON.parse(m);vv={vol:+o.vol||0,mut:o.mut?1:0,pan:+o.pan||0};applyVv()}catch(e){}}
try{var st0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){try{var b=this.buffer;if(b&&typeof b.k==='number'&&b.numberOfChannels===2&&ctx&&this.context===ctx){vchain();if(vG){this.disconnect();this.connect(vG);applyVv()}}}catch(e){}var of0=window.__fgOff||0,bb0=this.buffer;if(of0>0&&bb0&&bb0.duration>1.5&&bb0.duration>of0+0.2){try{return st0.call(this,arguments[0]||0,of0)}catch(e){}}return st0.apply(this,arguments)}}catch(e){}
setInterval(applyVv,2000);
var wasRun=false,vSrc=null;
/* every vocal made in the Vocals box (Record voice, Re-record voice, Load voice file) goes to the other page, whoever is playing */
var vsAt=0;
function sendVocal(url,b){showVox(url,b);if(Date.now()-vsAt<6000)return;vsAt=Date.now();sendTake('r',b)}
try{var MR0=window.MediaRecorder;if(MR0){window.MediaRecorder=function(s,o){var r=o?new MR0(s,o):new MR0(s),ch=[];r.addEventListener('dataavailable',function(e){ch.push(e.data)});r.addEventListener('stop',function(){try{var bl=new Blob(ch,{type:r.mimeType||'audio/webm'});bl.arrayBuffer().then(function(a){if(!ctx)setupAudio();return ctx.decodeAudioData(a)}).then(function(b){vst('vocal recorded, sending it to the other page...');sendVocal(URL.createObjectURL(bl),b)}).catch(function(er){vst('could not read the vocal: '+er.message)})}catch(x){}});return r};window.MediaRecorder.prototype=MR0.prototype;window.MediaRecorder.isTypeSupported=function(t){return MR0.isTypeSupported(t)}}}catch(e){}
document.addEventListener('change',function(e){try{var t=e.target;if(!t||t.type!=='file'||t.accept!=='audio/*'||!t.files||!t.files[0])return;var f=t.files[0];f.arrayBuffer().then(function(a){if(!ctx)setupAudio();return ctx.decodeAudioData(a)}).then(function(b){vst('vocal file loaded, sending it to the other page...');sendVocal(URL.createObjectURL(f),b)}).catch(function(er){vst('could not read the vocal file: '+er.message)})}catch(x){}},true);
function vocalStop(){try{if(vSrc){vSrc.stop();vSrc=null}var a=document.getElementById('fgva');if(a)a.pause()}catch(e){}}
function vst(t){var s=document.getElementById('fgvs');if(s)s.textContent=t}
function clearVox(remote){try{vocalStop();vUrl='';vBuf=null;
var v=document.getElementById('fgvox');if(v){v.removeAttribute('data-d');var a=v.querySelector('audio');a.removeAttribute('data-u');a.removeAttribute('src');var cv=v.querySelector('canvas');cv.getContext('2d').clearRect(0,0,cv.width,cv.height)}
var p=document.getElementById('play'),d=document.getElementById('dl');if(p){try{p.pause()}catch(e){}p.removeAttribute('src');p.style.display='none'}if(d)d.style.display='none';
lastRec='';vst('cleared: no vocal yet');
if(!remote){for(var j=0;j<160;j++)pub('tk/r/'+j,'',true);pub('cmd','clearvox')}}catch(e){}}
function vocalStart(){vocalStop();try{if(vBuf&&ctx){if(ctx.state!=='running')ctx.resume();vchain();vSrc=ctx.createBufferSource();vSrc.buffer=vBuf;vSrc.connect(vG||ctx.destination);applyVv();vSrc.onended=function(){vst('vocal take '+vBuf.duration.toFixed(1)+' s | finished')};vSrc.start(0);vst('PLAYING vocal take '+vBuf.duration.toFixed(1)+' s | sound '+ctx.state);return}
vst('no vocal yet: tap Record at the top, sing, tap stop, wait 20 s');
var a=document.getElementById('fgva');if(a&&a.src){a.currentTime=0;var pp=a.play();if(pp&&pp.catch)pp.catch(function(){})}}catch(e){vst('vocal error '+e.message)}}
setInterval(function(){try{var r=!!running;if(r!==wasRun){wasRun=r;if(r)vocalStart();else vocalStop();if(role==='op')pub('pos',JSON.stringify({run:r,t0:Date.now()}),true)}}catch(e){}},100);
setInterval(function(){try{[].forEach.call(document.querySelectorAll('#tracks .trk'),function(bx){var hb=bx.querySelector('.th b');if(!hb||hb.textContent!=='Vocals')return;var th=bx.querySelector('.th'),has=false;
[].forEach.call(th.querySelectorAll('button'),function(b){var t=b.textContent;if(t==='Full booth page')b.style.display='none';else if(t==='Record voice'||t==='Record'||t==='Stop'){has=true;b.style.display=''}});
if(!has){var nb=document.createElement('button');nb.className='sm';nb.textContent='Record';nb.onclick=function(){var r=document.getElementById('rec');if(r)r.click()};th.appendChild(nb)}})}catch(e){}},700);
/* pressing Record: keep the sound running (phones pause it when the mic opens) and play the vocal take with the other tracks */
var wasRecV=false;
setInterval(function(){try{var rb=document.getElementById('rec');var on=!!(rb&&/^Stop/.test(rb.textContent));
if(on&&ctx&&ctx.state!=='running')ctx.resume();
if(on!==wasRecV){wasRecV=on;if(on&&!running){setTimeout(function(){try{if(ctx&&ctx.state!=='running')ctx.resume();vocalStart()}catch(e){}},400)}else if(!on&&!running)vocalStop()}}catch(e){}},300);
/* Play all stops itself after the longest instrument take; with only a vocal that was 0.3 s. Keep it running for the vocal's whole length. */
var st00=window.setTimeout,goFlag=0;
window.setTimeout=function(fn,ms){var a=arguments;if(goFlag&&typeof ms==='number'&&ms>=300&&ms<1000000){goFlag=0;try{var vd=vBuf?vBuf.duration*1000+400:0;if(vd>ms){a=[].slice.call(arguments);a[1]=vd}}catch(e){}}return st00.apply(window,a)};
document.addEventListener('click',function(e){var g=document.getElementById('go');if(g&&(e.target===g||g.contains(e.target))){if(!running){goFlag=1;st00(function(){goFlag=0},0);goAt=Date.now()}else{goAt=0;forced=0}}},true);
/* If the studio stops Play all early (nothing but a vocal loaded), hold it on until the vocal ends. */
var goAt=0,forced=0;
setInterval(function(){try{var g=document.getElementById('go');if(!g||!vBuf||!goAt)return;var end=goAt+vBuf.duration*1000+1400;
if(Date.now()<end){if(!running){running=true;forced=1;g.textContent='Stop'}}
else{if(forced&&running){running=false;forced=0;try{stopTakes()}catch(e){}g.textContent='Play all'}forced=0;goAt=0}}catch(e){}},100);
})();
