(() => {
  'use strict';
  const data = window.ARTIST_DESKTOP || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const safeUrl = value => { if (typeof value !== 'string' || !value.trim()) return ''; try { const url = new URL(value, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch { return ''; } };
  const boot = $('#boot');
  const desktop = $('#desktop');
  const iconLayer = $('#desktop-icons');
  const windowLayer = $('#window-layer');
  const taskButtons = $('#task-buttons');
  const startMenu = $('#start-menu');
  const startButton = $('#start-button');
  const desktopMenu = $('#desktop-menu');
  const iconManager = $('#icon-manager');
  const selectionBox = $('#selection-box');
  const windows = new Map();
  const tempTracks = [];
  let front = 10;
  let windowSerial = 0;
  let bootDone = false;
  let bootStage = 'post';
  let bootTimers = [];
  let currentTrack = null;
  let browserTimer = null;
  let browserPaused = false;
  let browserPopupSerial = 0;
  let imSignedIn = false;
  let imScreenName = 'PorkPop332';

  document.title = `${data.artistName || 'Artist'} • Desktop`;
  $('#system-label').textContent = data.systemName || 'ARTIST_OS';

  function updateClock() {
    $('#clock').textContent = new Intl.DateTimeFormat(undefined, {hour:'2-digit', minute:'2-digit', hour12:false}).format(new Date());
  }
  updateClock(); setInterval(updateClock, 30000);

  const bootLines = [
    'JITTA Modular BIOS v4.95',
    'Copyright (C) 2026 Jitta On The Track',
    '',
    'BIOS Release 4.95 - JITTA_OS',
    'Checking system memory ........ OK',
    'Loading display adapter ...',
    'Loading audio adapter ...',
    'Loading mouse and keyboard ...',
    'Preparing desktop environment ...',
    'Tap anywhere to skip',
    '',
  ];
  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    bootTimers.forEach(clearTimeout);
    boot.style.display = 'none';
    desktop.hidden = false;
    if (window.JITTA_LAUNCH) { open('player',false); window.dispatchEvent(new Event('jitta:desktop-ready')); }
    else if (location.hash) open(decodeURIComponent(location.hash.slice(1)), false);
    if (!window.JITTA_LAUNCH) setTimeout(() => { try { if (windows.has('messenger') || sessionStorage.getItem('jitta-im-notified')) return; sessionStorage.setItem('jitta-im-notified','1'); } catch { if (windows.has('messenger')) return; } notifyIM('JITTA95 says: Hey! Welcome to the desktop.'); }, 1300);
  }
  function showBootSplash() {
    if (bootDone || bootStage === 'splash') return;
    bootStage = 'splash';
    bootTimers.forEach(clearTimeout);
    $('#boot-lines').hidden = true;
    $('#skip-boot').hidden = true;
    $('.boot-splash', boot).hidden = false;
    boot.classList.add('splash-mode');
    bootTimers.push(setTimeout(finishBoot, 1000));
  }
  const bootText=$('#boot-lines');
  bootText.textContent=bootLines.join('\n')+'\n';
  const ua=navigator.userAgent;
  const bootOS=/iPhone|iPad/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Mac/.test(ua)?'macOS':/Windows/.test(ua)?'Windows':/Linux/.test(ua)?'Linux':'Unknown';
  const bootBrowser=/Edg\//.test(ua)?'Edge':/Firefox\//.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Web browser';
  const postLine=(name,value)=>name.padEnd(24,' ')+': '+value;
  const postSteps=[
    [new Date().toLocaleDateString('en-US')+'-JITTA95-'+bootOS.toUpperCase(),60],
    [postLine('Processor',(navigator.hardwareConcurrency||1)+' logical cores'),45],
    [postLine('Display',`${screen.width}x${screen.height}, ${screen.colorDepth}-bit`),45],
    [postLine('Shell',`${bootOS} / ${bootBrowser}`),60],
    ['',40],
    ['C:\\JITTA95> EXEC STARTUP.SYS',150],
    ['[0000:7C00] boot sector mapped',30],
    ['[0000:8000] loading system tables',30],
    ['[0000:A000] display buffer allocated',30],
    ['[SYS] checking device registry ... OK',50],
    ['[SYS] mounting C:\\JITTA95',70],
    ['[FS]  /assets/pixel      mounted',35],
    ['[FS]  /assets/fonts      mounted',35],
    ['[FS]  /assets/player     mounted',35],
    ['[FS]  /music             ready',35],
    ['[FS]  /games             ready',35],
    ['',35],
    ['C:\\JITTA95> TYPE SYSTEM.CONFIG',90],
    ['const system = {',40],
    ['  name: "JITTA_OS",',35],
    ['  shell: "desktop95",',35],
    ['  display: { mode: "classic", grain: true },',35],
    ['  audio: { output: "stereo", enabled: true },',35],
    ['  input: ["pointer", "keyboard", "touch"],',35],
    ['  startup: "C:\\\\JITTA95\\\\DESKTOP.EXE"',35],
    ['};',80],
    ['',35],
    ['C:\\JITTA95> LOAD MODULES /VERBOSE',100],
    ...['catalog.js','style.css','classic.css','apps.css','refinements.css','messenger.css','headspace.css','headspace-overlay.css','wifi.css','browser.css','reese-helper.css','ytc.css','apps.js','reese-helper.js'].map((file,index)=>[`[${(0x1000+index*0x400).toString(16).toUpperCase().padStart(8,'0')}] LOAD ${file.padEnd(25,' ')} OK`,45]),
    ['',35],
    ['// initialize the desktop environment',80],
    ['import { windows, icons, taskbar } from "desktop95";',60],
    ['import { player, messenger, arcade } from "apps";',60],
    ['',30],
    ['async function startup() {',40],
    ['  await system.mount("C:/JITTA95");',40],
    ['  await fonts.load("VT323-Regular.ttf");',40],
    ['  windows.createLayer({ draggable: true });',40],
    ['  icons.load("assets/pixel/*.png?v=29");',40],
    ['  taskbar.attach({ clock: true, tray: true });',40],
    ['  player.loadSkin("headspace");',40],
    ['  messenger.connect("JITT IM");',40],
    ['  arcade.register("paint", "minesweeper");',40],
    ['  desktop.register("YTC", "yellow-trash-can");',40],
    ['  desktop.enable("drag", "right-click");',40],
    ['  return desktop.start();',40],
    ['}',100],
    ['',35],
    ['C:\\JITTA95> STARTUP.EXE /RUN',120],
    ['[LINK] window-manager ........ linked',35],
    ['[LINK] desktop-shortcuts ..... linked',35],
    ['[LINK] media-controls ........ linked',35],
    ['[LINK] context-menu .......... linked',35],
    ['[LINK] icon-manager .......... linked',35],
    ['[LINK] buddy-list ............ linked',35],
    ['[LINK] yellow-trash-can ...... linked',35],
    ['',30],
    ['[INPUT] pointer events registered',35],
    ['[INPUT] keyboard events registered',35],
    ['[INPUT] touch events registered',35],
    ['[AUDIO] stereo output initialized',40],
    ['[VIDEO] desktop compositor initialized',40],
    ['[VIDEO] grain overlay attached',40],
    ['[SHELL] restoring desktop layout',60],
    ['[SHELL] restoring window positions',60],
    ['[SHELL] starting taskbar clock',60],
    ['',35],
    ['startup().then(() => desktop.show());',180],
    ['[OK] all modules loaded',100],
    ['[OK] system ready',140],
    ['C:\\JITTA95> WELCOME TO THE DESKTOP_',450],
  ];
  const postDelayScale = 2000 / postSteps.reduce((total, [, delay]) => total + delay, 0);
  let postIndex=0;
  function nextPOST() {
    if(bootDone)return;
    if(postIndex>=postSteps.length){bootTimers.push(setTimeout(showBootSplash,0));return;}
    const [line,delay]=postSteps[postIndex++];
    bootText.textContent+=line+'\n';
    bootText.scrollTop=bootText.scrollHeight;
    bootTimers.push(setTimeout(nextPOST,Math.max(8,Math.round(delay * postDelayScale))));
  }
  bootTimers.push(setTimeout(nextPOST,80));
  $('#skip-boot').addEventListener('click',showBootSplash);
  $('#skip-splash').addEventListener('click',finishBoot);
  document.addEventListener('keydown', event => {
    if (!bootDone && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); bootStage === 'post' ? showBootSplash() : finishBoot(); }
    if (event.key === 'Escape') { toggleStart(false); hideDesktopMenu(); hideWifiPanel(); }
  });

  const shortcuts = [
    {id:'about', label:'WELCOME.TXT', icon:'about', mark:'✦'},
    {id:'releases', label:'RELEASES', icon:'releases', mark:'♫'},
    {id:'player', label:'MUSIC PLAYER', icon:'player', mark:'▶'},
    {id:'games', label:'GAMES', icon:'games', mark:'◆'},
    {id:'files', label:'MY FILES', icon:'files', mark:'▣'},
    {id:'drop', label:'Nero', icon:'drop', mark:'↓'},
    {id:'paint', label:'JITTA PAINT', icon:'paint', mark:'✎'},
    {id:'github', label:'GITHUB', icon:'github', mark:'⌘'},
    {id:'links', label:'LINKS', icon:'links', mark:'↗'},
    {id:'messenger', label:'JITT IM', icon:'messenger', mark:'■'},
    {id:'browser', label:'WEB BROWSER', icon:'browser', mark:'▣'},
    {id:'ytc', label:'YTC', icon:'ytc', mark:'▣'},
    {id:'pictures', label:'PICTURES', icon:'pictures', mark:'▣'},
  ];
  const iconEdits = new Map();
  let editingIcons = false;
  let selectedIcon = 'about';
  let pendingImage = null;
  let pendingImageUrl = null;
  let draftOffsetX = 0, draftOffsetY = 0, ratioBasis = 1;
  const iconAssetUrl = name => name === 'player' ? 'assets/player/music-player-head.png?v=40' : name === 'drop' ? 'assets/player/nero-icon.png?v=44' : `assets/pixel/${name}.png?v=29`;
  const defaultIconUrl = id => iconAssetUrl(shortcuts.find(item => item.id === id)?.icon || 'files');
  const clampNumber = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback;
  function iconState(id) { return iconEdits.get(id) || {width:56,height:56,skewX:0,skewY:0,offsetX:0,offsetY:0,ratioLocked:true}; }
  function applyIconEdit(id, edit=iconState(id)) {
    const button = iconButtons.get(id); if (!button) return;
    const img = $('.icon-art img', button);
    img.src = edit.imageUrl || defaultIconUrl(id);
    img.style.width = `${edit.width ?? 56}px`;
    img.style.height = `${edit.height ?? 56}px`;
    img.style.transform = `translate(${edit.offsetX ?? 0}px, ${edit.offsetY ?? 0}px) skew(${edit.skewX ?? 0}deg, ${edit.skewY ?? 0}deg)`;
  }
  async function loadLiveIcons() {
    try {
      const response = await fetch('/api/icons', {cache:'no-store'});
      if (!response.ok) throw new Error(`Server returned ${response.status}`);
      const edits = await response.json();
      for (const [id, edit] of Object.entries(edits)) if (shortcuts.some(item => item.id === id)) {
        iconEdits.set(id, edit); applyIconEdit(id, edit);
      }
      placeIcons();
      if (!iconManager.hidden) syncIconManager();
    } catch { $('#icon-manager-status').textContent = 'Live icons could not be loaded. Try refreshing.'; }
  }
  function iconHTML(item) { return `<span class="icon-art ${item.icon}"><img src="${iconAssetUrl(item.icon)}" alt=""></span><span>${esc(item.label)}</span>`; }
  const iconButtons = new Map();
  const isCompact = () => matchMedia('(max-width:680px)').matches;
  const positionKey = () => `jitta95-icons-${isCompact() ? 'phone' : 'desktop'}`;
  function savedPositions() { try { return JSON.parse(localStorage.getItem(positionKey()) || '{}'); } catch { return {}; } }
  function savePositions() {
    const positions = {};
    iconButtons.forEach((button, id) => { if (button.dataset.moved === 'true') positions[id] = {x:parseInt(button.style.left, 10), y:parseInt(button.style.top, 10)}; });
    try { localStorage.setItem(positionKey(), JSON.stringify(positions)); } catch {}
  }
  function iconBounds() { return {width:isCompact() ? 77 : 94, height:isCompact() ? 82 : 88, top:isCompact() ? 28 : 31}; }
  function placeIcons() {
    const saved = savedPositions();
    const compact = isCompact();
    const mode = compact ? 'phone' : 'desktop';
    const {width,height,top} = iconBounds();
    const stepX = compact ? 81 : 101, stepY = compact ? 88 : 96;
    const originX = compact ? 5 : 13, originY = compact ? 8 : 12;
    const maxX = Math.max(0, innerWidth - width);
    const maxY = Math.max(0, innerHeight - top - 43 - height);
    const rows = Math.max(1, Math.min(5, Math.floor((maxY - originY) / stepY) + 1));
    const clamp = point => ({x:Math.max(0,Math.min(maxX,point.x)),y:Math.max(0,Math.min(maxY,point.y))});
    const placements = shortcuts.map((item,index) => {
      const shared = iconState(item.id).positions?.[mode];
      const preferred = saved[item.id] ?? shared;
      return {item,custom:!!preferred,point:clamp(preferred ?? {
        x:originX + Math.floor(index / rows) * stepX,
        y:originY + (index % rows) * stepY
      })};
    });
    const grid = [];
    for (let x = originX; x <= maxX; x += stepX) {
      for (let y = originY; y <= maxY; y += stepY) grid.push({x,y});
    }
    const occupied = [];
    const free = point => !occupied.some(other =>
      point.x < other.x + width && point.x + width > other.x &&
      point.y < other.y + height && point.y + height > other.y);
    // Reserve customized positions before placing default shortcuts around them.
    placements.sort((a,b) => Number(b.custom) - Number(a.custom));
    for (const {item,custom,point} of placements) {
      const position = free(point) ? point : grid.filter(free).sort((a,b) =>
        Math.hypot(a.x-point.x,a.y-point.y) - Math.hypot(b.x-point.x,b.y-point.y))[0] ?? point;
      const button = iconButtons.get(item.id);
      button.style.left = `${position.x}px`;
      button.style.top = `${position.y}px`;
      button.dataset.moved = custom ? 'true' : 'false';
      occupied.push(position);
    }
  }
  function clearIconSelection() { iconButtons.forEach(button => button.classList.remove('selected')); }
  function resetIconPositions(id) {
    const saved = savedPositions();
    if (id) delete saved[id]; else Object.keys(saved).forEach(key => delete saved[key]);
    try { localStorage.setItem(positionKey(), JSON.stringify(saved)); } catch {}
    placeIcons();
  }
  shortcuts.forEach(item => {
    const button = document.createElement('button');
    button.className = 'desktop-icon';
    button.type = 'button';
    button.addEventListener('dragstart', event => event.preventDefault());
    button.dataset.shortcutId = item.id;
    button.setAttribute('aria-label', `Open ${item.label}`);
    button.innerHTML = iconHTML(item);
    const resizeHandle = document.createElement('span');
    resizeHandle.className = 'icon-resize-handle';
    resizeHandle.setAttribute('aria-label', `Resize ${item.label}`);
    button.append(resizeHandle);
    let resizing = null;
    resizeHandle.addEventListener('pointerdown', event => {
      if (!editingIcons || event.button !== 0) return;
      event.preventDefault(); event.stopPropagation();
      selectManagedIcon(item.id);
      resizing = {x:event.clientX,y:event.clientY,...managerValues()};
      resizeHandle.setPointerCapture(event.pointerId);
    });
    resizeHandle.addEventListener('pointermove', event => {
      if (!resizing) return;
      setDimension('width',resizing.width + event.clientX - resizing.x);
      if (!$('#icon-ratio-lock').checked) setDimension('height',resizing.height + event.clientY - resizing.y);
    });
    resizeHandle.addEventListener('pointerup', () => { resizing = null; });
    resizeHandle.addEventListener('pointercancel', () => { resizing = null; });
    let drag = null, suppressClick = false;
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      hideDesktopMenu(); clearIconSelection(); button.classList.add('selected');
      drag = {x:event.clientX,y:event.clientY,left:parseInt(button.style.left,10),top:parseInt(button.style.top,10),active:false};
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', event => {
      if (!drag) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.active && Math.hypot(dx,dy) < 6) return;
      drag.active = true; button.classList.add('dragging');
      const {width,height,top} = iconBounds();
      button.style.left = `${Math.max(0, Math.min(innerWidth - width, drag.left + dx))}px`;
      button.style.top = `${Math.max(0, Math.min(innerHeight - top - 43 - height, drag.top + dy))}px`;
    });
    const endDrag = () => {
      if (!drag) return;
      if (drag.active) { suppressClick = true; button.dataset.moved = 'true'; savePositions(); placeIcons(); savePositions(); }
      button.classList.remove('dragging'); drag = null;
    };
    button.addEventListener('pointerup', endDrag);
    button.addEventListener('pointercancel', endDrag);
    button.addEventListener('click', event => { if (suppressClick) { event.preventDefault(); suppressClick = false; return; } if (editingIcons) { event.preventDefault(); selectManagedIcon(item.id); return; } open(item.id); });
    button.addEventListener('dragover', event => { if (editingIcons && event.dataTransfer?.types?.includes('Files')) event.preventDefault(); });
    button.addEventListener('drop', event => { if (!editingIcons) return; event.preventDefault(); selectManagedIcon(item.id); stageIconFile(event.dataTransfer.files[0]); });
    iconButtons.set(item.id, button);
    iconLayer.append(button);
  });
  placeIcons();
  // Public static build uses the bundled artwork only.
  window.addEventListener('resize', placeIcons);

  function hideDesktopMenu() { desktopMenu.hidden = true; }
  const wifiPanel = $('#wifi-panel');
  const wifiTray = $('#wifi-tray');
  const wifiNames = [
    'JITTA_STUDIO_5G', 'Pretty Fly for a Wi-Fi', 'Wu-Tang LAN',
    'The LAN Before Time', 'Drop It Like It\'s Hotspot',
    'Tell My Wi-Fi Love Her', 'It Hurts When IP',
    'No More Mr. Wi-Fi', 'Abraham Linksys',
    '404 Network Unavailable', 'The Password Is Password',
    'Songs in the Key of Wi-Fi', 'Router? I Hardly Know Her'
  ];
  let selectedWifi = '';
  try { const saved = localStorage.getItem('jitta95-wifi'); if (wifiNames.includes(saved)) selectedWifi = saved; } catch {}
  function hideWifiPanel() { wifiPanel.hidden = true; wifiTray.setAttribute('aria-expanded','false'); }
  function toggleWifiPanel() {
    const show = wifiPanel.hidden;
    toggleStart(false); hideDesktopMenu();
    wifiPanel.hidden = !show;
    wifiTray.setAttribute('aria-expanded',String(show));
  }
  wifiNames.forEach((name,index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'wifi-network';
    button.setAttribute('aria-label',`${name}, signal strength ${4 - index % 4} of 4`);
    button.innerHTML = `<span class="wifi-signal bars-${4 - index % 4}" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="wifi-name"></span><span class="wifi-lock" aria-hidden="true">${index % 4 === 0 ? '' : '▣'}</span>`;
    $('.wifi-name',button).textContent = name;
    button.classList.toggle('selected',name === selectedWifi);
    button.addEventListener('click', () => {
      selectedWifi = name;
      $('.wifi-status',wifiPanel).textContent = `Selected: ${name} — just for fun. No real connection.`;
      $('#wifi-list').querySelectorAll('.wifi-network').forEach(item => item.classList.toggle('selected',item === button));
      try { localStorage.setItem('jitta95-wifi',name); } catch {}
      hideWifiPanel();
      open('browser');
      updateBrowserStatus();
    });
    $('#wifi-list').append(button);
  });
  if (selectedWifi) $('.wifi-status',wifiPanel).textContent = `Selected: ${selectedWifi} — just for fun. No real connection.`;
  wifiTray.addEventListener('click', toggleWifiPanel);
  $('#wifi-close').addEventListener('click', hideWifiPanel);
  document.addEventListener('pointerdown', event => { if (!wifiPanel.hidden && !wifiPanel.contains(event.target) && !wifiTray.contains(event.target)) hideWifiPanel(); });
  function showDesktopMenu(x, y, item, reese = false) {
    toggleStart(false);
    hideWifiPanel();
    desktopMenu.replaceChildren();
    const add = (label, action) => {
      const button = document.createElement('button'); button.type = 'button'; button.setAttribute('role','menuitem'); button.textContent = label;
      button.addEventListener('click', () => { hideDesktopMenu(); action(); }); desktopMenu.append(button);
    };
    if (item) { add(`Open ${item.label}`, () => open(item.id)); add('Edit this icon…', () => showIconManager(item.id)); add('Reset icon position', () => resetIconPositions(item.id)); desktopMenu.append(document.createElement('hr')); }
    if (reese) {
      const unlocked = $('#reese-helper').classList.contains('unlocked');
      add(unlocked ? 'Lock Reese in place' : 'Unlock Reese to move', () => document.dispatchEvent(new CustomEvent('reese:set-unlocked',{detail:{unlocked:!unlocked}})));
      desktopMenu.append(document.createElement('hr'));
    }
    add(editingIcons ? 'Close icon manager' : 'Developer mode / Icon manager…', () => editingIcons ? closeIconManager() : showIconManager());
    desktopMenu.append(document.createElement('hr'));
    add('Arrange icons', () => resetIconPositions());
    add('Refresh desktop', () => { clearIconSelection(); updateClock(); });
    add(desktop.classList.contains('grain-off') ? 'Show grain effect' : 'Hide grain effect', () => {
      desktop.classList.toggle('grain-off');
      try { localStorage.setItem('jitta95-global-grain', desktop.classList.contains('grain-off') ? 'off' : 'on'); } catch {}
    });
    add('About this desktop', () => open('about'));
    desktopMenu.hidden = false;
    desktopMenu.style.left = `${Math.min(x, innerWidth - desktopMenu.offsetWidth - 5)}px`;
    desktopMenu.style.top = `${Math.min(y, innerHeight - desktopMenu.offsetHeight - 45)}px`;
  }
  try { desktop.classList.toggle('grain-off', localStorage.getItem('jitta95-global-grain') === 'off'); } catch {}
  desktop.addEventListener('contextmenu', event => {
    if (event.target.closest('.window, .taskbar, .start-menu, .desktop-menu')) return;
    event.preventDefault();
    const icon = event.target.closest('.desktop-icon');
    const reese = Boolean(event.target.closest('#reese-helper'));
    const item = icon ? shortcuts.find(shortcut => shortcut.id === icon.dataset.shortcutId) : null;
    if (icon) { clearIconSelection(); icon.classList.add('selected'); }
    showDesktopMenu(event.clientX, event.clientY, item, reese);
  });
  desktop.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target !== desktop) return;
    hideDesktopMenu(); clearIconSelection();
    const start = {x:event.clientX,y:event.clientY};
    selectionBox.hidden = false;
    Object.assign(selectionBox.style, {left:`${start.x}px`,top:`${start.y}px`,width:'0px',height:'0px'});
    desktop.setPointerCapture(event.pointerId);
    const move = point => {
      const left = Math.min(start.x,point.clientX), top = Math.min(start.y,point.clientY);
      const right = Math.max(start.x,point.clientX), bottom = Math.max(start.y,point.clientY);
      Object.assign(selectionBox.style, {left:`${left}px`,top:`${top}px`,width:`${right-left}px`,height:`${bottom-top}px`});
      iconButtons.forEach(button => {
        const box = button.getBoundingClientRect();
        button.classList.toggle('selected', box.left < right && box.right > left && box.top < bottom && box.bottom > top);
      });
    };
    const end = () => { selectionBox.hidden = true; desktop.removeEventListener('pointermove', move); desktop.removeEventListener('pointerup', end); desktop.removeEventListener('pointercancel', end); };
    desktop.addEventListener('pointermove', move);
    desktop.addEventListener('pointerup', end);
    desktop.addEventListener('pointercancel', end);
  });

  const managerSelect = $('#icon-manager-select');
  shortcuts.forEach(item => { const option = document.createElement('option'); option.value = item.id; option.textContent = item.label; managerSelect.append(option); });
  function managerValues() {
    return {
      width:clampNumber($('#icon-width').value,16,128,56),
      height:clampNumber($('#icon-height').value,16,128,56),
      skewX:clampNumber($('#icon-skew-x').value,-45,45,0),
      skewY:clampNumber($('#icon-skew-y').value,-45,45,0),
      offsetX:draftOffsetX,offsetY:draftOffsetY,
      ratioLocked:$('#icon-ratio-lock').checked,
    };
  }
  function setControl(id, value) {
    const field = $(`#icon-${id}`), slider = $(`#icon-${id}-range`);
    field.value = slider.value = String(value);
  }
  function setDimension(axis, rawValue) {
    const value = Math.round(clampNumber(rawValue,16,128,56));
    setControl(axis,value);
    if ($('#icon-ratio-lock').checked) {
      const other = axis === 'width' ? 'height' : 'width';
      const coupled = axis === 'width' ? value / ratioBasis : value * ratioBasis;
      setControl(other,Math.round(clampNumber(coupled,16,128,56)));
    }
    previewManagedIcon();
  }
  function paintStage(edit) {
    const image = $('#icon-manager-image');
    image.src = edit.imageUrl || defaultIconUrl(selectedIcon);
    image.style.width = `${edit.width ?? 56}px`;
    image.style.height = `${edit.height ?? 56}px`;
    image.style.left = `calc(50% + ${edit.offsetX ?? 0}px)`;
    image.style.top = `calc(50% + ${edit.offsetY ?? 0}px)`;
    image.style.transform = `translate(-50%, -50%) skew(${edit.skewX ?? 0}deg, ${edit.skewY ?? 0}deg)`;
  }
  function syncIconManager() {
    const edit = iconState(selectedIcon);
    managerSelect.value = selectedIcon;
    setControl('width',edit.width ?? 56);
    setControl('height',edit.height ?? 56);
    setControl('skew-x',edit.skewX ?? 0);
    setControl('skew-y',edit.skewY ?? 0);
    $('#icon-ratio-lock').checked = edit.ratioLocked ?? true;
    ratioBasis = (edit.width ?? 56) / (edit.height ?? 56);
    draftOffsetX = edit.offsetX ?? 0;
    draftOffsetY = edit.offsetY ?? 0;
    paintStage(edit);
    $('#icon-manager-filename').textContent = edit.imageUrl ? 'Custom live icon' : 'Default icon';
    $('#icon-manager-status').textContent = 'Edit the image or dimensions, then press SAVE LIVE.';
  }
  function selectManagedIcon(id) {
    if (!shortcuts.some(item => item.id === id)) return;
    if (id !== selectedIcon) {
      applyIconEdit(selectedIcon);
      if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl);
      pendingImage = pendingImageUrl = null;
    }
    selectedIcon = id;
    clearIconSelection(); iconButtons.get(id).classList.add('selected');
    syncIconManager();
  }
  function showIconManager(id=selectedIcon) {
    editingIcons = true;
    iconManager.hidden = false;
    desktop.classList.add('icons-editing');
    selectManagedIcon(id);
    hideDesktopMenu();
  }
  function closeIconManager() {
    applyIconEdit(selectedIcon);
    if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl);
    pendingImage = pendingImageUrl = null;
    editingIcons = false;
    iconManager.hidden = true;
    desktop.classList.remove('icons-editing');
    clearIconSelection();
  }
  function previewManagedIcon() {
    const edit = {...iconState(selectedIcon),...managerValues()};
    if (pendingImageUrl) edit.imageUrl = pendingImageUrl;
    applyIconEdit(selectedIcon, edit);
    paintStage(edit);
    $('#icon-manager-status').textContent = 'Previewing. Press SAVE LIVE to publish.';
  }
  function stageIconFile(file) {
    if (!file) return;
    if (!['image/png','image/gif','image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      $('#icon-manager-status').textContent = 'Use a PNG, GIF, or WebP under 2 MB.'; return;
    }
    if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl);
    pendingImage = file;
    pendingImageUrl = URL.createObjectURL(file);
    $('#icon-manager-filename').textContent = file.name;
    previewManagedIcon();
    const probe = new Image();
    const currentUrl = pendingImageUrl;
    probe.onload = () => {
      if (currentUrl !== pendingImageUrl || !$('#icon-ratio-lock').checked || !probe.naturalHeight) return;
      ratioBasis = probe.naturalWidth / probe.naturalHeight;
      setDimension('width',$('#icon-width').value);
    };
    probe.src = currentUrl;
  }
  managerSelect.addEventListener('change', () => { applyIconEdit(selectedIcon); selectManagedIcon(managerSelect.value); });
  ['width','height'].forEach(axis => {
    $(`#icon-${axis}`).addEventListener('input', event => setDimension(axis,event.target.value));
    $(`#icon-${axis}-range`).addEventListener('input', event => setDimension(axis,event.target.value));
  });
  ['skew-x','skew-y'].forEach(axis => {
    for (const suffix of ['', '-range']) $(`#icon-${axis}${suffix}`).addEventListener('input', event => { setControl(axis,Math.round(clampNumber(event.target.value,-45,45,0))); previewManagedIcon(); });
  });
  $('#icon-ratio-lock').addEventListener('change', () => { ratioBasis = managerValues().width / managerValues().height; previewManagedIcon(); });
  const iconStage = $('#icon-stage');
  let stageDrag = null;
  iconStage.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    stageDrag = {x:event.clientX,y:event.clientY,offsetX:draftOffsetX,offsetY:draftOffsetY};
    iconStage.classList.add('dragging');
    iconStage.setPointerCapture(event.pointerId);
  });
  iconStage.addEventListener('pointermove', event => {
    if (!stageDrag) return;
    draftOffsetX = Math.round(clampNumber(stageDrag.offsetX + event.clientX - stageDrag.x,-60,60,0));
    draftOffsetY = Math.round(clampNumber(stageDrag.offsetY + event.clientY - stageDrag.y,-60,60,0));
    previewManagedIcon();
  });
  const endStageDrag = () => { stageDrag = null; iconStage.classList.remove('dragging'); };
  iconStage.addEventListener('pointerup',endStageDrag);
  iconStage.addEventListener('pointercancel',endStageDrag);
  $('#icon-center').addEventListener('click', () => { draftOffsetX = draftOffsetY = 0; previewManagedIcon(); });
  $('#icon-upload-input').addEventListener('change', event => { stageIconFile(event.target.files[0]); event.target.value = ''; });
  const uploadZone = $('#icon-upload-zone');
  ['dragenter','dragover'].forEach(type => uploadZone.addEventListener(type, event => { event.preventDefault(); uploadZone.classList.add('dragging'); }));
  ['dragleave','drop'].forEach(type => uploadZone.addEventListener(type, event => { event.preventDefault(); uploadZone.classList.remove('dragging'); }));
  uploadZone.addEventListener('drop', event => stageIconFile(event.dataTransfer.files[0]));
  $('#icon-manager-close').addEventListener('click', closeIconManager);
  async function saveManagedIcon(reset=false) {
    const status = $('#icon-manager-status');
    const saveButton = $('#icon-save');
    saveButton.disabled = true;
    status.textContent = 'Saving to the live site…';
    try {
      const body = new FormData();
      body.set('id', selectedIcon);
      if (reset) body.set('reset','1');
      else {
        for (const [key,value] of Object.entries(managerValues())) body.set(key,String(value));
        const button = iconButtons.get(selectedIcon);
        if (button.dataset.moved === 'true') {
          body.set('positionMode',isCompact() ? 'phone' : 'desktop');
          body.set('positionX',String(parseInt(button.style.left,10)));
          body.set('positionY',String(parseInt(button.style.top,10)));
        }
        if (pendingImage) body.set('image',pendingImage,pendingImage.name);
      }
      const response = await fetch('/api/icons', {method:'POST',body});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Save failed (${response.status})`);
      if (reset) iconEdits.delete(selectedIcon); else iconEdits.set(selectedIcon,result);
      if (reset) placeIcons();
      if (pendingImageUrl) URL.revokeObjectURL(pendingImageUrl);
      pendingImage = pendingImageUrl = null;
      applyIconEdit(selectedIcon);
      syncIconManager();
      status.textContent = reset ? 'Default icon restored on the live site.' : 'Saved live. Refresh another device to see this icon.';
    } catch (error) { status.textContent = `Could not save: ${error.message}`; }
    finally { saveButton.disabled = false; }
  }
  $('#icon-save').addEventListener('click', () => saveManagedIcon());
  $('#icon-reset').addEventListener('click', () => saveManagedIcon(true));

  function toggleStart(force) {
    const show = typeof force === 'boolean' ? force : startMenu.hidden;
    startMenu.hidden = !show;
    startButton.setAttribute('aria-expanded', String(show));
  }
  startButton.addEventListener('click', () => toggleStart());
  startMenu.innerHTML = `<div class="start-menu-title">${esc(data.systemName || 'ARTIST_OS')}</div>`;
  [...shortcuts.slice(0, 6), ...shortcuts.slice(6)].forEach((item, index) => {
    if (index === 6) startMenu.append(document.createElement('hr'));
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'menuitem');
    button.innerHTML = `<img class="menu-icon" src="${iconAssetUrl(item.icon)}" alt=""><span>${esc(item.label)}</span>`;
    button.addEventListener('click', () => { toggleStart(false); open(item.id); });
    startMenu.append(button);
  });
  document.addEventListener('pointerdown', event => {
    if (!startMenu.hidden && !startMenu.contains(event.target) && !startButton.contains(event.target)) toggleStart(false);
    if (!desktopMenu.hidden && !desktopMenu.contains(event.target)) hideDesktopMenu();
  });

  function focusWindow(id) {
    const record = windows.get(id); if (!record) return;
    windows.forEach(({element, task}) => { element.classList.remove('active'); task.classList.remove('active'); task.setAttribute('aria-pressed','false'); });
    record.element.classList.add('active'); record.task.classList.add('active');
    record.task.setAttribute('aria-pressed','true');
    record.task.setAttribute('aria-expanded',String(!record.element.hidden));
    record.element.style.zIndex = ++front;
  }
  function focusTopWindow() {
    const next=[...windows.entries()].filter(([,record])=>!record.element.hidden).sort((a,b)=>Number(b[1].element.style.zIndex)-Number(a[1].element.style.zIndex))[0];
    if(next)focusWindow(next[0]);
  }
  function minimizeWindow(id) {
    const record=windows.get(id);if(!record)return;
    const wasActive=record.element.classList.contains('active');
    record.element.hidden=true;
    record.element.classList.remove('active');record.task.classList.remove('active');
    record.task.setAttribute('aria-pressed','false');record.task.setAttribute('aria-expanded','false');
    record.task.title=`Restore ${record.title}`;
    record.task.focus({preventScroll:true});
    if(wasActive)focusTopWindow();
  }
  function restoreWindow(id) {
    const record=windows.get(id);if(!record)return;
    record.element.hidden=false;record.task.title=record.title;
    focusWindow(id);
    record.task.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function closeWindow(id) {
    const record = windows.get(id); if (!record) return;
    const wasActive=record.element.classList.contains('active');
    if (id === 'messenger' && windows.has('im-chat')) closeWindow('im-chat');
    if (id === 'player') { $('.rr-root',record.element)?._destroy?.(); record.element._hsCleanup?.(); const audio = $('audio', record.element); if (audio) { audio.pause(); audio._hsContext?.close(); } }
    if (id === 'browser') { clearInterval(browserTimer); browserTimer = null; browserPaused = false; browserPopupSerial = 0; }
    record.element.remove(); record.task.remove(); windows.delete(id);
    if(wasActive)focusTopWindow();
    if (location.hash.slice(1) === id) history.replaceState(null, '', location.pathname + location.search);
  }
  function makeWindow(id, title, icon, width, height, content) {
    const element = document.createElement('section');
    element.className = 'window';
    element.id = `desktop-window-${++windowSerial}`;
    if (id === 'messenger') element.classList.add('messenger-window');
    if (id === 'im-chat') element.classList.add('im-chat-window');
    if (id === 'browser') element.classList.add('browser-window');
    if (id === 'player') element.classList.add('player-window');
    if (id === 'drop') element.classList.add('nero-window');
    element.setAttribute('role','dialog');
    element.setAttribute('aria-label', title);
    element.style.width = `${width}px`; element.style.height = `${height}px`;
    element.style.left = `${Math.max(10, Math.min(innerWidth - width - 25, 180 + windows.size * 38))}px`;
    element.style.top = `${Math.max(45, Math.min(innerHeight - height - 70, 90 + windows.size * 32))}px`;
    const iconName = id.startsWith('file:') ? 'files' : id === 'im-chat' ? 'messenger' : id;
    element.innerHTML = `<header class="titlebar"><span class="titlebar-icon"><img src="${iconAssetUrl(iconName)}" alt=""></span><strong>${esc(title)}</strong><div class="window-actions"><button type="button" class="minimize" aria-label="Minimize ${esc(title)}">_</button><button type="button" class="maximize" aria-label="Maximize ${esc(title)}">□</button><button type="button" class="close" aria-label="Close ${esc(title)}">×</button></div></header><div class="window-menu">File &nbsp; Edit &nbsp; View &nbsp; Help</div><div class="window-body"></div><div class="window-status">${esc(data.systemName || 'ARTIST_OS')} / ${esc(title)}</div>`;
    $('.window-body', element).append(content);
    if (id === 'messenger') { $('.window-menu',element).textContent = 'Buddies     Actions     Help'; $('.window-status',element).textContent = 'JITTA95 online  •  demo bot'; }
    if (id === 'im-chat') { $('.window-menu',element).textContent = 'File     Edit     View     People'; $('.window-status',element).textContent = 'JITTA95 online  •  demo bot'; }
    if (id === 'player') { $('.window-menu',element).textContent = 'Player     Play     Visualizations     Help'; $('.window-status',element).textContent = 'WMP 7 / HEADSPACE SKIN  •  LOCAL PLAYBACK'; }
    if (id === 'browser') $('.window-menu',element).textContent = 'File     Edit     View     Favorites     Help';
    windowLayer.append(element);
    const task = document.createElement('button');
    task.className = 'task-button'; task.type = 'button'; task.innerHTML = `<img src="${iconAssetUrl(iconName)}" alt=""><span>${esc(title)}</span>`;
    task.setAttribute('aria-controls',element.id);task.setAttribute('aria-expanded','true');task.setAttribute('aria-pressed','false');task.title=title;
    task.addEventListener('click', () => { if(!element.hidden && element.classList.contains('active'))minimizeWindow(id);else restoreWindow(id); });
    taskButtons.append(task);
    windows.set(id, {element,task,title});
    element.addEventListener('pointerdown', () => focusWindow(id));
    $('.close', element).addEventListener('click', () => closeWindow(id));
    $('.minimize', element).addEventListener('click', () => minimizeWindow(id));
    $('.maximize', element).addEventListener('click', () => {
      if (element.dataset.maximized === 'true') {
        Object.assign(element.style, JSON.parse(element.dataset.previousBounds));
        element.dataset.maximized = 'false';
      } else {
        element.dataset.previousBounds = JSON.stringify({left:element.style.left,top:element.style.top,width:element.style.width,height:element.style.height});
        Object.assign(element.style, {left:'0px',top:'31px',width:'100%',height:'calc(100% - 31px)'});
        element.dataset.maximized = 'true';
      }
    });
    if (id === 'drop') {
      element.dataset.previousBounds = JSON.stringify({left:element.style.left,top:element.style.top,width:element.style.width,height:element.style.height});
      Object.assign(element.style,{left:'0px',top:'0px',width:'100%',height:'100%'});
      element.dataset.maximized = 'true';
    }
    enableDrag($('.titlebar', element), element);
    focusWindow(id);
    return element;
  }
  function enableDrag(handle, element) {
    let start = null;
    handle.addEventListener('pointerdown', event => {
      if (event.target.closest('button') || matchMedia('(max-width:680px)').matches) return;
      start = {x:event.clientX, y:event.clientY, left:element.offsetLeft, top:element.offsetTop};
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', event => {
      if (!start) return;
      const left = Math.max(0, Math.min(innerWidth - 80, start.left + event.clientX - start.x));
      const top = Math.max(0, Math.min(innerHeight - 100, start.top + event.clientY - start.y));
      element.style.left = `${left}px`; element.style.top = `${top}px`;
    });
    handle.addEventListener('pointerup', () => { start = null; });
    handle.addEventListener('pointercancel', () => { start = null; });
  }
  function node(markup) { const div = document.createElement('div'); div.innerHTML = markup; return div; }
  const imKey = 'jitta-im-history-v1';
  function loadIM() {
    try { const saved = JSON.parse(localStorage.getItem(imKey) || '[]'); if (Array.isArray(saved)) return saved.filter(item => item && ['you','bot'].includes(item.from) && typeof item.text === 'string').slice(-40).map(item => ({from:item.from,text:item.text.slice(0,500)})); } catch {}
    return [];
  }
  const imMessages = loadIM();
  if (!imMessages.length) imMessages.push({from:'bot',text:'Hey! Welcome to the desktop. Ask me about music, games, files, or the site.'});
  function saveIM() { try { localStorage.setItem(imKey,JSON.stringify(imMessages.slice(-40))); } catch {} }
  function notifyIM(message) { $('#im-toast-text').textContent = message; $('#im-toast').hidden = false; $('#im-unread').hidden = false; }
  function clearIMNotice() { $('#im-toast').hidden = true; $('#im-unread').hidden = true; }
  $('#im-tray').addEventListener('click', () => open('messenger'));
  $('#im-toast-open').addEventListener('click', () => open('messenger'));
  $('#im-toast-close').addEventListener('click', () => { $('#im-toast').hidden = true; });
  function imReply(input) {
    const words = input.toLowerCase();
    if (/\b(hey|hi|hello|sup|yo)\b/.test(words)) return 'Hey! Good to see you. What do you want to explore?';
    if (/\b(song|music|release|album|beat|track)\b/.test(words)) return 'Open RELEASES for drops, or MUSIC PLAYER to listen. Got your own audio? Nero opens Jitta’s page for music submissions and live reviews.';
    if (/\b(games?|play|minesweeper)\b/.test(words)) return 'Open GAMES for the arcade shelf. MINESWEEPER is ready to play now.';
    if (/\b(files?|folders?|upload|drop)\b/.test(words)) return 'MY FILES has the desktop notes. Nero opens Jitta’s music-submission and live-review page.';
    if (/\b(github|code|source)\b/.test(words)) return 'The GITHUB shortcut points to the artist’s code and experiments.';
    if (/\b(ai|real|human|bot)\b/.test(words)) return 'I’m a scripted demo buddy. My replies are built into this site, and this chat stays in your browser.';
    if (/\b(help|what|how)\b/.test(words)) return 'Try asking about music, games, files, GitHub, or this desktop.';
    return 'I hear you. I’m a demo buddy for now; try music, games, files, or GitHub.';
  }
  function renderIMMessages(root) {
    const log = $('.im-log',root); if (!log) return;
    log.replaceChildren();
    imMessages.forEach(message => {
      const line = document.createElement('div'); line.className = `im-line ${message.from}`;
      const name = document.createElement('strong'); name.textContent = message.from === 'you' ? 'You:' : 'JITTA95:';
      const body = document.createElement('span'); body.textContent = message.text;
      line.append(name,body); log.append(line);
    });
    log.scrollTop = log.scrollHeight;
  }
  function setIMWindowMode(mode) {
    const record = windows.get('messenger'); if (!record) return;
    const title = mode === 'buddy' ? 'Buddy List' : 'Sign On';
    record.title=title;record.task.title=title;
    record.element.setAttribute('aria-label', title);
    $('.titlebar strong', record.element).textContent = title;
    $$('.window-actions button', record.element).forEach(button => button.setAttribute('aria-label', `${button.classList.contains('minimize') ? 'Minimize' : button.classList.contains('maximize') ? 'Maximize' : 'Close'} ${title}`));
    $('span', record.task).textContent = title;
    record.element.style.width = mode === 'buddy' ? '246px' : '410px';
    record.element.style.height = mode === 'buddy' ? '470px' : '600px';
  }
  function renderIMSignOn(root) {
    root.innerHTML = `<form class="im-sign-on"><div class="im-splash"><span class="im-splash-icon" aria-hidden="true"><img src="assets/pixel/messenger.png?v=29" alt=""></span><div><strong>JITT</strong><span>Instant<br>Messenger</span></div><b class="im-splash-triangle" aria-hidden="true"></b></div><div class="im-sign-fields"><label for="im-real-name">Your Name</label><input id="im-real-name" type="text" maxlength="60" autocomplete="name" required><label for="im-email">Email</label><input id="im-email" type="email" maxlength="254" autocomplete="email" required><label for="im-name">Screen Name</label><input id="im-name" type="text" maxlength="24" value="${esc(imScreenName)}" autocomplete="nickname" required><label class="im-remember"><input type="checkbox" id="im-display-consent" required> Show my screen name on the buddy list after review</label><label class="im-remember"><input type="checkbox" id="im-updates-opt-in"> Email me music and release updates</label><p class="im-demo-note">Your name and email stay private to Jitta. The buddy list only displays approved screen names. The chat is a local demo; this form does not create a password account. Email updates require a separate confirmed subscription before any are sent.</p><div class="im-sign-actions"><button type="button" class="im-help">Help</button><button type="reset">Clear</button><button type="submit" class="im-sign-submit">Join Buddy List</button></div><p class="im-sign-status" role="status" aria-live="polite">JITT IM • Ready to connect</p></div></form>`;
    try { const saved = localStorage.getItem('jitta-im-name'); if (saved && saved !== 'JittaFan') $('#im-name',root).value = saved; } catch {}
    $('.im-help',root).addEventListener('click', () => { $('.im-sign-status',root).textContent = 'Enter your name, email, and screen name to request a spot on the buddy list.'; });
    $('.im-sign-on',root).addEventListener('submit', async event => {
      event.preventDefault();
      const payload={name:$('#im-real-name',root).value.trim(),email:$('#im-email',root).value.trim(),screenName:$('#im-name',root).value.trim(),displayConsent:$('#im-display-consent',root).checked,updatesOptIn:$('#im-updates-opt-in',root).checked};
      const status=$('.im-sign-status',root), submit=$('.im-sign-submit',root);
      submit.disabled=true;status.textContent='Sending buddy list request...';
      try {
        const response=await fetch('/api/im/join',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        const result=await response.json();
        if(!response.ok) throw new Error(result.error||'Could not join right now.');
        imScreenName=payload.screenName;
        try {localStorage.setItem('jitta-im-name',imScreenName);} catch {}
        imSignedIn=true;renderIMBuddyList(root);setIMWindowMode('buddy');
      } catch(error) {status.textContent=error.message||'Could not join right now.';submit.disabled=false;}
    });
  }
  function renderIMBuddyList(root) {
    root.innerHTML = `<div class="im-buddy-list"><div class="im-buddy-logo"><span class="im-buddy-emblem">✦</span><span><strong>JITT IM</strong><small>the future is now.</small></span></div><div class="im-tabs"><button type="button" class="active" data-im-tab="online">Online</button><button type="button" data-im-tab="setup">List Setup</button></div><div class="im-list-panel"><div class="im-online-list"><div class="im-buddy-groups">Loading buddy list...</div></div><div class="im-setup-panel" hidden><strong>List Setup</strong><p>Screen Name: <b class="im-screen-name"></b></p><p>Names appear after Jitta reviews them. Patreon and Supporter groups are assigned manually.</p><div class="im-admin" hidden><strong>Owner controls</strong><div class="im-admin-records"></div><button type="button" class="im-export">Export email list CSV</button></div><button type="button" class="im-sign-off">Sign Off</button></div></div><div class="im-buddy-tools"><button type="button" class="im-open-chat" title="Open chat"><span>✉</span> IM Buddy</button><button type="button" class="im-info" title="Buddy information"><span>ℹ</span> Info</button><button type="button" class="im-sign-off" title="Sign off"><span>↪</span> Sign Off</button></div><div class="im-buddy-foot"><img src="assets/pixel/messenger.png?v=29" alt=""> JITT Instant Messenger <span>online</span></div></div>`;
    $('.im-screen-name',root).textContent = imScreenName;
    async function loadBuddies() {
      const area=$('.im-buddy-groups',root);
      try {
        const response=await fetch('/api/im/buddies'); const result=await response.json();
        if(!response.ok) throw new Error(result.error);
        if(!root.isConnected) return;
        area.replaceChildren();
        for(const groupName of ['Buddies','Supporters','Patreon']) {
          const names=(result.buddies||[]).filter(item=>item.group===groupName);
          const group=document.createElement('button'); group.type='button';group.className='im-group';group.textContent=`▾ 📁 ${groupName} (${names.length})`;group.setAttribute('aria-expanded','true');
          const members=document.createElement('div');members.className='im-group-members';
          if(groupName==='Buddies') {const bot=document.createElement('button');bot.type='button';bot.className='im-buddy';bot.textContent='● JITTA95';bot.title='Chat with demo buddy';bot.addEventListener('click',()=>open('im-chat'));members.append(bot);}
          names.forEach(item=>{const buddy=document.createElement('div');buddy.className='im-buddy-name';buddy.textContent='○ '+item.screenName;members.append(buddy);});
          group.addEventListener('click',()=>{const open=group.getAttribute('aria-expanded')!=='true';group.setAttribute('aria-expanded',String(open));group.textContent=`${open?'▾':'▸'} 📁 ${groupName} (${names.length})`;members.hidden=!open;});
          area.append(group,members);
        }
      } catch {area.textContent='Buddy list is unavailable right now.';}
    }
    async function loadAdmin() {
      const response=await fetch('/api/im/admin');
      if(!response.ok || !root.isConnected) return;
      const result=await response.json();
      const admin=$('.im-admin',root), records=$('.im-admin-records',root);
      admin.hidden=false;records.replaceChildren();
      const rows=result.records||[];
      if(!rows.length) records.textContent='No requests yet.';
      rows.forEach(row=>{
        const item=document.createElement('div');item.className='im-admin-row';
        const label=document.createElement('span');label.textContent=`${row.name} / ${row.screenName} / ${row.email}${row.updatesOptIn?' / updates requested':''}`;
        const status=document.createElement('select');
        for(const value of ['pending','approved','hidden']) {const option=new Option(value,value);status.add(option);}status.value=row.status;
        const group=document.createElement('select');
        for(const value of ['Buddies','Supporters','Patreon']) {const option=new Option(value,value);group.add(option);}group.value=row.group;
        const save=document.createElement('button');save.type='button';save.textContent='Save';
        save.addEventListener('click',async()=>{save.disabled=true;try{const reply=await fetch('/api/im/admin',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({id:row.id,status:status.value,group:group.value})});if(!reply.ok)throw Error('Save failed');row.status=status.value;row.group=group.value;save.textContent='Saved';loadBuddies();}catch{save.textContent='Retry';}finally{save.disabled=false;}});
        item.append(label,status,group,save);records.append(item);
      });
      $('.im-export',root).addEventListener('click',()=>{
        const csv=[['Name','Email','Screen Name','Group','Status','Updates requested (unverified)','Joined'],...rows.map(row=>[row.name,row.email,row.screenName,row.group,row.status,row.updatesOptIn?'yes':'no',row.createdAt])].map(cells=>cells.map(cell=>'"'+String(cell??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
        const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='jitt-im-buddy-list.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      });
    }
    $$('.im-tabs button',root).forEach(button => button.addEventListener('click', () => {
      $$('.im-tabs button',root).forEach(tab => tab.classList.toggle('active',tab === button));
      $('.im-online-list',root).hidden = button.dataset.imTab !== 'online';
      $('.im-setup-panel',root).hidden = button.dataset.imTab !== 'setup';
    }));
    $('.im-open-chat',root).addEventListener('click', () => open('im-chat'));
    $('.im-info',root).addEventListener('click', () => { $('.im-setup-panel',root).hidden = false; $('.im-online-list',root).hidden = true; $$('.im-tabs button',root).forEach(tab => tab.classList.toggle('active',tab.dataset.imTab === 'setup')); });
    $$('.im-sign-off',root).forEach(button => button.addEventListener('click', () => { if (windows.has('im-chat')) closeWindow('im-chat'); imSignedIn = false; renderIMSignOn(root); setIMWindowMode('sign-on'); }));
    loadBuddies();loadAdmin();
  }
  function renderMessenger() {
    const root = document.createElement('div'); root.className = 'messenger-root';
    if (imSignedIn) renderIMBuddyList(root); else renderIMSignOn(root);
    return root;
  }
  function renderIMChat() {
    const root = node(`<div class="im-chat-app"><div class="im-chat-menu">File &nbsp; Edit &nbsp; View &nbsp; People</div><div class="im-chat-log im-log" role="log" aria-label="Conversation with JITTA95" aria-live="polite"></div><div class="im-chat-format"><button type="button" title="Text color">A</button><button type="button" title="Font size">A ▾</button><button type="button" title="Bold"><b>B</b></button><button type="button" title="Italic"><i>I</i></button><button type="button" title="Underline"><u>U</u></button><button type="button" title="Insert smile">☻</button></div><form class="im-compose"><label for="im-input" class="visually-hidden">Message to JITTA95</label><textarea id="im-input" maxlength="500" placeholder="Type your message here..."></textarea><div class="im-chat-tools"><span>JITTA95 is online</span><button type="submit" class="im-send">Send</button></div></form><div class="im-chat-footer"><span>JITT IM • demo buddy</span><span>Messages stay in this browser</span></div></div>`);
    root.className = 'im-chat-root';
    renderIMMessages(root);
    $$('.im-chat-format button',root).forEach(button => button.addEventListener('click', () => { if (button.title === 'Insert smile') { const input = $('#im-input',root); input.value += ' ☺'; input.focus(); } else $('#im-input',root).focus(); }));
    $('#im-input',root).addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('.im-compose',root).requestSubmit(); } });
    $('.im-compose',root).addEventListener('submit', event => {
      event.preventDefault();
      const input = $('#im-input',root), message = input.value.trim().slice(0,500); if (!message) return;
      imMessages.push({from:'you',text:message}); saveIM(); renderIMMessages(root); input.value = '';
      setTimeout(() => {
        const reply = imReply(message); imMessages.push({from:'bot',text:reply}); saveIM();
        const record = windows.get('im-chat');
        if (record && !record.element.hidden) renderIMMessages(record.element);
        else notifyIM(`JITTA95 says: ${reply.slice(0,58)}${reply.length > 58 ? '…' : ''}`);
      }, 650);
    });
    return root;
  }
  function linkButton(label, url) { const href = safeUrl(url); return href ? `<a class="retro-button" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>` : ''; }

  function renderAbout() {
    const content = node(`<p class="eyebrow">WELCOME TO THE SYSTEM</p><h1>${esc(data.artistName || 'YOUR NAME')}</h1><div class="hero-line"></div><p class="lead">${esc(data.intro || 'Music, games, and everything else.')}</p><p>Explore releases, open the games folder, preview your own audio, or find the artist online.</p><div class="shortcut-row"><button class="retro-button" data-open="releases">OPEN RELEASES</button><button class="retro-button" data-open="games">OPEN GAMES</button><button class="retro-button" data-open="drop">DROP A SONG</button></div>`);
    content.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => open(button.dataset.open)));
    return content;
  }
  function renderReleases() {
    const content = node(`<p class="eyebrow">MUSIC ARCHIVE / ${esc(data.artistName || 'YOUR NAME')}</p><h1>Releases</h1><p class="lead">Every drop gets its own file on this desktop.</p><div class="listing"></div>`);
    const list = $('.listing', content);
    if (!(data.releases || []).length) list.innerHTML = `<div class="empty-state"><strong>THE RELEASE FOLDER IS READY.</strong><p>Your tracks and cover art will appear here once added. Open Nero to preview an audio file right now.</p><button class="retro-button" data-open="drop">PREVIEW A SONG</button></div>`;
    else (data.releases || []).forEach((release, index) => {
      const card = node(`<article class="item-card"><div class="item-art">${release.cover ? `<img src="${esc(release.cover)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '<img class="release-file-icon" src="assets/pixel/releases.png?v=29" alt="">'}</div><div><h3>${esc(release.title)}</h3>${release.artist ? `<p class="release-artist">${esc(release.artist)}</p>` : ''}<p>${esc(release.type || 'Release')} ${release.year ? `• ${esc(release.year)}` : ''}</p><div class="item-actions"></div></div></article>`);
      const actions = $('.item-actions',card);
      if (release.audio) { const button = document.createElement('button'); button.className='retro-button'; button.textContent='PLAY'; button.addEventListener('click', () => { open('player'); playTrack({title:release.title,src:release.audio}); }); actions.append(button); }
      (release.links || []).forEach(link => { const markup=linkButton(link.label,link.url); if(markup) actions.insertAdjacentHTML('beforeend',markup); });
      list.append(card);
    });
    const dropButton = $('[data-open]', content); if(dropButton) dropButton.addEventListener('click', () => open('drop'));
    return content;
  }
  function renderGames() {
    const content=node(`<p class="eyebrow">PLAYABLE FILES</p><h1>Games</h1><p class="lead">Projects and worlds from the same creative universe.</p><div class="listing"></div>`);
    const list=$('.listing',content);
    if(!(data.games||[]).length) list.innerHTML=`<div class="empty-state"><strong>YOUR GAME FOLDER IS READY.</strong><p>Your game projects will appear here when you choose which builds to publish.</p></div>`;
    else (data.games||[]).forEach(game=>{ const card=node(`<article class="item-card"><div class="item-art">◆</div><div><h3>${esc(game.title)}</h3><p>${esc(game.status||'Project')}</p><p>${esc(game.description||'')}</p><div class="item-actions">${linkButton('OPEN GAME',game.url)}</div></div></article>`);list.append(card); });
    const sample=node('<article class="item-card"><div class="item-art">✹</div><div><h3>Minesweeper</h3><p>Built-in desktop game</p><div class="item-actions"><button class="retro-button" type="button">PLAY</button></div></div></article>');
    $('button',sample).addEventListener('click',()=>open('mines'));
    list.append(sample);
    return content;
  }
  function renderFiles() {
    const content=node(`<p class="eyebrow">C:\\ARTIST\\FILES</p><h1>My Files</h1><p>Open a file to see what is inside.</p><div class="file-list"></div>`);
    (data.files||[]).forEach(file=>{const button=document.createElement('button');button.type='button';button.className='file-row';button.innerHTML=`<span class="file-symbol"><img src="assets/pixel/${file.icon==='disk'?'drop':'files'}.png?v=29" alt=""></span><strong>${esc(file.title)}</strong>`;button.addEventListener('click',()=>file.action==='drop'?open('drop'):open('file:'+file.title));$('.file-list',content).append(button)});
    return content;
  }
  function renderPictures() {
    const content=node(`<div class="pictures-folder"><div class="pictures-address"><img src="assets/pixel/pictures.png?v=29" alt=""><span>Address</span><div>C:\\JITTA95\\PICTURES</div></div><div class="pictures-grid"></div></div>`);
    const grid=$('.pictures-grid',content);
    const pictures=(data.pictures||[]).filter(picture=>safeUrl(picture.src));
    if(!pictures.length)grid.innerHTML='<p class="pictures-empty">This folder is empty.</p>';
    pictures.forEach(picture=>{
      const link=document.createElement('a');link.className='picture-file';link.href=safeUrl(picture.src);link.target='_blank';link.rel='noopener noreferrer';
      const image=document.createElement('img');image.src=link.href;image.alt=picture.title||'Picture';image.loading='lazy';
      const name=document.createElement('span');name.textContent=picture.title||'Picture';link.append(image,name);grid.append(link);
    });
    return content;
  }
  function renderFile(file) { return node(`<p class="eyebrow">TEXT EDITOR</p><h1>${esc(file.title)}</h1><div class="hero-line"></div><p class="lead">${esc(file.text||'Empty file.')}</p>`); }
  function renderGithub() {
    const url=safeUrl(data.github);
    return node(`<p class="eyebrow">EXTERNAL SHORTCUT</p><h1>GitHub</h1><p class="lead">The code and experiments live here.</p>${url?`<div class="shortcut-row">${linkButton('OPEN GITHUB',url)}</div><p class="small-note external-link">${esc(url)}</p>`:`<div class="empty-state"><strong>ADD YOUR GITHUB PROFILE.</strong><p>Set the GitHub URL in catalog.js and this shortcut will open it.</p></div>`}`);
  }
  function renderLinks() {
    const content=node(`<div class="profile-directory"><p class="eyebrow">CONNECT / LISTEN / FOLLOW</p><h1>Links</h1><div class="profile-groups"></div></div>`);
    const links=(data.links||[]).filter(link=>safeUrl(link.url));
    const groups=$('.profile-groups',content);
    if(!links.length) groups.innerHTML='<p>No profiles added yet.</p>';
    for(const name of new Set(links.map(link=>link.group||'Online'))) {
      const section=node(`<section class="profile-group"><h2><img src="assets/pixel/files.png?v=29" alt="">${esc(name)}</h2><div class="profile-grid"></div></section>`);
      for(const link of links.filter(link=>(link.group||'Online')===name)) $('.profile-grid',section).insertAdjacentHTML('beforeend',linkButton(link.label,link.url));
      groups.append(section);
    }
    if(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(data.bookingEmail||'')) {
      const contact=document.createElement('p');contact.className='profile-booking';
      const link=document.createElement('a');link.href=`mailto:${data.bookingEmail}`;link.textContent=`Booking: ${data.bookingEmail}`;
      contact.append(link);groups.append(contact);
    }
    return content;
  }
  function renderYTC() {
    const content=node(`<div class="ytc-app"><div class="ytc-toolbar"><img src="assets/pixel/ytc.png?v=29" alt=""><span>Address</span><div>C:\\YELLOW TRASH CAN</div></div><div class="ytc-band"><strong>Yellow Trash Can</strong><p>The band's corner of the desktop.</p><div class="ytc-site-link"></div></div><div class="ytc-trash-stage"><div class="ytc-scraps" aria-label="Things to throw away"></div><button type="button" class="ytc-bin" aria-label="Throw something in the YTC trash can"><img src="assets/pixel/ytc.png?v=29" alt="Yellow trash can"><span>YTC</span></button></div><div class="ytc-trash-actions"><button type="button" class="retro-button ytc-toss">Throw something away</button><button type="button" class="retro-button ytc-restore">Restore all</button></div><p class="ytc-trash-status" role="status" aria-live="polite">Click a file or drag it into the can.</p></div>`);
    const site=safeUrl(data.bandUrl);
    $('.ytc-site-link',content).innerHTML=site?linkButton('OPEN THE BAND PAGE',site):'<span class="ytc-coming-soon">BAND SITE · COMING SOON</span>';
    for(const link of data.bandLinks||[]) $('.ytc-site-link',content).insertAdjacentHTML('beforeend',linkButton(link.label,link.url));
    const names=['OLD MIX.WAV','BAD IDEA.TXT','TAKE 95.WAV','DRAFT.BMP','UNTITLED.TXT','SCRAP.MID'];
    const icons=['releases','about','player','paint','files','games'];
    let thrown=0;
    const scraps=$('.ytc-scraps',content), bin=$('.ytc-bin',content), status=$('.ytc-trash-status',content);
    function toss(button) {
      if(!button || button.disabled) return;
      button.disabled=true;button.draggable=false;
      const from=button.getBoundingClientRect(),target=bin.getBoundingClientRect();
      button.style.setProperty('--toss-x',`${target.left+target.width/2-from.left-from.width/2}px`);
      button.style.setProperty('--toss-y',`${target.top+target.height*.45-from.top-from.height/2}px`);
      button.classList.add('is-tossed');thrown++;
      status.textContent=`${thrown} ${thrown===1?'item':'items'} in the trash. Every band has a few scraps.`;
    }
    function fill() {
      scraps.replaceChildren();thrown=0;
      names.forEach((name,index)=>{
        const button=document.createElement('button');button.type='button';button.className='ytc-scrap';button.draggable=true;button.dataset.scrap=String(index);
        button.innerHTML=`<img src="assets/pixel/${icons[index]}.png?v=29" alt=""><span>${esc(name)}</span>`;
        button.addEventListener('click',()=>toss(button));
        button.addEventListener('dragstart',event=>{event.dataTransfer.setData('text/x-ytc-scrap',String(index));event.dataTransfer.effectAllowed='move';});
        scraps.append(button);
      });
      status.textContent='Click a file or drag it into the can.';
    }
    const tossNext=()=>{const next=$('.ytc-scrap:not(:disabled)',content);if(next)toss(next);else status.textContent='All trashed. Restore all to do it again.';};
    bin.addEventListener('click',tossNext);$('.ytc-toss',content).addEventListener('click',tossNext);
    $('.ytc-restore',content).addEventListener('click',fill);
    bin.addEventListener('dragover',event=>{if([...event.dataTransfer.types].includes('text/x-ytc-scrap')){event.preventDefault();bin.classList.add('drag-over');}});
    bin.addEventListener('dragleave',()=>bin.classList.remove('drag-over'));
    bin.addEventListener('drop',event=>{event.preventDefault();bin.classList.remove('drag-over');const id=event.dataTransfer.getData('text/x-ytc-scrap');if(/^\d$/.test(id))toss($(`[data-scrap="${id}"]`,content));});
    fill();return content;
  }
  function tracks() { return [...(data.releases||[]).flatMap((item,releaseIndex)=>item.audio?[{title:item.title,src:item.audio,releaseIndex}]: (item.previews||[]).map(preview=>({...preview,src:preview.audio,preview:true,releaseIndex,album:item.title}))),...tempTracks]; }
  const playerFaces = {
    smile: ['smile.png', 'Smiling'],
    worried: ['worried.png', 'Worried'],
    angry: ['angry.png', 'Angry'],
    laugh: ['laugh.png', 'Laughing'],
    surprised: ['surprised.png', 'Surprised'],
    cry: ['cry.png', 'Crying'],
    tongue: ['tongue.png', 'Playful'],
    sleepy: ['sleepy.png', 'Sleepy'],
  };
  function setPlayerFace(root, expression) {
    const face = playerFaces[expression]; if (!face) return;
    root.classList.remove('is-blinking');
    const image = $('.hs-face-image', root);
    image.src = `assets/player/faces/${expression}-cutout.png`;
    image.alt = `Jitta's green head, ${face[1].toLowerCase()}`;
    root.dataset.expression = expression;
    const status = $('.hs-expression-status', root);
    if (status) status.textContent = face[1];
    $$('.hs-emote', root).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.face === expression)));
  }
  function playTrack(track) {
    currentTrack=track;
    const record=windows.get('player'); if(!record) return;
    const audio=$('audio',record.element); audio.src=track.src;
    $('.track-title',record.element).textContent=track.title;
    $('.track-subtitle',record.element).textContent=track.temp?'LOCAL PREVIEW • NOT UPLOADED':track.preview?'OFFICIAL SONG PREVIEW · NO SIGN-IN': 'FROM THE RELEASES FOLDER';
    audio.play().catch(error=>{ $('.track-subtitle',record.element).textContent=error.name==='NotAllowedError'?'PRESS PLAY TO START AUDIO':'PREVIEW UNAVAILABLE · TRY ANOTHER SONG'; });
    setPlayerFace(record.element, 'laugh');
    updateQueue(record.element);
  }
  function updateQueue(root) {
    const queue=$('.player-queue',root);if(!queue)return;queue.replaceChildren();const all=tracks();
    const addTrack=(track,index,parent)=>{const button=document.createElement('button');button.type='button';button.className='player-track';button.classList.toggle('active',currentTrack?.src===track.src);button.setAttribute('aria-label',`Play ${track.title}`);const number=document.createElement('span');number.className='track-number';number.textContent='▶';const title=document.createElement('span');title.className='track-name';title.textContent=track.title;const mark=document.createElement('span');mark.className='track-mark';mark.textContent=track.preview?'CLIP':track.temp?'LOCAL':'MP3';button.append(number,title,mark);button.addEventListener('click',()=>playTrack(track));parent.append(button);};
    (data.releases||[]).forEach((release,index)=>{const group=document.createElement('details');group.className='hs-release-group';group.open=currentTrack?.releaseIndex===index||(!currentTrack&&index===0);const summary=document.createElement('summary');summary.textContent=release.title;group.append(summary);const songs=all.filter(track=>track.releaseIndex===index);songs.forEach((track,i)=>addTrack(track,i,group));if(!songs.length){const note=document.createElement('small');note.className='hs-preview-missing';note.textContent='Preview not available yet. Full-song links below.';group.append(note);}summary.addEventListener('click',()=>updatePlatformLinks(root,{releaseIndex:index}));queue.append(group);});
    tempTracks.forEach((track,i)=>addTrack(track,i,queue));updatePlatformLinks(root,currentTrack||{releaseIndex:0});
  }
  function updatePlatformLinks(root,track){
    const release=data.releases?.[track.releaseIndex],links=release?.links||[],select=$('.hs-platform',root),badge=$('.hs-store-badge',root);if(!select)return;
    select.replaceChildren();const prompt=document.createElement('option');prompt.value='';prompt.textContent='Full song / choose platform…';select.append(prompt);links.forEach(link=>{const url=safeUrl(link.url);if(!url)return;const option=document.createElement('option');option.value=url;option.textContent=link.label;select.append(option);});select.disabled=!links.length;
    const preview=track.preview?track:release?.previews?.[0];badge.hidden=!preview;badge.href=preview?safeUrl(preview.storeUrl):'#';$('.hs-preview-credit',root).hidden=!preview;
  }
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
  }
  function bindPlayerControls(root) {
    const audio=$('audio',root), shell=$('.headspace-player',root);
    const playButton=$('.hs-play',root), seek=$('.hs-seek',root), current=$('.hs-current',root), total=$('.hs-total',root);
    let blinkTimer=null, blinkEndTimer=null;
    const scheduleBlink=()=>{
      blinkTimer=setTimeout(()=>{
        if(root.isConnected&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!['laugh','sleepy'].includes(shell.dataset.expression)){
          shell.classList.remove('is-blinking');
          void shell.offsetWidth;
          shell.classList.add('is-blinking');
          blinkEndTimer=setTimeout(()=>shell.classList.remove('is-blinking'),280);
        }
        scheduleBlink();
      },3800+Math.random()*4200);
    };
    scheduleBlink();
    const faceCanvas=$('.hs-face-canvas',root);
    $('.hs-face-image',root).draggable=false;
    const positionKey='jitta-player-position-v1';
    let position={x:0,y:0}, drag=null, suppressFaceClick=false;
    const movePlayer=(wantedX,wantedY)=>{
      const playerWindow=root.closest('.player-window');if(!playerWindow)return;
      const art=$('.hs-face-art',root).getBoundingClientRect();
      const left=art.left+art.width*.31, right=art.left+art.width*.69;
      const top=art.top, bottom=art.bottom;
      let x=wantedX,y=wantedY;
      const nextLeft=left+x-position.x,nextRight=right+x-position.x;
      const nextTop=top+y-position.y,nextBottom=bottom+y-position.y;
      if(nextLeft<8)x+=8-nextLeft;
      if(nextRight>innerWidth-8)x-=nextRight-(innerWidth-8);
      if(nextTop<8)y+=8-nextTop;
      if(nextBottom>innerHeight-52)y-=nextBottom-(innerHeight-52);
      position={x,y};
      playerWindow.style.setProperty('--player-x',`${x}px`);
      playerWindow.style.setProperty('--player-y',`${y}px`);
    };
    const savePlayerPosition=()=>{try{localStorage.setItem(positionKey,JSON.stringify(position));}catch{}};
    faceCanvas.addEventListener('pointerdown',event=>{
      if(event.button!==0||event.target.closest('button'))return;
      drag={id:event.pointerId,startX:event.clientX,startY:event.clientY,x:position.x,y:position.y,moved:false};
      faceCanvas.setPointerCapture(event.pointerId);
    });
    faceCanvas.addEventListener('pointermove',event=>{
      if(!drag||event.pointerId!==drag.id)return;
      const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
      if(!drag.moved&&Math.hypot(dx,dy)<5)return;
      drag.moved=true;faceCanvas.classList.add('is-moving');
      movePlayer(drag.x+dx,drag.y+dy);
      event.preventDefault();
    });
    const finishDrag=event=>{
      if(!drag||event.pointerId!==drag.id)return;
      if(drag.moved){suppressFaceClick=true;savePlayerPosition();setTimeout(()=>{suppressFaceClick=false;},0);}
      drag=null;faceCanvas.classList.remove('is-moving');
      if(faceCanvas.hasPointerCapture(event.pointerId))faceCanvas.releasePointerCapture(event.pointerId);
    };
    faceCanvas.addEventListener('pointerup',finishDrag);
    faceCanvas.addEventListener('pointercancel',finishDrag);
    requestAnimationFrame(()=>{
      try{const saved=JSON.parse(localStorage.getItem(positionKey)||'null');if(Number.isFinite(saved?.x)&&Number.isFinite(saved?.y))movePlayer(saved.x,saved.y);}catch{}
      const playerWindow=root.closest('.player-window');if(playerWindow){
        const onResize=()=>movePlayer(position.x,position.y);
        window.addEventListener('resize',onResize);
        playerWindow._hsCleanup=()=>{window.removeEventListener('resize',onResize);clearTimeout(blinkTimer);clearTimeout(blinkEndTimer);};
      }
    });
    audio.volume=Number($('.hs-volume',root).value)/100;
    let audioContext=null, eqFilters=[], wetGain=null, feedbackGain=null;
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    const ensureAudioGraph=()=>{
      if(audioContext||!AudioContextClass)return;
      audioContext=new AudioContextClass();
      const source=audioContext.createMediaElementSource(audio);
      eqFilters=$$('.hs-eq-band',root).map((input,index)=>{
        const filter=audioContext.createBiquadFilter();
        filter.type='peaking';filter.frequency.value=[60,120,250,500,1000,2000,4000,8000][index];
        filter.Q.value=1.15;filter.gain.value=(Number(input.value)-50)*.3;
        return filter;
      });
      source.connect(eqFilters[0]);
      for(let i=0;i<eqFilters.length-1;i++)eqFilters[i].connect(eqFilters[i+1]);
      const end=eqFilters.at(-1);
      end.connect(audioContext.destination);
      const delay=audioContext.createDelay(.5);delay.delayTime.value=.18;
      wetGain=audioContext.createGain();feedbackGain=audioContext.createGain();
      end.connect(delay);delay.connect(wetGain);wetGain.connect(audioContext.destination);
      delay.connect(feedbackGain);feedbackGain.connect(delay);
      updateEffects();
      audio._hsContext=audioContext;
    };
    const updateEffects=()=>{
      const bands=$$('.hs-eq-band',root);
      bands.forEach((input,index)=>{if(eqFilters[index])eqFilters[index].gain.value=(Number(input.value)-50)*.3;});
      const space=Number($('.hs-space',root).value)/100;
      if(wetGain)wetGain.gain.value=space*.48;
      if(feedbackGain)feedbackGain.gain.value=space*.36;
      $('.hs-space-value',root).textContent=`${Math.round(space*100)}%`;
      $('.hs-volume-value',root).textContent=`${Math.round(audio.volume*100)}%`;
    };
    const sync=()=>{
      playButton.textContent=audio.paused?'▶':'Ⅱ';
      playButton.setAttribute('aria-label',audio.paused?'Play':'Pause');
      shell.classList.toggle('is-playing',!audio.paused);
      current.textContent=formatTime(audio.currentTime);
      total.textContent=formatTime(audio.duration);
      seek.value=Number.isFinite(audio.duration)&&audio.duration>0?String(Math.round(audio.currentTime/audio.duration*1000)):'0';
    };
    playButton.addEventListener('click',()=>{
      if (!audio.src) { const all=tracks();const first=all.find(track=>track.src===currentTrack?.src)||all[0]; if (first) playTrack(first); else {setPlayerFace(root,'surprised');setPanel('tracks',true);} return; }
      if (audio.paused) {ensureAudioGraph();audioContext?.resume();audio.play().catch(()=>{});setPlayerFace(root,'laugh');}
      else {audio.pause();setPlayerFace(root,'smile');}
    });
    $('.hs-stop',root).addEventListener('click',()=>{audio.pause();audio.currentTime=0;setPlayerFace(root,'sleepy');sync();});
    const step=direction=>{
      const all=tracks();if(!all.length)return;
      let index=all.findIndex(track=>currentTrack?.src===track.src);
      index=index<0?(direction>0?0:all.length-1):(index+direction+all.length)%all.length;
      playTrack(all[index]);
    };
    $('.hs-prev',root).addEventListener('click',()=>{step(-1);setPlayerFace(root,'angry');});
    $('.hs-next',root).addEventListener('click',()=>{step(1);setPlayerFace(root,'surprised');});
    seek.addEventListener('input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(seek.value)/1000;});
    $('.hs-volume',root).addEventListener('input',event=>{audio.volume=Number(event.currentTarget.value)/100;updateEffects();});
    $$('.hs-eq-band',root).forEach(input=>input.addEventListener('input',()=>{ensureAudioGraph();audioContext?.resume();updateEffects();}));
    $('.hs-space',root).addEventListener('input',()=>{ensureAudioGraph();audioContext?.resume();updateEffects();});
    $$('.hs-preset',root).forEach(button=>button.addEventListener('click',()=>{
      const values={flat:[50,50,50,50,50,50,50,50],bass:[75,70,62,52,46,43,45,48],bright:[44,47,49,50,54,62,70,73]}[button.dataset.preset];
      $$('.hs-eq-band',root).forEach((input,index)=>{input.value=values[index];});
      ensureAudioGraph();audioContext?.resume();updateEffects();
      $$('.hs-preset',root).forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    }));
    const setPanel=(name,open)=>{
      if(matchMedia('(max-width:680px)').matches&&open){
        const other=name==='effects'?'tracks':'effects';
        shell.classList.remove(`show-${other}`);
        const otherWing=$(`.hs-wing-${other}`,root);otherWing.inert=true;otherWing.setAttribute('aria-hidden','true');
        $$(`.hs-toggle-${other}`,root).forEach(button=>button.setAttribute('aria-expanded','false'));
      }
      shell.classList.toggle(`show-${name}`,open);
      const wing=$(`.hs-wing-${name}`,root);wing.inert=!open;wing.setAttribute('aria-hidden',String(!open));
      $$(`.hs-toggle-${name}`,root).forEach(button=>button.setAttribute('aria-expanded',String(open)));
    };
    $$('.hs-panel-toggle',root).forEach(button=>button.addEventListener('click',()=>{
      const name=button.dataset.panel;setPanel(name,!shell.classList.contains(`show-${name}`));
    }));
    $('.hs-face-fx',root).addEventListener('click',()=>{setPlayerFace(root,'tongue');setPanel('effects',!shell.classList.contains('show-effects'));});
    faceCanvas.addEventListener('click',event=>{
      if(suppressFaceClick){event.preventDefault();return;}
      if(event.target.closest('button'))return;
      const sequence=['smile','laugh','surprised','tongue','worried','angry','cry','sleepy'];
      const next=sequence[(sequence.indexOf(shell.dataset.expression)+1)%sequence.length];
      setPlayerFace(root,next);
      if(!shell.classList.contains('show-effects')&&!shell.classList.contains('show-tracks')){
        setPanel('tracks',true);
      }
    });
    $$('.hs-emote',root).forEach(button=>button.addEventListener('click',()=>setPlayerFace(root,button.dataset.face)));
    $('.hs-exit',root).addEventListener('click',()=>closeWindow('player'));
    $('.hs-minimize',root).addEventListener('click',()=>minimizeWindow('player'));
    $('.hs-load',root).addEventListener('click',()=>$('.hs-file-input',root).click());
    $('.hs-file-input',root).addEventListener('change',event=>{if(event.target.files.length)addLocalFiles(event.target.files);event.target.value='';});
    root.addEventListener('dragover',event=>{if([...event.dataTransfer.types].includes('Files')){event.preventDefault();shell.classList.add('hs-dragging');}});
    root.addEventListener('dragleave',event=>{if(!root.contains(event.relatedTarget))shell.classList.remove('hs-dragging');});
    root.addEventListener('drop',event=>{event.preventDefault();shell.classList.remove('hs-dragging');if(event.dataTransfer.files.length)addLocalFiles(event.dataTransfer.files);});
    audio.addEventListener('play',()=>{ensureAudioGraph();audioContext?.resume();sync();});audio.addEventListener('pause',sync);audio.addEventListener('timeupdate',sync);audio.addEventListener('loadedmetadata',sync);audio.addEventListener('durationchange',sync);audio.addEventListener('ended',()=>{setPlayerFace(root,'smile');if(currentTrack?.preview){$('.track-subtitle',root).textContent='PREVIEW FINISHED · PICK ANOTHER SONG';sync();}else step(1);});audio.addEventListener('error',()=>{$('.track-subtitle',root).textContent='PREVIEW UNAVAILABLE · TRY ANOTHER SONG';});
    updateEffects();
    sync();
  }
  function renderPlayer() {
    const content=node(`<section class="headspace-player" data-expression="smile">
      <button class="hs-minimize" type="button" aria-label="Minimize music player">_</button>
      <button class="hs-exit" type="button" aria-label="Close music player">×</button>
      <div class="hs-stage">
        <aside class="hs-wing hs-wing-effects" aria-label="Sound effects" aria-hidden="true" inert>
          <div class="hs-speaker-stack" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="hs-wing-title"><span>JITTA EQ</span><button class="hs-wing-close hs-toggle-effects hs-panel-toggle" data-panel="effects" type="button" aria-label="Close effects" aria-expanded="false">×</button></div>
          <div class="hs-wing-subtitle">SOUND LAB / 8 BAND</div>
          <div class="hs-slider-bank">${['60','120','250','500','1K','2K','4K','8K'].map((label,index)=>`<label><input class="hs-eq-band" type="range" min="0" max="100" value="50" aria-label="${label} hertz equalizer"><span>${label}</span></label>`).join('')}</div>
          <div class="hs-preset-row"><button class="hs-preset" data-preset="flat" type="button" aria-pressed="true">FLAT</button><button class="hs-preset" data-preset="bass" type="button" aria-pressed="false">BASS</button><button class="hs-preset" data-preset="bright" type="button" aria-pressed="false">BRIGHT</button></div>
          <label class="hs-horizontal-slider">SPACE <output class="hs-space-value">0%</output><input class="hs-space" type="range" min="0" max="100" value="0" aria-label="Echo and space effect"></label>
          <label class="hs-horizontal-slider">VOLUME <output class="hs-volume-value">78%</output><input class="hs-volume" type="range" min="0" max="100" value="78" aria-label="Volume"></label>
          <div class="hs-wing-foot">DRAG THE SLIDERS TO SHAPE THE SOUND</div>
        </aside>
        <section class="hs-center">
          <div class="hs-face-canvas"><div class="hs-face-art"><img class="hs-face-image" src="assets/player/faces/smile-cutout.png" alt="Jitta's green head, smiling"><img class="hs-blink-image" src="assets/player/faces/blink-eyes-closed.png" alt="" aria-hidden="true"><div class="hs-head-controls"><button class="hs-face-prev hs-prev" type="button" aria-label="Previous track"></button><button class="hs-face-play hs-play" type="button" aria-label="Play"></button><button class="hs-face-stop hs-stop" type="button" aria-label="Stop"></button><button class="hs-face-next hs-next" type="button" aria-label="Next track"></button><button class="hs-face-fx" type="button" aria-label="Toggle sound effects"></button></div></div></div>
          <div class="hs-track-strip"><span class="hs-led" aria-hidden="true"></span><div><strong class="track-title">NO TRACK SELECTED</strong><small class="track-subtitle">LOAD A SONG OR CHOOSE A RELEASE</small></div><span class="hs-expression-status" aria-live="polite">Smiling</span></div>
          <div class="hs-seek-line"><span class="hs-current">0:00</span><input class="hs-seek" type="range" min="0" max="1000" value="0" aria-label="Track position"><span class="hs-total">0:00</span></div>
          <div class="hs-panel-switches"><button class="hs-panel-toggle hs-toggle-effects" data-panel="effects" type="button" aria-expanded="false">◂ EFFECTS</button><div class="hs-emote-menu" aria-label="Face expressions">${Object.entries(playerFaces).map(([key,[,label]])=>`<button class="hs-emote" type="button" data-face="${key}" aria-label="Show ${label.toLowerCase()} face" aria-pressed="${key==='smile'}" title="${label}">${key==='smile'?'☺':key==='worried'?'◡':key==='angry'?'⌢':key==='laugh'?'✦':key==='surprised'?'!':key==='cry'?'☂':key==='tongue'?'P':'–'}</button>`).join('')}</div><button class="hs-panel-toggle hs-toggle-tracks" data-panel="tracks" type="button" aria-expanded="false">TRACKS ▸</button></div>
          <audio preload="none" crossorigin="anonymous"></audio>
        </section>
        <aside class="hs-wing hs-wing-tracks" aria-label="Playlist" aria-hidden="true" inert><div class="hs-speaker-stack" aria-hidden="true"><i></i><i></i><i></i></div><div class="hs-wing-title"><span>NOW PLAYING</span><button class="hs-wing-close hs-toggle-tracks hs-panel-toggle" data-panel="tracks" type="button" aria-label="Close playlist" aria-expanded="false">×</button></div><div class="hs-wing-subtitle">CLICK ▶ TO HEAR A PREVIEW</div><div class="player-queue" aria-label="Track list"></div><select class="hs-platform" aria-label="Open full song on a platform"></select><a class="hs-store-badge" target="_blank" rel="noopener noreferrer" hidden><img src="assets/itunes-badge.png" alt="Get it on iTunes"></a><small class="hs-preview-credit" hidden>Previews provided courtesy of iTunes</small><button class="hs-load" type="button">＋ LOAD SONGS</button><input class="hs-file-input" type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" multiple hidden><div class="hs-wing-foot">MP3 · WAV · M4A · OGG · FLAC</div></aside>
      </div>
    </section>`);
    updateQueue(content);
    bindPlayerControls(content);$('.hs-platform',content).addEventListener('change',event=>{const url=safeUrl(event.target.value);if(url)window.open(url,'_blank','noopener,noreferrer');event.target.value='';});
    const modeBar=node('<nav class="player-mode-switch" aria-label="Media player mode"><button type="button" data-mode="music" aria-pressed="true">MUSIC LIBRARY</button><button type="button" data-mode="radio" aria-pressed="false">RUBBISH RADIO</button></nav>');
    const radio=window.JITTA_RADIO.create({onPlay:()=>{$('audio',content).pause();},onClose:()=>closeWindow('player'),onMinimize:()=>minimizeWindow('player')});
    content.append(radio,modeBar);
    $('audio',content).addEventListener('play',()=>radio._pause());
    $$('button',modeBar).forEach(button=>button.addEventListener('click',()=>{
      const active=button.dataset.mode==='radio';
      content.classList.toggle('radio-mode',active);radio.hidden=!active;
      if(active)$('audio',content).pause();radio._setVisible(active);
      $$('button',modeBar).forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    }));
    if(currentTrack){$('audio',content).src=currentTrack.src;$('.track-title',content).textContent=currentTrack.title;$('.track-subtitle',content).textContent=currentTrack.temp?'LOCAL PREVIEW • NOT UPLOADED':currentTrack.preview?'OFFICIAL SONG PREVIEW · NO SIGN-IN':'FROM THE RELEASES FOLDER';}
    return content;
  }
  function addLocalFiles(files) {
    const audioFiles=[...files].filter(file=>file.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac)$/i.test(file.name));
    audioFiles.forEach(file=>tempTracks.push({title:file.name.replace(/\.[^.]+$/,''),src:URL.createObjectURL(file),temp:true}));
    if(audioFiles.length){open('player');playTrack(tempTracks.at(-1));const record=windows.get('drop');if(record)$('.drop-result',record.element).textContent=`${audioFiles.length} audio file${audioFiles.length===1?'':'s'} added for this browser session.`;}
    else {const record=windows.get('drop');if(record)$('.drop-result',record.element).textContent='Choose an audio file such as MP3, WAV, or M4A.';}
  }
  function renderDrop() {
    const content = node('<iframe class="nero-room-frame" title="Nero live music review room" src="/nero.html?embedded=1&v=47"></iframe>');
    content.className = 'nero-room-container';
    return content;
  }
  function browserPopupDefinitions() {
    const supplied = Array.isArray(data.browserPopups) ? data.browserPopups.filter(item => item && typeof item.title === 'string') : [];
    return supplied.length ? supplied : [{title:'WELCOME TO THE WEB',line:'Your next pop-up is loading.',image:''}];
  }
  function updateBrowserStatus() {
    const record = windows.get('browser'); if (!record) return;
    $('.window-status',record.element).textContent = selectedWifi ? `${selectedWifi} • SIMULATED CONNECTION` : 'WEB BROWSER • DESKTOP SIMULATION';
  }
  function spawnBrowserPopup() {
    const record = windows.get('browser');
    if (!record || record.element.hidden || browserPaused) return;
    const stage = $('.browser-stage',record.element);
    const existing = [...stage.querySelectorAll('.browser-popup')];
    const limit = matchMedia('(max-width:680px)').matches ? 5 : 8;
    if (existing.length >= limit) existing[0].remove();
    const definitions = browserPopupDefinitions();
    const slot = browserPopupSerial % definitions.length;
    const item = definitions[slot];
    const popup = document.createElement('section');
    popup.className = 'browser-popup';
    popup.setAttribute('aria-label',`Pop-up: ${item.title}`);
    popup.innerHTML = '<div class="browser-popup-title"><strong></strong><button type="button" aria-label="Close this pop-up">×</button></div><div class="browser-popup-body"><div class="browser-popup-art"></div><p></p><button type="button" class="browser-popup-ok">OK</button></div>';
    $('.browser-popup-title strong',popup).textContent = item.title.slice(0,65);
    $('.browser-popup-body p',popup).textContent = String(item.line || '').slice(0,140);
    const art = $('.browser-popup-art',popup);
    const placeholder = document.createElement('div');
    placeholder.className = 'browser-placeholder';
    placeholder.innerHTML = `<strong>YOUR IMAGE HERE</strong><span>POP-UP ${String(slot+1).padStart(2,'0')}</span>`;
    art.append(placeholder);
    const imageUrl = safeUrl(item.image);
    if (imageUrl) {
      const image = document.createElement('img');
      image.alt = '';
      image.onload = () => { placeholder.hidden = true; };
      image.onerror = () => { image.remove(); };
      image.src = imageUrl;
      art.append(image);
    }
    const close = () => { popup.remove(); $('.browser-popup-count',record.element).textContent = String(stage.querySelectorAll('.browser-popup').length); };
    $('.browser-popup-title button',popup).addEventListener('click',close);
    $('.browser-popup-ok',popup).addEventListener('click',close);
    stage.append(popup);
    const maxX = Math.max(0,stage.clientWidth - popup.offsetWidth - 5);
    const maxY = Math.max(0,stage.clientHeight - popup.offsetHeight - 5);
    popup.style.left = `${Math.min(maxX, Math.round((browserPopupSerial * 79 + 22) % (maxX + 1)))}px`;
    popup.style.top = `${Math.min(maxY, Math.round((browserPopupSerial * 57 + 18) % (maxY + 1)))}px`;
    popup.style.zIndex = String(++browserPopupSerial);
    $('.browser-popup-count',record.element).textContent = String(stage.querySelectorAll('.browser-popup').length);
  }
  function startBrowserPopups() {
    if (browserTimer) return;
    browserPaused = false;
    for (let i=0;i<3;i++) spawnBrowserPopup();
    browserTimer = setInterval(spawnBrowserPopup,1250);
  }
  function renderBrowser() {
    const content = node('<div class="browser-app"><div class="browser-toolbar"><button type="button" class="browser-refresh">REFRESH</button><label>ADDRESS <input type="text" value="http://www.jitta95.net/popups" readonly aria-label="Demo browser address"></label><button type="button" class="browser-toggle">STOP POP-UPS</button></div><div class="browser-stage"><div class="browser-home"><span>JITTA95 WEB</span><strong>WELCOME TO THE INTERNET</strong><small>THE POP-UPS ARE PART OF THE EXPERIENCE</small></div></div><div class="browser-footer"><span>DEMO BROWSER • POP-UPS ON THIS DESKTOP ONLY</span><span>OPEN: <b class="browser-popup-count">0</b></span></div></div>');
    content.className = 'browser-root';
    $('.browser-refresh',content).addEventListener('click', () => { for(let i=0;i<3;i++) spawnBrowserPopup(); });
    $('.browser-toggle',content).addEventListener('click', event => {
      browserPaused = !browserPaused;
      event.currentTarget.textContent = browserPaused ? 'RESUME POP-UPS' : 'STOP POP-UPS';
      event.currentTarget.setAttribute('aria-pressed',String(browserPaused));
    });
    return content;
  }
  const views={
    about:{title:'WELCOME.TXT',icon:'✦',w:560,h:400,render:renderAbout},
    releases:{title:'RELEASES',icon:'♫',w:650,h:510,render:renderReleases},
    player:{title:'MUSIC PLAYER',icon:'▶',w:1060,h:650,render:renderPlayer},
    games:{title:'GAMES',icon:'◆',w:600,h:460,render:renderGames},
    files:{title:'MY FILES',icon:'▣',w:510,h:410,render:renderFiles},
    pictures:{title:'PICTURES',icon:'▣',w:620,h:470,render:renderPictures},
    drop:{title:'Nero',icon:'↓',w:480,h:390,render:renderDrop},
    paint:{title:'JITTA PAINT',icon:'✎',w:760,h:590,render:window.JITTA_APPS.paint},
    mines:{title:'MINESWEEPER',icon:'✹',w:425,h:530,render:window.JITTA_APPS.mines},
    github:{title:'GITHUB',icon:'⌘',w:490,h:350,render:renderGithub},
    links:{title:'LINKS',icon:'↗',w:620,h:560,render:renderLinks},
    messenger:{title:'Sign On',icon:'■',w:410,h:550,render:renderMessenger},
    'im-chat':{title:'JITTA95 - Instant Message',icon:'■',w:454,h:365,render:renderIMChat},
    browser:{title:'WEB BROWSER',icon:'▣',w:750,h:550,render:renderBrowser},
    ytc:{title:'YTC — Yellow Trash Can',icon:'▣',w:600,h:570,render:renderYTC},
  };
  function open(id, setHash=true) {
    hideDesktopMenu();
    if (id === 'im-chat' && !imSignedIn) { open('messenger',setHash); return; }
    const file=id.startsWith('file:')?(data.files||[]).find(item=>item.title===id.slice(5)):null;
    const view=file?{title:file.title,icon:'▤',w:500,h:340,render:()=>renderFile(file)}:views[id];
    if(!view)return;
    if(windows.has(id)){restoreWindow(id);}
    else {
      const element = makeWindow(id,view.title,view.icon,view.w,view.h,view.render());
      if (id === 'im-chat' && !isCompact() && windows.has('messenger')) {
        const buddy = windows.get('messenger').element;
        element.style.left = `${Math.min(innerWidth - view.w - 12, buddy.offsetLeft + buddy.offsetWidth + 8)}px`;
        element.style.top = `${buddy.offsetTop + 20}px`;
      }
    }
    if (id === 'messenger' && imSignedIn) setIMWindowMode('buddy');
    if (id === 'messenger' || id === 'im-chat') clearIMNotice();
    if (id === 'browser') { updateBrowserStatus(); startBrowserPopups(); }
    if(setHash)history.replaceState(null,'',`#${encodeURIComponent(id)}`);
  }
  window.addEventListener('hashchange',()=>{const id=decodeURIComponent(location.hash.slice(1));if(id)open(id,false);});
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) finishBoot();
})();
