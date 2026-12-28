const ht = n => n ? 1 + Math.max(ht(n.l), ht(n.r)) : 0;
const bf = n => ht(n.l) - ht(n.r);
const cl = r => r ? JSON.parse(JSON.stringify(r)) : null;
const mk = (k, c) => ({ k, l: null, r: null, c });
const ks = a => a.map(n => n.k);

function setCh(T, par, o, n) {
  if (!par) T.root = n;
  else if (par.l === o) par.l = n;
  else par.r = n;
}

function rotUp(T, x, p, par) {
  if (p.l === x) {
    p.l = x.r;
    x.r = p;
  } else {
    p.r = x.l;
    x.l = p;
  }
  setCh(T, par, p, x);
}

function snap(S, T, msg, hl) {
  S.push({ t: cl(T.root), msg, hl: hl || [] });
}

function findPath(T, k) {
  const path = [];
  let c = T.root;
  while (c && c.k !== k) {
    path.push(c);
    c = k < c.k ? c.l : c.r;
  }
  return { path, node: c };
}

function bstIns(T, k, c) {
  const f = findPath(T, k);
  const n = mk(k, c);
  if (!f.path.length) T.root = n;
  else {
    const p = f.path[f.path.length - 1];
    if (k < p.k) p.l = n;
    else p.r = n;
  }
  return { path: f.path, node: n };
}

function search(T, k, S) {
  const f = findPath(T, k);
  const p = ks(f.path);
  if (f.node) {
    snap(S, T, `Search ${k}: path ${[...p, k].join(' → ')}. Found.`, [...p, k]);
    return 'ok';
  }
  snap(S, T, `Search ${k}: ${p.length ? 'path ' + p.join(' → ') + ', reached an empty spot.' : 'the tree is empty.'} Not found.`, p);
  return 'nf';
}

function pathMsg(k, f) {
  return f.path.length
    ? `Compare ${k} with nodes on the way down: ${ks(f.path).join(' → ')}.`
    : `The tree is empty, so ${k} becomes the root.`;
}

function avlFix(T, path, S) {
  for (let i = path.length - 1; i >= 0; i--) {
    const n = path[i];
    const b = bf(n);
    const par = path[i - 1];
    if (Math.abs(b) <= 1) continue;
    let type, top, why;
    const ck = (b > 1 ? n.l : n.r).k;
    if (b > 1) {
      if (bf(n.l) >= 0) {
        type = 'LL';
        top = n.l;
        rotUp(T, top, n, par);
        why = `left child is left heavy, so rotate right at ${n.k}`;
      } else {
        type = 'LR';
        const m = n.l.r;
        rotUp(T, m, n.l, n);
        rotUp(T, m, n, par);
        top = m;
        why = `left child is right heavy, so rotate left at ${ck} then right at ${n.k}`;
      }
    } else {
      if (bf(n.r) <= 0) {
        type = 'RR';
        top = n.r;
        rotUp(T, top, n, par);
        why = `right child is right heavy, so rotate left at ${n.k}`;
      } else {
        type = 'RL';
        const m = n.r.l;
        rotUp(T, m, n.r, n);
        rotUp(T, m, n, par);
        top = m;
        why = `right child is left heavy, so rotate right at ${ck} then left at ${n.k}`;
      }
    }
    snap(S, T, `Node ${n.k} has balance factor ${b} (${b > 1 ? 'left' : 'right'} heavy), outside -1..1. ${type} case: ${why}. New subtree root is ${top.k}.`, [top.k, n.k]);
  }
}

function avlIns(T, k, S) {
  const f = findPath(T, k);
  if (f.node) {
    snap(S, T, `${k} already exists. Duplicates are not allowed.`, [k]);
    return 'dup';
  }
  snap(S, T, pathMsg(k, f), ks(f.path));
  const r = bstIns(T, k, 'B');
  snap(S, T, `Inserted ${k} as a leaf. Now check balance factors going up to the root.`, [k]);
  const b = S.length;
  avlFix(T, [...r.path], S);
  snap(S, T, S.length === b ? 'All balance factors are within -1..1. No rotation needed.' : 'Tree is balanced again. Final tree.', [k]);
  return 'ok';
}

