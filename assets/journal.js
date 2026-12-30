'use strict';
// Data comes from the same content.js object as the landing page.
let feed='all',tag='',day='',pageNum=1,calendarMonth=new Date(),picture=0,rowsMode=false;
const desktop=matchMedia('(min-width:1101px)');
const feedTypes=()=>({all:t('全部','All'),works:t('作品','Work'),posts:t('文章','Posts'),tech:t('技术','Tech'),ai:'AI',life:t('生活','Life')});
const postDate=w=>(w.publishAt||w.date||'').replaceAll('.','-').slice(0,10);
const localDate=d=>[d.getFullYear(),two(d.getMonth()+1),two(d.getDate())].join('-');
const rawText=(w,k)=>(en&&w[k+'En'])||w[k]||w[k+'En']||'';
const plain=w=>rawText(w,'body').replace(/!\[[^\]]*\]\([^)]+\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[#*>`_~]/g,'').trim();
function words(w){return (plain(w).match(/[\u3400-\u9fff]|[a-zA-Z0-9]+/g)||[]).length}
const postId=w=>encodeURIComponent(w.id||'post-'+data.posts.indexOf(w));
const postLink=w=>'#post/'+postId(w);
function postMeta(w){
 const n=words(w);
 return `<div class="postMeta">${ico('calendar')}${esc(postDate(w))}<span>${n} ${t('字','words')}</span>${ico('clock')}${Math.max(1,Math.ceil(n/280))} ${t('分钟','min')}</div>`
}
function orderedPosts(){
 return [...data.posts].sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(b.publishAt||postDate(b)).localeCompare(a.publishAt||postDate(a)))
}
function skinOptions(){
 return `<h4>${t('内容区样式','Page style')}</h4><div class="pair skins">${[['glass',t('毛玻璃','Glass')],['paper',t('浅纸','Paper')],['ink',t('暗幕','Cinema')]].map(([k,x])=>`<button data-opt="skin" data-skin="${k}" aria-pressed="${prefs.skin===k}">${x}</button>`).join('')}</div>`
}
function journalStyle(){
 document.documentElement.dataset.skin=prefs.skin;
 document.documentElement.classList.toggle('hasCat',prefs.sticker);
 document.documentElement.classList.toggle('catMotion',prefs.catMotion);
 puffModel.refresh();
}
function widget(icon,title,inside,cls=''){
 return `<div class="pane widget ${cls}"><h3>${markIcon(icon)}${title}</h3>${inside}</div>`
}
function welcomeCard(){
 const paragraphs=t([
  '你好呀，我是周游。',
  '无论是生活琐事、学习烦恼，还是关于人生、爱情与理想的思考，都欢迎与我分享。',
  '不必刻意组织语言，想到什么就写什么。',
  '我很喜欢听故事，也愿意做一个安静的倾听者。'
 ],[
  'Hi, I’m ZhouYou.',
  'Tell me about your day, your worries about school, or your thoughts on life, love and dreams.',
  'Just write what comes to mind.',
  'I love hearing stories, and I’m happy to sit quietly and listen.'
 ]);
 const mail=p.email?.trim();
 return widget('announce',t('欢迎来访者','Welcome'),`
  ${paragraphs.map(x=>`<p>${esc(x)}</p>`).join('')}
  <div class="welcomeLinks">
   ${mail?`<a href="mailto:${esc(mail)}">${ico('mail')}${t('写信给我','Email me')}</a>`:''}
   <a href="#guestbook">${t('留言板','Guestbook')}${ico('right')}</a>
  </div>
  <svg aria-hidden="true" viewBox="0 0 88 64" class="letterArt" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M17 4h48q9 0 9 9v19q0 9-9 9H34L19 52l2-11h-4q-9 0-9-9V13q0-9 9-9Z"/><path d="M29 19c0-7 9-9 12-3 4-6 12-4 12 3 0 5-7 10-12 13-5-3-12-8-12-13Z"/><path d="M75 18q10 0 10 9v18q0 9-10 9h-4l2 8-13-8H43q-9 0-9-9"/></svg>`,'welcome');
}
// Original transparent shortcut illustrations. All six share the same die-cut edge.
function catShortcuts(){
 const ink='#282633',fur='#353441',gold='#ffce64',mint='#79d9b9',rose='#fa8892',cream='#fff6dd';
 const eye=(x,dx)=>`<g transform="translate(${x} 51)"><g class="catBlink">
  <ellipse rx="15" ry="16" fill="#fffdf0" stroke="none"/>
  <g transform="translate(${dx} 1)" stroke="none"><ellipse rx="10.6" ry="12.3" fill="#191924"/><circle cx="-4" cy="-5" r="3.7" fill="white"/><circle cx="4" cy="4" r="1.9" fill="#abdddb"/></g></g></g>`;
 const head=(angle,face='',gear='',dy=0)=>`<g class="catReact"><g class="catNod"><g transform="translate(0 ${dy}) rotate(${angle} 64 48)">
  <path fill="${fur}" d="M27 42Q21 29 26 13Q28 8 33 11L51 23Q63 19 77 23L97 11Q102 8 103 15L101 42Q109 57 98 68C81 82 44 80 30 69Q19 60 27 42Z"/>
  <path fill="#a5df92" stroke="none" d="M30 35L29 16L45 25ZM84 25L98 16L97 35Z"/>
  <path d="M32 38Q39 28 51 27M56 26L60 25" stroke="#656477" fill="none" stroke-width="3"/>
  ${face==='smile'?'<path fill="none" stroke="#fff9e9" stroke-width="5" d="M35 54Q44 38 55 52M73 52Q84 38 93 54"/>':eye(46,face==='look'?4:2)+(face==='wink'?'<path d="M74 55Q85 43 94 54" stroke="#fff9e9" stroke-width="5" fill="none"/>':eye(82,face==='look'?3:-2))}
  <path d="M60 61Q61 65 64 62Q67 65 69 61" stroke="#ffceae" stroke-width="2" fill="none"/>
  <path fill="none" stroke="#ffac99" stroke-width="3" d="M32 60l-2 3m7-2-2 3m57-3-2 3m7-4-2 3"/>
  ${gear}</g></g></g>`;
 const paws=(x,y)=>`<g fill="${fur}"><ellipse cx="${x}" cy="${y}" rx="9" ry="7.5"/><ellipse cx="${128-x}" cy="${y}" rx="9" ry="7.5"/></g>`;
 const sparkle=(x,y,c)=>`<path transform="translate(${x} ${y})" fill="${c}" stroke-width="1.8" d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9Z"/>`;
 const pad=`<g class="catPad"><path fill="#78b7fa" d="M54 75Q37 64 30 80L23 101C19 116 32 121 40 111L49 101H79L89 112C97 121 109 114 105 101L98 80Q92 65 74 75Z"/>
  <path fill="#d5efff" d="M55 78H73L70 85H58Z"/><path stroke-width="5" d="M39 87h14m-7-7v14"/>
  <circle cx="80" cy="91" r="4.5" fill="${gold}"/><circle cx="90" cy="84" r="4.5" fill="${rose}"/></g>`;
 const book=`<path fill="${mint}" d="M22 76Q47 74 64 86Q86 73 106 76V107Q86 106 64 116Q44 107 22 107Z"/>
  <path fill="${cream}" d="M27 69Q49 68 64 80Q79 68 101 69V99Q80 99 64 110Q49 99 27 99Z"/>
  <path stroke="#b99775" stroke-width="2.5" d="M64 81V109M38 79l15 5M38 86l11 4M76 84l14-5M76 91l12-5"/>
  <path fill="#f37d65" d="M80 73l9-3v21l-5-3-4 5Z"/><path class="catPage" d="M64 80Q79 68 100 69V99Q80 99 64 110Z" stroke="#d4b38c" fill="#fff9dc" stroke-width="1.8"/>${paws(25,91)}`;
 const headphones=`<path d="M22 49C18 0 107 0 106 49" fill="none" stroke="${ink}" stroke-width="11"/>
  <path d="M22 49C18 0 107 0 106 49" fill="none" stroke="#b6a1ff" stroke-width="6"/>
  <g fill="#ad90ee"><rect x="14" y="40" width="17" height="25" rx="7"/><rect x="97" y="40" width="17" height="25" rx="7"/></g>
  <path d="M20 48v9m83-9v9" stroke="#e4ddff"/>`;
 const laptop=`<path fill="#b99bf3" d="M22 78Q21 72 28 72H100Q106 72 105 78L100 107H28Z"/>
  <path class="catCode" stroke="#fff9ee" stroke-width="4" fill="none" d="M54 84l-7 6 7 5m20-11 7 6-7 5m-7-14-6 17"/>
  <rect x="18" y="106" width="92" height="8" rx="4" fill="#e3d9fb"/>`;
 const camera=`<path fill="${gold}" d="M29 71H48L54 64H75L81 71H99Q105 71 105 79V104Q105 111 98 111H30Q23 111 23 104V78Q23 71 29 71Z"/>
  <rect x="81" y="76" width="13" height="7" rx="2" fill="${cream}"/>
  <circle cx="62" cy="90" r="23" fill="${cream}"/><circle cx="62" cy="90" r="17" fill="#547685"/>
  <circle cx="62" cy="90" r="11" fill="#2b374b"/><circle cx="56" cy="83" r="5" fill="white" stroke="none"/>
  <circle class="catLens" cx="62" cy="90" r="16" stroke="none" fill="#fffade"/>${paws(24,89)}`;
 const diary=`<path fill="#dd7654" d="M15 100L62 88L112 97L110 111L71 117L16 113Z"/>
  <path fill="${cream}" d="M16 95L67 86L111 94L109 105L71 110L16 107Z"/>
  <path d="M25 101l35 2m20-2 13-2" stroke="#cda777" stroke-width="2"/>
  <g class="catPencil"><g transform="rotate(35 88 77)"><rect x="82" y="39" width="14" height="52" fill="#ffba54"/>
  <path fill="${rose}" d="M82 39v-7q7-6 14 0v7Z"/><path fill="${cream}" d="M82 91l7 14 7-14Z"/><path d="M87 101h4"/></g>
  <ellipse cx="44" cy="95" rx="11" ry="7" fill="${fur}"/><ellipse cx="90" cy="83" rx="10" ry="8" fill="${fur}"/></g>`;
 const mail=`<g transform="rotate(-7 64 90)"><rect x="22" y="69" width="84" height="43" rx="6" fill="#ffc4c3"/>
  <path fill="none" d="M23 107L54 85M103 108L75 85"/><path fill="#fff7e8" d="M25 70L64 97L103 70Z"/>
  <path fill="#ef6173" d="M64 85C55 75 40 88 64 103C88 88 73 75 64 85Z"/>${paws(22,89)}</g>`;
 const items=[
  ['work','作品','Work',head(-9,'wink')+pad+sparkle(110,28,gold)+sparkle(17,52,mint)],
  ['articles','文章','Articles',head(7,'look')+book+sparkle(16,29,gold)],
  ['skills','技能与成长','Skills & growth',head(0,'',headphones)+laptop+sparkle(110,16,mint)],
  ['life','生活相册','Gallery',head(9,'wink')+camera+sparkle(20,24,gold)+sparkle(110,56,gold)],
  ['diary','日常随笔','Journal',`<g transform="translate(-1 18) scale(.85)">${head(-10,'look')}</g>`+diary+sparkle(99,25,gold)],
  ['guestbook','留言板','Guestbook',head(-7,'smile')+mail+`<path class="catHeart" fill="${rose}" d="M108 42C93 34 101 23 107 29C111 19 126 26 108 42Z"/>`]
 ];
 return `<div class="catStrip" role="group" aria-label="${t('小黑快捷入口与泡芙','Cat shortcuts and Puff')}">
  <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
   <filter id="paperEdge" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="rim"/>
    <feFlood flood-color="#fffdf6"/><feComposite in2="rim" operator="in"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
   </filter>
  </defs></svg>
  ${items.map(([key,z,e,art],i)=>`${i===3?puffMascot():''}<${key==='work'?'button data-feed="works"':`a href="#${key}"`} class="catJump" aria-label="${t(z,e)}">
   <svg viewBox="0 0 128 128" aria-hidden="true"><g filter="url(#paperEdge)" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
    <path class="catTail" fill="${fur}" d="M76 97Q107 96 106 74C101 60 120 55 121 76Q124 109 81 110Z"/>
    <ellipse cx="64" cy="85" rx="33" ry="26" fill="${fur}"/>${art}
   </g></svg><span>${t(z,e)}</span></${key==='work'?'button':'a'}>`).join('')}
 </div>`
}

