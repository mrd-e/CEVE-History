import { initTagCollapse, pauseOffscreen, shuffled } from './directory-utils.js';

// 军团目录（月榜）：文字筛选 ∧ 状态单选 ∧ 区域单选 ∧ 联盟单选（同步 ?f= ?s= ?z= ?a=），
// 默认按综合名次（构建时已排好）；可切活跃人数、击杀、人均出勤、资历与随机，再点当前排序反向（同步 ?sort= ?rev=1）。
// 旧链接里的武德、含神量、肉度排序已取消，落回默认。
(() => {
  const list = document.getElementById('corp-cards');
  if (!list) return;
  const cards = [...list.children];
  const order = c => Number(c.dataset.order);
  // 当月无战报的数值为 -1，排在有战报的后面；同值按综合名次。
  const byMetric = key => [...cards].sort((a, b) => Number(b.dataset[key]) - Number(a.dataset[key]) || order(a) - order(b));
  const sortLists = {
    rank: cards,
    pilots: byMetric('pilots'),
    kills: byMetric('kills'),
    intensity: byMetric('intensity'),
    founded: [...cards].sort((a, b) => a.dataset.founded.localeCompare(b.dataset.founded) || order(a) - order(b)),
  };

  const input = document.getElementById('filter');
  const shuffleBtn = document.getElementById('shuffle');
  const status = document.getElementById('filter-status');
  const stateChips = [...document.querySelectorAll('[data-state]')];
  const sortChips = [...document.querySelectorAll('[data-sort]')];
  const zoneChips = [...document.querySelectorAll('.corp-filters [data-zone]')];
  const allianceChips = [...document.querySelectorAll('.corp-filters [data-alliance]')];
  let state = 'all';
  let zone = '';
  let alliance = '';
  let mode = 'rank';
  let reversed = false;

  const press = (chips, isOn) => {
    for (const b of chips) {
      b.classList.toggle('is-active', isOn(b));
      b.setAttribute('aria-pressed', String(isOn(b)));
    }
  };

  function syncUrl(text) {
    const u = new URL(location.href);
    const sortParam = mode !== 'rank' && mode !== 'shuffle' ? mode : '';
    for (const [key, value] of [['f', text], ['s', state === 'all' ? '' : state], ['z', zone], ['a', alliance], ['sort', sortParam], ['rev', reversed ? '1' : '']]) {
      if (value) u.searchParams.set(key, value);
      else u.searchParams.delete(key);
    }
    history.replaceState(history.state, '', u);
  }

  function render() {
    const text = input.value.trim();
    const terms = text.toLowerCase().split(/\s+/).filter(Boolean);
    press(stateChips, b => b.dataset.state === state);
    press(zoneChips, b => b.dataset.zone === zone);
    press(allianceChips, b => b.dataset.alliance === alliance);

    let shown = 0;
    for (const c of cards) {
      c.hidden = !(terms.every(t => c.dataset.key.includes(t))
        && (state === 'all' || c.dataset.group === state)
        && (!zone || c.dataset.zones.split(' ').includes(zone))
        && (!alliance || c.dataset.alliance === alliance));
      if (!c.hidden) shown++;
    }
    const note = stateChips.find(b => b.dataset.state === state)?.dataset.note;
    status.hidden = false;
    status.textContent = shown ? `${note ? `${note}，` : ''}共 ${shown} 家。` : '目录里没有匹配的军团。试试全文搜索？';
    syncUrl(text);
  }

  const place = items => items.forEach(c => list.appendChild(c));
  function setMode(nextMode) {
    mode = nextMode;
    shuffleBtn?.classList.toggle('is-active', mode === 'shuffle');
    shuffleBtn?.setAttribute('aria-pressed', String(mode === 'shuffle'));
    press(sortChips, b => b.dataset.sort === mode);
    for (const b of sortChips) {
      const arrow = b.dataset.sort === mode && reversed ? '↑' : '↓';
      b.textContent = b.textContent.replace(/[↓↑]$/, arrow);
    }
    syncUrl(input.value.trim());
  }
  const sortBy = key => place(reversed ? [...sortLists[key]].reverse() : sortLists[key]);

  input.addEventListener('input', render);
  shuffleBtn?.addEventListener('click', () => {
    reversed = false;
    setMode('shuffle');
    place(shuffled(cards));
  });
  for (const b of sortChips) {
    b.addEventListener('click', () => {
      const key = b.dataset.sort;
      reversed = mode === key && !reversed;
      setMode(key);
      sortBy(key);
    });
  }
  for (const b of stateChips) {
    b.addEventListener('click', () => {
      state = b.dataset.state;
      render();
    });
  }
  for (const b of zoneChips) {
    b.addEventListener('click', () => {
      zone = b.dataset.zone === zone ? '' : b.dataset.zone;
      render();
    });
  }
  for (const b of allianceChips) {
    b.addEventListener('click', () => {
      alliance = b.dataset.alliance === alliance ? '' : b.dataset.alliance;
      render();
    });
  }

  const params = new URLSearchParams(location.search);
  input.value = params.get('f') ?? '';
  if (stateChips.some(b => b.dataset.state === params.get('s'))) state = params.get('s');
  if (zoneChips.some(b => b.dataset.zone === params.get('z'))) zone = params.get('z');
  if (allianceChips.some(b => b.dataset.alliance === params.get('a'))) alliance = params.get('a');
  const initialMode = sortLists[params.get('sort')] ? params.get('sort') : 'rank';
  reversed = params.get('rev') === '1';
  sortBy(initialMode);
  setMode(initialMode);
  render();
  pauseOffscreen(cards);
  document.querySelectorAll('.corp-filters .tag-wrap').forEach(initTagCollapse);
})();
