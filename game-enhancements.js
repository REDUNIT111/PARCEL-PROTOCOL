/* Parcel Protocol: Rush Hour — input, accessibility and lifecycle enhancements.
   Loaded after the core game script; does not replace its game logic or SDK calls. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const canvas=$('game'),left=$('left'),right=$('right'),boost=$('boost'),pause=$('pause');
  if(!canvas||!left||!right||!boost||!pause)return;

  // Keep the game from scrolling or opening the browser context menu during play.
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});

  // Swipe left/right anywhere on the playfield. The existing lane buttons remain available.
  let startX=0,startY=0,startAt=0,pointerId=null;
  const SWIPE_MIN=26,SWIPE_MAX_MS=650;
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    startX=e.clientX;startY=e.clientY;startAt=performance.now();pointerId=e.pointerId;
    try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  },{passive:true});
  canvas.addEventListener('pointerup',e=>{
    if(pointerId!==e.pointerId)return;
    const dx=e.clientX-startX,dy=e.clientY-startY,elapsed=performance.now()-startAt;
    pointerId=null;
    if(elapsed<=SWIPE_MAX_MS&&Math.abs(dx)>=SWIPE_MIN&&Math.abs(dx)>Math.abs(dy)*1.2){
      (dx<0?left:right).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:e.pointerId,pointerType:e.pointerType}));
    }
  },{passive:true});
  canvas.addEventListener('pointercancel',()=>{pointerId=null},{passive:true});

  // Give touch controls light haptic feedback where supported.
  [left,right,boost].forEach(button=>button.addEventListener('pointerdown',()=>{
    try{if(navigator.vibrate)navigator.vibrate(10)}catch(_){}
  },{passive:true}));

  // Avoid repeated lane changes when a key is held down.
  window.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight',' ','a','A','d','D'].includes(e.key)&&e.repeat)e.stopImmediatePropagation();
  },true);

  // Pause when the player switches tabs or minimizes the browser. They can resume manually.
  let pausedForVisibility=false;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(pause&&$('overlay').style.display==='none'){
        pausedForVisibility=true;
        pause.click();
      }
    }else if(pausedForVisibility){
      pausedForVisibility=false;
      const playButton=$('play');
      if(playButton&&$('overlay').style.display!=='none')playButton.focus({preventScroll:true});
    }
  });

  // Keep accessible labels in sync with the visual controls.
  const sound=$('sound');
  if(sound){
    sound.setAttribute('aria-pressed','true');
    sound.addEventListener('click',()=>{
      const enabled=sound.textContent.trim()!=='×';
      sound.setAttribute('aria-pressed',String(enabled));
      sound.setAttribute('aria-label',enabled?'Mute sound':'Enable sound');
    });
  }
  pause.setAttribute('aria-label','Pause game');
  pause.addEventListener('click',()=>{
    const isPaused=$('overlay').style.display!=='none';
    pause.setAttribute('aria-label',isPaused?'Resume game':'Pause game');
  });

  // Small feedback animations for score and hull changes.
  const score=$('score'),hull=$('hull');
  function pulse(node,cls){
    if(!node)return;
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
  }
  if(score&&window.MutationObserver){
    let lastScorePulse=0;
    new MutationObserver(()=>{
      const now=performance.now();
      if(now-lastScorePulse>850){lastScorePulse=now;pulse(score,'score-pop')}
    }).observe(score,{childList:true,characterData:true,subtree:true});
  }
  if(hull&&window.MutationObserver){
    let previous=hull.textContent;
    new MutationObserver(()=>{
      if(hull.textContent!==previous){previous=hull.textContent;pulse(hull,'hull-hit')}
    }).observe(hull,{childList:true,characterData:true,subtree:true});
  }

  // Recompute the backing canvas resolution after orientation and viewport changes.
  // The core resize handler owns the canvas dimensions; this observer nudges it safely.
  let resizeQueued=false;
  const requestResize=()=>{
    if(resizeQueued)return;resizeQueued=true;
    requestAnimationFrame(()=>{
      resizeQueued=false;
      window.dispatchEvent(new Event('resize'));
    });
  };
  if(window.ResizeObserver){
    const observer=new ResizeObserver(requestResize);
    const wrap=$('gameWrap');if(wrap)observer.observe(wrap);
  }
  window.addEventListener('orientationchange',requestResize,{passive:true});
})();