// 泡芙 · independent joints for the ears, gaze, paws and tail.
function puffMascot(){
 const eye=(x,side)=>`<g transform="translate(${x} 69)">
  <g class="pfEye pfEye${side}">
   <ellipse rx="12.3" ry="13.2" fill="url(#pfIris)" stroke="#44343a" stroke-width="2.7"/>
   <g class="pfGaze" stroke="none"><ellipse cy="-.6" rx="9.6" ry="11.2" fill="#211e28"/>
    <circle cx="-4" cy="-5" r="3.65" fill="#fff"/><circle cx="4.6" cy="4" r="1.95" fill="#ffe7b8"/>
   </g>
  </g>
  <path class="pfSmile pfSmile${side}" d="M-10 1Q0 11 10 1" stroke="#3b2d35" stroke-width="4.2" fill="none"/>
 </g>`;
 const foot=(x,n)=>`<g transform="translate(${x} 133)"><g class="pfFoot pfFoot${n}">
  <path d="M-11 5 Q-14 0 -10 -12 L-5 -24 L10 -22 L12 -3 Q14 7 6 9 Q-7 11 -11 5Z" fill="url(#pfFur)" stroke="#564652" stroke-width="3.5"/>
  <path fill="none" stroke="#bea899" stroke-width="2" d="M-5 8L-5 4M3 8L3 4"/>
  <g class="pfBeans" fill="#f4989e" stroke="none">
   <ellipse cx="0" cy="-2" rx="6" ry="4.8"/><ellipse cx="-6.7" cy="-9.5" rx="2.5" ry="3.1"/>
   <ellipse cy="-12" rx="2.6" ry="3.4"/><ellipse cx="6.7" cy="-9.5" rx="2.5" ry="3.1"/>
  </g></g></g>`;
 return `<button type="button" id="puffPet" aria-label="${t('摸摸泡芙','Pet Puff')}" aria-describedby="puffReply">
  <svg class="pfStage" viewBox="0 0 160 160" aria-hidden="true">
  <defs>
   <filter id="pfOutline" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="2.9"/>
    <feComponentTransfer result="edge"><feFuncA type="linear" slope="24" intercept="-1.05"/></feComponentTransfer>
    <feFlood flood-color="#fffcf7"/><feComposite in2="edge" operator="in"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
   </filter>
   <radialGradient id="pfFur" cx=".45" cy=".32" r=".74"><stop stop-color="#fffefa"/><stop offset=".68" stop-color="#fff8ef"/><stop offset="1" stop-color="#e1c9bc"/></radialGradient>
   <linearGradient id="pfGrey" x2=".38" y2="1"><stop stop-color="#717382"/><stop offset="1" stop-color="#424152"/></linearGradient>
   <linearGradient id="pfGinger" x2=".3" y2="1"><stop stop-color="#dc9151"/><stop offset="1" stop-color="#ffc88c"/></linearGradient>
   <linearGradient id="pfIris" x2="0" y2="1"><stop stop-color="#372e32"/><stop offset="1" stop-color="#ad7641"/></linearGradient>
   <pattern id="pfCheck" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
    <path fill="#cadffa" d="M0 0H14V14H0Z"/><path fill="#5b8bc1" opacity=".67" d="M0 0H7V14H0Z"/><path fill="#396ba4" opacity=".45" d="M0 0H14V7H0Z"/>
   </pattern>
   <path id="pfShape" d="M32 49C37 30 56 23 79 23C104 23 125 35 129 54Q136 73 125 87L129 88Q117 104 87 105C63 108 39 100 30 87L34 86Q24 72 32 49Z"/>
   <clipPath id="pfMask"><use href="#pfShape"/></clipPath>
  </defs>
  <g filter="url(#pfOutline)" stroke-linejoin="round" stroke-linecap="round" stroke="#493b45" stroke-width="3.6">
   <g class="pfTail" fill="none">
    <path d="M102 130Q143 142 139 106Q138 99 134 96" stroke-width="20"/>
    <path d="M102 130Q143 142 139 106Q138 99 134 96" stroke="#797888" stroke-width="13"/>
    <path d="M133 126l-9 -6M144 111l-10 2" stroke="#494456" stroke-width="6"/>
   </g>
   <path fill="url(#pfFur)" d="M42 125C39 100 52 84 80 83C112 82 124 100 119 126Q114 141 80 140Q48 142 42 125Z"/>
   <path fill="url(#pfGrey)" stroke="none" d="M43 121Q44 94 62 94L65 129Q47 133 43 121Z"/>
   <path fill="url(#pfCheck)" stroke="#3c4960" d="M41 93Q80 111 117 91C114 110 98 128 80 136Q48 122 41 93Z"/>
   <path fill="none" stroke="#f8eddf" stroke-width="1.6" stroke-dasharray="3 4" d="M49 102Q58 121 80 131Q101 119 110 102"/>
   <g transform="translate(80 117)" stroke="#764931" stroke-width="1.5" fill="#e29b58">
    <circle cx="-7" cy="-5" r="4"/><circle cx="7" cy="-5" r="4"/><ellipse rx="9" ry="8"/>
    <g stroke="none"><ellipse cy="2.8" rx="5" ry="3.8" fill="#ffe9c6"/><path d="M-4 -1h.1M4 -1h.1M-1 2h2" stroke="#492f28" stroke-width="2.4"/></g>
   </g>
   <g class="pfHead"><g class="pfBreathe">
    <g class="pfEarL"><path fill="#e7a267" d="M32 56Q19 24 25 12Q30 6 62 33Z"/>
     <path fill="#ffbab0" stroke="#aa665c" stroke-width="2.6" d="M35 43Q28 30 31 21L49 35Z"/></g>
    <g class="pfEarR"><path fill="url(#pfGrey)" d="M99 32Q128 8 134 13Q140 18 129 58Z"/>
     <path fill="#ffb8b7" stroke="#8b5559" stroke-width="2.6" d="M111 36L128 22Q129 35 123 46Z"/></g>
    <use href="#pfShape" fill="url(#pfFur)" stroke="none"/>
    <g clip-path="url(#pfMask)" stroke="none">
     <path fill="url(#pfGinger)" d="M26 34L67 11L83 24Q74 38 72 61L68 58Q69 70 61 73Q47 82 22 78Z"/>
     <path fill="url(#pfGrey)" d="M35 31Q56 15 88 18L137 25L143 86Q119 93 96 83Q84 77 89 51L85 55L82 35L77 43L71 28L68 39L64 30L61 43L51 32L47 42Z"/>
     <path fill="#bf754a" d="M30 45L49 53L29 52ZM29 57L43 61L27 64Z"/>
     <path fill="#383547" d="M135 49L114 56L136 56ZM134 62L118 66L137 69Z"/>
     <path fill="#9697a5" d="M85 21L93 40L93 22L100 42L106 24L109 36L115 24Z"/>
     <path fill="#fff9ed" d="M63 75Q73 62 73 43L77 48L81 33L88 57Q85 72 97 81Q76 75 63 75Z"/>
     <g fill="#ff9e95" opacity=".84"><ellipse cx="43" cy="82" rx="8" ry="3.5"/><ellipse cx="116" cy="82" rx="8" ry="3.5"/></g>
    </g>
    <use href="#pfShape" fill="none"/>
    ${eye(58,'L')}${eye(101,'R')}
    <path fill="#f49297" stroke="#b85c64" stroke-width="1.5" d="M75 78Q80 76 85 78Q86 80 80 84Q74 80 75 78Z"/>
    <path fill="none" stroke-width="2.4" d="M80 84Q77 90 72 86M80 84Q83 90 88 86"/>
    <path fill="none" stroke-width="2" d="M47 84L21 80M45 89L24 93M114 84L139 80M115 89L134 94"/>
   </g></g>
   ${foot(57,'L')}${foot(103,'R')}
   <g class="pfFish"><g transform="translate(80 102) rotate(-9)" stroke="#a55737" stroke-width="2.6" fill="#ffb451">
    <path d="M17 0Q27 -12 31 -9L28 0L31 9Q28 12 17 0Z"/><ellipse cx="-3" rx="23" ry="11"/>
    <path d="M-5 -9Q3 0 -5 9M5 -5Q10 -2 5 1M12 -3Q17 0 12 3" fill="none"/><circle cx="-15" cy="-1" r="2.8" stroke="none" fill="#573224"/>
   </g></g>
  </g>
  <g class="pfHearts" fill="#ff7d86" stroke="#fff8eb" stroke-width="2.5">
   <path d="M121 28C96 14 117 4 121 14C128 3 145 16 121 28Z"/><path fill="#ffbb59" d="M41 30L37 21L28 18L37 14L40 5L44 14L53 17L44 21Z"/>
  </g></svg>
  <b class="pfName" aria-hidden="true"><svg viewBox="0 0 20 20"><path fill="#ffcf69" d="M10 1L13 6L19 7L15 12L16 18L10 15L4 18L5 12L1 7L7 6Z"/></svg>${t('泡芙','Puff')}</b>
  <i id="puffReply" class="pfVoice" aria-live="polite"></i>
 </button>`
}


