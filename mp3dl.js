(function(){
var a=document.getElementById('dl');if(!a)return;
function load(cb){if(window.lamejs)return cb();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js';s.onload=cb;s.onerror=function(){a.textContent='Download take'};document.head.appendChild(s)}
function cv(x){var o=new Int16Array(x.length);for(var j=0;j<x.length;j++){var v=Math.max(-1,Math.min(1,x[j]));o[j]=v<0?v*32768:v*32767}return o}
function enc(b){var st=b.numberOfChannels>1,E=new lamejs.Mp3Encoder(st?2:1,b.sampleRate,192),out=[],l=cv(b.getChannelData(0)),r=st?cv(b.getChannelData(1)):null,i,x;
for(i=0;i<l.length;i+=1152){x=r?E.encodeBuffer(l.subarray(i,i+1152),r.subarray(i,i+1152)):E.encodeBuffer(l.subarray(i,i+1152));if(x.length)out.push(new Int8Array(x))}
x=E.flush();if(x.length)out.push(new Int8Array(x));return new Blob(out,{type:'audio/mpeg'})}
a.style.display='inline-block';a.style.marginTop='6px';a.style.padding='8px 14px';a.style.border='1px solid #7cf';a.style.borderRadius='999px';a.style.cursor='pointer';
a.textContent='Download take (mp3)';
a.addEventListener('click',function(e){if(!a.getAttribute('href')){e.preventDefault();a.textContent='Record first, then tap here'}});
new MutationObserver(function(){
var h=a.getAttribute('href');
if(!h||h.indexOf('blob:')!==0||a.download==='fogyglow-take.mp3'||a.dataset.src===h)return;
a.dataset.src=h;a.textContent='Making mp3...';
fetch(h).then(function(r){return r.arrayBuffer()}).then(function(ab){var c=new(window.AudioContext||window.webkitAudioContext)();return c.decodeAudioData(ab).then(function(b){try{c.close()}catch(e){}return b})}).then(function(b){load(function(){var u=URL.createObjectURL(enc(b));a.dataset.src=u;a.href=u;a.download='fogyglow-take.mp3';a.textContent='Download take (mp3)'})}).catch(function(){a.textContent='Download take'})
}).observe(a,{attributes:true,attributeFilter:['href']});
})();
