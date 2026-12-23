(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const leaderboardDialog = document.querySelector('#leaderboard-dialog');
  const scoreForm = document.querySelector('#score-form');
  const scoreList = document.querySelector('#score-list');
  const leaderboardStatus = document.querySelector('#leaderboard-status');
  const playerName = document.querySelector('#player-name');
  const pauseButton = document.querySelector('#pause');
  ctx.imageSmoothingEnabled = false;
  let W = 768;
  const H = 720, GROUND = 520;
  const sheet = new Image(); sheet.src = 'web/assets/chicken-huntin-sprites.png?v=23';
  const cellW = 1536 / 5, cellH = 1024 / 4;
  const characterSheet = new Image(); characterSheet.src = 'web/assets/juggalo-character-sprites.png';
  const kingSheet = new Image(); kingSheet.src = 'web/assets/juggalo-king-sprites-v3.png';
  const dreadlockSheet = new Image(); dreadlockSheet.src = 'web/assets/juggalo-dreadlock-sprites.png?v=23';
  const characterSheets = [characterSheet,kingSheet,dreadlockSheet];
  const characterCell = 256;
  const roundBackgroundSources = [
    'web/assets/round-background-01.webp?v=33',
    'web/assets/round-background-02.webp?v=33',
    'web/assets/round-background-03.webp?v=33',
    'web/assets/round-background-04.webp?v=33',
    'web/assets/round-background-05.webp?v=33',
    'web/assets/round-background-06.webp?v=33',
    'web/assets/round-background-07.webp?v=33',
    'web/assets/round-background-08.webp?v=33',
    'web/assets/round-background-09.webp?v=33',
    'web/assets/round-background-10.webp?v=33',
    'web/assets/round-background-11.webp?v=33',
    'web/assets/round-background-12.webp?v=33',
    'web/assets/round-background-13.webp?v=33',
    'web/assets/round-background-14.webp?v=33',
    'web/assets/round-background-15.webp?v=33',
    'web/assets/round-background-16.webp?v=33',
    'web/assets/round-background-17.webp?v=33',
    'web/assets/round-background-18.webp?v=33',
    'web/assets/round-background-19.webp?v=33',
    'web/assets/round-background-20.webp?v=33'
  ];
  function loadRoundBackground(index) {
    const image = new Image();
    image.src = roundBackgroundSources[index];
    return image;
  }
  let activeBackgroundIndex = 0;
  let activeBackground = loadRoundBackground(activeBackgroundIndex);
  let nextBackground = {index:1,image:loadRoundBackground(1)};
  const animatedBackgroundSources = new Map([
    [0,'web/assets/round-background-01-animated.mp4?v=32'],
    [1,'web/assets/round-background-02-animated.mp4?v=30'],
    [2,'web/assets/round-background-03-animated.mp4?v=32'],
    [3,'web/assets/round-background-04-animated.mp4?v=28'],
    [4,'web/assets/round-background-05-animated.mp4?v=31'],
    [5,'web/assets/round-background-06-animated.mp4?v=29'],
    [6,'web/assets/round-background-07-animated.mp4?v=31'],
    [7,'web/assets/round-background-08-animated.mp4?v=32'],
    [8,'web/assets/round-background-09-animated.mp4?v=31'],
    [9,'web/assets/round-background-10-animated.mp4?v=29'],
    [10,'web/assets/round-background-11-animated.mp4?v=30'],
    [11,'web/assets/round-background-12-animated.mp4?v=32'],
    [12,'web/assets/round-background-13-animated.mp4?v=30'],
    [13,'web/assets/round-background-14-animated.mp4?v=31'],
    [14,'web/assets/round-background-15-animated.mp4?v=29'],
    [15,'web/assets/round-background-16-animated.mp4?v=30'],
    [16,'web/assets/round-background-17-animated.mp4?v=32'],
    [17,'web/assets/round-background-18-animated.mp4?v=32'],
    [18,'web/assets/round-background-19-animated.mp4?v=32'],
    [19,'web/assets/round-background-20-animated.mp4?v=28']
  ]);
  const animatedBackgrounds = new Map();
  let activeBackgroundVideo = null;

  function loadAnimatedBackground(index,source){
    const video=document.createElement('video');
    video.src=source;video.muted=true;video.loop=true;video.playsInline=true;video.preload='auto';
    video.setAttribute('muted','');video.setAttribute('playsinline','');video.load();
    animatedBackgrounds.set(index,video);
    return video;
  }
  animatedBackgroundSources.forEach((source,index)=>loadAnimatedBackground(index,source));

  function syncAnimatedBackground(){
    for(const [index,video] of animatedBackgrounds){
      if(index===activeBackgroundIndex){activeBackgroundVideo=video;if(!paused)video.play().catch(()=>{});}
      else video.pause();
    }
    if(!animatedBackgrounds.has(activeBackgroundIndex))activeBackgroundVideo=null;
  }

  function activateRoundBackground(roundNumber) {
    const index = Math.min(roundNumber,roundBackgroundSources.length)-1;
    if(index!==activeBackgroundIndex){
      activeBackground=nextBackground?.index===index?nextBackground.image:loadRoundBackground(index);
      activeBackgroundIndex=index;
    }
    const nextIndex=Math.min(index+1,roundBackgroundSources.length-1);
    nextBackground=nextIndex===index?null:{index:nextIndex,image:loadRoundBackground(nextIndex)};
    syncAnimatedBackground();
  }
  const bonusSheet = new Image(); bonusSheet.src = 'web/assets/bonus-bottle-sprites.png?v=13';
  const ringGirlSheet = new Image(); ringGirlSheet.src = 'web/assets/ring-card-girl-sprites.png?v=16';
  const ringManSheet = new Image(); ringManSheet.src = 'web/assets/ring-card-man-sprites.png?v=37';
  const spectatorSheet = new Image(); spectatorSheet.src = 'web/assets/female-juggalo-reaction-sprites.png?v=17';
  const pigSheet = new Image(); pigSheet.src = 'web/assets/pig-police-powerup.png?v=18';
  const audio = {
    shot: new Audio('web/assets/shotgun.mp3'), empty: new Audio('web/assets/empty.wav'),
    hit: new Audio('web/assets/hit.mp3'),
    chickens: [new Audio('web/assets/chicken-cluck.mp3'),new Audio('web/assets/chicken-call-1.mp3'),new Audio('web/assets/chicken-call-2.mp3')],
    music: new Audio('web/assets/chicken-huntin-instrumental.mp3')
  };
  audio.music.loop = true; audio.music.volume = .2; audio.chickens.forEach(a=>a.volume=.45); audio.hit.volume = .12;
  let soundOn = true, paused = false, resumeMusicAfterPause = false, state = 'title', birds = [], round = 1, birdNo = 0;
  let score = 0, highScore = +(localStorage.getItem('chickenHuntinHigh') || 0);
  let hits = 0, shots = 3, maxShots = 3, escaped = 0, message = '', messageUntil = 0;
  let waveKills = 0, waveSize = 1, advanceAt = 0;
  let pendingGameOver = false, leaderboardSubmitted = false;
  let now = 0, last = performance.now(), cross = {x:W/2,y:H/2}, flash = 0, shake = 0;
  let hatchet = null, damageFlash = 0;
  let bonusBottle = null, bottleSpawnAt = 0, bonusWave = 0, eligibleWaveNo = 0;
  let skyline = makeSkyline();
  let character = {mode:'title', frame:16, x:118, y:526, t:0, visible:true, variant:0};
  let secondaryCharacter = null;
  let ringGirl = null;
  let ringMan = null;
  let spectator = null;
  let pig = null, pigBonusBullets = 0, pigRandomAt = 0;
  let pigRandomUsed = false, pigSecretUsed = false, pigSecretPending = false, pigAwarded = false, pigPatternIndex = 0;
  syncAnimatedBackground();
  const pigPattern = [0,1,1,0];
  const backgroundEffects = ['carnival','moon','lightning','aurora','eclipse','moon','embers','lightning','aurora','meteors','lightning','dust','aurora','neon','tornado','gears','alien','lightning','vortex','rift'];
  const backgroundPalettes = [
    ['#54f33f','#2ce8ff','#f7df59'],['#a453ff','#21d8ff','#f33f8f'],['#ff9a38','#ff3d4f','#ffe56b'],
    ['#35fff2','#8f45ff','#ff48ca'],['#8eff58','#24cfff','#f7ed83']
  ];
  const backgroundMotes = Array.from({length:48},(_,i)=>({
    x:((i*47)%97)/97,y:((i*71)%89)/89,phase:i*1.37,size:1+(i%3),speed:.55+(i%7)*.11
  }));
  const randomCharacterVariant=()=>Math.floor(Math.random()*characterSheets.length);
  const differentCharacterVariant=excluded=>{
    const offset=1+Math.floor(Math.random()*(characterSheets.length-1));
    return (excluded+offset)%characterSheets.length;
  };

  function resizePlayableArea(){
    const landscape=window.matchMedia('(orientation: landscape)').matches;
    const rect=canvas.getBoundingClientRect();
    const nextWidth=landscape&&rect.width&&rect.height?Math.max(768,Math.round(H*rect.width/rect.height)):768;
    if(nextWidth===W&&canvas.width===W&&canvas.height===H)return;
    const previousWidth=W;
    W=nextWidth;canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
    const ratio=W/previousWidth;
    cross.x=Math.max(0,Math.min(W,cross.x*ratio));
    for(const bird of birds)bird.x=Math.max(50,Math.min(W-50,bird.x*ratio));
    if(bonusBottle)bonusBottle.x=Math.max(-100,Math.min(W+100,bonusBottle.x*ratio));
    if(character.visible)character.x=Math.max(100,Math.min(W-100,character.x*ratio));
    if(secondaryCharacter?.visible)secondaryCharacter.x=Math.max(100,Math.min(W-100,secondaryCharacter.x*ratio));
    if(ringGirl)ringGirl.x=-150+(W+300)*Math.min(1,ringGirl.t/4.2);
    if(ringMan)ringMan.x=W+150-(W+300)*Math.min(1,ringMan.t/3.9);
    if(spectator)spectator.x=135;
    skyline=makeSkyline();
  }
  resizePlayableArea();
  window.addEventListener('resize',resizePlayableArea,{passive:true});
  window.addEventListener('orientationchange',()=>setTimeout(resizePlayableArea,100),{passive:true});

  function makeSkyline(){return Array.from({length:Math.ceil(W/28)+1},(_,i)=>({x:i*28,h:35+(i*37)%82,w:20+(i%3)*5}));}
  function play(a, rate=1){if(!soundOn)return;a.pause();a.currentTime=0;a.playbackRate=rate;a.play().catch(()=>{});}
  function playChicken(){const sounds=audio.chickens;play(sounds[Math.floor(Math.random()*sounds.length)],.88+Math.random()*.24);}
  function startAudio(){if(soundOn && audio.music.paused) audio.music.play().catch(()=>{});}
  function startGame(){paused=false;resumeMusicAfterPause=false;pauseButton.textContent='PAUSE';pauseButton.setAttribute('aria-pressed','false');pauseButton.setAttribute('aria-label','Pause game');startAudio();score=0;round=1;hits=0;escaped=0;pendingGameOver=false;leaderboardSubmitted=false;bonusBottle=null;bottleSpawnAt=0;bonusWave=0;eligibleWaveNo=0;secondaryCharacter=null;ringGirl=null;ringMan=null;spectator=null;pig=null;pigBonusBullets=0;pigRandomAt=now+18000+Math.random()*37000;pigRandomUsed=false;pigSecretUsed=false;pigSecretPending=false;pigAwarded=false;pigPatternIndex=0;closeLeaderboard();startRound();}
  function startRound(){activateRoundBackground(round);birdNo=0;state='characterintro';message='';messageUntil=now+4200;birds=[];bonusBottle=null;bottleSpawnAt=0;eligibleWaveNo=0;bonusWave=round>=5?1+Math.floor(Math.random()*3):0;advanceAt=0;pigPatternIndex=0;character.visible=false;secondaryCharacter=null;ringGirl={x:-150,t:0,frame:0};ringMan={x:W+150,t:0,frame:0};spectator={x:135,y:608,t:0,frame:0,mode:'idle',until:0};}
  function makeBird(index){const a=-Math.PI+Math.random()*Math.PI*.72;const speed=145+(round-1)*25+Math.random()*28;return{x:70+Math.random()*(W-140),y:GROUND-20-index*18,vx:Math.cos(a)*speed,vy:-Math.abs(Math.sin(a)*speed)-70,row:(birdNo+index+round)%3,frame:0,alive:true,fall:false,flee:false,t:index*.12,escapedSent:false,retrievalShown:false,retrieverVariant:randomCharacterVariant(),life:Math.max(3.8,7.2-(round-1)*.35)};}
  function spawnWave(){if(birdNo>=10){finishRound();return;}waveSize=Math.min(round<3?1:round<5?2:3,10-birdNo);waveKills=0;maxShots=3+pigBonusBullets;shots=maxShots;state='playing';message='';advanceAt=0;birds=[];bonusBottle=null;ringGirl=null;ringMan=null;character.visible=false;if(secondaryCharacter)secondaryCharacter.visible=false;if(waveSize>=3)eligibleWaveNo++;bottleSpawnAt=waveSize>=3&&eligibleWaveNo===bonusWave?now+700+Math.random()*2400:0;for(let i=0;i<waveSize;i++){birds.push(makeBird(i));birdNo++;}playChicken();}
  function finishRound(){if(pig){advanceAt=now+Math.max(100,(pig.duration-pig.t)*1000+80);return;}birds=[];bonusBottle=null;bottleSpawnAt=0;if(escaped>=10){endGame();return;}const bonus=round*500+hits*100;score+=bonus;round++;state='roundover';message=`ROUND COMPLETE! +${bonus}`;messageUntil=Number.POSITIVE_INFINITY;reactSpectator('celebrate',1600);const variant=randomCharacterVariant();character={mode:'laugh',frame:12,x:W/2-(Math.random()<.6?95:0),y:505,t:0,visible:true,until:0,variant};secondaryCharacter=character.x<W/2?{mode:'laugh',frame:12,x:W/2+95,y:505,t:.35,visible:true,until:0,variant:differentCharacterVariant(variant)}:null;saveHigh();}
  function endGame(){const finalScore=score;birds=[];bonusBottle=null;bottleSpawnAt=0;pig=null;pendingGameOver=false;state='gameover';message=`10 CHICKENS ESCAPED\nFINAL SCORE ${finalScore}`;reactSpectator('sad',Number.POSITIVE_INFINITY);const variant=randomCharacterVariant();character={mode:'laugh',frame:12,x:W/2-90,y:500,t:0,visible:true,until:0,variant};secondaryCharacter={mode:'laugh',frame:12,x:W/2+90,y:500,t:.4,visible:true,until:0,variant:differentCharacterVariant(variant)};saveHigh();setTimeout(()=>checkLeaderboardQualification(finalScore),500);}
  function saveHigh(){if(score>highScore){highScore=score;localStorage.setItem('chickenHuntinHigh',highScore)}}
  function activeBirds(){return birds.filter(b=>b.alive&&!b.flee);}
  function scheduleAdvance(delay=1200){if(activeBirds().length===0)advanceAt=Math.max(advanceAt,now+delay);}
  function hitBird(bird){if(!bird||!bird.alive)return;bird.alive=false;bird.fall=true;bird.frame=4;waveKills++;const award=500+shots*125+round*150;score+=award;hits++;reactSpectator('celebrate',1100);play(audio.hit);saveHigh();}
  function showRetrieval(bird){if(bird.retrievalShown)return;bird.retrievalShown=true;const x=Math.max(125,Math.min(W-125,bird.x));const actor={mode:'present',frame:18,x,y:560,t:0,visible:true,until:now+1450,variant:bird.retrieverVariant};if(character.visible&&character.mode==='present'){actor.variant=differentCharacterVariant(character.variant);secondaryCharacter=actor;}else character=actor;scheduleAdvance(1550);}
  function escapeBird(bird){if(!bird||bird.escapedSent)return;bird.escapedSent=true;bird.alive=false;bird.flee=true;bird.vy=-340;bird.vx*=.25;escaped++;character={mode:'laugh',frame:12,x:W/2,y:510,t:0,visible:true,until:now+900,variant:randomCharacterVariant()};if(escaped>=10){pendingGameOver=true;state='ending';advanceAt=now+1100;for(const other of activeBirds()){other.escapedSent=true;other.alive=false;other.flee=true;other.vy=-340;other.vx*=.25;}}else scheduleAdvance(1100);}
  function throwHatchet(actor){hatchet={x:actor.x,y:actor.y-45,fromX:actor.x,fromY:actor.y-45,toX:W/2,toY:H/2,t:0,rotation:0};actor.mode='laugh';actor.frame=12;actor.t=0;actor.until=now+900;message='BAD MOVE!';messageUntil=now+700;}
  function spawnPig(source){if(pigAwarded)return false;if(pig){if(source==='secret'){pigSecretPending=true;pigSecretUsed=true;}return false;}if(source==='secret')pigSecretUsed=true;else pigRandomUsed=true;pig={source,side:Math.random()<.5?-1:1,t:0,duration:source==='secret'?2:2.5,x:W*.9,y:585,size:170,visibility:0};return true;}
  function recordPigPattern(variant){if(pigSecretUsed||pigAwarded)return;const value=Number(variant||0);if(value===pigPattern[pigPatternIndex])pigPatternIndex++;else pigPatternIndex=value===pigPattern[0]?1:0;if(pigPatternIndex===pigPattern.length){pigPatternIndex=0;spawnPig('secret');}}
  function pigCanBeHit(){return pig&&pig.visibility>.28&&Math.abs(cross.x-pig.x)<58&&Math.abs(cross.y-(pig.y-pig.size*.5))<82;}
  function hitPig(){if(!pig||pigAwarded)return;pigAwarded=true;pigSecretPending=false;pig=null;pigBonusBullets=2;shots+=2;maxShots=Math.max(maxShots,3+pigBonusBullets,shots);score+=25000;message='PIG POWER! +25000\n+2 SHOTS EVERY WAVE';messageUntil=now+1700;reactSpectator('celebrate',1500);flash=.2;shake=.22;play(audio.hit,.72);saveHigh();}
  function spawnBonusBottle(){const fromLeft=Math.random()<.5;bonusBottle={x:fromLeft?-90:W+90,y:180,vx:(fromLeft?1:-1)*(230+round*8+Math.random()*45),baseY:150+Math.random()*230,phase:Math.random()*Math.PI*2,t:0,frame:0,exploding:false};bottleSpawnAt=0;}
  function hitBonusBottle(){if(!bonusBottle||bonusBottle.exploding)return;bonusBottle.exploding=true;bonusBottle.t=0;bonusBottle.frame=7;bonusBottle.vx=0;shots+=3;maxShots=Math.max(maxShots,shots);score+=5000;message='FAYGO BONUS! +5000\n+3 BULLETS';messageUntil=now+1200;reactSpectator('celebrate',1100);flash=.16;shake=.18;play(audio.hit,.78);saveHigh();}
  function trigger(){if(paused)return;startAudio();if(state==='title'||state==='gameover'){startGame();return;}if(state==='roundover'){hits=0;startRound();return;}if(state!=='playing')return;if(shots<=0){play(audio.empty);return;}shots--;flash=.08;shake=.11;play(audio.shot);if(pigCanBeHit()){hitPig();return;}if(bonusBottle&&!bonusBottle.exploding&&Math.hypot(cross.x-bonusBottle.x,cross.y-bonusBottle.y)<65){hitBonusBottle();return;}const actors=[character,secondaryCharacter].filter(a=>a?.visible);let hitActor=null,actorDistance=82;for(const actor of actors){const d=Math.hypot(cross.x-actor.x,cross.y-(actor.y-20));if(d<actorDistance){actorDistance=d;hitActor=actor;}}if(hitActor){recordPigPattern(hitActor.variant);throwHatchet(hitActor);if(shots===0){for(const b of activeBirds())escapeBird(b);}return;}let target=null,best=72;for(const b of activeBirds()){const d=Math.hypot(cross.x-b.x,cross.y-b.y);if(d<best){best=d;target=b;}}if(target)hitBird(target);else{reactSpectator('sad',1250);character={mode:'laugh',frame:12,x:W/2,y:510,t:0,visible:true,until:now+700,variant:randomCharacterVariant()};if(shots===0){for(const b of activeBirds())escapeBird(b);}}}
  function pointer(e){const r=canvas.getBoundingClientRect();cross.x=(e.clientX-r.left)*W/r.width;cross.y=(e.clientY-r.top)*H/r.height;}
  canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerdown',e=>{e.preventDefault();pointer(e);trigger();});
  function togglePause(){
    if(state==='title'||state==='gameover')return;
    paused=!paused;
    pauseButton.textContent=paused?'RESUME':'PAUSE';
    pauseButton.setAttribute('aria-pressed',String(paused));
    pauseButton.setAttribute('aria-label',paused?'Resume game':'Pause game');
    if(paused){resumeMusicAfterPause=soundOn&&!audio.music.paused;audio.music.pause();activeBackgroundVideo?.pause();}
    else{if(resumeMusicAfterPause&&soundOn)audio.music.play().catch(()=>{});activeBackgroundVideo?.play().catch(()=>{});}
  }
  pauseButton.onclick=e=>{e.stopPropagation();togglePause();};
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();togglePause();return;}
    if(e.code==='Space'||e.code==='Enter'){e.preventDefault();trigger();}
  });
  document.querySelector('#sound').onclick=e=>{soundOn=!soundOn;e.target.textContent=soundOn?'SOUND ON':'SOUND OFF';audio.music.muted=!soundOn;if(soundOn)startAudio();};
  async function toggleFullscreen(){
    try{
      if(document.fullscreenElement){await document.exitFullscreen();return;}
      await document.documentElement.requestFullscreen({navigationUI:'hide'});
      if(screen.orientation?.lock)await screen.orientation.lock('landscape').catch(()=>{});
    }catch(_error){}
  }
  document.querySelector('#fullscreen').onclick=toggleFullscreen;
  async function loadLeaderboard(){const response=await fetch('/api/leaderboard',{headers:{accept:'application/json'},cache:'no-store'});if(!response.ok)throw new Error('online leaderboard unavailable');const data=await response.json();return Array.isArray(data.scores)?data.scores:[];}
  function renderLeaderboard(scores){scoreList.replaceChildren();scores.slice(0,50).forEach(entry=>{const li=document.createElement('li');const name=document.createElement('span');name.className='score-name';name.textContent=String(entry.name||'ANON').toUpperCase();const value=document.createElement('span');value.className='score-value';value.textContent=Number(entry.score||0).toLocaleString();li.append(name,value);scoreList.append(li);});leaderboardStatus.textContent=scores.length?'':'NO SCORES YET. CLAIM THE THRONE.';}
  async function openLeaderboard(){scoreForm.hidden=true;leaderboardStatus.textContent='LOADING SCORES...';if(!leaderboardDialog.open)leaderboardDialog.showModal();try{renderLeaderboard(await loadLeaderboard());}catch(_error){scoreList.replaceChildren();leaderboardStatus.textContent='ONLINE LEADERBOARD OFFLINE — CONNECT THE DB BINDING.';}}
  function closeLeaderboard(){if(leaderboardDialog?.open)leaderboardDialog.close();scoreForm.hidden=true;}
  async function checkLeaderboardQualification(finalScore){let scores;try{scores=await loadLeaderboard();}catch(_error){if(!leaderboardDialog.open)leaderboardDialog.showModal();scoreForm.hidden=true;scoreList.replaceChildren();leaderboardStatus.textContent='SCORE NOT SAVED — ONLINE LEADERBOARD IS OFFLINE.';return;}renderLeaderboard(scores);const qualifies=scores.length<50||finalScore>Number(scores.at(-1)?.score||0);if(!qualifies)return;if(!leaderboardDialog.open)leaderboardDialog.showModal();scoreForm.hidden=false;scoreForm.dataset.score=String(finalScore);leaderboardStatus.textContent='';setTimeout(()=>playerName.focus(),100);}
  async function submitLeaderboardScore(name,newScore){const response=await fetch('/api/leaderboard',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,score:newScore})});if(!response.ok)throw new Error('online leaderboard unavailable');const data=await response.json();return Array.isArray(data.scores)?data.scores:[];}
  document.querySelector('#leaderboard').onclick=e=>{e.stopPropagation();openLeaderboard();};
  document.querySelector('#close-leaderboard').onclick=closeLeaderboard;
  leaderboardDialog.addEventListener('click',e=>{if(e.target===leaderboardDialog)closeLeaderboard();});
  scoreForm.addEventListener('submit',async e=>{e.preventDefault();if(leaderboardSubmitted)return;const name=playerName.value.trim().replace(/\s+/g,' ').slice(0,16);if(!name)return;leaderboardSubmitted=true;const button=scoreForm.querySelector('button');button.disabled=true;button.textContent='SAVING...';try{const scores=await submitLeaderboardScore(name,Number(scoreForm.dataset.score||score));renderLeaderboard(scores);scoreForm.hidden=true;leaderboardStatus.textContent='SCORE SAVED TO THE PUBLIC TOP 50.';}catch(_error){leaderboardSubmitted=false;leaderboardStatus.textContent='SCORE NOT SAVED — ONLINE LEADERBOARD IS OFFLINE.';}button.disabled=false;button.textContent='SUBMIT';});

  function update(dt){now+=dt*1000;flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);damageFlash=Math.max(0,damageFlash-dt*1.4);updateCharacter(character,dt);if(secondaryCharacter)updateCharacter(secondaryCharacter,dt);updateRingGirl(dt);updateRingMan(dt);updateSpectator(dt);updatePig(dt);updateHatchet(dt);updateBonusBottle(dt);if(message&&now>messageUntil)message='';if(state==='characterintro'&&now>messageUntil){ringGirl=null;ringMan=null;character.visible=false;if(secondaryCharacter)secondaryCharacter.visible=false;spawnWave();}if(state==='playing'&&advanceAt&&now>advanceAt){character.visible=false;if(secondaryCharacter)secondaryCharacter.visible=false;spawnWave();}if(state==='ending'&&pendingGameOver&&now>advanceAt)endGame();
    for(const bird of birds){bird.t+=dt;
      if(bird.fall){bird.y+=310*dt;bird.x+=bird.vx*.15*dt;if(bird.y>GROUND+28&&!bird.retrievalShown){bird.hidden=true;showRetrieval(bird);}continue;}
      if(bird.flee){bird.y+=bird.vy*dt;bird.x+=bird.vx*dt;bird.vy-=50*dt;if(bird.y<-90)bird.hidden=true;continue;}
      bird.x+=bird.vx*dt;bird.y+=bird.vy*dt;bird.frame=Math.floor(bird.t*9)%3;
      if(bird.x<50){bird.x=50;bird.vx=Math.abs(bird.vx)} if(bird.x>W-50){bird.x=W-50;bird.vx=-Math.abs(bird.vx)}
      if(bird.y<95){bird.y=95;bird.vy=Math.abs(bird.vy)} if(bird.y>GROUND-75){bird.y=GROUND-75;bird.vy=-Math.abs(bird.vy)}
      if(bird.t>bird.life)escapeBird(bird);
    }
  }
  function updateRingGirl(dt){if(!ringGirl)return;ringGirl.t+=dt;const progress=Math.min(1,ringGirl.t/4.2);ringGirl.x=-150+(W+300)*progress;ringGirl.frame=Math.floor(ringGirl.t*8)%8;}
  function updateRingMan(dt){if(!ringMan)return;ringMan.t+=dt;const progress=Math.min(1,ringMan.t/3.9);ringMan.x=W+150-(W+300)*progress;ringMan.frame=Math.floor(ringMan.t*8)%8;}
  function reactSpectator(mode,duration){if(!spectator)return;spectator.mode=mode;spectator.t=0;spectator.until=now+duration;}
  function updateSpectator(dt){if(!spectator)return;spectator.t+=dt;if(spectator.mode!=='idle'&&now>=spectator.until){spectator.mode='idle';spectator.t=0;spectator.until=0;}if(spectator.mode==='celebrate')spectator.frame=2+(Math.floor(spectator.t*8)%4);else if(spectator.mode==='sad')spectator.frame=6+(Math.floor(spectator.t*2.5)%2);else spectator.frame=Math.floor(spectator.t*2)%2;}
  function updatePig(dt){if(!pigAwarded&&!pigRandomUsed&&!pig&&state==='playing'&&now>=pigRandomAt)spawnPig('random');if(!pig)return;pig.t+=dt;const progress=Math.min(1,pig.t/pig.duration);pig.visibility=Math.sin(Math.PI*progress);const eased=1-Math.pow(1-Math.min(1,pig.visibility*1.25),3);const visibleX=pig.side<0?W*.865:W*.955;const hiddenX=pig.side<0?W*.76:W+85;pig.x=hiddenX+(visibleX-hiddenX)*eased;if(progress>=1){pig=null;if(pigSecretPending&&!pigAwarded){pigSecretPending=false;spawnPig('secret');}}}
  function updateBonusBottle(dt){if(state==='playing'&&!bonusBottle&&bottleSpawnAt&&now>=bottleSpawnAt)spawnBonusBottle();if(!bonusBottle)return;if(bonusBottle.exploding){bonusBottle.t+=dt;if(bonusBottle.t>.68)bonusBottle=null;return;}bonusBottle.t+=dt;bonusBottle.x+=bonusBottle.vx*dt;bonusBottle.y=bonusBottle.baseY+Math.sin(bonusBottle.t*3.8+bonusBottle.phase)*72;bonusBottle.frame=Math.floor(bonusBottle.t*9)%7;if(bonusBottle.x<-130||bonusBottle.x>W+130)bonusBottle=null;}
  function updateHatchet(dt){if(!hatchet)return;hatchet.t+=dt*2.25;hatchet.rotation+=dt*16;const p=Math.min(1,hatchet.t);const eased=p*p;hatchet.x=hatchet.fromX+(hatchet.toX-hatchet.fromX)*eased;hatchet.y=hatchet.fromY+(hatchet.toY-hatchet.fromY)*eased;if(p>=1){hatchet=null;damageFlash=1;shake=.32;}}
  function updateCharacter(actor,dt){if(!actor?.visible)return;actor.t+=dt;
    if(actor.mode==='intro'){
      if(actor.t<2.9){actor.x=-80+(actor.t/2.9)*520;actor.frame=Math.floor(actor.t*8)%6;}
      else if(actor.t<3.55){actor.frame=6+Math.min(2,Math.floor((actor.t-2.9)*5));}
      else {actor.frame=9+Math.min(2,Math.floor((actor.t-3.55)*4));actor.x=440+(actor.t-3.55)*145;actor.y=510-Math.sin(Math.min(1,(actor.t-3.55)/1.1)*Math.PI)*150;}
    } else if(actor.mode==='laugh'){actor.frame=12+(Math.floor(actor.t*6)%6);}
    else if(actor.mode==='present'){actor.frame=18+Math.min(2,Math.floor(actor.t*4));actor.y=560-Math.min(1,actor.t*2.3)*60;}
    if(actor.until&&now>actor.until){actor.visible=false;actor.until=0;}
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function text(s,x,y,size,color='#fff',align='left'){ctx.font=`${size}px Pixel, monospace`;ctx.textAlign=align;ctx.textBaseline='top';ctx.fillStyle='#08030c';ctx.fillText(s,x+3,y+3);ctx.fillStyle=color;ctx.fillText(s,x,y);}
  function drawTwinkles(t,palette){
    for(let i=0;i<22;i++){
      const p=backgroundMotes[i],alpha=.12+.5*(.5+.5*Math.sin(t*(1.1+p.speed)+p.phase));
      ctx.globalAlpha=alpha;ctx.fillStyle=palette[i%palette.length];
      ctx.fillRect(Math.round(p.x*W),Math.round(28+p.y*330),p.size,p.size);
    }
  }
  function drawFireflies(t,palette){
    for(let i=18;i<48;i++){
      const p=backgroundMotes[i],x=p.x*W+Math.sin(t*p.speed+p.phase)*18;
      const y=385+p.y*175+Math.cos(t*(p.speed*.7)+p.phase)*9;
      ctx.globalAlpha=.12+.65*Math.pow(.5+.5*Math.sin(t*2.1+p.phase),4);ctx.fillStyle=palette[i%palette.length];
      ctx.fillRect(Math.round(x),Math.round(y),p.size+1,p.size+1);
    }
  }
  function drawRain(t,color,storm=false){
    ctx.strokeStyle=color;ctx.lineWidth=storm?2:1;
    for(let i=0;i<38;i++){
      const p=backgroundMotes[i],x=((p.x*W+t*(28+p.speed*22))%(W+90))-45;
      const y=((p.y*(GROUND+100)+t*(150+p.speed*95))%(GROUND+145))-35;
      ctx.globalAlpha=.12+(i%5)*.035;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(storm?15:9),y+(storm?38:27));ctx.stroke();
    }
  }
  function drawDust(t,palette){
    for(let i=0;i<42;i++){
      const p=backgroundMotes[i],x=((p.x*W+t*(7+p.speed*7))%(W+30))-15;
      const y=70+p.y*485+Math.sin(t*.45+p.phase)*18;
      ctx.globalAlpha=.08+.18*(.5+.5*Math.sin(t*p.speed+p.phase));ctx.fillStyle=palette[(i+2)%palette.length];
      ctx.beginPath();ctx.arc(x,y,p.size+1,0,Math.PI*2);ctx.fill();
    }
  }
  function drawEmbers(t,palette){
    for(let i=0;i<34;i++){
      const p=backgroundMotes[i],x=p.x*W+Math.sin(t*.8+p.phase)*24;
      const y=GROUND+55-((p.y*(GROUND+30)+t*(24+p.speed*20))%(GROUND+55));
      ctx.globalAlpha=.1+.45*(1-y/(GROUND+90));ctx.fillStyle=palette[(i+1)%palette.length];
      ctx.fillRect(Math.round(x),Math.round(y),p.size,p.size+2);
    }
  }
  function drawMist(t,palette){
    for(let i=0;i<5;i++){
      const x=((i*W*.27+t*(8+i*1.5))%(W+380))-190,y=315+i*48+Math.sin(t*.25+i)*15;
      ctx.globalAlpha=.035+i*.008;ctx.fillStyle=palette[i%palette.length];ctx.beginPath();ctx.ellipse(x,y,230-i*14,38+i*4,0,0,Math.PI*2);ctx.fill();
    }
  }
  function drawNeonWaves(t,palette){
    for(let band=0;band<3;band++){
      ctx.globalAlpha=.045+band*.012;ctx.strokeStyle=palette[band%palette.length];ctx.lineWidth=10-band*2;ctx.beginPath();
      for(let x=-30;x<=W+30;x+=35){const y=90+band*78+Math.sin(x*.012+t*.35+band*1.9)*30;if(x===-30)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
    }
  }
  function drawAurora(t,palette){
    const surge=Math.pow(.5+.5*Math.sin(t*.72),2);
    ctx.save();ctx.shadowBlur=28+surge*24;
    for(let band=0;band<6;band++){
      const baseY=28+band*52,phase=t*(.72+band*.055)+band*1.27;
      ctx.globalAlpha=.16+surge*.15+band*.012;ctx.strokeStyle=palette[band%palette.length];ctx.shadowColor=palette[band%palette.length];ctx.lineWidth=54-band*5;ctx.beginPath();
      for(let x=-90;x<=W+90;x+=24){
        const sweep=Math.sin(x*.0065-phase*.58)*62;
        const ripple=Math.sin(x*.018+phase*1.35)*28;
        const y=baseY+sweep+ripple+Math.sin(t*.95+band)*20;
        if(x===-90)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    const glow=ctx.createLinearGradient(0,0,0,410);glow.addColorStop(0,palette[0]);glow.addColorStop(.58,palette[1]);glow.addColorStop(1,'transparent');
    ctx.globalAlpha=.06+surge*.12;ctx.fillStyle=glow;ctx.fillRect(0,0,W,410);ctx.restore();
  }
  function backgroundHash(n){const value=Math.sin(n*127.1+activeBackgroundIndex*311.7)*43758.5453;return value-Math.floor(value);}
  function drawLightningStrike(t,palette){
    const interval=2.35+(activeBackgroundIndex%3)*.35,local=(t+activeBackgroundIndex*.83)%interval;
    const pulseA=local<.16?1-local/.16:0,pulseB=local>.22&&local<.36?1-(local-.22)/.14:0;
    const strength=Math.max(pulseA,pulseB*.65);
    if(strength<=0)return;
    const cycle=Math.floor((t+activeBackgroundIndex*.83)/interval);
    ctx.globalAlpha=.22+.48*strength;ctx.fillStyle=palette[1];ctx.fillRect(0,0,W,GROUND+90);
    let x=W*(.16+backgroundHash(cycle)*.57),y=-10;
    ctx.globalAlpha=.82+.18*strength;ctx.strokeStyle='#ffffff';ctx.lineWidth=4+strength*5;ctx.shadowColor=palette[1];ctx.shadowBlur=28+strength*22;ctx.beginPath();ctx.moveTo(x,y);
    const points=[];
    for(let i=1;i<=10;i++){x+=(backgroundHash(cycle*17+i)-.5)*70;y=i*44;points.push({x,y});ctx.lineTo(x,y);}ctx.stroke();
    for(let branch=2;branch<9;branch+=3){const start=points[branch],direction=backgroundHash(cycle+branch)>.5?1:-1;ctx.globalAlpha=.5*strength;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(start.x+direction*(35+backgroundHash(branch+cycle)*55),start.y+48);ctx.lineTo(start.x+direction*(55+backgroundHash(branch+cycle+8)*70),start.y+82);ctx.stroke();}
    ctx.shadowBlur=0;
  }
  function drawFerrisWheel(t,palette,cx,cy,r,direction=1){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.72*direction+activeBackgroundIndex*.17);ctx.globalAlpha=.96;ctx.strokeStyle=palette[0];ctx.lineWidth=2.5;ctx.shadowColor=palette[1];ctx.shadowBlur=12;
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<10;i++){const angle=i*Math.PI/5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);ctx.stroke();}
    for(let i=0;i<14;i++){const angle=i*Math.PI/7,x=Math.cos(angle)*r,y=Math.sin(angle)*r;ctx.fillStyle=palette[i%palette.length];ctx.globalAlpha=.72+.28*Math.sin(t*5+i)*Math.sin(t*5+i);ctx.fillRect(x-3,y-3,7,7);}
    ctx.globalAlpha=1;ctx.fillStyle='#f5c43b';ctx.fillRect(-4,-4,8,8);ctx.restore();
  }
  function drawFerrisWheels(t,palette){
    const y=438+Math.sin(activeBackgroundIndex*.8)*7;
    drawFerrisWheel(t,palette,W*.46,y,32,1);
    drawFerrisWheel(t,palette,W*.69,y+4,24,-1);
  }
  function drawTornado(t,palette){
    const top=135,bottom=458,cx=W*.28;
    ctx.shadowColor=palette[0];ctx.shadowBlur=18;
    for(let i=0;i<20;i++){
      const p=i/19,y=top+p*(bottom-top),radius=92*(1-p)+9,shift=Math.sin(t*4.2+i*.82)*radius*.48;
      ctx.globalAlpha=.22+.36*(1-p);ctx.strokeStyle=palette[i%palette.length];ctx.lineWidth=8-p*4;ctx.beginPath();ctx.ellipse(cx+shift,y,radius,8+p*4,t*1.35+i*.47,0,Math.PI*1.85);ctx.stroke();
    }
    ctx.shadowBlur=0;ctx.globalAlpha=.28;ctx.fillStyle=palette[0];ctx.beginPath();ctx.ellipse(cx+Math.sin(t*3)*22,bottom+5,68,16,0,0,Math.PI*2);ctx.fill();
  }
  function drawMeteorShower(t,palette){
    for(let i=0;i<7;i++){
      const p=(t*(.16+i*.009)+i*.143)%1,x=W*(1.12-p*1.38),y=30+i*42+p*245;
      ctx.globalAlpha=.35+.5*(1-p);ctx.strokeStyle=palette[i%palette.length];ctx.lineWidth=2+i%2;ctx.shadowColor=palette[i%palette.length];ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+75,y-48);ctx.stroke();
    }
    ctx.shadowBlur=0;
  }
  function drawEclipse(t,palette){
    const cx=W*.22,cy=130,r=57,pulse=.5+.5*Math.sin(t*1.35);
    ctx.globalAlpha=.16+pulse*.16;ctx.strokeStyle=palette[1];ctx.lineWidth=9+pulse*8;ctx.shadowColor=palette[1];ctx.shadowBlur=25;ctx.beginPath();ctx.arc(cx,cy,r+pulse*5,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
    for(let i=0;i<12;i++){const angle=i*Math.PI/6+t*.18,length=15+pulse*20;ctx.globalAlpha=.18;ctx.beginPath();ctx.moveTo(cx+Math.cos(angle)*(r+8),cy+Math.sin(angle)*(r+8));ctx.lineTo(cx+Math.cos(angle)*(r+8+length),cy+Math.sin(angle)*(r+8+length));ctx.stroke();}
  }
  function drawGear(t,palette,cx,cy,r,teeth,direction){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(t*.28*direction);ctx.globalAlpha=.22;ctx.strokeStyle=palette[0];ctx.lineWidth=3;ctx.shadowColor=palette[1];ctx.shadowBlur=8;ctx.beginPath();
    for(let i=0;i<teeth*2;i++){const angle=i*Math.PI/teeth,rr=i%2?r:r*.79,x=Math.cos(angle)*rr,y=Math.sin(angle)*rr;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.28,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  function drawGears(t,palette){drawGear(t,palette,W*.2,145,58,12,1);drawGear(t,palette,W*.48,90,39,10,-1);drawGear(t,palette,W*.66,235,48,11,1);}
  function drawAlienBeams(t,palette){
    const originX=W*.5,originY=410;
    for(let i=0;i<6;i++){
      const sway=Math.sin(t*.32+i*1.7)*45,topX=originX+(i-2.5)*W*.16+sway;
      const gradient=ctx.createLinearGradient(topX,40,originX,originY);gradient.addColorStop(0,'transparent');gradient.addColorStop(1,palette[i%palette.length]);
      ctx.globalAlpha=.035+.025*(.5+.5*Math.sin(t*.8+i));ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(topX-30,20);ctx.lineTo(topX+30,20);ctx.lineTo(originX+18,originY);ctx.lineTo(originX-18,originY);ctx.fill();
    }
  }
  function drawVortex(t,palette){
    const cx=W*.35,cy=195;
    ctx.globalAlpha=.18;ctx.strokeStyle=palette[1];ctx.lineWidth=14;ctx.shadowColor=palette[0];ctx.shadowBlur=22;ctx.beginPath();ctx.arc(cx,cy,78+Math.sin(t*1.2)*14,t*.7,t*.7+Math.PI*1.65);ctx.stroke();ctx.shadowBlur=0;
    for(let i=0;i<40;i++){
      const p=backgroundMotes[i],radius=18+p.x*205,angle=p.phase+p.y*8+t*(.16+p.speed*.08);
      const x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*radius*.42;
      ctx.globalAlpha=.08+.34*(1-radius/230);ctx.fillStyle=palette[i%palette.length];ctx.fillRect(x,y,p.size+1,p.size+1);
    }
  }
  function drawRift(t,palette){
    const cx=W*.57,cy=405,pulse=.5+.5*Math.sin(t*.8);
    for(let i=0;i<3;i++){
      ctx.globalAlpha=.11+pulse*.07;ctx.fillStyle=palette[i];ctx.beginPath();ctx.moveTo(cx-28,cy);ctx.lineTo(cx+(i-1)*W*.34+Math.sin(t*.38+i)*80,0);ctx.lineTo(cx+28,cy);ctx.fill();
    }
    ctx.globalAlpha=.35+pulse*.35;ctx.strokeStyle=palette[Math.floor(t*.7)%palette.length];ctx.lineWidth=6;ctx.shadowColor=palette[1];ctx.shadowBlur=24;ctx.beginPath();ctx.arc(cx,cy,22+pulse*18,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
  }
  function drawBackgroundAnimation(){
    const t=now/1000,effect=backgroundEffects[activeBackgroundIndex]||'fireflies';
    const palette=backgroundPalettes[activeBackgroundIndex%backgroundPalettes.length];
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,GROUND+90);ctx.clip();ctx.globalCompositeOperation='screen';drawTwinkles(t,palette);
    drawFerrisWheels(t,palette);
    if(effect==='carnival'){if(!activeBackgroundVideo)drawFireflies(t,palette);}
    else if(effect==='moon'){if(!activeBackgroundVideo){drawMist(t,palette);drawNeonWaves(t*.45,palette);}}
    else if(effect==='lightning'){if(!activeBackgroundVideo){drawRain(t,palette[1],true);drawLightningStrike(t,palette);}}
    else if(effect==='aurora'){if(!activeBackgroundVideo){drawAurora(t,palette);drawFireflies(t,palette);}}
    else if(effect==='eclipse'){if(!activeBackgroundVideo){drawEclipse(t,palette);drawEmbers(t,palette);}}
    else if(effect==='embers'){if(!activeBackgroundVideo)drawEmbers(t,palette);}
    else if(effect==='neon'){if(!activeBackgroundVideo){drawAurora(t,palette);drawNeonWaves(t,palette);}}
    else if(effect==='dust'){if(!activeBackgroundVideo)drawDust(t,palette);}
    else if(effect==='meteors'){if(!activeBackgroundVideo){drawMeteorShower(t,palette);drawEmbers(t,palette);}}
    else if(effect==='tornado'){if(!activeBackgroundVideo){drawTornado(t,palette);drawRain(t,palette[1],true);}}
    else if(effect==='gears'){if(!activeBackgroundVideo){drawGears(t,palette);drawEmbers(t,palette);}}
    else if(effect==='alien'){if(!activeBackgroundVideo){drawAlienBeams(t,palette);drawAurora(t,palette);}}
    else if(effect==='vortex'){if(!activeBackgroundVideo)drawVortex(t,palette);}
    else if(effect==='rift'){if(!activeBackgroundVideo)drawRift(t,palette);drawEmbers(t,palette);}
    ctx.restore();
  }
  function drawBg(){
    const sceneHeight=GROUND+90,t=now/1000;
    const videoReady=activeBackgroundVideo&&activeBackgroundVideo.readyState>=2;
    const source=videoReady?activeBackgroundVideo:activeBackground;
    const sourceReady=videoReady||(source?.complete&&source.naturalWidth);
    if(sourceReady){
      const scale=1.012+Math.sin(t*.16+activeBackgroundIndex)*.004,dw=W*scale,dh=sceneHeight*scale;
      const dx=(W-dw)/2+Math.sin(t*.075+activeBackgroundIndex)*5,dy=(sceneHeight-dh)/2+Math.cos(t*.06+activeBackgroundIndex)*2;
      ctx.drawImage(source,dx,dy,dw,dh);
    }else rect(0,0,W,sceneHeight,'#10204a');
    drawBackgroundAnimation();
  }
  function sprite(col,row,x,y,w,h,flip=false){if(!sheet.complete)return;ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(sheet,col*cellW,row*cellH,cellW,cellH,-w/2,-h/2,w,h);ctx.restore();}
  function characterSprite(frame,x,y,w=190,h=190,variant=0){
    const activeSheet=characterSheets[variant]||characterSheet;
    if(!activeSheet.complete||!activeSheet.naturalWidth)return;
    const col=frame%6,row=Math.floor(frame/6);
    // The third Juggalo's final retrieval frame contains a sliver of the
    // neighboring cell at its far-right edge. Crop only that contaminated
    // strip while preserving the character's scale and position.
    const sourceWidth=variant===2&&frame===20?232:characterCell;
    const destinationWidth=w*sourceWidth/characterCell;
    ctx.drawImage(activeSheet,col*characterCell,row*characterCell,sourceWidth,characterCell,x-w/2,y-h/2,destinationWidth,h);
  }
  function drawHud(){const hitsX=W<1000?155:205,blocksX=hitsX+116;rect(0,610,W,110,'#08030c');rect(0,608,W,6,'#d8243e');text(`ROUND ${String(round).padStart(2,'0')}`,20,635,22,'#f5c43b');text('BIRDS HIT',hitsX,636,18,'#83de44');for(let i=0;i<10;i++)rect(blocksX+i*15,635,9,21,i<hits?'#d8243e':'#4a4f5d');text(`SCORE ${String(score).padStart(7,'0')}`,W-20,635,21,'#fff','right');text('SHOTS',20,682,18,'#43bee8');for(let i=0;i<Math.max(3,maxShots);i++)rect(119+i*22,678,8,27,i<shots?'#f5c43b':'#4d3438');text(`BIRDS MISSED ${String(escaped).padStart(2,'0')}/10`,W-20,682,18,escaped>=8?'#ff3652':'#e7b5e5','right');}
  function drawCharacter(actor){if(!actor?.visible)return;characterSprite(actor.frame,actor.x,actor.y,actor.mode==='intro'?165:215,actor.mode==='intro'?165:215,actor.variant||0);}
  function drawRingGirl(){if(!ringGirl||!ringGirlSheet.complete||!ringGirlSheet.naturalWidth)return;const sourceW=ringGirlSheet.naturalWidth/4,sourceH=ringGirlSheet.naturalHeight/2;const col=ringGirl.frame%4,row=Math.floor(ringGirl.frame/4);const height=345,width=height*sourceW/sourceH,top=GROUND+88-height;ctx.drawImage(ringGirlSheet,col*sourceW,row*sourceH,sourceW,sourceH,ringGirl.x-width/2,top,width,height);ctx.save();ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#08030c';ctx.font='12px Pixel, monospace';ctx.fillText('ROUND',ringGirl.x+2,top+12);ctx.font='29px Pixel, monospace';ctx.fillText(String(round),ringGirl.x+2,top+30);ctx.restore();}
  function drawRingMan(){if(!ringMan||!ringManSheet.complete||!ringManSheet.naturalWidth)return;const sourceW=ringManSheet.naturalWidth/4,sourceH=ringManSheet.naturalHeight/2;const col=ringMan.frame%4,row=Math.floor(ringMan.frame/4);const height=345,width=height*sourceW/sourceH,top=GROUND+88-height;ctx.drawImage(ringManSheet,col*sourceW,row*sourceH,sourceW,sourceH,ringMan.x-width/2,top,width,height);ctx.save();ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#08030c';ctx.font='12px Pixel, monospace';ctx.fillText('ROUND',ringMan.x+2,top+12);ctx.font='29px Pixel, monospace';ctx.fillText(String(round),ringMan.x+2,top+30);ctx.restore();}
  function drawSpectator(){if(!spectator||!spectatorSheet.complete||!spectatorSheet.naturalWidth)return;const sourceW=spectatorSheet.naturalWidth/4,sourceH=spectatorSheet.naturalHeight/2;const col=spectator.frame%4,row=Math.floor(spectator.frame/4);const size=250;ctx.drawImage(spectatorSheet,col*sourceW,row*sourceH,sourceW,sourceH,spectator.x-size/2,spectator.y-size,size,size);}
  function drawPig(){if(!pig||!pigSheet.complete||!pigSheet.naturalWidth)return;const height=pig.size,width=height*pigSheet.naturalWidth/pigSheet.naturalHeight;ctx.save();ctx.beginPath();ctx.rect(W*.79,270,W*.21,338);ctx.clip();ctx.globalAlpha=Math.min(1,pig.visibility*1.55);ctx.translate(pig.x,pig.y);if(pig.side>0)ctx.scale(-1,1);ctx.drawImage(pigSheet,-width/2,-height,width,height);ctx.restore();}
  function drawBonusBottle(){if(!bonusBottle||!bonusSheet.complete||!bonusSheet.naturalWidth)return;const frame=bonusBottle.exploding?7:bonusBottle.frame;if(bonusBottle.exploding){const size=135+bonusBottle.t*190;ctx.save();ctx.globalAlpha=Math.max(0,1-bonusBottle.t/0.68);ctx.drawImage(bonusSheet,frame*256,0,256,256,bonusBottle.x-size/2,bonusBottle.y-size/2,size,size);ctx.restore();return;}ctx.drawImage(bonusSheet,frame*256,0,256,256,bonusBottle.x-62,bonusBottle.y-62,124,124);}
  function drawTitle(){const center=W/2;rect(center-330,115,660,275,'#08030c');ctx.strokeStyle='#d8243e';ctx.lineWidth=10;ctx.strokeRect(center-321,124,642,257);text('INSANE CLOWN POSSE PRESENTS',center,145,24,'#f5c43b','center');text('CHICKEN',center,195,70,'#fff2df','center');text("HUNTIN'",center,268,64,'#d8243e','center');text('SLAUGHTERHOUSE EDITION',center,345,22,'#f5c43b','center');if(Math.floor(now/600)%2===0)text('CLICK / TAP TO START',center,435,30,'#fff','center');text(`HIGH SCORE ${String(highScore).padStart(7,'0')}`,center,585,23,'#f5c43b','center');}
  function drawMessage(){if(!message)return;const center=W/2;rect(center-294,230,588,message.includes('\n')?150:100,'#08030ceF');ctx.strokeStyle='#d8243e';ctx.lineWidth=7;ctx.strokeRect(center-286,238,572,message.includes('\n')?134:84);message.split('\n').forEach((l,i)=>text(l,center,258+i*54,i?25:34,'#fff2df','center'));}
  function drawRoundContinue(){if(state!=='roundover'||Math.floor(now/450)%2)return;const center=W/2;rect(center-270,455,540,54,'#08030cE8');ctx.strokeStyle='#f5c43b';ctx.lineWidth=4;ctx.strokeRect(center-266,459,532,46);text(`TAP ANYWHERE TO START ROUND ${round}`,center,470,22,'#b7ef67','center');}
  function drawCross(){ctx.strokeStyle='#ff2341';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cross.x,cross.y,26,0,Math.PI*2);ctx.moveTo(cross.x-40,cross.y);ctx.lineTo(cross.x-12,cross.y);ctx.moveTo(cross.x+12,cross.y);ctx.lineTo(cross.x+40,cross.y);ctx.moveTo(cross.x,cross.y-40);ctx.lineTo(cross.x,cross.y-12);ctx.moveTo(cross.x,cross.y+12);ctx.lineTo(cross.x,cross.y+40);ctx.stroke();}
  function drawHatchet(){if(!hatchet)return;const s=1+hatchet.t*2.2;ctx.save();ctx.translate(hatchet.x,hatchet.y);ctx.rotate(hatchet.rotation);ctx.scale(s,s);rect(-4,-24,8,42,'#7a3a1c');rect(-6,-25,12,8,'#bf6b2a');ctx.fillStyle='#d7e5e7';ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(25,-29);ctx.lineTo(23,-9);ctx.lineTo(0,-4);ctx.fill();ctx.strokeStyle='#101016';ctx.lineWidth=3;ctx.stroke();ctx.restore();}
  function drawDamageHaze(){if(damageFlash<=0)return;const a=.75*damageFlash;const left=ctx.createLinearGradient(0,0,150,0);left.addColorStop(0,`rgba(190,0,20,${a})`);left.addColorStop(1,'rgba(190,0,20,0)');ctx.fillStyle=left;ctx.fillRect(0,0,170,H);const right=ctx.createLinearGradient(W,0,W-150,0);right.addColorStop(0,`rgba(190,0,20,${a})`);right.addColorStop(1,'rgba(190,0,20,0)');ctx.fillStyle=right;ctx.fillRect(W-170,0,170,H);const top=ctx.createLinearGradient(0,0,0,120);top.addColorStop(0,`rgba(190,0,20,${a})`);top.addColorStop(1,'rgba(190,0,20,0)');ctx.fillStyle=top;ctx.fillRect(0,0,W,130);const bottom=ctx.createLinearGradient(0,H,0,H-120);bottom.addColorStop(0,`rgba(190,0,20,${a})`);bottom.addColorStop(1,'rgba(190,0,20,0)');ctx.fillStyle=bottom;ctx.fillRect(0,H-130,W,130);}
  function drawPauseOverlay(){if(!paused)return;ctx.save();ctx.fillStyle='#08030cbb';ctx.fillRect(0,0,W,H);text('PAUSED',W/2,H/2-50,48,'#f5c43b','center');text('TAP RESUME TO KEEP HUNTIN\'',W/2,H/2+15,18,'#fff2df','center');ctx.restore();}
  function render(){ctx.save();if(shake)ctx.translate((Math.random()-.5)*12,(Math.random()-.5)*8);drawBg();drawPig();drawSpectator();for(const bird of birds)if(!bird.hidden)sprite(bird.frame,bird.row,bird.x,bird.y,150,125,bird.vx<0);drawBonusBottle();drawCharacter(secondaryCharacter);drawCharacter(character);drawRingGirl();drawRingMan();drawHatchet();if(state==='title')drawTitle();else{drawHud();drawMessage();drawRoundContinue();if(state==='playing')drawCross();}if(flash){ctx.fillStyle=`rgba(255,245,200,${flash*8})`;ctx.fillRect(0,0,W,H)}ctx.restore();drawDamageHaze();drawPauseOverlay();}
  function loop(t){const dt=Math.min(.033,(t-last)/1000);last=t;if(!paused)update(dt);render();requestAnimationFrame(loop)}
  sheet.onload=()=>requestAnimationFrame(loop);sheet.onerror=()=>requestAnimationFrame(loop);
})();