// A small orthographic 3D rig shared by the preview and the live site.
// Units are local to the cat. Y is up, Z points towards the viewer.
function puffRenderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'});
 if(!gl)return;
 const program=gl.createProgram();
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 a,n;
 uniform mat3 rot;
 uniform vec3 offset,size;
 varying vec3 local,normal;
 void main(){
  vec3 q=rot*(a*size)+offset;
  gl_Position=vec4(q.x/63.,(q.y*.91-q.z*.415-38.)/63.,-(q.z*.91+q.y*.415)/160.,1.);
  local=a;normal=rot*(n/size);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform vec3 tint;
 uniform int kind;
 uniform sampler2D grain;
 varying vec3 local,normal;
 float fleck(vec2 uv){return texture2D(grain,uv).r-.5;}
 void main(){
  vec3 v=normalize(normal),p=local,c=tint;
  float face=clamp(dot(v,vec3(0.,.415,.91)),0.,1.);
  float rim=pow(1.-face,2.5);
  vec3 lamp=normalize(vec3(-.56,.85,.65));
  float light=dot(v,lamp);
  float shade=.735+.273*light+.065*face;
  vec3 glow=vec3(.18,.2,.25)*rim;
  if(kind==1||kind==2||kind==3||kind==4){
   vec2 uv=p.xy+p.z*vec2(.03,.12);
   vec2 f=vec2(uv.x*(1.-.29*uv.y),uv.y);
   float hairs=fleck(f*vec2(.86,.23))+.52*fleck(uv*.41);
   float fine=hairs*.065+.064*fleck(uv*.091);
   float x=p.x+fine*.79,y=p.y+fine;
   vec3 white=vec3(1.,.968,.918);
   vec3 slate=mix(vec3(.236,.221,.246),vec3(.475,.47,.526),clamp(.43+.34*sin(y*17.+x*3.)+.1*hairs,0.,1.));
   vec3 honey=vec3(.897,.696,.498)+.049*cos(21.*y+x*4.);
   if(kind==1){
    float s=abs(x);
    
    float blaze=.161+.46*max(0.,-y-.03)-max(0.,y)*.17;
    float brow=.12*cos(13.*x)-.12;
    float patch=smoothstep(-.06,.035,abs(x-.035)-blaze)*smoothstep(-.06,.045,y+.39+.07*x+brow);
    float orange=(1.-smoothstep(.43,.64,y+.28*abs(x+.5)))*(1.-smoothstep(-.08,.10,x));
    orange=max(orange,(1.-smoothstep(.072,.16,abs(x-.23-.14*y)))*smoothstep(.27,.53,y)*(1.-smoothstep(.55,.88,y)));
    c=mix(white,mix(slate,honey,orange),patch);
    c=mix(c,slate,smoothstep(.61,.93,y+abs(x)*.2)*.91);
    float socket=length(vec2(s-.411,y-.03));
    c*=.80+.20*smoothstep(.17,.34,socket);
    c+=fine*.6;
    shade-=.085*smoothstep(.28,.72,-y);
   }else if(kind==2){
    float patch=smoothstep(.58,.8,abs(x)+.35*y-.48*p.z);
    c=mix(white,slate,patch)+fine*.55;
    shade-=.31*smoothstep(.05,.58,p.y+.21*p.z);
   }else if(kind==3){
    float inner=(1.-smoothstep(.37,.61,abs(x)))*smoothstep(-.47,-.28,y)*(1.-smoothstep(.49,.78,y))*smoothstep(.12,.6,p.z);
    c=mix(mix(vec3(.27,.25,.29),vec3(.55,.54,.56),abs(x)),mix(vec3(.20,.105,.098),vec3(.98,.65,.53),.32+y*.67+.29*abs(x)),inner)+fine;
    c+=vec3(.16,.12,.09)*smoothstep(.63,.92,y);
   }else c+=fine*.5;
   glow+=vec3(.14,.1,.06)*rim;
  }else if(kind==5){
   float d=length(p.xy);
   c=mix(vec3(.059,.046,.055),vec3(.47,.308,.171),smoothstep(.71,.8,d)*(1.-smoothstep(.87,1.,d)));
   c*=.79-.33*p.y;
   c+=vec3(.095,.13,.165)*smoothstep(.08,.84,p.y);
   c+=vec3(.97)*(1.-smoothstep(.095,.133,length(p.xy-vec2(-.31,.41))));
   c+=vec3(.59,.68,.84)*(1.-smoothstep(.042,.075,length(p.xy-vec2(.34,.26))));
   c+=vec3(.17,.16,.1)*(1.-smoothstep(.03,.21,length(p.xy-vec2(.24,-.62))));
   shade=1.;glow*=.25;
  }else if(kind==6){
   c+=.12*pow(max(0.,light),6.);
  }else if(kind==7){
   float a=(1.-smoothstep(.16,1.,length(p.xz)))*.42;
   gl_FragColor=vec4(vec3(.05,.035,.03)*a,a);return;
  }else if(kind==8){
   gl_FragColor=vec4(tint,1.);return;
  }
  gl_FragColor=vec4(c*shade+glow,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
 const U=k=>gl.getUniformLocation(program,k);
 const loc={rot:U('rot'),offset:U('offset'),size:U('size'),kind:U('kind'),tint:U('tint')};
 let seed=57582;
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const noise=Uint8Array.from({length:256*256},()=>random()*256);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,noise);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const {sin,cos,PI,abs,max,min,hypot}=Math;
 const lengthen=(a,s)=>a.map(v=>v*s);
 const add=(a,b)=>a.map((v,i)=>v+b[i]);
 const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
 const unit=a=>lengthen(a,1/(hypot(...a)||1));
 const axis=(yaw=0,pitch=0,roll=0)=>{
  const c=cos(yaw),s=sin(yaw),u=cos(pitch),v=sin(pitch),r=cos(roll),t=sin(roll);
  return [c*r-s*v*t,u*t,-s*r-c*v*t,-c*t-s*v*r,u*r,s*t-c*v*r,s*u,v,c*u]
 };
 const identity=axis(),vec=(m,[x,y,z])=>[0,1,2].map(i=>x*m[i]+y*m[i+3]+z*m[i+6]);
 const combine=(m,b)=>[0,3,6].flatMap(i=>vec(m,b.slice(i,i+3)));
 const at=(p,m,x,y,z)=>add(p,vec(m,[x,y,z]));
 const verts=[],indices=[];
 function vertex(p,n){verts.push(...p,...n);return verts.length/6-1}
 // A softly squared cheek, a pinched chin and tapered ears use their own normals.
 function mesh(shape,rows,cols,coatCount=0){
  const start=indices.length;
  function sample(a,b){
   const p=shape(a,b),diff=(x,y)=>add(shape(a+x,b+y),lengthen(shape(a-x,b-y),-1));
   return [p,unit(cross(diff(0,.001),diff(.001,0)))]
  }
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const k=vertex(...sample(PI*(i/rows-.5)*.99999,j/cols*PI*2));
   if(i<rows&&j<cols)indices.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)
  }
  // Tapered fur at the silhouette, attached to the moving surface.
  for(let i=0;i<coatCount;i++){
   const [p,n]=sample(Math.asin(random()*2-1),random()*2*PI);
   const dir=unit(cross(n,[random()-.5,random()-.5,random()-.5]));
   const width=.009+random()*.008;
   const tip=add(add(p,lengthen(n,.012+random()*.027)),[p[0]*.015,-.021,0]);
   const k=vertex(add(p,lengthen(dir,width)),n);
   vertex(add(p,lengthen(dir,-width)),n);vertex(tip,n);
   indices.push(k,k+1,k+2,k,k+2,k+1)
  }
  return [start*2,indices.length-start]
 }
 const sphere=(a,b)=>[cos(a)*sin(b),sin(a),cos(a)*cos(b)];
 const ball=mesh(sphere,16,24),small=mesh(sphere,9,12);
 const headMesh=mesh((a,b)=>{
  const [x,y,z]=sphere(a,b);
  return [x*(1-.075*y+.05*cos(y*5)),y,z*(1-.045*y)]
 },36,56,4700);
 const bodyMesh=mesh(sphere,24,36,2300);
 const earMesh=mesh((a,b)=>{
  const [x,y,z]=sphere(a,b),w=1-.61*y-.17*y*y;
  return [x*w,y,z*w*(z>0?.68:1)]
 },24,30,590);
 const bind=(target,data)=>{
  gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,data,gl.STATIC_DRAW)
 };
 bind(gl.ARRAY_BUFFER,new Float32Array(verts));bind(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
 for(const [key,j] of [['a',0],['n',12]]){
  const i=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,j)
 }
 const milk=[1,.966,.925],pink=[1,.61,.62],ink=[.165,.104,.112],ash=[.31,.30,.34];
 function part(p,r,m=identity,c=milk,kind=0,shape=ball){
  gl.uniform3fv(loc.offset,p);gl.uniform3fv(loc.size,r);gl.uniform3fv(loc.tint,c);
  gl.uniformMatrix3fv(loc.rot,false,m);gl.uniform1i(loc.kind,kind);
  gl.drawElements(gl.TRIANGLES,shape[1],gl.UNSIGNED_SHORT,shape[0])
 }
 function rod(a,b,r,c,kind=0){
  const d=add(b,lengthen(a,-1)),z=unit(d),x=unit(cross(z,abs(z[1])>.95?[1,0,0]:[0,1,0]));
  part(lengthen(add(a,b),.5),[r,r,hypot(...d)*.56],[...x,...cross(z,x),...z],c,kind,small)
 }
 return function frame(time,act,u,lookX,lookY){
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
  const pose=smooth(u*4.2)*smooth((1-u)*4.6);
  const wave=act==='wave'?pose:0,fish=act==='fish'?pose:0,love=act==='love'?pose:0;
  const step=wave*sin(u*PI*2),breathe=sin(time*2.34)*.64;
  const pet=pose*sin(u*PI*3.1);
  const yaw=lookX*.32+.065*sin(time*.97)-.26*step;
  const pitch=.38-.16*lookY+love*.3-.13*wave+.15*pet;
  const roll=-.045*sin(time*1.8)+love*.25*sin(PI*2.3*u)-.16*wave+fish*.075;
  const head=[-step*5+lookX*1.2,54+breathe+2.4*pet+love*3,13+pose*2];
  const basis=axis(yaw,pitch,roll);
  const h=(...xyz)=>at(head,basis,...xyz);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  part([0,.1,-3],[44,.1,37],identity,ink,7);
  gl.depthMask(true);gl.disable(gl.BLEND);
  for(let i=0;i<=30;i++){
   const f=i/30,swish=sin(time*1.9-f+.4)+1.1*wave;
   const point=[18+23*sin(f*2.22)+6*f*swish,11+30*f*f+f*swish*6,-16+13*sin(f*PI)-f*10];
   const r=6.4-1.48*f;
   part(point,[r,r,r],identity,cos(f*19)>.04?ash:[.45,.44,.485],4,small)
  }
  part([0,25,-5],[31,25.5+breathe*.37,30],axis(.13),milk,2,bodyMesh);
  for(const side of [-1,1]){
   part([side*19,14,-6],[12,13.5,17],identity,side<0?ash:milk,4);
   part([side*21,5,3],[7,5,10],identity,milk,4);
  }
  part([0,30+breathe,11],[28,22,20],axis(0,-.22),milk,2,bodyMesh);
  for(const side of [-1,1]){
   const lift=side>0?wave:0;
   const foot=[side*(12+lift*9+fish*5),6+lift*19+fish*13+step*2,21+lift*17+fish*13];
   const elbow=[side*(14+lift*4),21,15];
   rod(elbow,foot,7.4,milk,4);
   part(foot,[7.35,6.55,8.45],axis(0,-lift*.67),milk,4);
   for(let j=-1;j<=1;j++){
    part(add(foot,[j*3.6,-1+lift*3,4.3-abs(j)*.9]),[3.2,4.2,4.3],identity,milk,4,small);
    if(lift>.5)part(add(foot,[j*3.65,4.15-abs(j),7.75-abs(j)*.65]),[1.35,1.85,1.18],identity,pink,6,small)
   }
   if(lift>.5)part(add(foot,[0,-1.1,8.05]),[3.5,2.4,.95],identity,pink,6);
  }
  for(const s of [-1,1]){
   const twitch=.16*max(0,cos(time*3.2+s))**18;
   const er=combine(basis,axis(s*.13,.045,-s*(.54+twitch+pose*.19)));
   part(h(s*22.7,22,0),[12.7,19.5,9],er,milk,3,earMesh)
  }
  part(head,[31.7,28,26],basis,milk,1,headMesh);
  const blink=min(1,abs((time+2.31)%4.4-.138)*9);
  const closed=max(1-blink,wave, love);
  for(const s of [-1,1]){
   const eye=combine(basis,axis(s*.38,.026));
   const height=max(.028,1-closed);
   if(height>.12){
    part(h(s*12.5,1.1,23.4),[6.9,7.28*height,2.48],eye,ink,0);
    part(h(s*12.5,1.25,24.05),[6.36,6.79*height,2.84],eye,ink,5)
   }else{
    let prev;
    for(let i=-4;i<=4;i++){
     const x=s*12.5+i*1.78,y=1+i*i*.11;
     const tip=h(x,y,26.4*Math.sqrt(1-(x/33.25)**2-(y/28)**2));
     if(prev)rod(prev,tip,.68,ink);
     part(tip,[.64,.64,.64],basis,ink,0,small);
     prev=tip
    }
   }
  }
  part(h(0,-15.8,22),[9.1,6.85,5.3],basis,milk,4);
  for(const s of [-1,1]){
   part(h(s*5.6,-10.3,24.2),[8.2,6.5,5.5],basis,milk,4);
   for(let j=0;j<2;j++){
    const root=h(s*(17+j*2),13,18.5),mid=h(s*(20+j*3),19,19);
    rod(root,mid,.16,[.85,.785,.713]);rod(mid,h(s*(24+j*4),22-j*2,20),.105,[.85,.785,.713])
   }
   for(let j=0;j<3;j++){
    let previous=h(s*(8+j*.8),-10.1-j*1.6,29);
    for(let i=1;i<=5;i++){
     const f=i/5;
     const tip=h(s*(8+j*.8+f*(30-j*2)),-10.1-j*1.6+f*(6-j*3.1)-f*f*4,29-9*f*f);
     rod(previous,tip,.30-.12*f,[1,.98,.93],8);previous=tip
    }
   }
   rod(h(0,-12.6,29.25),h(s*2.25,-13.6,28.9),.32,[.49,.305,.27]);
   rod(h(s*2.25,-13.6,28.9),h(s*4.7,-13,28.85),.32,[.49,.305,.27]);
  }
  part(h(0,-7.55,29.22),[3.9,2.42,1.92],combine(basis,axis(0,0,PI)),pink,6,earMesh);
  for(const s of [-1,1])part(h(s*2,-7.76,30.53),[.72,.51,.33],basis,[.47,.22,.205],0,small);
  rod(h(0,-8.4,30.24),h(0,-12.6,29.25),.36,[.54,.3,.28]);
  if(fish>.02){
   const m=axis(0,.26,-.1+.11*pet),p=[0,18-10*(1-fish),39];
   const orange=[.98,.62,.22],size=fish;
   part(p,[15*size,7*size,5*size],m,orange,4);
   for(const s of [-1,1])part(at(p,m,15*size,s*3*size,0),[6*size,3.5*size,2.8*size],axis(0,0,.6*s),orange,4,small);
   part(at(p,m,-8*size,1,4.3*size),[1.55*size,1.6*size,1],m,ink);
   for(const dx of [1,6])rod(at(p,m,dx*size,-3*size,4.6*size),at(p,m,dx*size,3*size,4.6*size),.55*size,[.72,.33,.14])
  }
  if(wave>.3){
   const k=wave*(1+.32*cos(u*24));
   for(let j=0;j<3;j++){
    const a=2*PI*j/3+.32,tip=r=>[29+cos(a)*r*k,11+sin(a)*r*k,41];
    rod(tip(2.4),tip(7),.8,[.56,.9,1],8)
   }
  }
 }
}

