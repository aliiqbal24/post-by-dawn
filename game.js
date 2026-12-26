'use strict';
(()=>{
  const $=id=>document.getElementById(id),paint=Seascape.scene($('world')),panel=$('panel');
  const cfg={mode:'flight',...window.LETTER},page='<!doctype html>\n'+document.documentElement.outerHTML;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const parts=['Deep water','Crosswind','The crossing','First light','North Sound'];
  let ac,mix,audio,src,silent=false,phase='menu',run,stamp=0,t=0,fx=[],back,previewAt=-1,previewMotif,session=0,theme=cfg.way;
  const until=x=>Math.max(0,Math.ceil(65-x));
  function init(){
    if(!ac){
      ac=new AudioContext();mix=ac.createGain();mix.connect(ac.destination);
      mix.gain.value=silent?0:1;
      const bytes=window.TRACK?window.TRACK.map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer):['dawn.mp3','brush.wav','pearl0.wav','pearl1.wav','pearl2.wav','pearl3.wav'].map(s=>fetch(s).then(r=>r.arrayBuffer()));
      audio=Promise.all(bytes.map(async bytes=>ac.decodeAudioData(await bytes)));
    }
    return Promise.all([ac.resume(),audio]).then(v=>v[1]);
  }
  function play(i,start,from=0,duration){
    const node=ac.createBufferSource();node.buffer=bank[i];node.connect(mix);
    if(duration)node.start(start,from,duration);else node.start(start,from);
    return node;
  }
  let bank;
  function stop(){
    if(src){src.stop();src=null}
    previewAt=-1;session++;
  }
  function draw(now){
    if(phase==='play'){
      t=Math.min(65,Math.max(ac.currentTime-stamp,0));
      const event=run.advance(t);if(event)fx.push(event);
      fx=fx.filter(e=>e.t>=t-.75);
    }
    const menu=phase==='menu',m=menu?(motion.matches?0:now/1000):t;
    paint({width:innerWidth,height:innerHeight,dpr:Math.min(2,devicePixelRatio),t,m,state:menu?null:run.state,events:fx,menu,theme,reduced:motion.matches});
    if(!menu){
      const s=run.state,left=until(t);
      $('score').textContent=String(s.score).padStart(4,'0');
      $('chain').textContent=s.streak+' streak';
      $('cue').hidden=t>=7;
      $('part').textContent=parts[Math.min(4,Math.floor(t/16))];
      $('meter').style.transform='scaleX('+t/65+')';
      $('remains').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
      if(t>=65&&phase==='play')finish();
    }
    if(previewAt>=0){
      const idx=Math.floor((ac.currentTime-previewAt)/.5);
      if(idx>=8){previewAt=-1;$('preview').textContent='▷ Hear my pattern'}
      for(let i=0;i<8;i++)$('rhythm').children[i].classList.toggle('tick',idx===i);
    }
    requestAnimationFrame(draw);
  }
  function screen(inGame){
    document.body.classList.toggle('playing',inGame);
    $('sky').hidden=$('hold').hidden=!inGame;
    $('landing').hidden=$('help').hidden=$('foot').hidden=inGame;
    document.activeElement?.blur();
  }
  function close(){
    stop();if(panel.open)panel.close();theme=cfg.way;
    document.activeElement?.blur();
  }
  function home(){
    close();phase='menu';screen(false);run=null;t=0;fx=[];
  }
  function begin(){
    phase='play';stamp=ac.currentTime+.12-t;
    src=play(0,ac.currentTime+.12,t);
  }
  async function start(){
    close();const ticket=session;
    try{bank=await init()}catch(_){home();$('status').textContent='Audio unavailable. Open in a modern browser and try again.';return}
    if(session!==ticket)return;
    fx=[];t=0;run=Flight.run(cfg);
    screen(true);begin();
  }
  function popup(tag,html,exit){
    back=exit;
    panel.classList.toggle("delivered",tag.startsWith("Delivered"));
    panel.innerHTML='<div class="kicker">'+tag+'</div><button class="x" aria-label="Close">×</button>'+html;
    panel.querySelector('.x').onclick=exit;
    if(!panel.open)panel.showModal();
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();back()});
  function guide(){
    popup('Flight school','<h2>Follow the lights.</h2><p>Watch the ring in front of the bird. Tap the screen or press Space when a star crosses its center. Close hits earn 60, precise hits earn 100. Extra taps break your streak.</p><p>Catch half the lights to deliver the letter. Every 19 catches, another bird joins the flock. Press Esc to pause.</p><label>Choose your pace</label><div class="choose"><button id="flight">Flight · varied</button><button id="drift">Drift · steady</button></div><small>Drift sets one light per second and widens the timing window. The music stays the same.</small><div class="actions"><button id="go" class="primary">Start flight →</button></div>',close);
    const set=mode=>{
      cfg.mode=mode;
      for(const id of ['drift','flight'])$(id).setAttribute('aria-pressed',id===mode);
      $('start').firstChild.textContent=mode==='drift'?'Start drift ':'Start flight ';
    };
    for(const id of ['drift','flight'])$(id).onclick=()=>set(id);
    set(cfg.mode);$('go').onclick=start;
  }
  function pause(){
    if(phase!=='play')return;
    phase='pause';stop();
    popup('Flight paused','<h2>Hold that beat.</h2><p>The music will pick up where you left off.</p><div class="actions"><button class="primary" id="resume">Resume</button><button id="restart">Restart</button><button id="home">Home</button></div>',resume);
    $('resume').onclick=resume;$('restart').onclick=start;$('home').onclick=home;
  }
  function resume(){
    if(phase!=='pause')return;
    close();ac.resume();begin();
  }
  function finish(){
    stop();phase='end';
    const {counts:[perfect,bright,miss],notes,longest,score}=run.state,got=perfect+bright,done=got*2>=notes.length;
    popup(done?'Delivered · North Sound':'Flight report', (done?'<div id="note"></div>':'<h2>One more crossing?</h2><p>Catch '+Math.ceil(notes.length/2)+' lights to deliver your letter. Try Drift in the guide for a steadier pulse.</p>')+
      '<div class="stats"><div><b>'+score+'</b><small>Points</small></div><div><b>'+got+' / '+notes.length+'</b><small>Caught</small></div><div><b>'+perfect+'</b><small>Perfect</small></div><div><b>'+longest+'</b><small>Streak</small></div></div><div class="actions"><button class="primary" id="again">Fly again</button><button id="compose">Write a letter</button><button id="home">Home</button></div>',home);
    if(done){
      $('note').textContent='“'+cfg.message+'”';
      panel.querySelector('.kicker').insertAdjacentHTML('afterend','<div class="postmark" aria-hidden="true"><span>✧</span>Night Post</div>');
    }
    $('again').onclick=start;$('compose').onclick=()=>{home();write()};$('home').onclick=home;
  }
  function personalize(){
    // Ship a self-contained edition. Never place free text in markup or allow an end-script sequence.
    const script='<script id="src-letter">window.LETTER='+JSON.stringify(cfg).replaceAll('<','\\u003c')+';<\/script>';
    const html=page.replace(/<script id="src-letter">[\s\S]*?<\/script>/,()=>script);
    const blob=new Blob([html],{type:'text/html;charset=UTF-8'});
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Post-by-Dawn.html';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),12000);
  }
  function write(){
    popup('The writing desk','<h2>Send a little light.</h2><label for="msg">Letter revealed at dawn</label><textarea id="msg" rows="2" maxlength="90"></textarea><label>Choose a sky</label><div class="choose"><button id="amber">Apricot</button><button id="aurora">Sea glass</button></div><label>Tap stars to write your rhythm</label><div id="rhythm"></div><button id="preview">▷ Hear my pattern</button><small id="hint">Your pattern returns three times in Flight. The letter stays on this device unless you share the file.</small><div class="actions"><button id="save" class="primary">Fly my letter →</button><button id="keep">Keep edits</button></div><button id="edition">Download my playable edition ↓</button>',close);
    $('msg').value=cfg.message;
    const pattern=cfg.motif.split(''),row=$('rhythm');
    const choose=route=>{theme=route;for(const id of ['amber','aurora'])$(id).setAttribute('aria-pressed',id===theme)};
    for(const id of ['amber','aurora'])$(id).onclick=()=>choose(id);
    choose(cfg.way);
    const cancel=()=>{
      stop();$('preview').textContent='▷ Hear my pattern';for(const b of row.children)b.classList.remove('tick');
      if(previewMotif){for(const s of previewMotif)s.stop();previewMotif=null}
    };
    back=()=>{cancel();close()};panel.querySelector('.x').onclick=back;
    pattern.forEach((value,i)=>{
      const b=document.createElement('button');
      b.setAttribute('aria-label','Beat '+(i+1));row.append(b);
      function refresh(){b.setAttribute('aria-pressed',pattern[i]==='1');b.textContent=pattern[i]==='1'?'✦':'·'}
      refresh();b.onclick=()=>{cancel();pattern[i]=pattern[i]==='1'?'0':'1';refresh()};
    });
    $('preview').onclick=async()=>{
      if(previewAt>=0){cancel();return}
      cancel();const ticket=session;
      try{bank=await init()}catch(_){$('hint').textContent='Preview unavailable.';return}
      if(session!==ticket)return;
      previewAt=ac.currentTime+.08;src=play(0,previewAt,24,4);previewMotif=[];
      pattern.forEach((b,i)=>{if(b==='1')previewMotif.push(play(4,previewAt+i*.5+.018))});
      $('preview').textContent='■ Stop preview';
    };
    const store=()=>{
      cancel();
      if(!$('msg').value.trim()||!pattern.includes('1')){$('hint').textContent='Write a message and choose at least one star.';return false}
      Object.assign(cfg,{message:$('msg').value.trim(),way:theme,motif:pattern.join(''),mode:'flight'});
      $('start').firstChild.textContent='Start flight ';
      return true;
    };
    $('save').onclick=()=>{if(store())start()};
    $('keep').onclick=()=>{if(store())close()};
    $('edition').hidden=!window.TRACK;
    $('edition').onclick=()=>{if(store()){personalize();$('hint').textContent='Open the downloaded file to play this edition. Its message will be readable by anyone with the file.'}};
  }
  function tap(){
    if(phase!=='play')return;
    const time=ac.currentTime-stamp,event=run.hit(time);
    if(event){
      fx.push(event);
      if(event.tier<2)play(event.tier===0?2+Math.floor(event.beat/8)%4:1,ac.currentTime);
    }
  }
  $('sound').onclick=()=>{
    silent=!silent;
    if(mix)mix.gain.setTargetAtTime(silent?0:1,ac.currentTime,.01);
    $('sound').setAttribute('aria-pressed',!silent);$('sound').querySelector('span').textContent=silent?'Sound off':'Sound on';
    $('sound').blur();
  };
  $('help').onclick=guide;$('write').onclick=write;$('hold').onclick=pause;$('start').onclick=start;
  addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Escape'&&phase==='play'){e.preventDefault();pause();return}
    if(e.code==='Space'&&!panel.open&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(phase==='play')tap();else if(phase==='menu')start();
    }
  });
  addEventListener('pointerdown',e=>{if(e.button===0&&!e.target.closest('button,dialog'))tap()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  addEventListener('blur',()=>{if(phase==='play')pause()});
  if(location.hash==='#write')write();
  requestAnimationFrame(draw);
})();
