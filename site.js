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

// 사용법 영상: 큰 단추를 누르면 소리와 함께 재생하고, 끝나면 처음 그림으로 돌아간다.
// 조작 막대는 자막을 가리므로 마우스를 움직이거나 누를 때부터 보인다.
const videos = [...document.querySelectorAll('.video video')];
for (const v of videos) {
  const b = v.parentElement.querySelector('button');
  let moved = 0;
  const rest = (on) => { v.controls = false; b.hidden = !on; v.tabIndex = on ? -1 : 0; };
  const reveal = () => { if (b.hidden) v.controls = true; };
  rest(true);
  b.addEventListener('click', () => { rest(false); moved = 0; v.focus(); v.play().catch(() => rest(true)); });
  v.addEventListener('click', (e) => { if (!b.hidden) b.click(); else if (!v.controls) { e.preventDefault(); reveal(); } });
  v.addEventListener('pointermove', (e) => { if (v.currentTime > 1 && (moved += Math.abs(e.movementX) + Math.abs(e.movementY)) > 12) reveal(); });
  v.addEventListener('keydown', reveal);
  v.addEventListener('pause', reveal);
  v.addEventListener('play', () => { for (const o of videos) if (o !== v) o.pause(); });
  v.addEventListener('ended', () => { if (document.fullscreenElement) return; v.load(); rest(true); });
}

// 첫 화면 방문자 수. 광고 차단기가 막거나 서버가 쉬면 아무것도 보이지 않는다.
const tally = document.querySelector('.tally');
if (tally) {
  // 아직 한 번도 세지 않은 항목은 404 로 오므로 0 으로 본다
  const read = async (path, query = '') => {
    const r = await fetch(`https://${tally.dataset.account}.goatcounter.com/counter/${path}.json${query}`);
    if (!r.ok && r.status !== 404) throw new Error(r.status);
    return Number(String((await r.json()).count).replace(/\D/g, ''));
  };
  const show = (name, n) => {
    const dd = tally.querySelector(`[data-count="${name}"]`);
    dd.textContent = n.toLocaleString('ko-KR');
    dd.parentElement.hidden = false;
  };
  Promise.all([read('/', '?start=week'), read('/')]).then(([week, all]) => {
    if (!all) return;
    show('week', week);
    show('all', all);
    tally.classList.add('on');
    return Promise.all(tally.dataset.downloads.split(' ').filter(Boolean).map((id) => read(`download-${id}`)))
      .then((each) => { const sum = each.reduce((a, b) => a + b, 0); if (sum) show('downloads', sum); });
  }).catch(() => {});
}
