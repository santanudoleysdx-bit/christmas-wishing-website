const snowLayer = document.getElementById('ambientSnow');
const crystalLayer = document.getElementById('tapCrystals');
const toast = document.getElementById('toast');

// Gentle continuous snowfall across the photo backgrounds.
const snowGlyphs = ['❄', '❅', '❆', '✧'];
const snowCount = window.matchMedia('(max-width: 650px)').matches ? 42 : 76;
for (let i = 0; i < snowCount; i++) {
  const flake = document.createElement('span');
  flake.className = 'snowflake';
  flake.textContent = snowGlyphs[Math.floor(Math.random() * snowGlyphs.length)];
  flake.style.setProperty('--x', `${Math.random() * 100}%`);
  flake.style.setProperty('--size', `${7 + Math.random() * 13}px`);
  flake.style.setProperty('--alpha', `${0.28 + Math.random() * 0.55}`);
  flake.style.setProperty('--time', `${9 + Math.random() * 15}s`);
  flake.style.setProperty('--delay', `${-Math.random() * 22}s`);
  flake.style.setProperty('--drift', `${-35 + Math.random() * 70}px`);
  snowLayer.appendChild(flake);
}

// High-visibility ice crystals: every screen tap launches a bright shower that falls down.
function crystalShower(x, y) {
  const symbols = ['❄', '✧', '✦', '❅', '✳', '◇', '❆'];
  const mobile = window.matchMedia('(max-width: 650px)').matches;
  const amount = mobile ? 28 : 42;
  for (let i = 0; i < amount; i++) {
    const crystal = document.createElement('span');
    crystal.className = 'ice-shard';
    crystal.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    const side = (Math.random() - 0.5) * (mobile ? 230 : 390);
    const drop = 220 + Math.random() * (mobile ? 370 : 480);
    const startX = (Math.random() - 0.5) * (mobile ? 100 : 150);
    const startY = (Math.random() - 0.5) * 24;
    crystal.style.setProperty('--start-x', `${startX}px`);
    crystal.style.setProperty('--start-y', `${startY}px`);
    crystal.style.setProperty('--side', `${side}px`);
    crystal.style.setProperty('--drop', `${drop}px`);
    crystal.style.setProperty('--fall-time', `${1.7 + Math.random() * 1.5}s`);
    crystal.style.setProperty('--font', `${18 + Math.random() * 22}px`);
    crystal.style.setProperty('--w', '34px');
    crystal.style.setProperty('--h', '38px');
    crystal.style.left = `${x}px`;
    crystal.style.top = `${y}px`;
    crystal.style.animationDelay = `${Math.random() * 180}ms`;
    crystalLayer.appendChild(crystal);
    crystal.addEventListener('animationend', () => crystal.remove(), {once:true});
  }
}

// pointerdown covers touch, mouse, and stylus; click is a fallback for older browsers.
document.addEventListener('pointerdown', (event) => {
  if (event.target.closest('input, textarea')) return;
  crystalShower(event.clientX, event.clientY);
}, {passive:true});

// Keep the supplied Santa video moving even where autoplay needs a second attempt.
const santaVideo = document.getElementById('santaVideo');
santaVideo.muted = true;
santaVideo.play().catch(() => {
  document.addEventListener('pointerdown', () => santaVideo.play().catch(() => {}), {once:true});
});

// Opt-in Jingle Bells soundtrack. Audio is muted/off until the visitor chooses Play.
// Opt-in soundtrack: no autoplay and no sound until the visitor presses the toggle.
// Music is unlocked by the visitor's deliberate tap on the entrance gateway.
const music = document.getElementById('christmasAudio');
const musicButton = document.getElementById('musicButton');
const gateway = document.getElementById('christmasGateway');
const enterButton = document.getElementById('enterChristmas');
music.volume = 0.72;
document.body.classList.add('gateway-open');

function updateMusicButton() {
  const playing = !music.paused;
  musicButton.textContent = playing ? '♫ Pause Jingle Bells' : '♫ Play Christmas music';
  musicButton.setAttribute('aria-pressed', String(playing));
}
music.addEventListener('play', updateMusicButton);
music.addEventListener('pause', updateMusicButton);

async function enterChristmasWorld() {
  enterButton.disabled = true;
  enterButton.innerHTML = '<span>✧</span> WELCOME TO CHRISTMAS <span>✧</span>';
  // play() is called directly inside the user's click gesture, satisfying browser audio policy.
  try {
    await music.play();
    updateMusicButton();
  } catch (error) {
    // The experience still opens; the corner music button remains available as a fallback.
    showToast('Welcome! Tap the music button if your browser did not start the song.');
  }
  gateway.classList.add('is-leaving');
  document.body.classList.remove('gateway-open');
  window.setTimeout(() => gateway.remove(), 1100);
}
enterButton.addEventListener('click', enterChristmasWorld);

