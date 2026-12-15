// Optional temporary launch state. Full development desktop remains available unchanged.
window.JITTA_LAUNCH = true;
if(window.JITTA_LAUNCH){
  document.documentElement.classList.add('launch-mode');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let timers=[],finished=false,ready=false;
  const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
  document.addEventListener('DOMContentLoaded',()=>{
    const controls=document.createElement('div');controls.className='launch-controls';
    controls.innerHTML='<span>SILENT PREVIEW</span><button type="button" class="launch-skip">Skip intro</button>';
    document.body.append(controls);
    const overlay=document.createElement('div');overlay.className='launch-crash';overlay.hidden=true;
    overlay.innerHTML=`<section class="launch-error window" role="dialog" aria-modal="true" aria-labelledby="launch-error-title"><header class="titlebar"><span class="titlebar-icon"><img src="assets/pixel/start.png" alt=""></span><strong id="launch-error-title">JITTA95 — System Error</strong><div class="window-actions"><button type="button" class="launch-close" aria-label="Restart JITTA95">×</button></div></header><div class="launch-error-body"><div class="launch-error-message"><span class="launch-error-symbol" aria-hidden="true">×</span><div><h1>Coming Soon</h1><p>JITTA95 is not quite ready.</p><p>The desktop experience is still being built.<br>Please stand by.</p><p class="launch-artist">Jitta On The Track / Jittney Spears</p></div></div><div class="launch-actions"><button type="button" class="launch-replay">Restart</button><a class="retro-button" href="https://open.spotify.com/artist/7lZARRiCDg6IVkP9qj6Czj" target="_blank" rel="noopener noreferrer">Listen to Jitta</a><a class="retro-button" href="https://giphy.com/channel/JittneySpearsGIFs" target="_blank" rel="noopener noreferrer">Reese GIFs</a></div><details class="launch-more"><summary>While you wait…</summary><div class="launch-reese"><img src="assets/launch/reese.gif" alt="Reese laughing" width="96" height="96"><img src="assets/launch/trashcan.gif" alt="Reese wearing a yellow trash can" width="96" height="96"><img src="assets/launch/hoodie.gif" alt="Reese in his hoodie" width="96" height="96"></div><nav aria-label="Official artist links"><a href="https://www.youtube.com/@JittaOnTheTrack" target="_blank" rel="noopener noreferrer">YouTube</a><a href="https://www.instagram.com/jittaonthetrack/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.burnmoneymusic.com/yellow-trash-can" target="_blank" rel="noopener noreferrer">Yellow Trash Can</a><a href="https://github.com/GittaOnTheTrack/reese-reskate" target="_blank" rel="noopener noreferrer">Reese mod</a></nav></details><div class="launch-error-code">JITTA95.EXE · ERROR: COMING_SOON</div></div></section>`;
    document.body.append(overlay);
    if(reduced.matches)overlay.querySelectorAll('.launch-reese img').forEach(img=>img.src=img.src.replace('.gif','.png'));
    const stopAudio=()=>document.querySelectorAll('audio,video').forEach(el=>{el.muted=true;el.pause();el.removeAttribute('autoplay');});
    const showError=()=>{finished=true;stopAudio();document.documentElement.classList.remove('launch-failing');document.documentElement.classList.add('launch-failed');overlay.hidden=false;controls.hidden=true;overlay.querySelector('.launch-replay').focus();};
    const crash=()=>{if(finished)return;finished=true;timers.forEach(clearTimeout);stopAudio();if(reduced.matches){showError();return;}document.documentElement.classList.add('launch-failing');later(showError,420);};
    controls.querySelector('button').onclick=crash;
    overlay.querySelector('.launch-replay').onclick=()=>location.reload();
    overlay.querySelector('.launch-close').onclick=()=>location.reload();
    overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();overlay.querySelector('.launch-replay').focus();}if(event.key==='Tab'){const items=[...overlay.querySelectorAll('button,a,summary')].filter(el=>el.getClientRects().length);const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});
    const onReady=()=>{if(ready)return;ready=true;const shell=document.querySelector('.headspace-player');shell?.classList.add('show-tracks');document.querySelector('.hs-wing-tracks')?.setAttribute('aria-hidden','false');stopAudio();document.querySelector('#desktop').inert=true;document.querySelector('#desktop').setAttribute('aria-hidden','true');if(!finished)later(crash,reduced.matches?0:1200);};
    window.addEventListener('jitta:desktop-ready',onReady);
    if(!document.querySelector('#desktop').hidden)onReady();
    document.addEventListener('play',stopAudio,true);
    if(reduced.matches)crash();
    // A failed asset cannot leave visitors trapped at startup.
    later(()=>{if(!finished)crash();},8000);
  });
}
