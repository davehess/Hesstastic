/* Homepage hero: Blueprint wordmark (left) and the workbench (right). */
(function(){
var NS='http://www.w3.org/2000/svg';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function clamp(v){return v<0?0:v>1?1:v;}
function ease(v){v=clamp(v);return v<.5?2*v*v:1-Math.pow(-2*v+2,2)/2;}
function place(el,x,y){el.setAttribute('transform','translate('+x+' '+y+')');}

/* ── Block letters ── */
var G={H:["10001","10001","10001","11111","10001","10001","10001"],E:["11111","10000","10000","11110","10000","10000","11111"],S:["01111","10000","10000","01110","00001","00001","11110"],T:["11111","00100","00100","00100","00100","00100","00100"],A:["01110","10001","10001","11111","10001","10001","10001"],I:["11111","00100","00100","00100","00100","00100","11111"],C:["01111","10000","10000","10000","10000","10000","01111"]};
var U=10,GAP=15,D=6,WORD="HESSTASTIC";
function has(g,r,c){return r>=0&&r<7&&c>=0&&c<5&&g[r][c]==="1";}
function layout(ox,oy){var out=[],x=ox;for(var i=0;i<WORD.length;i++){var g=G[WORD[i]],cells=[];for(var r=0;r<7;r++)for(var c=0;c<5;c++)if(g[r][c]==="1")cells.push([r,c]);out.push({i:i,g:g,x:x,y:oy,w:5*U,bottom:oy+7*U,cells:cells});x+=5*U+GAP;}return out;}
function front(L){return L.cells.map(function(k){return "M"+(L.x+k[1]*U)+" "+(L.y+k[0]*U)+"h"+U+"v"+U+"h-"+U+"z";}).join("");}
function tops(L){var s="";L.cells.forEach(function(k){var r=k[0],c=k[1],x=L.x+c*U,y=L.y+r*U;if(!has(L.g,r-1,c))s+="M"+x+" "+y+"l"+D+" -"+D+"h"+U+"l-"+D+" "+D+"z";});return s;}
function sides(L){var s="";L.cells.forEach(function(k){var r=k[0],c=k[1],x=L.x+c*U+U,y=L.y+r*U;if(!has(L.g,r,c+1))s+="M"+x+" "+y+"l"+D+" -"+D+"v"+U+"l-"+D+" "+D+"z";});return s;}
function outline(L){var s="";L.cells.forEach(function(k){var r=k[0],c=k[1],x=L.x+c*U,y=L.y+r*U;if(!has(L.g,r-1,c))s+="M"+x+" "+y+"h"+U;if(!has(L.g,r,c+1))s+="M"+(x+U)+" "+y+"v"+U;if(!has(L.g,r+1,c))s+="M"+(x+U)+" "+(y+U)+"h-"+U;if(!has(L.g,r,c-1))s+="M"+x+" "+(y+U)+"v-"+U;});return s;}
function letter(L){return '<clipPath id="bl'+L.i+'"><rect x="'+(L.x-3)+'" y="'+(L.y-D-3)+'" width="'+(L.w+D+6)+'" height="0"/></clipPath><g clip-path="url(#bl'+L.i+')"><path d="'+tops(L)+'" fill="#fde7c4"/><path d="'+sides(L)+'" fill="#b4621a"/><path d="'+front(L)+'" fill="url(#ll)"/></g>';}
function setP(svg,L,p){var r=svg.querySelector('#bl'+L.i+' rect'),H=7*U+D+6;r.setAttribute('y',L.y-D-3+H*(1-p));r.setAttribute('height',H*p);}

/* ── Blueprint wordmark ── */
function blueprint(s){
 var OX=42,oy=78,L=layout(OX,oy);
 s.innerHTML='<defs><pattern id="ll" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="3" fill="#f7931e"/><rect y="2.2" width="4" height=".8" fill="#c96a0c"/></pattern>'+
  '<pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#3b6fb8" stroke-width=".6"/></pattern>'+
  '<clipPath id="paper"><rect x="16" y="16" width="0" height="178"/></clipPath>'+
  '<linearGradient id="roll" x1="0" x2="1"><stop offset="0" stop-color="#16407a"/><stop offset=".5" stop-color="#5d8fd6"/><stop offset="1" stop-color="#16407a"/></linearGradient>'+
  '<filter id="glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="7" result="b"/><feFlood flood-color="#ff9a2e" flood-opacity=".75"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
  '<g id="bp"><g clip-path="url(#paper)"><rect x="16" y="16" width="688" height="178" rx="3" fill="#1b4a8a"/><rect x="16" y="16" width="688" height="178" fill="url(#grid)"/>'+
  '<g fill="none" stroke="#d6e6ff" stroke-width="1.1">'+L.map(function(l){return '<path d="'+outline(l)+'"/>';}).join('')+'</g>'+
  '<g stroke="#d6e6ff" stroke-width=".8"><path d="M'+OX+' 168H'+(OX+635)+'M'+OX+' 162v12M'+(OX+635)+' 162v12"/></g>'+
  '<text x="'+(OX+318)+'" y="184" fill="#d6e6ff" font-size="10" font-family="ui-monospace,monospace" text-anchor="middle" letter-spacing="1">635 · HESSTASTIC · DWG 01 · SCALE 1:1</text></g>'+
  '<rect id="rl" x="16" y="10" width="14" height="190" rx="7" fill="url(#roll)"/></g>'+
  '<g id="word">'+L.map(letter).join('')+'</g>'+
  '<line id="bar" x1="20" x2="700" stroke="#3a4152" stroke-width="3"/>'+
  '<g id="nz"><rect x="-3" y="-30" width="6" height="6" fill="#6b7383"/><rect x="-9" y="-24" width="18" height="12" rx="2" fill="#8b93a3"/><rect x="-6" y="-13" width="12" height="5" fill="#3b8bff"/><path d="M-4 -8h8l-4 8z" fill="#c9ced8"/></g>';
 var pr=s.querySelector('#paper rect'),rl=s.querySelector('#rl'),bp=s.querySelector('#bp'),nz=s.querySelector('#nz'),bar=s.querySelector('#bar'),wd=s.querySelector('#word'),fl=s.querySelector('#glow feFlood');
 var TOTAL=7.6,HOLD=8;
 function frame(t){
  var u=ease(t/1.6);pr.setAttribute('width',688*u);place(rl,688*u,0);rl.style.opacity=u<1?1:0;
  bp.style.opacity=1-clamp((t-6.1)/.8)*.55;
  var ny=oy-14,nx=OX;
  L.forEach(function(l){var p=clamp((t-1.6-l.i*.45)/.45);setP(s,l,p);
   if(p>0&&p<1){var z=(p*7)%1,dir=Math.floor(p*7)%2;nx=l.x+(dir?1-z:z)*l.w;ny=l.bottom-p*70;}else if(p>=1){nx=l.x+l.w;ny=l.y-8;}});
  if(t<1.6){nx=OX;ny=oy-14;}
  place(nz,nx,ny);bar.setAttribute('y1',ny-27);bar.setAttribute('y2',ny-27);
  var f=t>6.3?1-clamp((t-6.3)/.6):1;nz.style.opacity=bar.style.opacity=f;
  var gl=clamp((t-6.5)/1.1);wd.setAttribute('filter',gl>0?'url(#glow)':'');fl.setAttribute('flood-opacity',(.75*gl).toFixed(3));wd.style.opacity=1;
 }
 if(RM){frame(TOTAL);return;}
 var t0=performance.now();
 (function tick(now){var t=((now-t0)/1000)%(TOTAL+HOLD);frame(Math.min(t,TOTAL));requestAnimationFrame(tick);})(t0);
 s.addEventListener('click',function(){t0=performance.now();});
}

/* ── Workbench ── */
function iso(k,ox,oy){var P=function(x,y,z){return [ox+(x-y)*k*.866,oy+(x+y)*k*.5-z*k];};
 var pts=function(a){return a.map(function(p){return P(p[0],p[1],p[2]).map(function(v){return v.toFixed(1);}).join(',');}).join(' ');};
 var sh=function(c,f){var n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return 'rgb('+[r,g,b].map(function(v){return Math.round(Math.min(255,v*f));}).join(',')+')';};
 var box=function(x,y,z,w,d,h,c){return '<g><polygon points="'+pts([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]])+'" fill="'+sh(c,.78)+'"/><polygon points="'+pts([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]])+'" fill="'+sh(c,.56)+'"/><polygon points="'+pts([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]])+'" fill="'+sh(c,1.08)+'"/></g>';};
 return {P:P,pts:pts,box:box};}