function avlDel(T, k, S) {
  const f = findPath(T, k);
  if (!f.node) {
    snap(S, T, `${k} not found. Nothing deleted.`, ks(f.path));
    return 'nf';
  }
  snap(S, T, `Found ${k}.`, [...ks(f.path), k]);
  const path = [...f.path];
  let t = f.node;
  path.push(t);
  if (t.l && t.r) {
    let s = t.r;
    path.push(s);
    while (s.l) {
      s = s.l;
      path.push(s);
    }
    snap(S, T, `${k} has two children, so copy its inorder successor ${s.k} into it and remove the successor.`, [s.k]);
    t.k = s.k;
    t = s;
  }
  path.pop();
  setCh(T, path[path.length - 1], t, t.l || t.r);
  snap(S, T, 'Node removed. Check balance factors going up.', path.length ? [path[path.length - 1].k] : []);
  const b = S.length;
  avlFix(T, path, S);
  snap(S, T, S.length === b ? 'No rotation needed. Final tree.' : 'Tree is balanced again. Final tree.', []);
  return 'ok';
}

function rbIns(T, k, S) {
  const f = findPath(T, k);
  if (f.node) {
    snap(S, T, `${k} already exists. Duplicates are not allowed.`, [k]);
    return 'dup';
  }
  snap(S, T, pathMsg(k, f), ks(f.path));
  const r = bstIns(T, k, 'R');
  snap(S, T, `Inserted ${k} as a RED leaf (new nodes are always red).`, [k]);
  let x = r.node;
  const path = [...r.path];
  let fixed = false;
  while (path.length) {
    let p = path[path.length - 1];
    if (p.c === 'B') break;
    const g = path[path.length - 2];
    if (!g) break;
    const u = g.l === p ? g.r : g.l;
    fixed = true;
    if (u && u.c === 'R') {
      p.c = 'B';
      u.c = 'B';
      g.c = 'R';
      snap(S, T, `Parent ${p.k} and uncle ${u.k} are both red: recolor them black and grandparent ${g.k} red (Case 1). Continue from ${g.k}.`, [p.k, u.k, g.k]);
      x = g;
      path.pop();
      path.pop();
    } else {
      const gg = path[path.length - 3];
      if ((g.l === p) !== (p.l === x)) {
        rotUp(T, x, p, g);
        snap(S, T, `Uncle is black and ${x.k} is an inner child: rotate at parent ${p.k} (Case 2).`, [x.k, p.k]);
        path[path.length - 1] = x;
        const t = x;
        x = p;
        p = t;
      }
      rotUp(T, p, g, gg);
      p.c = 'B';
      g.c = 'R';
      snap(S, T, `Uncle is black and ${x.k} is an outer child: rotate at grandparent ${g.k}, recolor ${p.k} black and ${g.k} red (Case 3).`, [p.k, g.k, x.k]);
      break;
    }
  }
  if (T.root.c === 'R') {
    T.root.c = 'B';
    snap(S, T, 'Root must be black: recolored the root black.', [T.root.k]);
  } else if (!fixed) {
    snap(S, T, 'Parent is black, so no property is violated.', [k]);
  }
  snap(S, T, 'Final tree is a valid Red-Black tree.', []);
  return 'ok';
}