// Reuse a single WebGL context across language, preview and theme changes.
const puffModel=(()=>{
 let mesh,observer,raf,pet,visible=false,dx=0,dy=0,x=0,y=0,last=0,then=0,action='';
 const canvas=document.createElement('canvas');
 canvas.className='pfModel';canvas.setAttribute('aria-hidden','true');
 function stop(){cancelAnimationFrame(raf);raf=0}
 function animate(now){
  raf=0;
  if(!mesh||!visible||document.hidden||!pet?.isConnected)return;
  const motion=prefs.catMotion&&!stillCats.matches;
  const u=motion&&action?Math.min(1,Math.max(0,(now-then)/1650)):1;
  if(motion&&now-last<(u<1?29:Math.abs(x-dx)+Math.abs(y-dy)>.02?35:63)){
   raf=requestAnimationFrame(animate);return
  }
  last=now;
  const dim=Math.min(448,Math.max(184,Math.round(canvas.offsetWidth*2.4)));
  if(canvas.width!==dim)canvas.width=canvas.height=dim;
  x+=(dx-x)*.28;y+=(dy-y)*.28;
  mesh(motion?now/1000:0,action,u,motion?x:0,motion?y:0);
  pet.classList.add('pfSolid');
  if(motion)raf=requestAnimationFrame(animate)
 }
 function refresh(){
  stop();last=0;
  if(visible&&!document.hidden&&mesh)raf=requestAnimationFrame(animate)
 }
 function mount(button){
  stop();observer?.disconnect();pet=button;visible=false;action='';dx=dy=x=y=0;
  if(!observer){
   observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.target===pet)visible=e.isIntersecting;
    if(visible&&mesh===undefined){
     try{mesh=puffRenderer(canvas)||null}catch(error){mesh=null;console.warn('Puff 3D',error)}
    }
    refresh()
   });
   document.addEventListener('visibilitychange',refresh);
   stillCats.addEventListener('change',refresh);
   window.addEventListener('resize',refresh);
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();pet.classList.remove('pfSolid')});
   canvas.addEventListener('webglcontextrestored',()=>{mesh=puffRenderer(canvas);refresh()})
  }
  button.prepend(canvas);observer.observe(button)
 }
 return {mount,refresh,look(a,b){dx=a;dy=b},play(id){action=id;then=performance.now();refresh()}}
})();

function initPuff(){
 const pet=$('#puffPet');
 if(!pet)return;
 puffModel.mount(pet);
 let next=0,finish,hide;
 const tricks=[
  ['wave','泡芙眯眼，伸爪击掌','Puff gives you a high five'],
  ['fish','泡芙抱住了小鱼','Puff hugs a fish'],
  ['love','泡芙歪头蹭了蹭你','Puff nuzzles you']
 ];
 const rest=()=>{
  puffModel.look(0,0);
  pet.style.removeProperty('--pfX');pet.style.removeProperty('--pfY')
 };
 pet.onpointermove=e=>{
  if(e.pointerType==='touch'||!prefs.catMotion||stillCats.matches)return;
  const {left,top,width,height}=pet.getBoundingClientRect();
  puffModel.look((e.clientX-left)/width-.5,(e.clientY-top)/height-.5);
  pet.style.setProperty('--pfX',((e.clientX-left)/width-.5)*4+'px');
  pet.style.setProperty('--pfY',((e.clientY-top)/height-.5)*3+'px')
 };
 pet.onpointerleave=rest;
 pet.onclick=()=>{
  clearTimeout(finish);clearTimeout(hide);
  const [id,zh,english]=tricks[next++%tricks.length];
  puffModel.play(id);pet.dataset.trick=id;pet.classList.add('pfNamed');
  pet.querySelector('.pfVoice').textContent=t(zh,english);
  finish=setTimeout(()=>delete pet.dataset.trick,1650);
  hide=setTimeout(()=>pet.classList.remove('pfNamed'),2200)
 }
}

