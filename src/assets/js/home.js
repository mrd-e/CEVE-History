// 首页随机推荐：列传人物、带封面的战役、正在招新的军团与名人朱批，每次打开从 #home-picks 候选里抽。
// 无 JS 时页面保留构建时按更新时间排出的那一份；缺少对应区块时跳过。

const source = document.getElementById('home-picks');
const picks = source ? JSON.parse(source.textContent) : null;

/** 不重复抽 n 个；不足 n 个时全取并打乱。 */
function sample(list, n) {
  const pool = [...list];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const portrait = id => `${picks.portrait}${id}.jpg`;

function faces() {
  const list = document.getElementById('home-faces');
  if (!list || !picks.people.length) return;
  const count = list.children.length;
  const draw = () => list.replaceChildren(...sample(picks.people, count).map(([id, name, epithet]) => {
    const img = el('img', { src: portrait(id), alt: '', width: 56, height: 56, loading: 'lazy', decoding: 'async' });
    return el('li', {}, [el('a', { href: `${picks.person}${id}/`, title: epithet ? `${name}：${epithet}` : name }, [img, el('span', { textContent: name })])]);
  }));
  draw();
  document.getElementById('home-faces-caption').textContent = '随机翻看';
  const more = document.getElementById('home-faces-next');
  more.hidden = picks.people.length <= count;
  more.addEventListener('click', draw);
}

function battle() {
  const card = document.getElementById('home-battle');
  if (!card || !picks.battles.length) return;
  const [url, title, tierKey, tierName, date, cover] = sample(picks.battles, 1)[0];
  card.href = url;
  const img = el('img', { src: cover, width: 960, height: 540, alt: '', decoding: 'async' });
  const emblem = el('div', { className: 'battle-emblem battle-emblem-cover' }, [img]);
  emblem.setAttribute('aria-hidden', 'true');
  card.querySelector('.battle-emblem').replaceWith(emblem);
  const tier = card.querySelector('.tier');
  tier.className = `tier tier-${tierKey}`;
  tier.textContent = tierName;
  const time = card.querySelector('time');
  time.dateTime = date;
  time.textContent = date;
  card.querySelector('.home-latest-text strong').textContent = title;
}

function crests() {
  const list = document.getElementById('home-crests');
  if (!list || !picks.corps.length) return;
  list.replaceChildren(...sample(picks.corps, list.children.length).map(([url, name, src]) => {
    const img = el('img', { src, alt: name, width: 64, height: 64, loading: 'lazy', decoding: 'async' });
    return el('li', {}, [el('a', { href: url, title: name }, [img])]);
  }));
}

function zhupi() {
  const box = document.getElementById('home-zhupi');
  const pool = picks.people.filter(([, , epithet, famous]) => famous && epithet);
  if (!box || pool.length < 2) return;
  const text = box.querySelector('.home-zhupi-text');
  const who = box.querySelector('.home-zhupi-who');
  let current = null;
  const draw = () => {
    let pick = current;
    while (pick === current) pick = sample(pool, 1)[0];
    current = pick;
    const [id, name, epithet] = pick;
    text.textContent = epithet;
    who.href = `${picks.person}${id}/`;
    who.querySelector('img').src = portrait(id);
    who.querySelector('span').textContent = name;
  };
  draw();
  const next = box.querySelector('.home-zhupi-next');
  next.hidden = false;
  next.addEventListener('click', draw);
}

if (picks) {
  faces();
  battle();
  crests();
  zhupi();
}
