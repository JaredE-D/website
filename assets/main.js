// Footer year; opening a linked write-up; the landing page's entry (map or
// overview); and the map: a residual stream drawn as dots, with each area of
// work a tree growing off it and each project a leaf. Cards open in CSS (:hover / :focus-within).
document.addEventListener('DOMContentLoaded', function () {
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  openLinkedWriteup();
  window.addEventListener('hashchange', openLinkedWriteup);

  const map = document.getElementById('map');
  if (!map) return;

  const streamMap = setUpStreamMap(map);
  setUpLeafCards(map);
  const entryOpen = setUpEntry(streamMap.reveal);
  if (!entryOpen) streamMap.reveal();
});

// Write-ups start collapsed. A link to one (from the map or the overview) names
// it in the URL hash, so open it. The browser already scrolls to the target, and
// opening only adds content below its title, so no scrolling is needed here.
function openLinkedWriteup() {
  const id = window.location.hash.slice(1);
  const writeup = id && document.getElementById(id);
  if (writeup && writeup.matches('details.writeup')) writeup.open = true;
}

// The inline script in index.html has already decided whether to show the entry
// (.entry-open, once per visit). Either choice is remembered, so coming Back from
// the overview lands on the map instead of asking again. Returns whether it is open.
function setUpEntry(onExploreMap) {
  const root = document.documentElement;
  const entry = document.getElementById('entry');
  if (!entry || !root.classList.contains('entry-open')) return false;

  // While the entry is up, the page behind it can't be tabbed into or clicked.
  const pageBehind = document.querySelectorAll('body > :not(#entry)');
  pageBehind.forEach(function (element) { element.inert = true; });

  function rememberChoice() {
    try { sessionStorage.setItem('entryChosen', '1'); } catch (e) { /* private mode: the entry shows again next load */ }
  }

  function exploreMap() {
    if (!root.classList.contains('entry-open')) return;
    rememberChoice();
    pageBehind.forEach(function (element) { element.inert = false; });
    root.classList.remove('entry-open');
    document.getElementById('map').focus({preventScroll: true});
    onExploreMap();
  }

  // A half leans wider only once the pointer is well into it: across the middle
  // 30% of the screen both stay at 50/50. Clicking still picks the half underneath.
  // Stacked on narrow screens, the halves never lean.
  const stacked = window.matchMedia('(max-width: 760px)');
  entry.addEventListener('pointermove', function (event) {
    const across = event.clientX / window.innerWidth;
    let lean = '';
    if (!stacked.matches && across < 0.35) lean = 'map';
    if (!stacked.matches && across > 0.65) lean = 'overview';
    entry.dataset.lean = lean;
  });
  entry.addEventListener('pointerleave', function () { entry.dataset.lean = ''; });

  const mapHalf = document.getElementById('exploreMap');
  const overviewHalf = document.getElementById('chooseOverview');
  mapHalf.addEventListener('click', exploreMap);
  overviewHalf.addEventListener('click', rememberChoice);
  // Tab cycles between the two halves: with the page behind inert, it would
  // otherwise leave the dialog for the browser's toolbar.
  document.addEventListener('keydown', function (event) {
    if (!root.classList.contains('entry-open')) return;
    if (event.key === 'Escape') exploreMap();
    if (event.key !== 'Tab') return;
    const active = document.activeElement;
    const onNeitherHalf = active !== mapHalf && active !== overviewHalf;
    if (event.shiftKey && (active === mapHalf || onNeitherHalf)) {
      event.preventDefault();
      overviewHalf.focus();
    } else if (!event.shiftKey && (active === overviewHalf || onNeitherHalf)) {
      event.preventDefault();
      mapHalf.focus();
    }
  });
  // Back from the overview can restore this page from the browser's cache exactly
  // as it was left, entry still up; the choice is made, so go to the map.
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) exploreMap();
  });

  // Focus the dialog, not a half, so neither looks chosen until the visitor acts.
  entry.focus();
  return true;
}

