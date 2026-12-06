// Mobile nav
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// Learning path tabs
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => {
      t.classList.toggle('active', t === tab);
      t.setAttribute('aria-selected', t === tab);
    });
    document.querySelectorAll('.tab-panel').forEach(p => {
      p.hidden = p.id !== tab.dataset.tab;
    });
  });
});

// Prompt builder
const pb = {
  context: document.getElementById('pb-context'),
  task: document.getElementById('pb-task'),
  format: document.getElementById('pb-format'),
  extra: document.getElementById('pb-extra'),
};
const out = document.getElementById('pb-output');
const score = document.getElementById('pb-score');

function buildPrompt() {
  const c = pb.context.value.trim();
  const t = pb.task.value.trim();
  const f = pb.format.value;
  const e = pb.extra.value.trim();
  const parts = [];
  if (c) parts.push(c.replace(/[.]$/, '') + '.');
  if (t) parts.push('Please ' + t.replace(/^please\s+/i, '').replace(/[.]$/, '') + (f ? ' ' + f : '') + '.');
  else if (f) parts.push('Respond ' + f + '.');
  if (e) parts.push(e.charAt(0).toUpperCase() + e.slice(1).replace(/[.]$/, '') + '.');
  const filled = [c, t, f, e].filter(Boolean).length;
  out.textContent = parts.length ? parts.join(' ') : 'Start filling in the boxes…';
  const labels = ['Strength: 0/4', 'Strength: 1/4 · keep going', 'Strength: 2/4 · getting there', 'Strength: 3/4 · solid', 'Strength: 4/4 · excellent!'];
  score.textContent = labels[filled];
}
Object.values(pb).forEach(el => el.addEventListener('input', buildPrompt));

document.getElementById('pb-copy').addEventListener('click', async (ev) => {
  try {
    await navigator.clipboard.writeText(out.textContent);
    ev.target.textContent = 'Copied!';
  } catch {
    ev.target.textContent = 'Select & copy manually';
  }
  setTimeout(() => (ev.target.textContent = 'Copy prompt'), 1500);
});

// Quiz
const questions = [
  { q: 'AI chatbots always tell the truth if they sound confident.', a: false,
    why: 'Myth. Chatbots can "hallucinate," confidently inventing facts, quotes, or sources. Always verify important claims.' },
  { q: 'Giving the AI more context about who you are and what you need usually gets a better answer.', a: true,
    why: 'True! Context, a clear task, and a desired format are the three biggest upgrades to any prompt.' },
  { q: "It's fine to paste a friend's private messages into a chatbot.", a: false,
    why: "Myth. Many tools may store or review what you type. Don't share other people's private info without permission." },
  { q: 'You can ask an AI to quiz you instead of just giving you the answers.', a: true,
    why: 'True. Asking for practice questions, hints, or feedback is one of the best ways to actually learn with AI.' },
  { q: 'AI models learn by reading patterns in huge amounts of data.', a: true,
    why: 'True. Models are trained on large datasets, which is also why they can pick up biases found in that data.' },
];
let qi = 0, correct = 0;
const quizBody = document.querySelector('#quiz .quiz-body');

function renderQuestion() {
  if (qi >= questions.length) {
    quizBody.innerHTML = `
      <p class="quiz-q">You got ${correct} / ${questions.length} 🎉</p>
      <p class="quiz-explain">${correct === questions.length ? "Perfect score. You'd make a great workshop leader!" : 'Nice work. Come to a meeting and we will dig into the rest.'}</p>
      <button class="btn btn-small" id="quiz-restart" style="margin-top:14px">Try again</button>`;
    document.getElementById('quiz-restart').onclick = () => { qi = 0; correct = 0; renderQuestion(); };
    return;
  }
  const item = questions[qi];
  quizBody.innerHTML = `
    <p class="quiz-progress">Question ${qi + 1} of ${questions.length}</p>
    <p class="quiz-q">${item.q}</p>
    <div class="quiz-opts">
      <button class="btn btn-ghost btn-small" data-v="true">✅ True</button>
      <button class="btn btn-ghost btn-small" data-v="false">❌ Myth</button>
    </div>
    <p class="quiz-explain" hidden></p>`;
  const btns = quizBody.querySelectorAll('.quiz-opts button');
  btns.forEach(b => b.addEventListener('click', () => {
    const pick = b.dataset.v === 'true';
    const right = pick === item.a;
    if (right) correct++;
    btns.forEach(x => {
      x.disabled = true;
      if ((x.dataset.v === 'true') === item.a) x.classList.add('right');
      else if (x === b) x.classList.add('wrong');
    });
    const ex = quizBody.querySelector('.quiz-explain');
    ex.textContent = (right ? 'Correct! ' : 'Not quite. ') + item.why;
    ex.hidden = false;
    const next = document.createElement('button');
    next.className = 'btn btn-small';
    next.style.marginTop = '14px';
    next.textContent = qi === questions.length - 1 ? 'See score' : 'Next →';
    next.onclick = () => { qi++; renderQuestion(); };
    quizBody.appendChild(next);
  }));
}
renderQuestion();

// Join form (front-end only: connect to Google Forms, Formspree, etc. to actually collect sign-ups)
const form = document.getElementById('join-form');
const msg = document.getElementById('form-msg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const email = String(data.get('email') || '');
  if (!data.get('name') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !data.get('grade')) {
    msg.textContent = 'Please fill in your name, a valid email, and your grade.';
    msg.className = 'form-msg err';
    return;
  }
  msg.textContent = `Thanks, ${data.get('name')}! See you Thursday. 🚀`;
  msg.className = 'form-msg ok';
  form.reset();
});