function rbDel(T, k, S) {
  const f = findPath(T, k);
  if (!f.node) {
    snap(S, T, `${k} not found. Nothing deleted.`, ks(f.path));
    return 'nf';
  }
  const path = [...f.path];
  let t = f.node;
  path.push(t);
  snap(S, T, `Found ${k}.`, [...ks(f.path), k]);
  if (t.l && t.r) {
    let s = t.r;
    path.push(s);
    while (s.l) {
      s = s.l;
      path.push(s);
    }
    snap(S, T, `${k} has two children: copy inorder successor ${s.k} into it and remove the successor.`, [s.k]);
    t.k = s.k;
    t = s;
  }
  path.pop();
  const par = path[path.length - 1];
  const ch = t.l || t.r;
  const R = n => n && n.c === 'R';
  let left = par ? par.l === t : false;
  setCh(T, par, t, ch);
  if (t.c === 'R') {
    snap(S, T, 'Removed a red node. No property is broken.', []);
  } else if (R(ch)) {
    ch.c = 'B';
    snap(S, T, 'Removed a black node that had a red child: recolor that child black.', [ch.k]);
  } else {
    snap(S, T, 'Removed a black leaf, which creates a double-black. Fix it going up.', par ? [par.k] : []);
    while (path.length) {
      const p = path[path.length - 1];
      let s = left ? p.r : p.l;
      if (R(s)) {
        s.c = 'B';
        p.c = 'R';
        rotUp(T, s, p, path[path.length - 2]);
        path.splice(path.length - 1, 0, s);
        snap(S, T, `Sibling ${s.k} is red: recolor and rotate at ${p.k} (Case 1).`, [s.k, p.k]);
        s = left ? p.r : p.l;
      }
      if (!R(s.l) && !R(s.r)) {
        s.c = 'R';
        snap(S, T, `Sibling ${s.k} and its children are black: recolor sibling red (Case 2).`, [s.k]);
        if (p.c === 'R') {
          p.c = 'B';
          snap(S, T, `Parent ${p.k} was red: recolor it black. Done.`, [p.k]);
          break;
        }
        path.pop();
        if (path.length) left = path[path.length - 1].l === p;
        continue;
      }
      let near = left ? s.l : s.r;
      let far = left ? s.r : s.l;
      if (!R(far)) {
        near.c = 'B';
        s.c = 'R';
        rotUp(T, near, s, p);
        s = near;
        far = left ? s.r : s.l;
        snap(S, T, 'Far nephew is black, near nephew red: rotate at sibling (Case 3).', [s.k]);
      }
      s.c = p.c;
      p.c = 'B';
      far.c = 'B';
      rotUp(T, s, p, path[path.length - 2]);
      snap(S, T, `Rotate at parent ${p.k} and recolor (Case 4). Double-black resolved.`, [s.k, p.k, far.k]);
      break;
    }
  }
  if (T.root && T.root.c === 'R') T.root.c = 'B';
  snap(S, T, 'Final tree is a valid Red-Black tree.', []);
  return 'ok';
}

function splayUp(T, k, S) {
  const f = findPath(T, k);
  let x = f.node;
  const anc = [...f.path];
  if (!x) x = anc.pop();
  if (!x) return null;
  while (anc.length) {
    const p = anc[anc.length - 1];
    const g = anc[anc.length - 2];
    const gg = anc[anc.length - 3];
    if (!g) {
      rotUp(T, x, p, undefined);
      anc.pop();
      snap(S, T, `Zig: parent ${p.k} is the root, so one rotation brings ${x.k} to the top.`, [x.k]);
    } else if ((g.l === p) === (p.l === x)) {
      rotUp(T, p, g, gg);
      rotUp(T, x, p, gg);
      anc.pop();
      anc.pop();
      snap(S, T, `Zig-Zig: ${x.k} and ${p.k} are both ${p.l === x ? 'left' : 'right'} children. Rotate grandparent ${g.k} first, then parent ${p.k}.`, [x.k]);
    } else {
      rotUp(T, x, p, g);
      rotUp(T, x, g, gg);
      anc.pop();
      anc.pop();
      snap(S, T, `Zig-Zag: ${x.k} is an inner grandchild. Rotate at parent ${p.k}, then at grandparent ${g.k}.`, [x.k]);
    }
  }
  return x;
}

function spIns(T, k, S) {
  const f = findPath(T, k);
  if (f.node) {
    snap(S, T, `${k} already exists. Splaying it to the root instead.`, [k]);
    splayUp(T, k, S);
    snap(S, T, `${k} is now the root.`, [k]);
    return 'dup';
  }
  snap(S, T, pathMsg(k, f), ks(f.path));
  bstIns(T, k, 'B');
  snap(S, T, `Inserted ${k} like a normal BST. Now splay it to the root.`, [k]);
  splayUp(T, k, S);
  snap(S, T, `${k} is the root: recently used keys stay near the top.`, [k]);
  return 'ok';
}

function spSea(T, k, S) {
  const f = findPath(T, k);
  snap(S, T, `Search ${k}: path ${ks(f.path).concat(f.node ? [k] : []).join(' → ') || '(empty)'}.`, ks(f.path).concat(f.node ? [k] : []));
  const x = splayUp(T, k, S);
  if (!x) return 'nf';
  snap(S, T, f.node ? `${k} found and splayed to the root (accessed nodes move to the top for fast repeat access).` : `${k} not found. The last node visited, ${x.k}, was splayed to the root.`, [x.k]);
  return f.node ? 'ok' : 'nf';
}