// Cards open on hover or focus (styles.css). Each leaf's button tells screen
// readers whether its card is showing, and clicking it or pressing Escape closes
// the card without moving away, until pointer and focus have both left the leaf.
// In the list layout every card is inline, so every button reads as expanded.
function setUpLeafCards(map) {
  const wideLayout = window.matchMedia(WIDE_LAYOUT);
  const leaves = Array.from(map.querySelectorAll('.leaf'));

  function isShowing(leaf) {
    if (!wideLayout.matches) return true;
    return leaf.matches(':hover, :focus-within') && !leaf.classList.contains('is-dismissed');
  }
  function report(leaf) {
    leaf.querySelector('.leaf-label').setAttribute('aria-expanded', String(isShowing(leaf)));
  }
  function setDismissed(leaf, dismissed) {
    leaf.classList.toggle('is-dismissed', dismissed);
    report(leaf);
  }

  leaves.forEach(function (leaf) {
    const button = leaf.querySelector('.leaf-label');
    // Only keyboard presses (detail 0) toggle: a mouse click lands on a label the
    // pointer is already hovering, so closing the card there would hide what it just opened.
    button.addEventListener('click', function (event) {
      if (wideLayout.matches && event.detail === 0) setDismissed(leaf, isShowing(leaf));
    });
    // Focus goes back to the button first: hiding a card that holds focus would drop it to the page.
    leaf.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !wideLayout.matches) return;
      button.focus();
      setDismissed(leaf, true);
    });
    // Read :hover and :focus-within a frame later, once the browser has updated them.
    function settle() {
      if (!leaf.matches(':hover, :focus-within')) leaf.classList.remove('is-dismissed');
      report(leaf);
    }
    ['pointerenter', 'pointerleave', 'focusin', 'focusout'].forEach(function (type) {
      leaf.addEventListener(type, () => requestAnimationFrame(settle));
    });
  });
  wideLayout.addEventListener('change', () => leaves.forEach(report));
  leaves.forEach(report);
}

// ---------- The figure ----------
// Must match the wide-layout media query in styles.css.
const WIDE_LAYOUT = '(min-width: 900px) and (hover: hover)';
// The wide figure is laid out in design units and scaled to fill the space under
// the header: at least FIGURE_HEIGHT tall (scaled up to MAX_SCALE), stretched to
// the window's width, and never narrower than MIN_FIGURE_WIDTH, which the trees need.
const FIGURE_HEIGHT = 680;
const MIN_FIGURE_WIDTH = 1100;
const MAX_SCALE = 1.3;
// Without the wide layout the figure is only drawn for the entry's glimpse, at this size.
const GLIMPSE_FIGURE = {width: 1240, height: 680};
const STREAM_MARGIN = 80;
const AXIS_FROM_BOTTOM = 28;
const LAYERS = 48;

// Dots: the stream's lie along streamlines, each with its own offset and ripple,
// which gives the cloud a direction of flow; the rest scatter freely as a haze.
const STREAM_DOTS_PER_UNIT = 16;
const STREAMLINES = 40;
const HAZE_SHARE = 0.25;
const DOT_SIZE = 1.3;
const DOT_ALPHA = 0.75;
const COLOUR_STEPS = 10;
const REVEAL_SECONDS = 1.8;

// A tree's trunk peels off the stream's edge leaning with the flow, then forks
// into one branch per leaf; with three leaves the middle one stands tallest.
const TRUNK = {lean: 36, length: 45, thickness: 3.2, dotsPerUnit: 3};
const BRANCH = {rise: 70, crownRise: 45, spacing: 150, thickness: 1.8, dotsPerUnit: 2.2};
// Where a tree's name sits: beside its trunk, halfway up.
const TREE_NAME_GAP = 10;

// Phone layout: the stream runs down the left gutter (--gutter in styles.css) and
// each tree is a short trunk off it with a branch to each leaf's marker.
const GUTTER = {width: 64, centre: 24, fork: 42, leafEnd: 60, maxHalfWidth: 18, tail: 40};
// From the top of a label to the middle of its first line (where its marker sits).
const MARKER_CENTRE = 11;

