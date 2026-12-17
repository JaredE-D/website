// Footer year, and the landing-page tree: draws its connecting lines and scales its
// fixed-size canvas to fit the screen. Growing branches and showing cards is pure
// CSS (:hover / :focus-within).
document.addEventListener('DOMContentLoaded', function () {
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  const tree = document.getElementById('tree');
  if (!tree) return;

  // Must match .tree-canvas in styles.css.
  const CANVAS_WIDTH = 1240;
  const CANVAS_HEIGHT = 680;
  const MAX_SCALE = 1.3;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const canvas = tree.querySelector('.tree-canvas');
  const hubSpot = tree.querySelector('.spot--hub');

  function point(element, xName, yName) {
    return {
      x: parseFloat(element.style.getPropertyValue(xName)),
      y: parseFloat(element.style.getPropertyValue(yName)),
    };
  }

  function addLine(svg, from, to, className) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', from.x);
    line.setAttribute('y1', from.y);
    line.setAttribute('x2', to.x);
    line.setAttribute('y2', to.y);
    // pathLength 1 lets CSS "draw" a line by animating stroke-dashoffset from 1 to 0.
    line.setAttribute('pathLength', '1');
    line.setAttribute('class', className);
    svg.appendChild(line);
  }

  const hub = point(hubSpot, '--x', '--y');
  tree.querySelectorAll('.branch').forEach(function (branch) {
    const svg = branch.querySelector('.edges');
    svg.setAttribute('viewBox', '0 0 ' + CANVAS_WIDTH + ' ' + CANVAS_HEIGHT);
    const branchPoint = point(branch, '--bx', '--by');
    addLine(svg, hub, branchPoint, 'edge');
    branch.querySelectorAll('.spot--leaf').forEach(function (leaf) {
      addLine(svg, branchPoint, point(leaf, '--x', '--y'), 'edge edge--leaf');
    });
  });

  function fitCanvas() {
    const scale = Math.min(tree.clientWidth / CANVAS_WIDTH, tree.clientHeight / CANVAS_HEIGHT, MAX_SCALE);
    canvas.style.setProperty('--scale', scale);
  }

  new ResizeObserver(fitCanvas).observe(tree);
});
