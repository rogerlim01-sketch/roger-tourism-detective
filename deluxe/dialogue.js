'use strict';

// Mouth centre, tilt and width on a 300 × 300 reference portrait.
const lips = {
  arthur:[156,112,-16,27], kai:[177,109,7,19], leon:[146,111,-17,25],
  alice:[175,105,14,21], luna:[195,90,-21,20], vera:[160,122,3,16],
  iris:[173,100,-18,25]
};

function speaker(image, id) {
  const [x,y,tilt,width] = lips[id];
  return `<span class="speaker" data-actor="${id}">${image}
    <svg aria-hidden="true" viewBox="0 0 300 300" class="lip-layer">
      <g transform="translate(${x} ${y}) rotate(${tilt}) scale(${width/24} 1)">
        <g class="lip">
          <path d="M-12 0 Q-3 -1 12 0 Q0 17 -12 0" fill="#522630" stroke="#693533" stroke-width=".85"/>
          <path d="M-8 0 Q0 -.6 9 0 Q0 4 -8 0" fill="#fff0dd"/>
          <path d="M-6 6 Q0 3 6 6 Q0 10 -6 6" fill="#c77371"/>
        </g>
      </g>
    </svg>
    <span class="pulse" aria-hidden="true"><b></b><b></b><b></b><b></b></span>
  </span>`;
}

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let activeLine;
function finishLine() {
  if (!activeLine) return;
  const {box,line,frame,observer} = activeLine;
  activeLine = null;
  cancelAnimationFrame(frame);
  observer?.disconnect();
  box.classList.remove('speaking','waiting','pause');
  box.querySelector('.speaker').style.removeProperty('--jaw');
  line.classList.remove('typing');
  line.textContent = line.textContent;
}

function playLine(box) {
  finishLine();
  if (!box || motionPreference.matches || !box.isConnected) return;
  const line = box.querySelector('.speech, p');
  const face = box.querySelector('.speaker');
  const letters = Array.from(line.textContent);
  if (!letters.length) return;
  // Reserve every glyph's final position so the choices never move during typing.
  const glyphs = letters.map(letter => {
    const span = document.createElement('span');
    span.textContent = letter;
    return span;
  });
  line.replaceChildren(...glyphs);
  line.classList.add('typing');
  box.classList.add('waiting');
  const state = activeLine = {box,line};
  let n=0, next=0;
  function tick(time) {
    if (state !== activeLine) return;
    if (!box.isConnected) return finishLine();
    if (time >= next) {
      if (n === letters.length) return finishLine();
      const punctuation = /[、，。！？：；…]/.test(letters[n]);
      glyphs[n].className = 'lit';
      box.classList.toggle('pause',punctuation);
      face.style.setProperty('--jaw',punctuation ? 0 : [.36,1,.51,0,.8,.29,.94,0][n%8]);
      next = time + (punctuation ? 155 : 42);
      n++;
    }
    state.frame = requestAnimationFrame(tick);
  }
  function begin() {
    if (state !== activeLine) return;
    state.observer?.disconnect();
    box.classList.replace('waiting','speaking');
    state.frame = requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    state.observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) begin();
    }, {threshold:0.1});
    state.observer.observe(line);
  } else begin();
}

function installDialogue(root) {
  root.addEventListener('screen', () => playLine(root.querySelector('.reader, .talk')));
  root.addEventListener('toggle', event => {
    if (!event.target.matches('details.whisper')) return;
    if (event.target.open && event.target.isConnected) playLine(event.target.querySelector('.talk'));
    else if (activeLine && event.target.contains(activeLine.box)) finishLine();
  },true);
  root.addEventListener('click', event => {
    if (activeLine?.box.contains(event.target) && !event.target.closest('button[data-action]')) finishLine();
  });
  root.addEventListener('keydown', event => {
    if (activeLine && event.key === 'Escape') finishLine();
  });
  motionPreference.addEventListener('change',finishLine);
}

const skipLine = '<button type="button" class="skip-line">▸ 顯示全文</button>';
