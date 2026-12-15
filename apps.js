/* Small original desktop apps inspired by late-1990s computer software. */
window.JITTA_APPS = (() => {
  'use strict';
  const colors = ['#000000','#777777','#880000','#ff0000','#885500','#ffff00','#008800','#00ff00','#008888','#00ffff','#000088','#0000ff','#880088','#ff00ff','#ffffff','#c0c0c0'];

  function paint() {
    const root = document.createElement('div');
    root.className = 'paint-app';
    root.innerHTML = `<div class="paint-top"><span>File &gt; New canvas</span><div><button type="button" data-action="undo">Undo</button><button type="button" data-action="clear">Clear</button><button type="button" data-action="save">Save PNG</button></div></div><div class="paint-workspace"><div class="paint-tools" role="group" aria-label="Paint tools"><button type="button" data-tool="pencil" title="Pencil" aria-label="Pencil"><img src="assets/pixel/tool-pencil.png" alt=""></button><button type="button" data-tool="eraser" title="Eraser" aria-label="Eraser"><img src="assets/pixel/tool-eraser.png" alt=""></button><button type="button" data-tool="line" title="Line" aria-label="Line"><img src="assets/pixel/tool-line.png" alt=""></button><button type="button" data-tool="rect" title="Rectangle" aria-label="Rectangle"><img src="assets/pixel/tool-rect.png" alt=""></button><button type="button" data-tool="fill" title="Paint bucket" aria-label="Paint bucket"><img src="assets/pixel/tool-fill.png" alt=""></button></div><div class="paint-paper"><canvas width="320" height="220" aria-label="Drawing canvas"></canvas></div></div><div class="paint-bottom"><div class="selected-color" aria-label="Selected color"></div><div class="paint-palette" role="group" aria-label="Colors"></div></div><div class="paint-hint">Draw with a mouse, finger, or stylus. Save PNG downloads your picture.</div>`;
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height);
    let color = colors[0], tool = 'pencil', drawing = false, start = null, prior = null;
    const undo = [];
    const select = root.querySelector('.selected-color');
    const updateColor = () => { select.style.background = color; };
    updateColor();
    const snapshot = () => { undo.push(ctx.getImageData(0,0,canvas.width,canvas.height)); if(undo.length>15) undo.shift(); };
    const point = event => {
      const rect = canvas.getBoundingClientRect();
      return {x:Math.max(0,Math.min(canvas.width-1,Math.floor((event.clientX-rect.left)*canvas.width/rect.width))),y:Math.max(0,Math.min(canvas.height-1,Math.floor((event.clientY-rect.top)*canvas.height/rect.height)))};
    };
    const stroke = (a,b,erase=false) => {
      ctx.strokeStyle = erase ? '#ffffff' : color; ctx.lineWidth = erase ? 9 : 2;
      ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(a.x+.5,a.y+.5); ctx.lineTo(b.x+.5,b.y+.5); ctx.stroke();
    };
    function flood(p) {
      const image = ctx.getImageData(0,0,canvas.width,canvas.height), bytes=image.data;
      const index=(p.y*canvas.width+p.x)*4;
      const target=[bytes[index],bytes[index+1],bytes[index+2],bytes[index+3]];
      const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
      if(target[0]===rgb[0]&&target[1]===rgb[1]&&target[2]===rgb[2]&&target[3]===255)return;
      snapshot();
      const pending=[p.y*canvas.width+p.x], seen=new Uint8Array(canvas.width*canvas.height);
      while(pending.length){const pos=pending.pop();if(seen[pos])continue;seen[pos]=1;const at=pos*4;
        if(bytes[at]!==target[0]||bytes[at+1]!==target[1]||bytes[at+2]!==target[2]||bytes[at+3]!==target[3])continue;
        bytes[at]=rgb[0];bytes[at+1]=rgb[1];bytes[at+2]=rgb[2];bytes[at+3]=255;
        const x=pos%canvas.width,y=Math.floor(pos/canvas.width);
        if(x>0)pending.push(pos-1);if(x<canvas.width-1)pending.push(pos+1);
        if(y>0)pending.push(pos-canvas.width);if(y<canvas.height-1)pending.push(pos+canvas.width);
      }
      ctx.putImageData(image,0,0);
    }
    root.querySelectorAll('[data-tool]').forEach(button=>button.addEventListener('click',()=>{
      tool=button.dataset.tool;root.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('selected',b===button));
    }));
    root.querySelector('[data-tool="pencil"]').classList.add('selected');
    colors.forEach(value=>{const button=document.createElement('button');button.type='button';button.className='paint-swatch';button.style.background=value;button.setAttribute('aria-label',`Use color ${value}`);button.addEventListener('click',()=>{color=value;updateColor();});root.querySelector('.paint-palette').append(button);});
    canvas.addEventListener('pointerdown',event=>{
      const p=point(event);
      if(tool==='fill'){flood(p);return;}
      snapshot();drawing=true;start=p;prior=ctx.getImageData(0,0,canvas.width,canvas.height);
      canvas.setPointerCapture(event.pointerId);
      if(tool==='pencil'||tool==='eraser')stroke(p,p,tool==='eraser');
    });
    canvas.addEventListener('pointermove',event=>{
      if(!drawing)return;const p=point(event);
      if(tool==='pencil'||tool==='eraser'){stroke(start,p,tool==='eraser');start=p;}
      else{ctx.putImageData(prior,0,0);ctx.strokeStyle=color;ctx.lineWidth=2;if(tool==='line')stroke(start,p);else ctx.strokeRect(Math.min(start.x,p.x),Math.min(start.y,p.y),Math.abs(p.x-start.x),Math.abs(p.y-start.y));}
    });
    const end = () => {drawing=false;prior=null;};
    canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    root.querySelector('[data-action="undo"]').addEventListener('click',()=>{const state=undo.pop();if(state)ctx.putImageData(state,0,0);});
    root.querySelector('[data-action="clear"]').addEventListener('click',()=>{snapshot();ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);});
    root.querySelector('[data-action="save"]').addEventListener('click',()=>{const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='jitta-paint.png';a.click();});
    return root;
  }

  function mines() {
    const size=9, mineCount=10;
    const root=document.createElement('div');root.className='mines-app';
    root.innerHTML='<div class="mines-panel"><span class="mine-display mine-left">010</span><button class="mine-face" type="button" aria-label="New game"><img src="assets/pixel/mine-smile.png" alt=""></button><span class="mine-display mine-time">000</span></div><div class="mine-grid" role="grid" aria-label="Minesweeper grid"></div><div class="mines-mobile"><button class="retro-button flag-mode" type="button" aria-pressed="false">Flag mode: Off</button><span>Right click to flag on desktop.</span></div><p class="mine-message" aria-live="polite">Find all safe squares.</p>';
    const grid=root.querySelector('.mine-grid'),face=root.querySelector('.mine-face');
    let cells=[],started=false,ended=false,flagMode=false,seconds=0,flags=0,revealed=0,timer=null;
    const idx=(x,y)=>y*size+x;
    const neighbors=(x,y)=>{const list=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&x+dx>=0&&x+dx<size&&y+dy>=0&&y+dy<size)list.push(idx(x+dx,y+dy));return list;};
    const pad=n=>String(Math.max(0,Math.min(999,n))).padStart(3,'0');
    function update(){root.querySelector('.mine-left').textContent=pad(mineCount-flags);root.querySelector('.mine-time').textContent=pad(seconds);}
    function seed(safe){const blocked=new Set([safe,...neighbors(cells[safe].x,cells[safe].y)]);let placed=0;while(placed<mineCount){const i=Math.floor(Math.random()*cells.length);if(blocked.has(i)||cells[i].mine)continue;cells[i].mine=true;placed++;}cells.forEach(cell=>{cell.count=neighbors(cell.x,cell.y).filter(i=>cells[i].mine).length;});}
    function draw(){cells.forEach(cell=>{const b=cell.button;b.className='mine-cell';b.classList.toggle('revealed',cell.open);b.classList.toggle('flagged',cell.flag&&!cell.open);b.classList.toggle('mine-hit',cell.open&&cell.mine);b.textContent=cell.open&&!cell.mine?(cell.count||''):'';if(cell.open&&cell.count&&!cell.mine)b.dataset.count=cell.count;else delete b.dataset.count;b.setAttribute('aria-label',`${cell.open?(cell.mine?'Mine':cell.count?cell.count+' nearby mines':'Empty'):cell.flag?'Flagged':'Hidden'} square, row ${cell.y+1}, column ${cell.x+1}`);});update();}
    function setFace(name){face.querySelector('img').src=`assets/pixel/mine-${name}.png`;}
    function reveal(i){const cell=cells[i];if(ended||cell.open||cell.flag)return;if(!started){seed(i);started=true;timer=setInterval(()=>{if(!document.contains(root)){clearInterval(timer);return;}seconds++;update();},1000);}if(cell.mine){ended=true;setFace('sad');root.querySelector('.mine-message').textContent='Boom! Press the face to try again.';cells.forEach(c=>{if(c.mine)c.open=true;});draw();clearInterval(timer);return;}const queue=[i];while(queue.length){const at=queue.pop(),c=cells[at];if(c.open||c.flag)continue;c.open=true;revealed++;if(c.count===0)neighbors(c.x,c.y).forEach(n=>{if(!cells[n].open&&!cells[n].mine)queue.push(n);});}if(revealed===size*size-mineCount){ended=true;setFace('cool');root.querySelector('.mine-message').textContent='You cleared the board!';clearInterval(timer);}draw();}
    function toggleFlag(i){const c=cells[i];if(ended||c.open)return;c.flag=!c.flag;flags+=c.flag?1:-1;draw();}
    function newGame(){if(timer)clearInterval(timer);started=false;ended=false;flagMode=false;seconds=0;flags=0;revealed=0;setFace('smile');root.querySelector('.mine-message').textContent='Find all safe squares.';root.querySelector('.flag-mode').textContent='Flag mode: Off';root.querySelector('.flag-mode').setAttribute('aria-pressed','false');grid.replaceChildren();cells=Array.from({length:size*size},(_,i)=>({x:i%size,y:Math.floor(i/size),mine:false,count:0,open:false,flag:false,button:null}));cells.forEach((cell,i)=>{const button=document.createElement('button');button.type='button';button.className='mine-cell';button.addEventListener('click',()=>flagMode?toggleFlag(i):reveal(i));button.addEventListener('contextmenu',event=>{event.preventDefault();toggleFlag(i);});cell.button=button;grid.append(button);});draw();}
    face.addEventListener('click',newGame);
    root.querySelector('.flag-mode').addEventListener('click',event=>{flagMode=!flagMode;event.currentTarget.textContent=`Flag mode: ${flagMode?'On':'Off'}`;event.currentTarget.setAttribute('aria-pressed',String(flagMode));});
    newGame();return root;
  }
  return {paint,mines};
})();