function tagPanel(tags){
 if(!tags.size)return '';
 const styles=new Map([
  ['技术','code'],['GitHub','github'],['开源','branch'],['项目','folder'],['教程','articles'],
  ['Web','globe'],['UI','palette'],['网站','home'],['博客','log'],['随笔','pen'],['介绍','about']
 ]);
 const order=[...styles.keys()];
 const entries=[...tags].sort(([a,na],[b,nb])=>nb-na||
  (styles.has(a)?order.indexOf(a):order.length)-(styles.has(b)?order.indexOf(b):order.length)||a.localeCompare(b,'zh'));
 const chip=(key,name,n,icon)=>`<button data-tag="${esc(key)}" aria-pressed="false" title="${esc(name)} · ${n} ${t('篇文章','posts')}">
  ${markIcon(icon)}<span>${esc(name)}</span><small>${n}</small></button>`;
 const label=t('标签','Tags');
 return widget('tag',label+'<small>'+tags.size+'</small>',`<div class="tagGrid" role="group" aria-label="${label}">
  ${chip('',t('全部','All'),data.posts.length,'list')}
  ${entries.map(([key,n])=>chip(key,key,n,styles.get(key)||'tag')).join('')}
 </div>`,'tagPanel')
}
function journalHome(){
 const categories=feedTypes();
 const tags=new Map();
 for(const w of data.posts)for(const key of new Set(split(w.tags)))tags.set(key,(tags.get(key)||0)+1);
 const now=new Date();
 const quotes=[['行到水穷处，坐看云起时。','At the water’s end, sit and watch the clouds rise.'],['明月松间照，清泉石上流。','Moonlight through the pines, a clear stream over stone.'],['春水碧于天，画船听雨眠。','Under a jade sky, sleep to rain on the boat.'],['长风破浪会有时。','The day will come to ride the wind and waves.']];
 const quote=quotes[Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)%quotes.length];
 const left=`<div class="pane author">
 <img class="authorSky" src="${url(data.scenes.find(s=>s.cover?.includes('forest'))?.cover)||url(scenes()[scene].cover)}" alt="">
 ${url(p.decoration)?`<button id="littleCat" title="${t('摸摸小黑','Pet the cat')}"><img src="${url(p.decoration)}" alt="${t('小黑','Cat')}"></button>`:''}
 <a href="#about"><img class="authorPic"  src="${url(p.avatar)}" alt="">${esc(p.name)}</a>
 <p>${tr(p,'role')}</p>
 <div class="channels" role="group" aria-label="${t('快捷入口','Shortcuts')}">
 ${url(p.github)?`<a href="${url(p.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${ico('github')}</a>`:''}
 ${p.email?.trim()?`<button data-shortcut="copyEmail" aria-label="${t('复制邮箱','Copy email')}">${ico('mail')}</button>`:''}
 ${url(p.supportCode)?`<button data-shortcut="support" aria-haspopup="dialog" aria-label="${t('微信赞赏','Support via WeChat')}">${ico('support')}</button>`:''}
 ${url(p.contactCode)?`<button data-shortcut="contact" aria-haspopup="dialog" aria-label="${t('QQ 联系我','Contact via QQ')}">${ico('contact')}</button>`:''}
 ${douyinShortcut()}</div>
 <ul class="compactTools">${split(p.skills).map(skillTile).join('')}</ul></div>

 ${welcomeCard()}
 ${tagPanel(tags)}
 ${widget('verse',t('每日一言','Daily verse'),`<p>${t(...quote)}</p>`,'verse')}
 ${logSummary()}`;
 const right=`<div class="pane timePane"><div id="now"></div><div id="dateText"></div>
 ${data.photos.length?`<button id="picture" data-photo="0"><img alt=""><span></span></button>`:''}</div>
 ${studioStats(tags)}
 <div class="pane widget" id="calendar"></div>
 ${widget('clock',t('时间进度','Time progress'),'<div id="elapsed"></div>')}
 ${widget('articles',t('最近更新','Latest posts'),orderedPosts().slice(0,4).map(w=>`<a class="recent" href="${postLink(w)}">${tr(w)}<time>${esc(postDate(w))}</time></a>`).join(''))}`;
 const side=(label,html)=>`<details class="rail" ${desktop.matches?'open':''}><summary class="pane">${markIcon(html===left?'about':'chart')}${label}${ico('down')}</summary><div>${html}</div></details>`;
 return `<section id="work" class="desk">
 ${catShortcuts()}
 ${side(t('作者 · 欢迎来访者 · 标签','Profile · Welcome · Tags'),left)}
 <div class="center">
 <div id="features"></div>
 <div id="articles" class="pane toolbar">
 <div class="topics">${Object.entries(categories).map(([k,x])=>`<button data-feed="${k}">${x}</button>`).join('')}</div>
 <button id="layoutBtn"></button></div>
 <div id="refine"></div><div id="cards"></div><div id="pages"></div>
 </div>${side(t('相册 · 统计与日历','Photos & activity'),right)}
 </section>
 <button id="toTop" aria-label="${t('返回顶部','Back to top')}">${ico('up')}</button><div id="progress"></div>`
}
function workCard(w,featured=false){
 const cover=url(w.cover)||url(p.poster);
 return `<button class="entry pane project ${featured?'feature':''}" data-work="${data.works.indexOf(w)}">
 <div class="thumb">${cover?`<img loading="lazy" src="${cover}" alt="">`:''}${demo(w)}<b>${ico(w.video?'play':w.play?'expand':'out')}</b></div>
 <div class="blurb"><div class="eyebrow">${featured||w.featured?ico('pin')+t('精选作品','Featured'):ico('work')+t('作品','Project')}<span>${catName(w.cat)}</span></div>
 <h3>${tr(w)}</h3><p>${tr(w,'desc')}</p>${w.tools?`<div class="postMeta">${esc(w.tools)}${ico('out')}</div>`:''}</div></button>`;
}
function postCard(w){
 const summary=rawText(w,'desc')||plain(w).slice(0,115);
 return `<a class="entry pane" href="${postLink(w)}">${url(w.cover)?`<div class="thumb"><img loading="lazy" src="${url(w.cover)}" alt=""></div>`:''}
 <div class="blurb"><div class="eyebrow">${w.pinned?ico('pin')+t('置顶','Pinned'):ico('articles')}${feedTypes()[w.category]||t('文章','Article')}<span>${esc(split(w.tags).slice(0,2).join(' · '))}</span></div>
 <h3>${tr(w)}</h3><p>${esc(summary)}</p>${postMeta(w)}</div></a>`
}
function setFeed(mode,scroll=true){
 feed=mode;day=tag=tool='';cat='all';pageNum=1;cards();drawCalendar();
 if(scroll)$('#articles').scrollIntoView()
}
function drawCards(){
 const home=feed==='all',works=feed==='works';
 const featured=data.works.filter(w=>w.featured);
 $('#features').innerHTML=home&&pageNum===1?featured.map(w=>workCard(w,true)).join(''):'';
 const projects=works?matchingWorks():data.works.filter(w=>home?!w.featured:feed==='ai'&&w.cat==='ai');
 const posts=orderedPosts().filter(w=>(home||feed==='posts'||w.category===feed)&&(!tag||split(w.tags).includes(tag))&&(!day||postDate(w)===day));
 const list=[...posts.map(postCard),...projects.map(w=>workCard(w))];
 const pages=Math.ceil(list.length/8);
 pageNum=Math.min(pageNum,pages||1);
 $('#cards').classList.toggle('rows',rowsMode);
 $('#cards').innerHTML=list.slice((pageNum-1)*8,pageNum*8).join('')||`<div class="empty pane">${t('暂无匹配内容','No matches')} <button data-feed="${works?'works':'all'}">${t('查看全部','Show all')}</button></div>`;
 $('#pages').innerHTML=pages>1?Array.from({length:pages},(_,i)=>`<button class="pane" data-page="${i+1}" aria-pressed="${i+1===pageNum}">${i+1}</button>`).join(''):'';
 $$('[data-feed]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.feed===feed));
 $$('[data-tag]').forEach(b=>b.setAttribute('aria-pressed',String(!day&&tag===b.dataset.tag&&(tag!==''||feed==='posts'||home))));
 $('#layoutBtn').innerHTML=ico(rowsMode?'work':'list');
 $('#layoutBtn').title=rowsMode?t('双列卡片','Grid'):t('单列列表','List');
 $('#layoutBtn').setAttribute('aria-label',$('#layoutBtn').title);
 $('#refine').innerHTML=works?`<select id="kind" aria-label="${t('分类','Category')}">${['all','ad','ue','play','ai','tools'].map(k=>`<option value="${k}">${catName(k)}</option>`).join('')}</select><select id="tools" aria-label="${t('软件','Tool')}"><option value="">${t('所有软件','All tools')}</option>${[...new Set(data.works.flatMap(w=>split(w.tools)))].map(v=>`<option>${esc(v)}</option>`).join('')}</select>`:tag||day?`<button class="pane" data-feed="posts">${esc(tag||day)} ×</button>`:'';
 if(works){
  const clear=t('清除筛选','Clear filters');
  const unit=t('件作品',projects.length===1?'project':'projects');
  const reset=cat!=='all'||tool?`<button data-feed="works" title="${clear}" aria-label="${clear}">${ico('close')}</button>`:'';
  $('#refine').insertAdjacentHTML('beforeend',`<div class="workCount" role="status"><span>${projects.length}<span class="unit"> ${unit}</span></span>${reset}</div>`);
  $('#kind').value=cat;$('#tools').value=tool;
  $('#kind').onchange=e=>{cat=e.target.value;pageNum=1;cards();$('#kind').focus({preventScroll:true})};
  $('#tools').onchange=e=>{tool=e.target.value;pageNum=1;cards();$('#tools').focus({preventScroll:true})}
 }
}

function drawCalendar(){
 const box=$('#calendar');if(!box)return;
 const y=calendarMonth.getFullYear(),m=calendarMonth.getMonth(),today=localDate(new Date());
 const dates=new Set(data.posts.map(postDate));
 const first=new Date(y,m,1).getDay();
 box.innerHTML=`<div class="month"><button data-step="-1" aria-label="${t('上月','Previous')}">‹</button>
 <button id="latestMonth" title="${t('跳到最近发文月份','Latest active month')}">${markIcon('calendar')}${y} · ${two(m+1)}</button><button data-step="1" aria-label="${t('下月','Next')}">›</button></div>
 <div class="week">${[...t('日一二三四五六','SMTWTFS')].map(v=>`<b>${v}</b>`).join('')}${'<i></i>'.repeat(first)}
 ${Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>{
 const d=localDate(new Date(y,m,i+1));
 return `<button data-day="${d}" ${dates.has(d)?'':'disabled'} class="${today===d?'today':''}" aria-pressed="${day===d}">${i+1}</button>`
 }).join('')}</div>${dates.size?`<button data-latest class="calendarJump">${t('最近发文','Last post')} · ${esc([...dates].sort().at(-1))}</button>`:''}`
}
function clockTick(){
 if(!$('#now')||document.hidden)return;
 const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=n.getDate();
 $('#now').textContent=two(n.getHours())+':'+two(n.getMinutes());
 $('#dateText').textContent=n.toLocaleDateString(en?'en-US':'zh-CN',{month:'long',day:'numeric',weekday:'short'});
 $('#elapsed').innerHTML=[[t('今日','Day'),new Date(y,m,d),new Date(y,m,d+1)],[t('本月','Month'),new Date(y,m,1),new Date(y,m+1,1)],[t('今年','Year'),new Date(y,0),new Date(y+1,0)]].map(([label,start,end])=>{
 const v=((n-start)*100/(end-start)).toFixed(1);
 return `<div class="lineBtn">${label}<span>${v}%</span></div><div class="meter"><i style="width:${v}%"></i></div>`
 }).join('')
}
function rotatePhoto(){
 if(!$('#picture')||document.hidden||picture>=0&&$('#picture').matches(':hover,:focus'))return;
 picture=(picture+1)%data.photos.length;
 const w=data.photos[picture];
 $('#picture').dataset.photo=picture;
 $('#picture img').src=url(w.cover);$('#picture span').innerHTML=tr(w)
}
// Keep decorative motion local to visible groups, even after a language or preview refresh.
const stillCats=matchMedia('(prefers-reduced-motion: reduce)');
const visibleCats=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const item of entries)item.target.classList.toggle('catsVisible',item.isIntersecting)
});
function initCatMotion(){
 visibleCats?.disconnect();
 for(const group of $$('.catStrip,.footerCats')){
  if(visibleCats)visibleCats.observe(group);
  else group.classList.add('catsVisible');
  for(const [i,cat] of [...group.querySelectorAll('.catJump,.edgeCat')].entries()){
   cat.style.setProperty('--catDelay',-(i*1.37+.3)+'s');
   cat.style.setProperty('--catCycle',(4.6+(i%4)*.46)+'s');
   const react=()=>{
    if(stillCats.matches||!prefs.catMotion||!prefs.sticker)return;
    const head=cat.querySelector('.catReact');
    if(!head||head.getAnimations().some(a=>a.playState==='running'))return;
    head.animate(['none',`translateY(-6px) rotate(${i%2?6:-6}deg)`,'translateY(1px)','none'].map(transform=>({transform})),{duration:570,easing:'ease-out'});
    const paw=cat.querySelector('.catPaw');
    paw?.animate([{transform:'none'},{transform:'translateY(-12px) rotate(-23deg)'},{transform:'translateY(-9px) rotate(14deg)'},{transform:'none'}],{duration:630});
   };
   cat.onpointerenter=e=>{if(e.pointerType!=='touch')react()};
   cat.onpointerdown=react;
   cat.onfocus=react
  }
 }
}
function initJournal(){
 initCatMotion();initPuff();
 try{rowsMode=localStorage.zyLayout==='list'}catch{}
 picture=-1;rotatePhoto();clockTick();drawCalendar();cards();initLife();
 $('#layoutBtn').onclick=()=>{rowsMode=!rowsMode;try{localStorage.zyLayout=rowsMode?'list':'grid'}catch{}cards()};
 $('#toTop').onclick=()=>window.scrollTo({top:0});
}
function updateProgress(){
 const pct=100*Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
 $('#progress').style.width=pct+'%';
 $('#toTop').hidden=scrollY<400||document.documentElement.scrollHeight-innerHeight-scrollY<74
}
function goPost(w){if(w)visitSection(postLink(w))}
function openPostByHash(){
 const w=data.posts.find(x=>postLink(x)===location.hash);
 if(w)readPost(w);
 else{history.replaceState(null,'','#articles');closePost()}
}
function closePost(){
 document.body.classList.remove('reading');
 $('#reader').hidden=true;$('#reader').replaceChildren();document.title=p.name+' · '+rawText(p,'role');
 syncVideo();
 scrollState()
}
function readPost(w,preview=false){
 const reader=$('#reader'),keep=preview&&reader.dataset.key===w.id?scrollY:0;
 document.body.classList.add('reading');reader.hidden=false;reader.dataset.key=w.id||'';
 document.title=rawText(w,'title')+' · '+p.name;
 const sorted=orderedPosts(),index=sorted.findIndex(x=>x.id===w.id);
 const related=sorted.filter(v=>v.id!==w.id&&(v.category===w.category||split(w.tags).some(tag=>split(v.tags).includes(tag)))).slice(0,3);
 const linked=data.works.filter(x=>w.related?.includes(x.id));
 const next=(v,label)=>v?`<a href="${postLink(v)}"><small>${label}</small>${tr(v)}</a>`:'<span></span>';
 reader.innerHTML=`<div class="pane sheet">
 <div class="readerLinks"><a class="back" href="#articles">← ${t('文章列表','All posts')}</a>${copyAction(postLink(w))}</div>
 <h1>${tr(w)}</h1>${postMeta(w)}
 <div class="cloud">${split(w.tags).map(x=>`<span># ${esc(x)}</span>`).join('')}</div>
 ${url(w.cover)?`<img class="readCover" src="${url(w.cover)}" alt="">`:''}
 <div class="prose">${renderMarkdown(rawText(w,'body'))}</div>
 ${url(w.play)?`<iframe sandbox="allow-scripts" loading="lazy" allowfullscreen src="${url(w.play)}" title="${tr(w)}"></iframe>`:''}
 ${linked.length?`<h3>${t('关联作品','Projects')}</h3><div class="readLinks">${linked.map(x=>`<button data-work="${data.works.indexOf(x)}">${tr(x)} ↗</button>`).join('')}</div>`:''}
 <div class="nextRead">${next(sorted[index-1],t('上一篇','Previous'))}${next(sorted[index+1],t('下一篇','Next'))}</div></div>
 <div class="toc"><div id="outline"></div>${related.length?widget('articles',t('相关推荐','Related'),related.map(x=>`<a class="recent" href="${postLink(x)}">${tr(x)}</a>`).join('')):''}</div>`;
 const heads=$$('.prose :is(h1,h2,h3,h4,h5,h6)');
 if(heads.length)$('#outline').innerHTML=widget('list',t('目录','Contents'),heads.map((x,i)=>`<button class="recent" data-head="${i}">${esc(x.textContent)}</button>`).join(''));
 $$('.prose a').forEach(a=>{if(a.getAttribute('href').startsWith('#')){a.onclick=e=>{e.preventDefault();heads.find(x=>x.textContent===a.textContent)?.scrollIntoView()}}else{a.target='_blank';a.rel='noopener noreferrer'}});
 if(innerWidth<=1100&&heads.length&&related.length)reader.querySelector('.sheet').append(reader.querySelector('.toc>.widget'));
 $$('.prose img').forEach(im=>{im.loading='lazy';im.onclick=()=>openBox(media(im.getAttribute('src'),esc(im.alt)),im.alt)});
 window.scrollTo({top:keep,behavior:'instant'});syncVideo();scrollState()
}
function initLife(){
 const albums=[...new Set(data.photos.map(x=>x.album).filter(Boolean))];
 $('#life').innerHTML=sectionHeading('life')+`<div class="album"><div class="cloud"><button data-album="">${t('全部','All')}</button>${albums.map(x=>`<button data-album="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="photos"></div></div>`;
 $('#guestbook').innerHTML=sectionHeading('guestbook')+`<div class="withProfile">${profileAside()}<div class="pane noteBox"><h3>${ico('mail')} ${t('给我留言','Leave a message')}</h3>
 <p>${t('草稿只保存在此浏览器。要发给我，请选择「邮件留言」，再在邮箱里确认发送。','Local notes stay in this browser. To reach me, send your note through your email app.')}</p>
 <form id="noteForm"><input name="nick" maxlength="32" placeholder="${t('昵称（选填）','Your name (optional)')}"><textarea required maxlength="600" name="message" placeholder="${t('写点什么…','Write a note…')}"></textarea>
 <div><button type="submit">${t('保存草稿','Save draft')}</button>${p.email?`<button type="button" id="sendMail">${t('邮件留言','Send by email')} ↗</button>`:''}</div><output role="status"></output></form><div id="notes"></div></div></div>`;
 showAlbum('');
 let notes=[],edit=-1;
 try{notes=JSON.parse(localStorage.zyNotes||'[]')}catch{}
 const form=$('#noteForm'),{nick,message}=form.elements;
 function draw(){
 $('#notes').innerHTML=notes.map((n,i)=>`<div><b>${esc(n.nick||t('访客','Guest'))}</b> · ${esc(n.date)}<p>${esc(n.text)}</p><button data-edit="${i}">${t('编辑','Edit')}</button> <button data-del="${i}">${t('删除','Delete')}</button></div>`).join('')
 }
 function commit(items){
 try{localStorage.zyNotes=JSON.stringify(items);notes=items;edit=-1;form.reset();draw();form.querySelector('output').textContent=t('草稿已保存到此浏览器','Draft saved in this browser')}
 catch{form.querySelector('output').textContent=t('浏览器无法保存，请复制留言。','Storage unavailable. Please copy your note.')}
 }
 form.onsubmit=e=>{e.preventDefault();if(!message.value.trim())return;
 const n={nick:nick.value.trim(),text:message.value.trim(),date:localDate(new Date())};
 const items=[...notes];if(edit<0)items.unshift(n);else items[edit]=n;commit(items)};
 $('#notes').onclick=e=>{const {del,edit:i}=e.target.dataset;
 if(del!=null&&confirm(t('删除这条草稿？','Delete this note?')))commit(notes.filter((_,j)=>j!==+del));
 if(i!=null){edit=+i;nick.value=notes[i].nick;message.value=notes[i].text;message.focus()}};
 if($('#sendMail'))$('#sendMail').onclick=()=>{if(form.reportValidity())location.href='mailto:'+p.email.trim()+'?subject='+encodeURIComponent(t('网站留言','Portfolio note'))+'&body='+encodeURIComponent(message.value+'\n'+nick.value)};
 draw()
}
function showAlbum(album){
 $$('.album [data-album]').forEach(b=>b.setAttribute('aria-pressed',album===b.dataset.album));
 $('.album .photos').innerHTML=data.photos.map((w,i)=>album&&w.album!==album?'':`<button data-photo="${i}"><img loading="lazy" src="${url(w.cover)}" alt="${tr(w)}"><span>${tr(w)}</span></button>`).join('')
}
function startJournal(){
 setInterval(clockTick,15000);setInterval(rotatePhoto,6500);
 desktop.onchange=()=>$$('.rail').forEach(x=>x.open=desktop.matches);
 document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(b.id==='littleCat'&&prefs.catMotion&&!reduce.matches)b.animate([{transform:'rotate(0)'},{transform:'translateY(-12px) rotate(18deg)'},{transform:'rotate(-8deg)'},{transform:'none'}],{duration:550});
 if(a.feed){
  if(b.closest('.catStrip')&&a.feed==='works')visitSection('#work');
  else {setFeed(a.feed);scrollState()}
 }
 if(a.tag!=null||a.day){feed='posts';tag=tag===a.tag?'':a.tag||'';day=a.day||'';pageNum=1;cards();drawCalendar();$('#articles').scrollIntoView()}
 if(a.step||a.latest!=null||b.id==='latestMonth'){
 const d=data.posts.map(postDate).sort().at(-1);
 calendarMonth=a.step?new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+Number(a.step),1):d?new Date(d+'T00:00:00'):new Date();
 drawCalendar()
 }
 if(a.page){pageNum=Number(a.page);cards();$('#articles').scrollIntoView()}
 if(a.head!=null)$$('.prose :is(h1,h2,h3,h4,h5,h6)')[a.head].scrollIntoView();
 if(a.album!=null)showAlbum(a.album);

 });
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 if(prefs.intro&&!reduce.matches&&url(p.decoration)&&!location.hash&&!location.search&&parent===window){
 const intro=document.createElement('div');intro.className='inkIntro';
 intro.innerHTML=`<img src="${url(p.decoration)}" alt="">${esc(p.name)}`;
 document.body.append(intro);setTimeout(()=>intro.remove(),1100)
 }
 let last=0;
 addEventListener('scroll',()=>{
 if(activeSection||!prefs.leaves||reduce.matches||document.body.classList.contains('reading')||performance.now()-last<850||scrollY<innerHeight*.5)return;
 last=performance.now();
 const leaf=document.createElement('img');leaf.src='assets/leaf.svg';leaf.alt='';leaf.className='drift';leaf.style.left=(Math.random()>.5?95:3)+'%';document.body.append(leaf);setTimeout(()=>leaf.remove(),5100)
 },{passive:true});
}