musicButton.addEventListener('click', async () => {
  if (music.paused) {
    try { await music.play(); }
    catch (error) { showToast('Your browser could not start the music. Tap Play again.'); }
  } else {
    music.pause();
  }
});

// Rotating greeting card wishes.
const wishes = [
  'May the magic of Christmas bring you beautiful memories, gentle moments, and a thousand reasons to smile. May love and light find you wherever you go.',
  'May your home be filled with laughter, your heart with peace, and your days with little moments that become lifelong memories.',
  'Wishing you a season of warm lights, kind people, cosy nights, and dreams that slowly find their way home.',
  'May every falling snowflake carry a little joy, every glowing light bring hope, and every new day give you something wonderful.'
];
let wishIndex = 0;
document.getElementById('wishButton').addEventListener('click', () => {
  wishIndex = (wishIndex + 1) % wishes.length;
  const wishText = document.getElementById('wishText');
  wishText.animate([{opacity:0, transform:'translateY(6px)'},{opacity:1, transform:'translateY(0)'}], {duration:350});
  wishText.textContent = wishes[wishIndex];
  showToast('✨ A new Christmas wish just for you!');
});

// Santa's interactive gift corner.
document.querySelectorAll('.gift-card').forEach(card => {
  card.addEventListener('click', () => {
    const reveal = document.getElementById('giftReveal');
    reveal.textContent = `🎅 ${card.dataset.message} Merry Christmas!`;
    reveal.animate([{opacity:.2, transform:'translateY(7px)'},{opacity:1, transform:'translateY(0)'}], {duration:350});
  });
});