// Deterministic random numbers so the figure looks the same on every visit.
function seededRandom(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The stream for a figure of this size, in design units.
function makeStream(width, height) {
  const x0 = STREAM_MARGIN;
  const x1 = width - STREAM_MARGIN;
  const depth = (x) => Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  return {
    x0: x0,
    x1: x1,
    depth: depth,
    layerToX: (layer) => x0 + (layer / LAYERS) * (x1 - x0),
    // Meanders gently and widens with depth, as a real residual stream's norm grows.
    centreY: (x) => height / 2 + 18 * Math.sin((x - x0) / 240) - 16 * depth(x),
    halfWidth: (x) => 8 + 70 * Math.pow(depth(x), 1.2),
  };
}

// Quadratic curves {from, control, to}: a point at u (0 to 1) and a rough length.
function pointOnCurve(curve, u) {
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return {
    x: a * curve.from.x + b * curve.control.x + c * curve.to.x,
    y: a * curve.from.y + b * curve.control.y + c * curve.to.y,
  };
}

function curveLength(curve) {
  let length = 0;
  let previous = curve.from;
  for (let k = 1; k <= 16; k++) {
    const point = pointOnCurve(curve, k / 16);
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    previous = point;
  }
  return length;
}

// A tree's shape in figure coordinates: its trunk, one branch per leaf, and the
// tips where the leaves' markers go.
function treeShape(stream, tree) {
  const side = tree.classList.contains('tree--above') ? -1 : 1;
  const x = stream.layerToX(Number(tree.dataset.layer));
  // A point across the stream at x: share 0 is its centre line, 1 its edge on this side.
  const across = (px, share) => stream.centreY(px) + side * share * stream.halfWidth(px);
  const edge = {x: x, y: across(x, 1)};
  const fork = {x: x, y: edge.y + side * TRUNK.length};
  const trunk = {from: {x: x - TRUNK.lean, y: across(x - TRUNK.lean, 0.5)}, control: edge, to: fork};

  // Leaves are listed newest first, so the first sits furthest along the stream.
  const leaves = Array.from(tree.querySelectorAll('.leaf'));
  const tips = leaves.map(function (leaf, index) {
    const offset = (leaves.length - 1) / 2 - index;
    const crown = leaves.length > 2 && offset === 0 ? BRANCH.crownRise : 0;
    return {x: x + offset * BRANCH.spacing, y: fork.y + side * (BRANCH.rise + crown)};
  });
  // Each branch leaves the fork outward and turns to meet its leaf head-on.
  const branches = tips.map((tip) => ({from: fork, control: {x: tip.x, y: fork.y + (tip.y - fork.y) * 0.35}, to: tip}));
  const namePoint = {x: x - TREE_NAME_GAP, y: (edge.y + fork.y) / 2};
  return {tree: tree, leaves: leaves, tips: tips, trunk: trunk, branches: branches, namePoint: namePoint, t: stream.depth(x)};
}

// Every dot of the figure, in design units. part is 'stream' or 'tree' (the
// phone layout redraws only the stream); step is its colour.
function sampleFigure(stream, shapes) {
  const random = seededRandom(5);
  const gaussian = () => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(2 * Math.PI * random());
  const colourStep = (t) => Math.min(COLOUR_STEPS - 1, Math.floor(t * COLOUR_STEPS));
  const dots = [];

  const lines = [];
  for (let k = 0; k < STREAMLINES; k++) {
    lines.push({
      offset: Math.max(-1.1, Math.min(1.1, gaussian() * 0.5)),
      phase: random() * 2 * Math.PI,
      wavelength: 90 + random() * 120,
      ripple: 0.04 + random() * 0.08,
    });
  }
  const streamDots = Math.round(STREAM_DOTS_PER_UNIT * (stream.x1 - stream.x0));
  for (let n = 0; n < streamDots; n++) {
    const x = stream.x0 + random() * (stream.x1 - stream.x0);
    let offset;
    if (random() < HAZE_SHARE) {
      offset = gaussian() * 0.55;
    } else {
      const line = lines[Math.floor(random() * STREAMLINES)];
      offset = line.offset + line.ripple * Math.sin(x / line.wavelength + line.phase);
    }
    const t = stream.depth(x);
    dots.push({x: x, y: stream.centreY(x) + offset * stream.halfWidth(x) + gaussian() * 0.8, t: t, step: colourStep(t), part: 'stream'});
  }

  // Thick where a branch leaves its parent, thinner towards its tip.
  function scatterAlong(curve, style, t) {
    const count = Math.round(curveLength(curve) * style.dotsPerUnit);
    for (let n = 0; n < count; n++) {
      const u = random();
      const point = pointOnCurve(curve, u);
      const spread = 0.5 * style.thickness * (1 - 0.5 * u);
      dots.push({x: point.x + gaussian() * spread, y: point.y + gaussian() * spread, t: t, step: colourStep(t), part: 'tree'});
    }
  }

  shapes.forEach(function (shape) {
    scatterAlong(shape.trunk, TRUNK, shape.t);
    shape.branches.forEach((branch) => scatterAlong(branch, BRANCH, shape.t));
  });
  return dots;
}

function parseRgb(text) {
  return text.match(/[\d.]+/g).slice(0, 3).map(Number);
}

// Colour by depth, grey at the embedding to the accent at the output, in a few
// steps. A canvas can't read CSS variables, so styles.css parks the two colours
// on the canvas's color and outline-color.
function depthPalette(canvas) {
  const style = getComputedStyle(canvas);
  const grey = parseRgb(style.color);
  const accent = parseRgb(style.outlineColor);
  const palette = [];
  for (let step = 0; step < COLOUR_STEPS; step++) {
    const t = step / (COLOUR_STEPS - 1);
    palette.push('rgb(' + grey.map((channel, k) => Math.round(channel + (accent[k] - channel) * t)).join(',') + ')');
  }
  return palette;
}

// Draws dots one colour at a time, all of a colour as one path: a fillStyle
// switch and a fillRect per dot is what made drawing slow (about 5x slower).
// mapPoint turns a dot into canvas units.
function fillDots(context, dots, palette, dotSize, mapPoint) {
  palette.forEach(function (colour, step) {
    context.fillStyle = colour;
    context.beginPath();
    for (const dot of dots) {
      if (dot.step !== step) continue;
      const point = mapPoint(dot);
      context.rect(point.x, point.y, dotSize, dotSize);
    }
    context.fill();
  });
}

// The whole wide figure painted once into an offscreen canvas. The reveal and
// the entry's glimpse only copy from it, which is cheap enough for every frame.
function paintFigure(figure, palette) {
  const picture = document.createElement('canvas');
  picture.width = Math.ceil(figure.width * figure.pixelRatio);
  picture.height = Math.ceil(figure.height * figure.pixelRatio);
  const context = picture.getContext('2d');
  context.setTransform(figure.pixelRatio, 0, 0, figure.pixelRatio, 0, 0);
  context.globalAlpha = DOT_ALPHA;
  fillDots(context, figure.dots, palette, DOT_SIZE, (dot) => dot);
  return picture;
}

// The left part of the picture, up to upToX in design units.
function showUpTo(canvas, picture, upToX, pixelRatio) {
  if (canvas.width !== picture.width || canvas.height !== picture.height) {
    canvas.width = picture.width;
    canvas.height = picture.height;
  }
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
  const sourceWidth = Math.min(picture.width, Math.round(Math.max(0, upToX) * pixelRatio));
  if (sourceWidth > 0) {
    context.drawImage(picture, 0, 0, sourceWidth, picture.height, 0, 0, sourceWidth, picture.height);
  }
}

// The entry's glimpse of the map: the drawn part of the figure, fitted to the
// canvas and centred in it, with a marker at each leaf.
function drawGlimpse(canvas, figure, picture) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) return;
  const deviceRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * deviceRatio);
  canvas.height = Math.round(height * deviceRatio);
  const context = canvas.getContext('2d');
  context.setTransform(deviceRatio, 0, 0, deviceRatio, 0, 0);
  context.imageSmoothingQuality = 'high';

  const box = figure.bounds;
  const scale = Math.min(width / box.width, height / box.height);
  const left = (width - box.width * scale) / 2;
  const top = (height - box.height * scale) / 2;
  const ratio = figure.pixelRatio;
  context.drawImage(picture, box.x * ratio, box.y * ratio, box.width * ratio, box.height * ratio, left, top, box.width * scale, box.height * scale);

  const accent = getComputedStyle(canvas).outlineColor;
  const page = getComputedStyle(document.body);
  context.lineWidth = 1.2;
  figure.shapes.forEach(function (shape) {
    shape.tips.forEach(function (tip, index) {
      context.beginPath();
      context.arc(left + (tip.x - box.x) * scale, top + (tip.y - box.y) * scale, 3.5, 0, 2 * Math.PI);
      if (shape.leaves[index].classList.contains('leaf--current')) {
        context.fillStyle = accent;
        context.fill();
      } else {
        context.fillStyle = page.backgroundColor;
        context.strokeStyle = page.color;
        context.fill();
        context.stroke();
      }
    });
  });
}