function openPhoto(i){
 const indexes=$$('.album [data-photo]').map(x=>Number(x.dataset.photo));
 const list=activeSection==='life'&&indexes.includes(i)?indexes:data.photos.map((_,idx)=>idx);
 const w=data.photos[i],n=list.length,pos=list.indexOf(i);if(!w)return;
 if(n===1){openBox(media(w.cover,tr(w))+'<div class="caption">'+tr(w)+'</div>',tr(w));return}
 openBox(media(w.cover,tr(w))+`<div class="caption photoBar">
 <button data-photo="${list[(pos+n-1)%n]}" aria-label="${t('上一张','Previous photo')}">‹</button>
 ${tr(w)} · ${pos+1} / ${n}
 <button data-photo="${list[(pos+1)%n]}" aria-label="${t('下一张','Next photo')}">›</button></div>`,tr(w))
}


// Independent sections use fragment URLs so they work under /zhouyou/ and file://.
const sectionMap=[
 ['life','life','生活相册','Gallery','image'],
 ['diary','life','日常随笔','Journal','articles'],
 ['guestbook','life','留言板','Guestbook','mail'],
 ['about','about','关于我','About me','about'],
 ['skills','about','技能与成长','Skills & growth','work'],
 ['changelog','about','更新日志','Changelog','log'],
 ['site','about','关于本站','About this site','articles']
];
let activeSection='',menuTimer;
function sectionLinks(group){
 return sectionMap.filter(x=>x[1]===group).map(([id,,cn,eng,icon])=>`<a href="#${id}">${markIcon(icon)}${t(cn,eng)}</a>`).join('')
}
function navItem([id,z,e]){
 const link=`<a href="#${id}">${markIcon(id)}${t(z,e)}</a>`;
 if(id!=='life'&&id!=='about')return link;
 return `<div class="navGroup" data-group="${id}">${link}<button class="disclose" aria-controls="menu-${id}" aria-label="${t(z+'子菜单',e+' menu')}" aria-expanded="false">${ico('down')}</button><div class="subLinks" id="menu-${id}" hidden>${sectionLinks(id)}</div></div>`
}
function expandMenu(group){
 clearTimeout(menuTimer);
 $$('.navGroup').forEach(el=>{
  el.querySelector('.disclose').setAttribute('aria-expanded',el===group);
  el.querySelector('.subLinks').hidden=el!==group
 })
}
function bindMenus(){
 for(const el of $$('.navGroup')){
  el.onpointerenter=e=>{
   if(e.pointerType==='mouse'&&innerWidth>760){panel();expandMenu(el)}
  };
  el.onpointerleave=()=>{if(innerWidth>760)menuTimer=setTimeout(()=>expandMenu(null),155)};
  el.onfocusout=e=>{if(!el.contains(e.relatedTarget))expandMenu(null)};
  el.querySelector('.disclose').onclick=e=>{
   e.stopPropagation();panel();
   const open=el.querySelector('.subLinks').hidden||innerWidth>760&&e.pointerType==='mouse';
   expandMenu(open?el:null)
  }
 }
}
function sectionHeading(id){
 const [,group,z,e]=sectionMap.find(x=>x[0]===id);
 return `<div class="sectionHead">${heading(z,e)}<div class="sectionTabs">${sectionLinks(group)}</div></div>`
}
function profileAside(){
 return `<aside class="profileAside pane"><a href="#about"><img src="${url(p.avatar)}" alt="">${esc(p.name)}</a><p>${tr(p,'role')}</p><div>${sectionLinks('life')}</div></aside>`
}
function journalStream(){
 const posts=data.posts.filter(w=>w.category==='life').sort((a,b)=>postDate(b).localeCompare(postDate(a)));
 return `<div class="stream">${posts.map(w=>`<article class="pane"><time>${ico('calendar')}${esc(postDate(w))}</time><h3><a href="${postLink(w)}">${tr(w)}</a></h3><p>${esc(rawText(w,'desc')||plain(w).slice(0,280))}</p>
 ${url(w.cover)?`<a href="${postLink(w)}"><img loading="lazy" src="${url(w.cover)}" alt="${tr(w)}"></a>`:''}
 <a class="readStory" href="${postLink(w)}">${t('阅读全文','Read more')} ${ico('right')}</a></article>`).join('')||`<div class="pane empty">${t('暂时还没有随笔','No journal entries yet')}</div>`}</div>`
}
function aboutSections(){
 return `<section id="skills" class="channel block">${sectionHeading('skills')}
 <article class="pane growthDoc">
 <div class="docTitle">${ico('life')} README.md <small>${t('公开 · 持续更新','Public · Updated regularly')}</small></div>
 <blockquote>${t('“怎样让观众看完一段画面，就想亲手试一试？”','“What makes someone want to try a game after watching a single scene?”')}</blockquote>
 <p>${t('你好，我是','Hi, I’m ')}<strong>${esc(p.name)}</strong>${t('。我把镜头、动效和代码用在游戏广告里，既做画面，也设计玩家的第一次互动。','. I bring cinematography, motion design and code together in game ads, from the first shot to the player’s first interaction.')}</p>
 <h3>${t('常用工具','Creative toolkit')}</h3>
 <ul class="skillGrid">${split(p.skills).map(x=>`<li>${skillTile(x).replace('<li ','<div ').replace('</li>','</div>')}${esc(x)}</li>`).join('')}</ul>
 <h3>${t('成长时间线','Timeline')}</h3>
 <ol class="historyLine">${data.timeline.map(w=>`<li><time>${esc(w.date)}</time><span>${tr(w)}</span></li>`).join('')||`<li>${t('暂无记录','No entries yet')}</li>`}</ol>
 </article></section>
 <section id="changelog" class="channel block">${sectionHeading("changelog")}<div id="logContent"></div></section>
 <section id="site" class="channel block">${sectionHeading('site')}
 <div class="siteStory pane sectionSheet"><img src="assets/hills.svg" alt="">
 <h3>${esc(p.name)}</h3>
 <p>${t('这里收藏我的游戏广告、交互试玩和创意工具，也记录我在制作过程中遇到的问题和生活里的小事。','This is where I share game ads, playable demos, creative tools and notes from everyday life.')}</p>
 <p>${t('网站用 HTML、CSS 和 JavaScript 搭建，文章和作品通过本地编辑器整理，静态页面托管在 GitHub Pages。','I build these pages with HTML, CSS and JavaScript, edit posts and projects locally, and host the site on GitHub Pages.')}</p>
 <p>${t('页面布局参考了','The layout takes inspiration from')} <a href="https://rainzt.cn/" target="_blank" rel="noopener">朝朝听雨 ↗</a> ${t('和','and')} <a href="https://github.com/Jarvis0227/Aemeath" target="_blank" rel="noopener">Aemeath ↗</a>${t('。','.')}</p>
 <div class="readLinks"><a href="#work">${t('浏览作品','Work')} →</a><a href="#guestbook">${t('前往留言板','Guestbook')} →</a>
 <a class="timeMachine" href="${location.hostname==='zhouyouzhiai.github.io'?'classic/':'https://zhouyouzhiai.github.io/zhouyou-classic/'}">${markIcon('clock')}${t('时光机 · 回到旧版','Time machine · Classic site')}</a></div></div></section>`
}
function setSection(id){
 if(id.startsWith('changelog/'))id='changelog';
 const item=sectionMap.find(x=>x[0]===id);
 activeSection=item?item[0]:'';
 if(activeSection==='changelog')renderChangelog();
 document.body.classList.toggle('insideSection',!!item);
 $$('.channel').forEach(el=>el.classList.toggle('current',el.id===activeSection));
 $$('.subLinks a,.sectionTabs a,.profileAside div a').forEach(a=>{
  if(item&&a.hash==='#'+activeSection)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current')
 });
 document.title=p.name+' · '+(item?t(item[2],item[3]):rawText(p,'role'));
 syncVideo();scrollState()
}
function rememberPosition(card=null){
 if(parent!==window)return;
 const position={y:scrollY,feed,cat,tool,tag,day,pageNum,card,album:$('.album [aria-pressed=true]')?.dataset.album||''};
 history.replaceState({...history.state,position},'')
}
function visitSection(hash){
 rememberPosition();
 if(location.hash!==hash)history.pushState(null,'',hash);
 else history.replaceState(null,'',hash);
 route()
}