// Send the wish to the requested Gmail address by opening a pre-addressed Gmail compose draft.
// The visitor still presses Send in Gmail; a static website cannot send mail silently.
const recipient = 'christmas20264all@gmail.com';
const wishForm = document.getElementById('wishForm');
const sendStatus = document.getElementById('sendStatus');
wishForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('letterName').value.trim();
  const message = document.getElementById('letterMessage').value.trim();
  if (!name || !message) {
    sendStatus.textContent = 'Please add your name and write your Christmas wish first.';
    return;
  }
  try {
    localStorage.setItem('christmasWishDraft', JSON.stringify({name, message}));
  } catch (error) {}
  const subject = `Christmas wish from ${name}`;
  const body = `Hello!\n\n${message}\n\nWith Christmas wishes,\n${name}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const link = document.createElement('a');
  link.href = gmailUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
  sendStatus.textContent = `A Gmail draft addressed to ${recipient} should open in a new tab. Press Send in Gmail to deliver your wish.`;
  // A standard email fallback is also available if Gmail is not configured in the browser.
  document.querySelector('.mail-fallback').href = mailtoUrl;
  showToast('✉ Your Christmas wish is ready in Gmail!');
});
document.getElementById('clearLetter').addEventListener('click', () => {
  wishForm.reset();
  sendStatus.textContent = `Your wish will be addressed to ${recipient}. Gmail opens a ready-to-send draft.`;
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}


// Playlist with the three visitor-supplied MP3 tracks plus the original Jingle Bells.
const playlist = [
  {name:'Jingle Bells',src:'jingle-bells.mp3',audio:music},
  {name:'Snowman – Sia',src:'snowman.mp3'},
  {name:'Caramelldansen Christmas Remix',src:'caramelldansen.mp3'},
  {name:'Last Christmas – Wham!',src:'last-christmas.mp3'},
  {name:'All I Want for Christmas Is You – Mariah Carey',src:'all-i-want-for-christmas-is-you.mp3'}
];
const playlistAudio=document.getElementById('playlistAudio');
let trackIndex=0;
function selectTrack(index,autoplay=true){
  trackIndex=(index+playlist.length)%playlist.length;
  const track=playlist[trackIndex];
  music.pause(); playlistAudio.pause();
  document.getElementById('trackName').textContent=track.name;
  document.querySelectorAll('.track-list button').forEach((b,i)=>b.classList.toggle('active',i===trackIndex));
  if(autoplay){
    const player=track.audio||playlistAudio;
    if(!track.audio) player.src=track.src;
    player.loop=true; player.volume=.72;
    player.play().then(()=>{document.getElementById('playTrack').textContent='❚❚ Pause';})
      .catch(()=>showToast('Tap Play to start this song.'));
  } else document.getElementById('playTrack').textContent='▶ Play';
}
document.querySelectorAll('.track-list button').forEach(b=>b.addEventListener('click',()=>selectTrack(Number(b.dataset.track))));
document.getElementById('prevTrack').addEventListener('click',()=>selectTrack(trackIndex-1));
document.getElementById('nextTrack').addEventListener('click',()=>selectTrack(trackIndex+1));
document.getElementById('playTrack').addEventListener('click',()=>{
  const track=playlist[trackIndex], player=track.audio||playlistAudio;
  if(!track.audio && !player.src) player.src=track.src;
  if(player.paused){player.play().then(()=>document.getElementById('playTrack').textContent='❚❚ Pause').catch(()=>showToast('Tap Play again to start the song.'));}
  else {player.pause();document.getElementById('playTrack').textContent='▶ Play';}
});
playlistAudio.addEventListener('ended',()=>selectTrack(trackIndex+1));

// Card templates insert their editable greeting into the Christmas letter.
document.querySelectorAll('.template-card').forEach(card=>card.addEventListener('click',()=>{
  document.getElementById('letterMessage').value=card.dataset.template;
  document.getElementById('letter').scrollIntoView({behavior:'smooth'});
  showToast('✨ Card message added to your letter. Make it yours!');
}));

// Mini-game: catch falling gifts by tapping them before time runs out.
const gameField=document.getElementById('gameField');
let gameRunning=false,gameScore=0,gameRemaining=30,spawnTimer=null,clockTimer=null;
let bestScore=0;
try { bestScore=Number(localStorage.getItem('christmasGiftBest')||0); } catch (error) { bestScore=0; }
document.getElementById('gameBest').textContent=bestScore;
function finishGame(){
  gameRunning=false;gameField.classList.remove('is-playing');clearInterval(spawnTimer);clearInterval(clockTimer);
  gameField.querySelectorAll('.falling-gift').forEach(g=>g.remove());
  document.getElementById('gameInstructions').textContent=`🎉 Time! You caught ${gameScore} gifts. ${gameScore>bestScore?'New high score!':'Try again and beat your best!'}`;
  if(gameScore>bestScore){bestScore=gameScore;try { localStorage.setItem('christmasGiftBest',bestScore); } catch (error) {} document.getElementById('gameBest').textContent=bestScore;}
  document.getElementById('startGame').textContent='↻ Play again';
}
function spawnGift(){
  const gift=document.createElement('button');gift.type='button';gift.className='falling-gift';gift.textContent=['🎁','🎄','⭐','🔔'][Math.floor(Math.random()*4)];
  gift.setAttribute('aria-label','Catch this Christmas gift');
  gift.style.left=`${3+Math.random()*82}%`;gift.style.setProperty('--fall-duration',`${4.2+Math.random()*1.8}s`);
  gift.addEventListener('click',()=>{if(!gameRunning)return;gameScore++;document.getElementById('gameScore').textContent=gameScore;gift.remove();});
  gift.addEventListener('animationend',()=>gift.remove());gameField.appendChild(gift);
}
document.getElementById('startGame').addEventListener('click',()=>{
  clearInterval(spawnTimer);clearInterval(clockTimer);gameField.querySelectorAll('.falling-gift').forEach(g=>g.remove());
  gameRunning=true;gameScore=0;gameRemaining=30;
  document.getElementById('gameScore').textContent='0';document.getElementById('gameTime').textContent='30';document.getElementById('gameInstructions').textContent='Tap the gifts! Go go go!';
  document.getElementById('startGame').textContent='Game running…';
  gameField.classList.add('is-playing');
  spawnGift();spawnTimer=setInterval(spawnGift,850);
  clockTimer=setInterval(()=>{gameRemaining--;document.getElementById('gameTime').textContent=gameRemaining;if(gameRemaining<=0)finishGame();},1000);
});


// Live countdown to the next Christmas Day (local device time).
function updateChristmasCountdown() {
  const now = new Date();
  let christmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  if (now >= christmas) christmas = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
  const remaining = Math.max(0, christmas.getTime() - now.getTime());
  const totalSeconds = Math.floor(remaining / 1000);
  document.getElementById('countDays').textContent = String(Math.floor(totalSeconds / 86400)).padStart(2, '0');
  document.getElementById('countHours').textContent = String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, '0');
  document.getElementById('countMinutes').textContent = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  document.getElementById('countSeconds').textContent = String(totalSeconds % 60).padStart(2, '0');
}
updateChristmasCountdown();
setInterval(updateChristmasCountdown, 1000);

// Restore an unfinished wish after a refresh.
try {
  const saved = JSON.parse(localStorage.getItem('christmasWishDraft') || 'null');
  if (saved) {
    document.getElementById('letterName').value = saved.name || '';
    document.getElementById('letterMessage').value = saved.message || '';
  }
} catch (error) {}
