const menu=document.querySelector('#menu');
const nav=document.querySelector('.nav');
function showMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.onclick=()=>showMenu(!nav.classList.contains('open'));
nav.onclick=()=>showMenu(false);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('pointerdown',e=>{
  if(!menu.contains(e.target) && !nav.contains(e.target)) showMenu(false);
});
matchMedia('(max-width:1140px)').addEventListener('change',()=>showMenu(false));
const viewer=document.querySelector('#viewer');
const photo=viewer.querySelector('img');
const captions=['Объёмное наращивание','Классика','Объём','Брови и ресницы','После процедуры'];
document.querySelectorAll('.archive a').forEach((link,i)=>link.dataset.caption=captions[i]);
let album, currentPhoto, startTouch;
function displayPhoto(index){
  currentPhoto=(index+album.length)%album.length;
  const link=album[currentPhoto];
  const thumbnail=link.querySelector('img');
  photo.src=link.href;
  photo.alt=thumbnail.alt;
  photo.className=thumbnail.className;
  viewer.querySelector('span').textContent=(link.dataset.caption || thumbnail.alt)+' · '+(currentPhoto+1)+' / '+album.length;
}
for(const selector of ['.gal a','.winter a,.about-media a']){
 const group=Array.from(document.querySelectorAll(selector));
 group.forEach((link,index)=>{
  link.onclick=e=>{
    e.preventDefault();
    album=group;
    displayPhoto(index);
    viewer.showModal();
  };
 });
}
viewer.querySelector('.close-photo').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer) viewer.close()};
viewer.querySelector('.photo-controls button:first-child').onclick=()=>displayPhoto(currentPhoto-1);
viewer.querySelector('.photo-controls button:last-child').onclick=()=>displayPhoto(currentPhoto+1);
viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft') displayPhoto(currentPhoto-1);
  if(e.key==='ArrowRight') displayPhoto(currentPhoto+1);
};
photo.addEventListener('touchstart',e=>{
  startTouch=e.touches.length===1 ? e.touches[0] : null;
},{passive:true});
photo.addEventListener('touchcancel',()=>{startTouch=null});
photo.addEventListener('touchend',e=>{
  if(!startTouch) return;
  const end=e.changedTouches[0];
  const dx=end.clientX-startTouch.clientX;
  const dy=end.clientY-startTouch.clientY;
  startTouch=null;
  if(Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(dy)) displayPhoto(currentPhoto+(dx<0?1:-1));
});


// Use the same analytics hooks as the quiz when configured by the studio.
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  const goal = {
    'dikidi.ru':'booking_click',
    't.me':'telegram_click'
  }[link.hostname] || (link.protocol==='tel:' ? 'phone_click' : null);
  if (!goal) return;
  window.dataLayer?.push({event:goal});
  if (window.__ymId && typeof window.ym==='function') window.ym(window.__ymId,'reachGoal',goal);
});