const logTypes={
 major:['重大','Major'],feature:['功能','Feature'],improve:['优化','Polish'],fix:['修复','Fix'],content:['内容','Content']
};
function logEntries(){
 return [...(data.changelog||[])].sort((a,b)=>(b.date||'').localeCompare(a.date||''))
}
function logKind(w){return Object.hasOwn(logTypes,w.kind)?w.kind:'content'}
function logBadge(k){return `<span class="logBadge" data-kind="${k}">${t(...logTypes[k])}</span>`}
function logLink(w){return '#changelog/'+encodeURIComponent(w.id)}
function logDate(w){return `<time datetime="${esc(w.date)}">${esc(w.date).replaceAll('-','.')}</time>`}
function logSummary(){
 const logs=logEntries();
 if(!logs.length)return '';
 const latest=logs.slice(0,3).map((w,i)=>`<a href="${logLink(w)}">${i===0||logs[i-1].date!==w.date?logDate(w):''}<span>${logBadge(logKind(w))}<b>${tr(w)}</b></span></a>`).join('');
 return widget('log',t('更新日志','Changelog'),`<div class="latestLogs">${latest}</div><a class="allLogs" href="#changelog">${t('查看全部','View all')}<span>${logs.length} ${ico('right')}</span></a>`,'logSummary')
}
function renderChangelog(){
 const container=$('#logContent'),logs=logEntries();
 const kinds=Object.keys(logTypes).filter(k=>logs.some(w=>logKind(w)===k));
 const record=w=>`<article class="logRecord${location.hash===logLink(w)?' logTarget':''}" data-kind="${logKind(w)}">
 <div>${logDate(w)}${logBadge(logKind(w))}</div><h3>${tr(w)}</h3>${rawText(w,'desc')?`<p>${tr(w,'desc')}</p>`:''}</article>`;
 const modes=[['time','clock',t('时间线','Timeline')],['groups','work',t('分类视图','By type')]];
 container.innerHTML=`<div class="logTools pane"><strong>${logs.length} ${t('条记录','changes')}</strong><div>${modes.map(([k,icon,label])=>`<button data-logmode="${k}">${ico(icon)}${label}</button>`).join('')}</div></div>
 <div class="pane logSheet"><div class="logFilters"><button data-filter="all">${t('全部','All')}</button>${kinds.map(k=>`<button data-filter="${k}">${logBadge(k)}</button>`).join('')}</div><div class="logList"></div></div>`;
 let filter='all',mode='time';
 function draw(){
  const selected=logs.filter(w=>filter==='all'||logKind(w)===filter);
  const list=container.querySelector('.logList');
  list.classList.toggle('logGroups',mode==='groups');
  container.querySelector('.logFilters').hidden=mode==='groups';
  container.querySelector('strong').textContent=(selected.length===logs.length?logs.length:selected.length+' / '+logs.length)+' '+t('条记录','changes');
  container.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',filter===b.dataset.filter));
  container.querySelectorAll('[data-logmode]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.logmode));
  list.innerHTML=!logs.length?`<p>${t('暂无更新','No changes yet')}</p>`:mode==='groups'?kinds.map(k=>{
   const group=logs.filter(w=>logKind(w)===k);
   return `<div><h4>${logBadge(k)} · ${group.length}</h4>${group.map(record).join('')}</div>`
  }).join(''):selected.map(record).join('')
 }
 container.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.logmode){mode=b.dataset.logmode;filter='all'}
  if(b.dataset.filter)filter=b.dataset.filter;
  draw()
 };
 draw()
}


// Outlines, color washes and accents share a 24-unit grid.
const journalMarks={
 home:['sky','M2 11 11 3.5Q12 2.6 13 3.5L22 11M5 9.5V19Q5 21 7 21H17Q19 21 19 19V9.5','M5 10 12 4 19 10V20H5Z','M10 20v-6h4v6'],
 work:['mint','M3 9h18v10q0 2-2 2H5q-2 0-2-2ZM3 9 2 5 20 1.8l1 4Z M7 4.2l3 3.4m3-4.5 3 3.4','M3 9h18v11H3Z','M10 12.4 15 15l-5 2.6Z'],
 articles:['iris','M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6Zm0 0v15','M12 6Q16 3 22 4v15q-6-1-10 2Z','M16 4.4v7l2-1.6 2 1.2V4'],
 life:['apricot','M3 9h14v5q0 5-5 5H8q-5 0-5-5ZM17 10h2q3 0 2 3.5-.6 2.5-4 2.5M2 21h18','M3 10h14v5q0 4-5 4H8q-5 0-5-4Z','M7 6C5 4 9 4 8 2m4 4c-2-2 2-2 1-4M9 13h2'],
 about:['mint','M4 10 4.5 3l5 3q2.5-.6 5 0l5-3 .5 7c3.2 5.8-.6 11-8 11S.8 15.8 4 10Z','M4 10 4.5 3l5 3q2.5-.6 5 0l5-3 .5 7c3.2 5.8-.6 11-8 11S.8 15.8 4 10Z','M8 12v2m8-2v2m-5 2q1 1.3 2 0'],
 chart:['sky','M2 21h20M4 21v-8h3v8m4 0V9h3v12m4 0V11h3v10','M4 13h3v8H4zM11 9h3v12h-3zm7 2h3v10h-3z','M3 9l6-5 5 2 6-4'],
 folder:['sky','M2.5 7V5q0-2 2-2H9l3 3h7.5q2 0 2 2v10q0 2-2 2h-15q-2 0-2-2Z','M3 9h18v10H3Z','M3 9h8'],
 tag:['iris','M3 4q0-1 1-1h8l9 9q1 1 0 2l-7 7q-1 1-2 0l-9-9ZM7.5 6a1.5 1.5 0 1 0 .01 0Z','M12 4l9 9-8 8-9-9Z','M12 16l4-4'],
 pen:['sky','M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1Zm9-9 5 5','M5 15 14 6l4 4-9 9Z','M13 21h8M5 15l4 4'],
 image:['mint','M3 6q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2ZM3 17l6-6 5 5 3-3 4 4','M3 17l6-6 5 5 3-3 4 4v3H3Z','M16 7.4a1.3 1.3 0 1 0 .01 0Z'],
 mail:['sky','M2 6q0-2 2-2h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2ZM3 6l9 7 9-7','M3 6l9 7 9-7v13H3Z','M3 18l5-5m8 0 5 5'],
 clock:['iris','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z','M12 3a9 9 0 0 1 8 13L12 12Z','M12 6v6l4 2'],
 calendar:['iris','M3 7q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2ZM3 10h18M8 3v4m8-4v4','M4 6h16v4H4Z','M9 15l2 2 4-4'],
 announce:['sky','M5 8h4l8-5v16l-8-5H5a3 3 0 0 1 0-6ZM9 8v6m-4 0 2 7h3l-2-7','M9 8l8-5v16l-8-5Z','M20 8l2-2m-2 5h2m-2 3 2 2'],
 log:['mint','M8 4h11q2 0 2 2v12q0 2-2 2H8q-2 0-2-2V6q0-2 2-2ZM3 8h5m-5 4h5m-5 4h5','M7 5h4v14H7Z','M12 9h5m-5 4h4'],
 search:['sky','M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 6 6','M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z','M6 9q.6-2.4 3-3'],
 verse:['apricot','M4 17v-6q0-6 7-6l-2 3q-2 0-2 3h3v6Zm10 0v-6q0-6 7-6l-2 3q-2 0-2 3h3v6Z','M4 11h6v6H4zm10 0h6v6h-6Z','M5 21h14']
};
function markIcon(name){
 const paths=journalMarks[name];
 if(!paths)return ico(name);
 const [tone,outline,wash,detail]=paths;
 return `<svg class="i uiMark ${tone}" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path class="markWash" d="${wash}" stroke="none"/><path d="${outline}"/><path class="markDetail" d="${detail}"/></svg>`
}
function studioStats(tags){
 const metrics=[
 ['articles',t('文章','Posts'),data.posts.length],
 ['work',t('作品','Projects'),data.works.length],
 ['folder',t('分类','Categories'),new Set(data.posts.map(w=>w.category)).size],
 ['tag',t('标签','Tags'),tags.size],
 ['pen',t('总字数','Words'),data.posts.reduce((n,w)=>n+words(w),0).toLocaleString()]
 ];
 const ornament=`<svg class="statTrace" viewBox="0 0 100 65" fill="none" aria-hidden="true"><path d="M4 52 27 29l20 18 29-32 18 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g fill="currentColor"><circle cx="4" cy="52" r="3"/><circle cx="27" cy="29" r="3"/><circle cx="47" cy="47" r="3"/><circle cx="76" cy="15" r="3"/><circle cx="94" cy="27" r="3"/></g></svg>`;
 return widget('chart',t('创作统计','Studio stats'),ornament+metrics.map(([icon,label,count])=>`<div class="lineBtn">${markIcon(icon)}${label}<b>${count}</b></div>`).join(''),'statCard')
}

