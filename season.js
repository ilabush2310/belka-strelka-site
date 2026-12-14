const snow = document.createElement('div');
snow.className = 'snow';
snow.setAttribute('aria-hidden','true');
document.body.append(snow);
for(let i=0;i<46;i++){
  const flake=document.createElement('i');
  flake.textContent=i%4?'•':'❄';
  flake.style.left=(Math.random()*106-6)+'%';
  flake.style.fontSize=9+Math.random()*15+'px';
  flake.style.animationDuration=10+Math.random()*17+'s';
  flake.style.animationDelay=-Math.random()*28+'s';
  flake.style.opacity=.4+Math.random()*.55;
  snow.append(flake);
}
const toggle=document.querySelector('#snowSwitch');
function snowState(enabled){
  snow.hidden=!enabled;
  toggle.setAttribute('aria-pressed',String(enabled));
}
let snowOn = !matchMedia('(prefers-reduced-motion: reduce)').matches;
try { snowOn = snowOn && localStorage.getItem('belka-snow') !== 'off'; } catch {}
snowState(snowOn);
toggle.onclick=()=>{
  snowState(snow.hidden);
  try { localStorage.setItem('belka-snow',snow.hidden?'off':'on'); } catch {}
};

const tree = document.createElement('div');
tree.className = 'fir';
tree.setAttribute('aria-hidden','true');
const lights = [
  [49,8],
  [34,26],[44,29],[56,29],[66,26],
  [74,45],[63,47],[51,46],[41,44],[31,41],
  [24,60],[37,62],[49,61],[60,59],[72,56],
  [85,76],[72,77],[59,76],[45,74],[31,72],[19,71]
];
lights.forEach(([left,top],index)=>{
  const bulb=document.createElement('i');
  bulb.style.left=left+'%';
  bulb.style.top=top+'%';
  bulb.style.animationDelay=-index*.29+'s';
  tree.append(bulb);
});
(document.querySelector('.back') ? document.querySelector('.hdr-in') : document.body).append(tree);