function spDel(T, k, S) {
  const f = findPath(T, k);
  if (!T.root) {
    snap(S, T, 'The tree is empty.', []);
    return 'nf';
  }
  snap(S, T, `Splay ${k} (or the last node on its path) to the root first.`, ks(f.path).concat(f.node ? [k] : []));
  splayUp(T, k, S);
  if (T.root.k !== k) {
    snap(S, T, `${k} not found. Nothing deleted.`, [T.root.k]);
    return 'nf';
  }
  const L = T.root.l;
  const Rr = T.root.r;
  if (!L) {
    T.root = Rr;
  } else {
    const T2 = { root: L };
    splayUp(T2, Infinity, []);
    T2.root.r = Rr;
    T.root = T2.root;
  }
  snap(S, T, 'Removed the root, then splayed the largest key of the left subtree up and attached the right subtree.', T.root ? [T.root.k] : []);
  return 'ok';
}

if (typeof module !== 'undefined') {
  module.exports = { avlIns, avlDel, rbIns, rbDel, spIns, spDel, spSea, search, ht, bf };
}

const TR = {
  avl: {
    n: 'AVL Tree',
    ins: avlIns,
    del: avlDel,
    sea: search,
    d: 'Balance factor = height(left) − height(right) must stay in −1..+1. Rotations: LL, RR, LR, RL.'
  },
  rb: {
    n: 'Red-Black Tree',
    ins: rbIns,
    del: rbDel,
    sea: search,
    d: 'Root is black, no red node has a red child, every path has the same number of black nodes. Fixed by recoloring and rotations.'
  },
  sp: {
    n: 'Splay Tree',
    ins: spIns,
    del: spDel,
    sea: spSea,
    d: 'Every accessed node is rotated to the root using Zig, Zig-Zig or Zig-Zag. Amortized O(log n).'
  }
};

