(() => {
  const button = document.querySelector('#music');
  const label = button.querySelector('b');
  // The local edit starts at 00:06 of the supplied recording, including on repeat.
  const song = new Audio('let-it-snow.m4a');
  song.loop = true;
  song.volume = 0.26;
  let enabled = true;
  song.autoplay = true;

  function status() {
    const playing = !song.paused && !song.error;
    button.setAttribute('aria-pressed',String(playing));
    button.title = (playing ? 'Выключить' : 'Включить') + ' Frank Sinatra — Let It Snow!';
    button.setAttribute('aria-label',button.title);
    label.textContent = playing ? 'Выключить' : 'Музыка';
    if (song.error) {
      label.textContent = 'Нет звука';
      button.title = 'Не удалось загрузить музыку. Нажмите, чтобы повторить';
      button.setAttribute('aria-label',button.title);
    }
  }
  const gestures = ['pointerup','keydown','click'];
  function stopRetrying() {
    for (const type of gestures) document.removeEventListener(type,retry,true);
  }
  function retry(event) {
    if (!enabled || event.target.closest?.('#music') || !event.isTrusted) return;
    if (song.paused) play();
  }
  function play() {
    if (song.error) song.load();
    song.play().then(stopRetrying).catch(error=>{
      status();
      if (enabled && error.name==='NotAllowedError') {
        for (const type of gestures) document.addEventListener(type,retry,true);
      }
    });
  }
  for (const event of ['playing','pause','error']) song.addEventListener(event,status);
  button.onclick = () => {
    enabled = song.paused || Boolean(song.error);
    stopRetrying();
    song.autoplay = enabled;
    if (enabled) play();
    else song.pause();
  };
  status();
  if (enabled) play();
})();
