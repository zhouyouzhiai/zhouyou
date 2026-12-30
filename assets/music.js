'use strict';
// One audio element survives scene changes, language changes and navigation.
const musicPlayer=(()=>{
 const audio=new Audio();
 audio.preload='none';
 let tracks=[],index=0,mode=0,root,localSongs=[],oldVolume=.65,libraryRequest;
 const onLocal=location.hostname==='127.0.0.1'||location.hostname==='localhost';
 const find=selector=>root.querySelector(selector);
 const paths={
  note:'M9 17V5l12-3v12M9 8l12-3M9 17a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M21 14a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
  queue:'M3 5h17M3 10h11M3 15h7M19 10v8a3 2.5 0 1 1-3-2.5h3m0-5 3 2',
  prev:'M5 5v14M19 5 9 12l10 7Z',next:'M19 5v14M5 5l10 7-10 7Z',
  repeat:'M3 11V9a3 3 0 0 1 3-3h14m-3-3 3 3-3 3M21 13v2a3 3 0 0 1-3 3H4m3 3-3-3 3-3',
  one:'M3 11V9a3 3 0 0 1 3-3h14m-3-3 3 3-3 3M21 13v2a3 3 0 0 1-3 3H4m3 3-3-3 3-3M10 11l2-1v5',
  shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  volume:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  fold:'M5 9l7 7 7-7',expand:'M5 15l7-7 7 7'
 };
 const icon=k=>paths[k]?`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${['prev','next'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[k]}"/></svg>`:ico(k);
 const stamp=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
 const button=(key,label,symbol=key)=>`<button type="button" data-music="${key}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
 function setButton(k,name,label){
  const el=find('[data-music='+k+']');
  el.title=label;el.setAttribute('aria-label',label);el.innerHTML=icon(name)
 }
 function sync(){
  if(!root||!tracks.length)return;
  const playing=!audio.paused;
  root.classList.toggle('playing',playing);
  setButton('play',playing?'pause':'play',playing?t('暂停音乐','Pause music'):t('播放音乐','Play music'));
  setButton('repeat',['repeat','one','shuffle'][mode],[t('列表循环','Repeat all'),t('单曲循环','Repeat one'),t('随机播放','Shuffle')][mode]);
  const silent=audio.muted||audio.volume===0;
  setButton('volume',silent?'mute':'volume',silent?t('取消静音','Unmute'):t('静音','Mute'));
  find('.songVolume').value=silent?0:audio.volume;
  find('.songVolume').style.setProperty('--fill',(silent?0:audio.volume*100)+'%');
  position()
 }
 function position(){
  if(!root||!tracks.length)return;
  const home=$('#home');
  const away=!!activeSection||document.body.classList.contains('reading')||scrollY>home.offsetHeight*.65;
  const mini=away||innerWidth<=1024||innerHeight<=590;
  root.classList.toggle('mini',mini);
  if(away!==root.classList.contains('away')||(!mini&&root.classList.contains('expanded'))){
   root.classList.remove('expanded');queue(false);
   find('[data-music=disc]').setAttribute('aria-expanded','false')
  }
  root.classList.toggle('away',away);
  root.classList.toggle('onLeft',home.dataset.effect==='wind');
  root.classList.toggle('centered',!home.classList.contains('offset'));
  root.hidden=away&&audio.paused&&!root.classList.contains('expanded');
 }
 function progress(){
  if(!root||!tracks.length)return;
  const duration=audio.duration||0,val=duration?audio.currentTime/duration:0;
  find('.songTime').textContent=stamp(audio.currentTime)+' / '+stamp(duration);
  const slider=find('.songProgress');
  slider.value=val;slider.style.setProperty('--fill',val*100+'%');
  slider.setAttribute('aria-valuetext',find('.songTime').textContent)
 }
 function trackInfo(){
  const s=tracks[index];if(!s)return;
  const artist=find('.songArtist'),title=find('.songTitle');
  title.textContent=s.title;title.title=s.title;artist.textContent=s.artist||p.name;artist.title=artist.textContent;
  const cover=find('.songDisc img');
  cover.onerror=()=>{cover.hidden=true};
  cover.hidden=!s.cover;
  if(s.cover)cover.src=s.cover;else cover.removeAttribute('src');
  find('.songCount').textContent=(index+1)+' / '+tracks.length;
  root.querySelectorAll('[data-track]').forEach((el,i)=>el.setAttribute('aria-current',i===index?'true':'false'));
  sync();progress()
 }
 async function select(i,play=true){
  if(!tracks.length)return;
  index=(i+tracks.length)%tracks.length;
  const song=tracks[index];
  if(audio.getAttribute('src')!==song.src){
   audio.pause();audio.src=song.src;
  }
  trackInfo();
  if(play){
   try{await audio.play()}catch(err){if(err.name!=='AbortError'&&tracks[index]===song)failed()}
  }
 }
 function failed(){
  if(root&&tracks.length)find('.songArtist').textContent=t('播放失败，请切换歌曲','Cannot play. Try another song.')
 }
 function step(dir){
  const n=tracks.length;
  select(index+(mode===2&&n>1?1+Math.floor(Math.random()*(n-1)):dir))
 }
 function expand(open){
  root.classList.toggle('expanded',open);
  find('[data-music=disc]').setAttribute('aria-expanded',String(open));
  position()
 }
 function queue(open){
  const list=find('.songList');
  list.hidden=!open;
  find('[data-music=queue]').setAttribute('aria-expanded',String(open));
  if(open){
   const current=list.querySelector('[aria-current=true]');
   list.scrollTop=current.offsetTop-(list.clientHeight-current.offsetHeight)/2;
  }
 }
 function action(e){
  const b=e.target.closest('button');
  if(root.classList.contains('mini')&&!root.classList.contains('expanded')&&e.target.closest('.songSummary')){expand(true);return}
  if(!b)return;
  if(b.dataset.track!=null){select(+b.dataset.track);queue(false);return}
  switch(b.dataset.music){
   case 'play':if(audio.paused)select(index);else audio.pause();break;
   case 'prev':step(-1);break;
   case 'next':step(1);break;
   case 'repeat':mode=(mode+1)%3;sync();break;
   case 'queue':queue(find('.songList').hidden);break;
   case 'volume':if(audio.volume===0){audio.volume=oldVolume;audio.muted=false}else audio.muted=!audio.muted;sync();break;
   case 'disc':case 'fold':
    if(!root.classList.contains('mini'))queue(find('.songList').hidden);
    else{queue(false);expand(!root.classList.contains('expanded'))}break
  }
 }
 function draw(){
  let enabled=null;
  try{enabled=JSON.parse(localStorage.zyLocalTracks||'null')}catch{}
  const current=tracks[index]?.src;
  const local=localSongs.filter(x=>!Array.isArray(enabled)||enabled.includes(x.id)).map(x=>({...x,src:'/local-track/audio/'+x.id,cover:'/local-track/cover/'+x.id}));
  tracks=[...(data.music||[]).filter(s=>url(s.audio)).map(s=>({...s,src:s.audio,cover:url(s.cover)?s.cover:''})),...local];
  if(!root){
   root=document.createElement('aside');root.id='musicCard';document.body.append(root);root.onclick=action;
  }
  index=tracks.findIndex(s=>s.src===current);
  if(index<0){index=0;if(audio.hasAttribute('src')){audio.pause();audio.removeAttribute('src');audio.load()}}
  if(!tracks.length){root.hidden=true;return}
  root.classList.remove('expanded');
  root.setAttribute('aria-label',t('音乐播放器','Music player'));
  root.innerHTML=`<div class="songHead">${icon('note')}<strong>${t('音乐','Music')}</strong><span class="songCount"></span>${button('fold',t('收起','Collapse'))}</div>
   <div class="songSummary">
    <button data-music="disc" class="songDisc" aria-label="${t('展开播放器或歌单','Player or playlist')}" aria-expanded="false">${icon('note')}<img alt=""></button>
    <div class="songMeta"><b class="songTitle"></b><span class="songArtist"></span>
     <div class="songReadout"><span class="songTime"></span>${button('volume',t('静音','Mute'))}<input class="songVolume" type="range" min="0" max="1" step=".01" aria-label="${t('音量','Volume')}"></div>
    </div>
   </div>
   <input class="songProgress" aria-label="${t('播放进度','Playback position')}" type="range" min="0" max="1" step=".001">
   <div class="songControls">${button('repeat','')}${button('prev',t('上一首','Previous track'))}${button('play','')}${button('next',t('下一首','Next track'))}${button('queue',t('播放列表','Playlist'))}</div>
   <div class="songList" hidden>${tracks.map((s,i)=>`<button data-track="${i}"><small>${two(i+1)}</small><span>${esc(s.title)}</span><small>${esc(s.artist||'')}</small></button>`).join('')}</div>`;
  find('.songProgress').oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*+e.target.value;progress()};
  find('.songVolume').oninput=e=>{audio.muted=false;audio.volume=+e.target.value;if(audio.volume)oldVolume=audio.volume;sync()};
  if(audio.getAttribute('src')!==tracks[index].src){audio.preload=tracks[index].src.startsWith('/local-track/')?'metadata':'none';audio.src=tracks[index].src}
  trackInfo();queue(false)
 }
 audio.volume=.65;
 audio.onvolumechange=audio.onpause=audio.onplay=sync;
 audio.ontimeupdate=audio.ondurationchange=progress;
 audio.onerror=()=>{if(audio.getAttribute('src'))failed()};
 audio.onended=()=>{if(mode===1){audio.currentTime=0;select(index)}else step(1)};
 addEventListener('storage',e=>{if(e.key==='zyLocalTracks')draw()});
 addEventListener('resize',position);
 document.addEventListener('pointerdown',e=>{if(root&&!root.hidden&&!root.contains(e.target)){queue(false);expand(false)}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root&&!root.hidden){queue(false);expand(false)}});
 return {
  init(){
   draw();
   if(onLocal&&!libraryRequest){
    libraryRequest=fetch('/api/local-music',{headers:{'X-ZhouYou':'local'}}).then(r=>r.ok?r.json():[]).then(list=>{if(Array.isArray(list)&&list.length){localSongs=list;draw()}}).catch(()=>{});
   }
  },position,pause(){audio.pause()}
 }
})();