// The smallest box around every dot and leaf, with a margin, in design units.
function figureBounds(dots, shapes) {
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  const include = function (point) {
    left = Math.min(left, point.x);
    right = Math.max(right, point.x);
    top = Math.min(top, point.y);
    bottom = Math.max(bottom, point.y);
  };
  dots.forEach(include);
  shapes.forEach((shape) => shape.tips.forEach(include));
  const margin = 20;
  return {x: left - margin, y: top - margin, width: right - left + 2 * margin, height: bottom - top + 2 * margin};
}

// The phone layout: the stream turned to run down the gutter, output at the top, its
// layers stretched so each tree leaves the stream level with its first heading,
// and each tree a short trunk with a branch to each of its leaves' markers.
function drawGutter(canvas, figure, palette, layout) {
  const height = canvas.offsetHeight;
  const deviceRatio = Math.max(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(GUTTER.width * deviceRatio);
  canvas.height = Math.round(height * deviceRatio);
  const context = canvas.getContext('2d');
  context.setTransform(deviceRatio, 0, 0, deviceRatio, 0, 0);
  context.globalAlpha = DOT_ALPHA;

  const stream = figure.stream;
  const anchors = layout.anchors;
  const widthScale = GUTTER.maxHalfWidth / stream.halfWidth(stream.x1);
  // Past the deepest anchor this extrapolates along the last stretch.
  function depthToY(t) {
    let k = 1;
    while (k < anchors.length - 1 && anchors[k].t < t) k++;
    const from = anchors[k - 1];
    const to = anchors[k];
    return from.y + (to.y - from.y) * (t - from.t) / (to.t - from.t);
  }

  const streamDots = figure.dots.filter((dot) => dot.part === 'stream' && depthToY(dot.t) >= layout.top);
  fillDots(context, streamDots, palette, 1.1, function (dot) {
    const across = (dot.y - stream.centreY(dot.x)) * widthScale;
    return {x: GUTTER.centre + across, y: depthToY(dot.t)};
  });

  const random = seededRandom(7);
  context.globalAlpha = 0.8;
  layout.trees.forEach(function (tree) {
    context.fillStyle = palette[Math.min(COLOUR_STEPS - 1, Math.floor(tree.t * COLOUR_STEPS))];
    const fork = {x: GUTTER.fork, y: tree.y};
    const curves = [{from: {x: GUTTER.centre, y: tree.y}, control: {x: GUTTER.centre, y: tree.y}, to: fork}];
    tree.leafYs.forEach((leafY) => curves.push({from: fork, control: {x: GUTTER.fork, y: leafY}, to: {x: GUTTER.leafEnd, y: leafY}}));
    curves.forEach(function (curve) {
      const count = Math.round(curveLength(curve) * 2);
      for (let n = 0; n < count; n++) {
        const point = pointOnCurve(curve, random());
        context.fillRect(point.x + (random() - 0.5), point.y + (random() - 0.5), 1.1, 1.1);
      }
    });
  });
}

// The layer scale under the wide figure.
function drawAxis(svg, stream, width, height) {
  const y = height - AXIS_FROM_BOTTOM;
  const ticks = [0, 12, 24, 36, 48];
  let path = 'M' + stream.x0 + ' ' + y + ' H' + stream.x1;
  let labels = '';
  ticks.forEach(function (layer) {
    const x = stream.layerToX(layer);
    path += ' M' + x + ' ' + y + ' v5';
    labels += '<text x="' + x + '" y="' + (y + 18) + '">' + (layer === 0 ? 'layer 0' : layer) + '</text>';
  });
  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  svg.innerHTML = '<path d="' + path + '" />' + labels;
}

function setUpStreamMap(map) {
  const figureElement = map.querySelector('.map-canvas');
  const canvas = document.getElementById('streamDots');
  const axis = document.getElementById('layerAxis');
  const glimpse = document.getElementById('entryGlimpse');
  const trees = Array.from(map.querySelectorAll('.tree'));
  const wideLayout = window.matchMedia(WIDE_LAYOUT);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Nothing shows until the entry closes; then the reveal sweeps this to the output.
  let visibleUpToX = -Infinity;
  let figure = null;
  let picture = null;

  // Lays the figure out for the current size: where the stream runs, the trees'
  // shapes, their dots, and (in the wide layout) where every label goes.
  function layOut() {
    let width = GLIMPSE_FIGURE.width;
    let height = GLIMPSE_FIGURE.height;
    let scale = 1;
    if (wideLayout.matches) {
      if (map.clientWidth === 0 || map.clientHeight === 0) return;
      scale = Math.min(map.clientHeight / FIGURE_HEIGHT, map.clientWidth / MIN_FIGURE_WIDTH, MAX_SCALE);
      width = map.clientWidth / scale;
      height = map.clientHeight / scale;
    }
    const stream = makeStream(width, height);
    const shapes = trees.map((tree) => treeShape(stream, tree));
    const dots = sampleFigure(stream, shapes);
    figure = {
      width: width,
      height: height,
      stream: stream,
      shapes: shapes,
      dots: dots,
      bounds: figureBounds(dots, shapes),
      pixelRatio: Math.max(1, scale * (window.devicePixelRatio || 1)),
    };

    if (wideLayout.matches) {
      figureElement.style.setProperty('--figure-width', width);
      figureElement.style.setProperty('--figure-height', height);
      figureElement.style.setProperty('--scale', scale);
      drawAxis(axis, stream, width, height);
      shapes.forEach(function (shape) {
        shape.leaves.forEach(function (leaf, index) {
          const tip = shape.tips[index];
          leaf.style.setProperty('--x', tip.x);
          leaf.style.setProperty('--y', tip.y);
          leaf.style.setProperty('--appear-delay', stream.depth(tip.x) * REVEAL_SECONDS + 's');
        });
        const name = shape.tree.querySelector('.tree-name');
        if (name) {
          name.style.setProperty('--x', shape.namePoint.x);
          name.style.setProperty('--y', shape.namePoint.y);
          name.style.setProperty('--appear-delay', shape.t * REVEAL_SECONDS + 's');
        }
      });
    }
    paint();
  }

  // Where the phone layout's trees and leaves sit, read back from the laid-out list.
  function gutterLayout() {
    const figureTop = figureElement.getBoundingClientRect().top;
    const yOf = (element) => element.getBoundingClientRect().top - figureTop + MARKER_CENTRE;
    const layout = {trees: [], anchors: []};
    figure.shapes.forEach(function (shape) {
      const heading = shape.tree.querySelector('.tree-name, .leaf-label');
      const leafYs = shape.leaves.map((leaf) => yOf(leaf.querySelector('.leaf-label')));
      layout.trees.push({t: shape.t, y: yOf(heading), leafYs: leafYs});
    });
    // The list runs newest first, so the stream's embedding is at the bottom and its
    // output end at the top. Above the newest tree the stream carries on at the same
    // rate and is cut off a tail's length above its heading: squeezing all the
    // deepest layers into the tail would pile the widest part up into a blob.
    // drawGutter interpolates between anchors in order of depth.
    const first = layout.trees[0];
    const last = layout.trees[layout.trees.length - 1];
    layout.anchors = layout.trees.map((tree) => ({t: tree.t, y: tree.y}))
      .concat([{t: 0, y: last.leafYs[last.leafYs.length - 1] + GUTTER.tail}])
      .sort((a, b) => a.t - b.t);
    layout.top = first.y - GUTTER.tail;
    return layout;
  }

  // Paints in the current theme's colours; called on layout and theme changes.
  function paint() {
    if (!figure) return;
    const palette = depthPalette(canvas);
    picture = paintFigure(figure, palette);
    if (wideLayout.matches) {
      showUpTo(canvas, picture, visibleUpToX, figure.pixelRatio);
    } else {
      drawGutter(canvas, figure, palette, gutterLayout());
    }
    if (glimpse) drawGlimpse(glimpse, figure, picture);
  }

  function reveal() {
    if (reduceMotion || !wideLayout.matches) {
      visibleUpToX = Infinity;
      paint();
      return;
    }
    map.classList.add('is-revealing');
    const start = performance.now();
    requestAnimationFrame(function frame(now) {
      const progress = Math.min(1, (now - start) / 1000 / REVEAL_SECONDS);
      visibleUpToX = progress < 1 && figure ? progress * figure.width : Infinity;
      if (picture) showUpTo(canvas, picture, visibleUpToX, figure.pixelRatio);
      if (progress < 1) requestAnimationFrame(frame);
    });
  }

  // The wide figure is laid out again whenever its space changes size. On phones
  // the figure (drawn only for the glimpse) keeps its size, but the list grows as
  // its images load, so only the gutter is redrawn.
  let laidOutFor = '';
  function fitToSpace() {
    const size = wideLayout.matches ? map.clientWidth + 'x' + map.clientHeight : 'list';
    if (size !== laidOutFor) {
      laidOutFor = size;
      layOut();
    } else if (!wideLayout.matches) {
      paint();
    }
  }
  new ResizeObserver(fitToSpace).observe(map);
  wideLayout.addEventListener('change', fitToSpace);
  fitToSpace();

  // Repaint in the new colours when the theme changes.
  new MutationObserver(paint).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);

  // The glimpse is drawn at its on-screen size, so redraw it as its half widens.
  if (glimpse) {
    new ResizeObserver(function () {
      if (figure && picture) drawGlimpse(glimpse, figure, picture);
    }).observe(glimpse);
  }
  return {reveal: reveal};
}