if (typeof document !== 'undefined') {
  const st = {};
  for (const k in TR) {
    st[k] = { T: { root: null }, S: [{ t: null, msg: 'Empty tree. Insert a number to begin.', hl: [] }], i: 0 };
  }

  let cur = 'home';
  let timer = null;
  const $ = id => document.getElementById(id);
  const TABS = [['home', 'Home'], ['avl', 'AVL'], ['rb', 'Red-Black'], ['sp', 'Splay'], ['cmp', 'Compare']];

  function nav() {
    $('nav').innerHTML = TABS.map(t => `<button data-t="${t[0]}" class="${t[0] === cur ? 'on' : ''}">${t[1]}</button>`).join('');
    $('nav').querySelectorAll('button').forEach(b => (b.onclick = () => go(b.dataset.t)));
  }

  function go(t) {
    stop();
    cur = t;
    nav();
    view();
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function view() {
    const m = $('mn');
    if (cur === 'home') {
      m.innerHTML = `<h1 style="font-size:36px;margin:20px 0 4px">Tree Visualizer</h1>
<p style="color:var(--ac);font-size:18px;margin:0">Explore, Understand and Visualize Self-Balancing Binary Search Trees.</p>
<p class="mu">A plain binary search tree can degrade into a linked list when keys arrive in sorted order, making every operation O(n). Self-balancing trees restructure themselves after each update so the height stays small. Pick a tree below and watch the real algorithm run step by step.</p>
<div class="cards">${Object.keys(TR).map(k => `<div class="card" data-g="${k}"><h3 style="margin:0 0 6px">${TR[k].n}</h3><span class="mu">${TR[k].d}</span></div>`).join('')}</div>
<button class="pri" id="sv" style="padding:10px 22px;font-size:16px">Start Visualizing</button>`;
      m.querySelectorAll('[data-g]').forEach(c => (c.onclick = () => go(c.dataset.g)));
      $('sv').onclick = () => go('avl');
      return;
    }

    if (cur === 'cmp') {
      m.innerHTML = `<h2>Comparison Dashboard</h2>
<div class="tblw"><table>
<tr><th>Feature</th><th>AVL</th><th>Red-Black</th><th>Splay</th></tr>
<tr><td>Balancing</td><td>Balance factor + rotations</td><td>Colors + rotations</td><td>Splaying to root</td></tr>
<tr><td>Search</td><td>O(log n) worst case</td><td>O(log n) worst case</td><td>O(log n) amortized</td></tr>
<tr><td>Insert</td><td>O(log n) worst case</td><td>O(log n) worst case</td><td>O(log n) amortized</td></tr>
<tr><td>Delete</td><td>O(log n) worst case</td><td>O(log n) worst case</td><td>O(log n) amortized</td></tr>
<tr><td>Max height</td><td>about 1.44 log n</td><td>about 2 log n</td><td>O(n) worst case</td></tr>
<tr><td>Rotations</td><td>Up to O(log n) on delete</td><td>At most 3 on insert/delete</td><td>Many, on every access</td></tr>
<tr><td>Memory overhead</td><td>Height (or balance) per node</td><td>1 color bit per node</td><td>None</td></tr>
<tr><td>Used in</td><td>Lookup-heavy databases</td><td>Java TreeMap, Linux scheduler</td><td>Caches, editors</td></tr>
</table></div>
<h3>Maximum height bound for n = 1000</h3>
<div class="bar" style="width:20%;background:#4f8cff">Perfect BST: 10</div>
<div class="bar" style="width:29%;background:#8b5cf6">AVL: about 14</div>
<div class="bar" style="width:40%;background:#dc2626">Red-Black: about 20</div>
<div class="bar" style="width:100%;background:#475569">Splay: up to 1000 in the worst case</div>
<p class="mu">Worst case means every single operation is bounded. Amortized means a long sequence of m operations costs O(m log n) in total, though one operation can be slow.</p>`;
      return;
    }

    const k = cur;
    m.innerHTML = `<h2 style="margin:0">${TR[k].n}</h2><p class="mu" style="margin:4px 0">${TR[k].d}</p>
<div class="row"><input id="num" type="number" placeholder="Enter a number" style="width:150px"><button class="pri" id="bi">Insert</button><button id="bd">Delete</button><button id="bs">Search</button><button id="br">Random tree</button><button id="bx">Reset</button></div>
<div class="row"><button id="bp">Previous</button><button id="bn">Next</button><button id="bl">Play</button><label class="mu">Speed <select id="sp"><option value="1500">Slow</option><option value="900" selected>Medium</option><option value="400">Fast</option></select></label></div>
<div id="er" style="color:var(--er);min-height:22px"></div>
<div class="grid"><div id="cv"></div><div id="sl"></div></div>`;

    $('bi').onclick = () => op('ins');
    $('bd').onclick = () => op('del');
    $('bs').onclick = () => op('sea');
    $('br').onclick = rnd;
    $('bx').onclick = rst;
    $('bp').onclick = () => {
      stop();
      step(-1);
    };
    $('bn').onclick = () => {
      stop();
      step(1);
    };
    $('bl').onclick = play;
    $('num').onkeydown = e => {
      if (e.key === 'Enter') op('ins');
    };
    draw();
  }

  function op(o) {
    const k = cur;
    const s = st[k];
    const v = $('num').value.trim();
    const n = Number(v);
    $('er').style.color = 'var(--er)';
    if (v === '') {
      $('er').textContent = 'Please enter a number first.';
      return;
    }
    if (!Number.isInteger(n) || n < -999 || n > 999) {
      $('er').textContent = 'Enter a whole number between -999 and 999.';
      return;
    }
    stop();
    const S = [{ t: cl(s.T.root), msg: 'Initial tree before the operation.', hl: [] }];
    const r = TR[k][o](s.T, n, S);
    s.S = S;
    s.i = S.length - 1;
    $('er').textContent = '';
    if (r === 'dup' && o === 'ins') {
      $('er').textContent = `${n} is already in the tree (duplicates are not allowed).`;
    }
    if (r === 'nf' && o !== 'sea') {
      $('er').textContent = `${n} was not found in the tree.`;
    }
    if (r === 'nf' && o === 'sea') {
      $('er').textContent = `${n} was not found.`;
    }
    if (r === 'ok' && o === 'sea') {
      $('er').style.color = 'var(--ok)';
      $('er').textContent = `${n} found. The highlighted nodes show the search path.`;
    }
    $('num').value = '';
    draw();
  }

  function rnd() {
    stop();
    const k = cur;
    const s = st[k];
    s.T = { root: null };
    const used = new Set();
    while (used.size < 9) {
      const n = 1 + Math.floor(Math.random() * 99);
      if (used.has(n)) continue;
      used.add(n);
      TR[k].ins(s.T, n, []);
    }
    s.S = [{ t: cl(s.T.root), msg: `Random tree created with keys ${[...used].join(', ')}.`, hl: [] }];
    s.i = 0;
    $('er').textContent = '';
    draw();
  }

  function rst() {
    stop();
    const s = st[cur];
    s.T = { root: null };
    s.S = [{ t: null, msg: 'Tree reset. Insert a number to begin.', hl: [] }];
    s.i = 0;
    $('er').textContent = '';
    draw();
  }

  function step(d) {
    const s = st[cur];
    s.i = Math.max(0, Math.min(s.S.length - 1, s.i + d));
    draw();
  }

  function play() {
    if (timer) {
      stop();
      draw();
      return;
    }
    const s = st[cur];
    if (s.i >= s.S.length - 1) s.i = 0;
    draw();
    timer = setInterval(() => {
      if (s.i >= s.S.length - 1) {
        stop();
        draw();
        return;
      }
      s.i++;
      draw();
    }, Number($('sp').value));
  }

  function draw() {
    const k = cur;
    const s = st[k];
    const p = s.S[s.i];
    const root = p.t;
    const hl = new Set(p.hl);
    let c = 0;
    let md = 0;

    (function f(n, d) {
      if (!n) return;
      f(n.l, d + 1);
      n._x = c++ * 46 + 34;
      n._y = d * 66 + 40;
      md = Math.max(md, d);
      f(n.r, d + 1);
    })(root, 0);

    const W = Math.max(c * 46 + 40, 320);
    const H = root ? md * 66 + 110 : 120;
    let e = '';
    let v = '';

    (function g(n) {
      if (!n) return;
      [n.l, n.r].forEach((ch, j) => {
        if (ch) {
          e += `<line x1="${n._x}" y1="${n._y}" x2="${ch._x}" y2="${ch._y}" stroke="var(--mu)" stroke-width="2"/>`;
        } else if (k === 'rb') {
          const nx = n._x + (j ? 16 : -16);
          const ny = n._y + 46;
          e += `<line x1="${n._x}" y1="${n._y}" x2="${nx}" y2="${ny}" stroke="var(--bd)" stroke-width="1.5"/><rect x="${nx - 9}" y="${ny - 6}" width="18" height="12" rx="2" fill="#111" stroke="var(--mu)"/><text x="${nx}" y="${ny + 1}" text-anchor="middle" dominant-baseline="central" fill="#fff" style="font-size:8px">NIL</text>`;
        }
      });
      g(n.l);
      g(n.r);
    })(root);

    (function g(n, isRoot) {
      if (!n) return;
      const on = hl.has(n.k);
      const fill = k === 'rb' ? (n.c === 'R' ? '#dc2626' : '#111111') : (k === 'avl' ? '#2f6fe0' : '#7c3aed');
      v += `<circle cx="${n._x}" cy="${n._y}" r="19" fill="${fill}" stroke="${on ? '#22c55e' : 'var(--mu)'}" stroke-width="${on ? 5 : 1.5}"/><text x="${n._x}" y="${n._y}" text-anchor="middle" dominant-baseline="central" fill="#fff" style="font-size:14px;font-weight:600">${n.k}</text>`;
      if (isRoot) {
        v += `<text x="${n._x}" y="${n._y - 26}" text-anchor="middle" fill="var(--ac)" style="font-size:11px">ROOT</text>`;
      }
      if (k === 'avl') {
        const b = ht(n.l) - ht(n.r);
        v += `<text x="${n._x}" y="${n._y + 33}" text-anchor="middle" fill="${Math.abs(b) > 1 ? 'var(--er)' : 'var(--mu)'}" style="font-size:11px">bf ${b} h ${ht(n)}</text>`;
      }
      g(n.l);
      g(n.r);
    })(root, true);

    $('cv').innerHTML = root
      ? `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${TR[k].n} diagram">${e}${v}</svg>`
      : '<p class="mu" style="padding:20px">The tree is empty.</p>';

    $('sl').innerHTML = `<b>Step ${s.i + 1} of ${s.S.length}</b>` + s.S.map((x, i) => `<div class="st ${i === s.i ? 'on' : ''}" data-i="${i}">${i + 1}. ${x.msg}</div>`).join('');
    $('sl').querySelectorAll('.st').forEach(d => (d.onclick = () => {
      stop();
      s.i = Number(d.dataset.i);
      draw();
    }));
    $('bp').disabled = s.i === 0;
    $('bn').disabled = s.i >= s.S.length - 1;
    $('bl').textContent = timer ? 'Pause' : 'Play';
    const a = $('sl').querySelector('.on');
    if (a) a.scrollIntoView({ block: 'nearest' });
  }

  $('th').onclick = () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === 'light' ? 'dark' : 'light';
  };
  document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  nav();
  view();
}