function bench(host){
 var s=host.querySelector('svg'),card=host.querySelector('.bench-card'),hint=host.querySelector('.bench-hint');
 var I=iso(22,200,232),B=I.box;
 var OBJ={
  monitor:["Projects","Everything that's running, with the scale behind it.","/projects.html"],
  server:["Real-time platform","Bot, web app, log agent and desktop client, one monorepo, run solo.","/about.html"],
  laptop:["WS1","Workspace ONE demos and the environments behind them.","/ws1home.html"],
  printer:["Off the clock","Home lab, 3D printing and weekend builds.","/projects.html"]};
 var keys=['monitor','server','laptop','printer'],act=null,auto=!RM,inside=false,t0=performance.now();
 function lab(k,x,y,z){var p=I.P(x,y,z),a=p[0],b=p[1],w=OBJ[k][0].length*7.4+18;return '<g class="lab" data-l="'+k+'"><line x1="'+a+'" y1="'+b+'" x2="'+a+'" y2="'+(b-26)+'" stroke="#f0b429"/><rect x="'+(a-w/2)+'" y="'+(b-46)+'" width="'+w+'" height="20" rx="10" fill="#111823" stroke="#f0b429"/><text x="'+a+'" y="'+(b-32)+'" text-anchor="middle" fill="#f0b429" font-family="ui-monospace,monospace" font-size="12">'+OBJ[k][0]+'</text></g>';}
 function draw(t){
  var zP=4.95+((t*.25)%1)*1.6,hx=1.4+Math.abs(((t*.9)%2)-1)*2.1,h='';
  h+='<polygon points="'+I.pts([[-1.5,-1.5,0],[13.5,-1.5,0],[13.5,8,0],[-1.5,8,0]])+'" fill="#111823"/>';
  h+=B(.3,.3,0,.5,.5,4,'#5a4330')+B(11.2,.3,0,.5,.5,4,'#5a4330')+B(0,0,4,12,6,.5,'#7a5a3a');
  h+='<g class="obj" data-k="printer">'+B(1,.5,4.5,3,3,.4,'#2b313d')+B(1,.5,4.9,.25,.25,3.2,'#596173')+B(3.75,.5,4.9,.25,.25,3.2,'#596173')+B(2.2,1.6,4.9,1,1,zP-4.95,'#f7931e')+
   B(1,1.9,zP,3,.3,.18,'#8b93a3')+B(hx,1.75,zP+.18,.5,.6,.45,'#3b8bff')+B(1,3.25,4.9,.25,.25,3.2,'#596173')+B(3.75,3.25,4.9,.25,.25,3.2,'#596173')+B(1,.5,8.1,3,.25,.25,'#6f7a8f')+B(1,3.25,8.1,3,.25,.25,'#6f7a8f')+B(1,.5,8.1,.25,3,.25,'#6f7a8f')+B(3.75,.5,8.1,.25,3,.25,'#6f7a8f')+'</g>';
  h+='<g class="obj" data-k="monitor">'+B(5.9,.9,4.5,.5,.4,1.2,'#3a4152')+B(4.8,.6,5.6,2.8,.22,1.9,'#1b2130');
  [[.2,1.6,'#f0b429'],[.5,1.1,'#3b8bff'],[.5,1.7,'#8b93a3'],[.2,1.2,'#3b8bff'],[.5,.8,'#f0b429']].forEach(function(r,i){var z=7.2-i*.3;h+='<polygon points="'+I.pts([[5+r[0],.83,z],[5+r[0]+r[1],.83,z],[5+r[0]+r[1],.83,z-.12],[5+r[0],.83,z-.12]])+'" fill="'+r[2]+'"/>';});
  if(Math.floor(t*2)%2)h+='<polygon points="'+I.pts([[5.9,.83,5.92],[6.05,.83,5.92],[6.05,.83,5.78],[5.9,.83,5.78]])+'" fill="#e6edf3"/>';h+='</g>';
  h+='<g class="obj" data-k="laptop">'+B(5,2.85,4.62,2.2,.12,1.4,'#9aa3b2')+B(5,3,4.5,2.2,1.5,.12,'#b9c0cc');
  for(var i=0;i<3;i++)for(var j=0;j<2;j++){var x=5.3+i*.6,z=5.7-j*.5;h+='<polygon points="'+I.pts([[x,2.98,z],[x+.4,2.98,z],[x+.4,2.98,z-.35],[x,2.98,z-.35]])+'" fill="'+['#3b8bff','#f0b429','#56d364'][(i+j)%3]+'"/>';}h+='</g>';
  h+='<g class="obj" data-k="server">'+B(8.6,.6,4.5,1.6,2.4,4.2,'#232937');for(var n=0;n<5;n++){var zz=8.2-n*.7,on=RM||Math.sin(t*3+n*1.7)>-.3;h+='<polygon points="'+I.pts([[8.85,3.01,zz],[9.35,3.01,zz],[9.35,3.01,zz-.12],[8.85,3.01,zz-.12]])+'" fill="'+(n%2?'#56d364':'#f0b429')+'" opacity="'+(on?1:.25)+'"/>';}h+='</g>';
  h+=lab('printer',2.5,2,8.4)+lab('monitor',6.2,.7,7.6)+lab('server',9.4,1.8,8.3)+lab('laptop',6.1,3,6.2);
  s.innerHTML=h;
  s.querySelectorAll('.obj').forEach(function(o){if(o.dataset.k===act)o.classList.add('hi');});
  s.querySelectorAll('.lab').forEach(function(o){if(o.dataset.l===act)o.classList.add('hi');});
 }
 function pick(k){act=k;host.querySelectorAll('.bench-keys button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===k?'true':'false');});if(!k){card.classList.remove('on');return;}var o=OBJ[k];card.querySelector('b').textContent=o[0];card.querySelector('span').textContent=o[1];var a=card.querySelector('a');a.href=o[2];a.textContent='Open '+o[0]+' →';card.classList.add('on');}
 function enter(v){inside=v;host.classList.toggle('stepped',v);if(hint)hint.textContent=v?'Pick anything on the bench':'Tap the bench to step in';if(!v)pick(null);}
 function choose(k){auto=false;if(!inside)enter(true);pick(k);draw((performance.now()-t0)/1000);}
 s.addEventListener('pointerdown',function(e){var o=e.target.closest('.obj');if(o)choose(o.dataset.k);else{auto=false;enter(!inside);}});
 host.querySelectorAll('.bench-keys button').forEach(function(b){b.addEventListener('click',function(){choose(b.dataset.k);});});
 var go=document.getElementById('stepin');if(go)go.addEventListener('click',function(){auto=false;enter(!inside);if(inside)pick('monitor');});
 var last=-1;
 function tick(now){var t=(now-t0)/1000;
  if(auto){var c=t%18;if(c<4){if(inside)enter(false);}else{if(!inside)enter(true);var k=keys[Math.min(3,Math.floor((c-4.5)/3.2))];if(c>4.5&&k!==act)pick(k);}}
  var f=Math.floor(t*30);if(f!==last){last=f;draw(t);}
  if(!RM)requestAnimationFrame(tick);}
 if(RM){draw(0);}else requestAnimationFrame(tick);
}

var wm=document.getElementById('bpmark');if(wm)blueprint(wm);
var bh=document.getElementById('bench');if(bh)bench(bh);
})();