// The cats' paws rest across the top border. This is a single decorative SVG.
function footerCats(){
 const star=(x,y,size=1,color='#ffce79')=>`<path transform="translate(${x} ${y}) scale(${size})" fill="${color}" stroke="#fff6d9" stroke-width="1.3" d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9Z"/>`;
 const eye=(x,dx)=>`<g transform="translate(${x} 0)" stroke="none"><g class="catBlink">
  <ellipse rx="17.2" ry="18.5" fill="#fffbea"/>
  <g transform="translate(${dx} 1)"><ellipse rx="13.5" ry="15" fill="#171820"/>
   <path fill="#56656b" d="M-11 5Q-7 17 4 13Q11 11 12 5Q1 11-11 5"/>
   <circle cx="-5" cy="-6" r="4" fill="white"/><circle cx="5" cy="6" r="1.9" fill="#f8ecd6"/>
  </g></g></g>`;
 const eyes={
  wonder:star(-20,0,1.53)+star(20,0,1.53),
  curious:eye(-20,0)+eye(20,0)+'<ellipse cy="17" rx="4" ry="5" fill="#fca69c"/>',
  love:[-20,20].map(x=>`<path transform="translate(${x} -1)" fill="#ff95a8" stroke="#ffc4cf" stroke-width="1.5" d="M0 13C-26-4-8-19 0-9C8-19 26-4 0 13Z"/>`).join(''),

  sleep:'<path stroke="#f7e6ce" stroke-width="3.8" fill="none" d="M-31 3q10 9 22 0M9 3q11 9 22 0"/>',
  happy:'<path stroke="#fff4d8" stroke-width="4.6" fill="none" d="M-32 2q11-15 23-1M9 1Q21-13 32 2"/>',
  wink:eye(-20,2)+'<path stroke="#fff4d8" stroke-width="4.4" fill="none" d="M9 2q12-11 22 0"/>',
  right:eye(-20,3)+eye(20,3),left:eye(-20,-3)+eye(20,-3),front:eye(-20,1.6)+eye(20,-1.6)
 };
 const gear={
  crown:'<path fill="#ffd169" stroke="#965a36" d="M-19-30L-24-53L-9-44L0-61L10-44L25-53L19-30Q0-34-19-30Z"/><path fill="#ff877d" d="M0-49L5-43L0-37L-5-43Z"/><path stroke="#fff5bb" d="M-13-36Q0-39 13-36"/>',
  fish:'<g transform="translate(0 -43) rotate(7)"><path fill="#8bd9d5" d="M-20 0Q-6-22 17-4L29-12V11L17 4Q-5 22-20 0Z"/><path fill="none" stroke="#418886" d="M-2-8Q2 0-2 8M7-5L9 0L7 5"/><circle cx="-10" cy="-2" r="1.5"/></g>',
  bow:'<g transform="translate(26 -31) rotate(19)" stroke="#8e4358"><path fill="#eb839a" d="M-2-3Q-28-26-19 9Q-16 17 0 4Q24 25 19-7Q18-19-2-3Z"/><circle r="6" fill="#ffd08a"/></g>',

  leaf:'<path fill="#86b99b" stroke="#426553" d="M0-29Q-7-50-23-44Q-20-31 0-29Q5-53 25-49Q22-31 0-29Z"/><path stroke="#dfefb3" d="M3-33l12-9M-4-33l-10-7"/>',
  sound:'<path d="M-49 0C-54-65 55-65 49 0" fill="none" stroke-width="12"/><path d="M-49 0C-54-65 55-65 49 0" fill="none" stroke-width="7" stroke="#b7a3ec"/><g fill="#947eca"><rect x="-57" y="-10" width="17" height="29" rx="8"/><rect x="40" y="-10" width="17" height="29" rx="8"/></g><path d="M-51-3v11M46-3v11" stroke="#f6e6ff" stroke-width="3"/>',
  maple:'<image href="assets/leaf.svg" x="11" y="-53" width="43" height="44" transform="rotate(20 30 -30)"/>',
  hat:'<path d="M-41-23Q-21-41-14-65Q-12-73-6-70Q21-69 37-48L14-51L36-20Z" fill="#605883"/><path d="M-32-31Q-4-41 30-29L36-19H-40Z" fill="#c48662"/><path d="M-54-17Q-26-34 19-27Q43-23 53-14Q54-9 46-9Q-1-21-47-12Q-56-11-54-17" fill="#8276a6"/>'+star(9,-34,1.25),
  blossom:'<g transform="translate(-31 -26)" stroke="#863e4f" stroke-width="1.6" fill="#ffa7ac"><path d="M0-7C-14-21-22-7-10 0C-24 8-9 19 0 9C7 23 21 10 10 2C25-4 11-21 4-9Z"/><circle r="5" fill="#ffdb85"/></g>',
  scarf:'<path d="M-33 21Q0 36 34 21L28 35Q5 44-29 35Z" fill="#da614f"/><circle cy="34" r="7" fill="#ffd579"/><path d="M-4 34h8m-4 0v5"/>',
  glasses:'<g fill="none" stroke="#cc9966" stroke-width="2.8"><circle cx="-21" r="19"/><circle cx="21" r="19"/><path d="M-3-1Q0-6 3-1M-41-4l-6-4m88 4 6-4"/></g>'
 };
 const paw=x=>`<g transform="translate(${x} 116)">
  <path d="M-13 0Q-14-14 0-15Q14-14 13 0Q12 9 1 9Q-10 10-13 0" fill="url(#pawFur)"/>
  <path d="M-5 7l-1-6M4 7l1-6" stroke="#24212d" fill="none" stroke-width="1.7"/></g>`;
 const cats=[
  [80,84,-10,'sleep','blossom'],[180,76,6,'right','sound'],[280,83,-4,'happy','leaf'],
  [380,80,4,'wonder','crown'],[480,73,-4,'front','maple'],[580,79,4,'curious','fish'],
  [680,82,7,'left','glasses'],[780,79,-6,'wink','hat'],[880,81,6,'love','bow'],[980,85,9,'happy','scarf']
 ];
 const draw=([x,y,turn,face,prop])=>`<g class="edgeCat" transform="translate(${x} 0)">
  <ellipse cy="115" rx="48" ry="9" fill="#100d22" opacity=".19" stroke="none"/>
  <path d="M-38 115Q-45 79 0 77Q45 79 38 115Z" fill="#302e3e"/>
  <g class="catReact"><g class="catNod"><g transform="translate(0 ${y}) rotate(${turn})">
   <path d="M-47-4Q-53-26-48-48Q-46-53-40-50L-19-33Q0-39 19-33L40-50Q47-54 48-47Q53-27 47-4Q55 15 33 26Q2 39-33 26Q-55 15-47-4Z" fill="url(#inkFur)"/>
   <path fill="#99d8aa" stroke="none" d="M-43-16L-44-43L-25-29ZM43-16L44-43L25-29Z"/>
   <path d="M-37-22Q-23-32-6-32M1-32l5 1" stroke="#a5a2b8" stroke-opacity=".42" stroke-width="3" fill="none"/>
   ${eyes[face]}
   <g fill="#ff9c90" opacity=".85" stroke="none"><ellipse cx="-36" cy="14" rx="6" ry="3"/><ellipse cx="36" cy="14" rx="6" ry="3"/></g>
   ${face==='curious'?'':'<path d="M-5 13q2 5 5 1 3 4 5-1" stroke="#ffddbb" stroke-width="2" fill="none"/>'}
   <g class="${['crown','fish','leaf','bow','maple','blossom','hat'].includes(prop)?'catProp':''}">${gear[prop]}</g>
  </g></g></g>
  <g class="catPaw">${paw(-25)}</g>${paw(25)}
 </g>`;
 return `<svg class="footerCats" viewBox="0 0 1060 134" aria-hidden="true" focusable="false" stroke="#211e2b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <defs>
   <linearGradient id="inkFur" x2=".15" y2="1"><stop stop-color="#565366"/><stop offset=".58" stop-color="#353344"/><stop offset="1" stop-color="#242330"/></linearGradient>
   <linearGradient id="pawFur" x2="0" y2="1"><stop stop-color="#535061"/><stop offset="1" stop-color="#353343"/></linearGradient>
  </defs>
  ${star(15,89,.65)}${star(29,58,1)}${star(124,24,.68,'#f7a89b')}${star(327,27,.67)}${star(427,19,.76)}${star(634,26,.78,'#aedec7')}${star(1028,58,.95,'#aedec7')}${star(1043,91,.55)}
  ${cats.map(draw).join('')}
 </svg>`
}
function siteFooter(){
 const logs=logEntries(),latest=logs[0];
 const totals=[
  ['work','work','作品','Work',data.works.length],
  ['articles','articles','文章','Posts',data.posts.length],
  ['life','image','照片','Photos',data.photos.length],
  ['changelog','log','更新','Updates',logs.length]
 ];
 return `<footer class="siteFooter">
  <div class="footerPanel">
   ${footerCats()}
   <div class="footerIntro">
    <a class="footerName" href="#home" aria-label="${esc(p.name)} · ${t('首页','Home')}">
     ${esc(p.name)} <span class="seal" aria-hidden="true">周<br>游</span>
     <svg viewBox="0 0 154 14" fill="none" aria-hidden="true"><path d="M3 7Q28 14 109 5T147 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    </a>
    <div class="footerLinks">
     <a href="#about">${markIcon('about')}${t('关于我','About')}</a>
     ${ext(p.github,ico('github')+'GitHub')}
     <a href="#guestbook">${markIcon('mail')}${t('留言板','Guestbook')}</a>
     <a href="#site">${markIcon('articles')}${t('关于本站','This site')}</a>
    </div>
   </div>
   <div class="footerCounts">
    ${latest?.date?`<a class="footerLatest" href="#changelog">${markIcon('calendar')}${t('最近更新','Last updated')} ${logDate(latest)}</a>`:''}
    <div class="footerTotals">${totals.map(([id,icon,cn,eng,count])=>`<a href="#${id}"><span>${markIcon(icon)}${t(cn,eng)}</span><strong>${count}</strong></a>`).join('')}</div>
   </div>
   <div class="footerLine" aria-hidden="true"><img src="assets/leaf.svg" width="20" height="20" alt=""></div>
   <div class="footerBase">
    <span>© ${new Date().getFullYear()} ${esc(p.name)}</span>
    <span lang="zh-CN">满时春风渡</span>
    <a href="#home" class="footerTop">${t('回到顶部','Back to top')} ${ico('up')}</a>
   </div>
  </div>
 </footer>`
}
