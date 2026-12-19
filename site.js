// 광고 켠 화면과 끈 화면 비교
for (const w of document.querySelectorAll('.wipe')) {
  w.querySelector('input').addEventListener('input', (e) => w.style.setProperty('--cut', `${e.target.value}%`));
}

// 직전 장면 저장: 고른 길이만큼 필름을 밝힌다
for (const r of document.querySelectorAll('.replay')) {
  r.addEventListener('change', (e) => {
    const n = Number(e.target.value), frames = [...r.querySelectorAll('.film svg')];
    r.dataset.n = n;
    r.querySelector('.told b').textContent = e.target.dataset.text;
    frames.forEach((f, i) => f.classList.toggle('on', i >= frames.length - n));
  });
}
