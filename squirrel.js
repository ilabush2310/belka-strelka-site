(() => {
  const button = document.querySelector('#mascot');
  const prompt = document.querySelector('#askBelka');
  const panel = document.querySelector('#tips');
  const link = document.querySelector('#tipLink');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tips = [
    ['Хочешь реснички как свои, только чуть гуще? Давай подберём твой эффект 🤍', 'Подобрать эффект', 'quiz.html'],
    ['Хочешь посмотреть, как меняется взгляд? Подвигай ползунок на фото — покажу до и после ♡', 'Посмотреть работу', '#ba'],
    ['Давай посчитаем, сколько будут стоить реснички. Если хочешь, добавим и брови 🤍', 'Посчитать стоимость', '#calc'],
    ['Уже знаешь, какие реснички хочешь? Давай найдём для тебя окошко ♡', 'Выбрать время', 'https://dikidi.ru/1764988'],
    ['Сохранила фото ресничек, которые тебе нравятся? Пришли его Маргарите, она подскажет, как повторить эффект.', 'Написать мастеру', 'https://t.me/margarita_alexan']
  ];
  let step = -1;
  let reaction = -5000;
  const fab = document.querySelector('#fab');
  const stage = button.parentElement;
  let x = 0, y = 0, small = false;
  let host = button;
  let mount = () => {};
  function place() {
    const floating = button.getBoundingClientRect().bottom < document.querySelector('#hdr').offsetHeight;
    if (small===floating) return;
    small=floating;
    show(false);
    host=small ? fab : button;
    fab.classList.toggle('on',small);
    document.querySelector('#dock').classList.toggle('on',small);
    if(small) fab.after(panel);
    else stage.append(panel);
    reset();
    if(small) reaction=performance.now();
    mount();
  }
  window.addEventListener('scroll',place,{passive:true});
  window.addEventListener('resize',place);

  function show(open) {
    panel.hidden = !open;
    prompt.hidden = open;
    for (const control of [button,prompt,fab]) control.setAttribute('aria-expanded',String(open));
  }
  function next() {
    step = (step+1)%tips.length;
    reaction = performance.now();
    const [message,label,url] = tips[step];
    panel.querySelector('p').textContent = message;
    link.textContent = label;
    link.href = url;
    show(true);
  }
  fab.onclick = button.onclick = prompt.onclick = document.querySelector('#another').onclick = next;
  document.querySelector('#dismiss').onclick = () => {
    show(false);
    host.focus({preventScroll:true});
  };
  document.querySelector('#tipTop').onclick = link.onclick = () => show(false);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !panel.hidden) document.querySelector('#dismiss').click();
  });
  document.addEventListener('click',event=>{
    if(!event.target.closest('.stage,#fab,#tips')) show(false);
  });
  // Measure from the eyes, so the gaze also responds inside the character.
  function follow(event) {
    if(reduced.matches) return;
    const rect=host.getBoundingClientRect();
    const clamp=value=>Math.max(-1,Math.min(1,value));
    const range=small ? Math.max(130,innerWidth*.32) : rect.width*.49;
    x=clamp((event.clientX-rect.left-rect.width*.54)/range);
    y=clamp((event.clientY-rect.top-rect.height*.44)/range);
  }
  function reset(){ x=0; y=0; }
  window.addEventListener('pointermove',follow,{passive:true});
  window.addEventListener('pointerdown',follow,{passive:true});
  document.documentElement.addEventListener('pointerleave',reset);
  window.addEventListener('blur',reset);
  window.addEventListener('pointerup',event=>{if(event.pointerType==='touch') reset()});
  place();

  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=576;
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  const sheets=Array.from({length:4},(_,i)=>{
    const image=new Image();
    image.src='img/poses-'+i+'.png';
    return image;
  });
  // Each 512px tile contains a complete pose. No deformation at the cheeks,
  // neck or brush. Eye coordinates are local to the selected tile.
  const sockets={
    0:[[204,229,10,13],[307,213,14,14]],
    1:[[220,220,12,14],[331,216,12,14]],
    2:[[266,219,15,14],[368,196,9,13]],
    4:[[219,174,14,11],[330,168,13,12]],
    5:[[273,178,15,11],[369,162,9,10]],
    6:[[203,241,10,10],[303,230,14,10]],
    7:[[224,240,12,9],[329,233,12,9]],
    8:[[274,240,13,10],[369,217,8,11]],
    12:[[202,188,9,12],[297,201,15,13]],
    13:[[193,174,8,11],[279,198,15,13]],
    14:[[240,182,14,12]],
    15:[[222,182,13,12]]
  };
  const wave=[18,19,20,22,21,22,20,19,23,18];
  let last=0, nextWave=Infinity, nextBlink=0;
  let previousFrame='';
  let gazeX=0,gazeY=0,headX=0,headY=0;
  let horizontal=0,vertical=0;

  // Shift only the iris inside the eyelid. Keep the original catchlight
  // and leave the fur, lashes and silhouette untouched.
  function drawEye(sheet,tile,[cx,cy,rx,ry]) {
    const dx=gazeX*rx*.34;
    const dy=gazeY*ry*.28;
    if(Math.abs(dx)+Math.abs(dy)<.3) return;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);
    ctx.clip();
    ctx.fillStyle='#ad8875';
    ctx.fillRect(cx-rx,cy-ry,rx*2,ry*2);
    ctx.beginPath();
    ctx.ellipse(cx+dx,cy+dy,rx*1.04,ry*1.06,0,0,2*Math.PI);
    ctx.clip();
    const sx=(tile%3)*512+cx-rx;
    const sy=Math.floor(tile/3)*512+cy-ry;
    ctx.drawImage(sheet,sx,sy,rx*2,ry*2,cx-rx+dx,cy-ry+dy,rx*2,ry*2);
    ctx.restore();
  }

  // A small dead band avoids toggling between poses near a boundary.
  function sector(value,previous,threshold) {
    if(Math.abs(value)<threshold-.09) return 0;
    if(Math.abs(value)>threshold+.04) return Math.sign(value);
    return previous;
  }
  function choosePose(now) {
    if(reduced.matches) return 1;
    if(small && now>=nextWave){
      reaction=now;
      nextWave=now+12000;
    }
    const gesture=Math.floor((now-reaction)/96);
    if(gesture>=0 && gesture<wave.length) return wave[gesture];
    horizontal=sector(headX,horizontal,.41);
    vertical=sector(headY,vertical,.55);
    if(now>=nextBlink+155) nextBlink=now+3200+Math.random()*1900;
    if(now>=nextBlink && !vertical && !horizontal) return 16;
    if(vertical>0) return 7+horizontal;
    if(vertical<0){
      if(horizontal<0) return headX<-.8 ? 13 : 12;
      return horizontal ? 5 : 4;
    }
    if(headX<-.9) return 15;
    return 1+horizontal;
  }
  function paint(now){
    const dt=Math.min(100,now-last);
    last=now;
    const eyes=1-Math.exp(-dt/48);
    const neck=1-Math.exp(-dt/170);
    gazeX+=(x-gazeX)*eyes;
    gazeY+=(y-gazeY)*eyes;
    headX+=(x-headX)*neck;
    headY+=(y-headY)*neck;
    const pose=choosePose(now);
    const frameKey=[pose,Math.round(gazeX*40),Math.round(gazeY*40)].join('/');
    if(frameKey===previousFrame) return;
    previousFrame=frameKey;
    const tile=pose%6;
    const sheet=sheets[Math.floor(pose/6)];
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.translate(32,32);
    ctx.drawImage(sheet,(tile%3)*512,Math.floor(tile/3)*512,512,512,0,0,512,512);
    if(!reduced.matches) sockets[pose]?.forEach(eye=>drawEye(sheet,tile,eye));
    ctx.restore();
  }
  function loop(now){
    if(!reduced.matches && now-last>25) paint(now);
    requestAnimationFrame(loop);
  }
  Promise.all(sheets.map(image=>image.decode())).then(()=>{
    mount=()=>{
      button.classList.toggle('ready',!small);
      fab.classList.toggle('ready',small);
      host.append(canvas);
      gazeX=gazeY=headX=headY=horizontal=vertical=0;
      nextWave=performance.now()+12000;
      paint(performance.now());
    };
    reduced.addEventListener('change',()=>{reset();mount()});
    mount();
    requestAnimationFrame(loop);
  }).catch(()=>{ canvas.remove(); });
})();
