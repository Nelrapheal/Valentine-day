
(function(){
  const TOTAL = 12, INTERVAL = 10000;
  let current=0, autoPlay=true, musicPlaying=false, autoTimer=null;

  const slides=document.querySelectorAll('.slide'), dotsEl=document.getElementById('dots'),
        counter=document.getElementById('slide-counter'), progressFill=document.getElementById('progress-fill'),
        prevBtn=document.getElementById('prev-btn'), nextBtn=document.getElementById('next-btn'),
        mobPrev=document.getElementById('mob-prev'), mobNext=document.getElementById('mob-next'),
        autoToggle=document.getElementById('auto-toggle'), musicBtn=document.getElementById('music-btn'),
        musicLabel=document.getElementById('music-label'), visualizer=document.getElementById('visualizer'),
        shareBtn=document.getElementById('share-btn'), toast=document.getElementById('toast');

  // dots
  for(let i=0;i<TOTAL;i++){
    const d=document.createElement('button'); d.className='dot'+(i===0?' active':'');
    d.setAttribute('aria-label','Slide '+(i+1)); d.addEventListener('click',()=>goTo(i)); dotsEl.appendChild(d);
  }

  // navigate
  function goTo(idx){
    if(idx===current)return;
    slides[current].classList.remove('active'); slides[current].classList.add('out');
    const p=current; setTimeout(()=>slides[p].classList.remove('out'),400);
    current=((idx%TOTAL)+TOTAL)%TOTAL;
    slides[current].classList.add('active');
    const s=slides[current]; s.style.animation='none'; void s.offsetWidth; s.style.animation='';
    dotsEl.querySelectorAll('.dot').forEach((d,i)=>d.classList.toggle('active',i===current));
    counter.textContent=(current+1)+' / '+TOTAL;
    resetProgress();
  }
  function next(){goTo(current+1)} function prev(){goTo(current-1)}

  function softPause(){clearInterval(autoTimer);clearProgress();if(autoPlay)setTimeout(startAuto,1800);}
  prevBtn.addEventListener('click',()=>{prev();softPause()});
  nextBtn.addEventListener('click',()=>{next();softPause()});
  mobPrev.addEventListener('click',()=>{prev();softPause()});
  mobNext.addEventListener('click',()=>{next();softPause()});
  document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){prev();softPause()}if(e.key==='ArrowRight'){next();softPause()}});

  let tx=null;
  document.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
  document.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50){dx<0?next():prev();softPause()}tx=null},{passive:true});

  // progress
  function resetProgress(){if(!autoPlay)return;progressFill.style.transition='none';progressFill.style.width='0%';void progressFill.offsetWidth;progressFill.style.transition='width '+INTERVAL+'ms linear';progressFill.style.width='100%'}
  function clearProgress(){progressFill.style.transition='none';progressFill.style.width='0%'}

  // auto-play
  function startAuto(){if(!autoPlay)return;clearInterval(autoTimer);autoTimer=setInterval(next,INTERVAL);resetProgress()}
  autoToggle.addEventListener('click',()=>{autoPlay=!autoPlay;autoToggle.classList.toggle('on',autoPlay);autoToggle.setAttribute('aria-checked',autoPlay);if(autoPlay)startAuto();else{clearInterval(autoTimer);clearProgress()}});
  startAuto();

  // ─── MUSIC — hidden audio only, no visible player ─────────────────
  const ytIframe = document.createElement('iframe');
  ytIframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;border:none;opacity:0;pointer-events:none;';
  ytIframe.allow = 'autoplay; encrypted-media';
  document.body.appendChild(ytIframe);

  function startMusic() {
    ytIframe.src = 'https://www.youtube.com/embed/hvqc8lPmCfU?autoplay=1&loop=1&playlist=hvqc8lPmCfU&rel=0&controls=0';
    musicPlaying = true;
    musicBtn.classList.add('playing');
    musicLabel.textContent = 'Playing';
    document.getElementById('music-icon').style.color = 'white';
    visualizer.classList.add('visible');
  }

  function stopMusic() {
    ytIframe.src = '';
    musicPlaying = false;
    musicBtn.classList.remove('playing');
    musicLabel.textContent = 'Music';
    document.getElementById('music-icon').style.color = 'var(--primary)';
    visualizer.classList.remove('visible');
  }

  musicBtn.addEventListener('click', () => {
    musicPlaying ? stopMusic() : startMusic();
  });

  // share
  const SHARE_SVG=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;
  shareBtn.addEventListener('click',async()=>{
    if(navigator.share){try{await navigator.share({title:"Happy Valentine's Day! 💕",text:"Sending love — with love from Nelson 🌹",url:window.location.href});return}catch(e){}}
    try{
      await navigator.clipboard.writeText(window.location.href);
      shareBtn.classList.add('copied');
      shareBtn.innerHTML=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
      showToast('💕 Link copied!');
      setTimeout(()=>{shareBtn.classList.remove('copied');shareBtn.innerHTML=SHARE_SVG+' Share'},2200);
    }catch(e){showToast('Copy this URL to share 🌹')}
  });

  function showToast(msg){toast.textContent=msg;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2500)}

  // floating hearts
  const canvas=document.getElementById('hearts-canvas');
  const hc=['♥','♡','💕','💗','💖','❤','🌹'],hcol=['rgba(242,13,89,','rgba(255,107,157,','rgba(255,182,193,'];
  function spawnHeart(){
    const el=document.createElement('div'); el.className='fheart';
    el.textContent=hc[Math.floor(Math.random()*hc.length)];
    const op=(0.15+Math.random()*.35).toFixed(2);
    el.style.left=(Math.random()*98)+'%';
    el.style.fontSize=(0.9+Math.random()*2.2)+'rem';
    el.style.color=hcol[Math.floor(Math.random()*hcol.length)]+op+')';
    const dur=12+Math.random()*14, delay=Math.random()*-dur;
    el.style.animationDuration=dur+'s'; el.style.animationDelay=delay+'s';
    canvas.appendChild(el);
    setTimeout(()=>el.remove(),(dur+Math.abs(delay))*1000+2000);
  }
  for(let i=0;i<24;i++)spawnHeart();
  setInterval(spawnHeart,2600);

  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInterval(autoTimer);else if(autoPlay)startAuto()});
})();