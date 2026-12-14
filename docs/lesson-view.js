import {lesson} from './course.js';

// A chapter may have an existing interactive demo between its worked examples.
export function mountLesson() {
  const placements = [
    ['intro', 0, 2], ['decoder-workflow', 2, 11], ['attention', 11, 20],
    ['training', 20, 22], ['preference-step', 22, 23], ['statistics', 23, 24],
  ];
  const notes = {};
  const tag = (name, parent, text, style) => {
    const node = document.createElement(name);
    if (text !== undefined) node.textContent = text;
    if (style) node.className = style;
    parent.append(node);
    return node;
  };
  for (const [anchor, start, end] of placements) {
    const group = document.createDocumentFragment();
    for (let i = start; i < end; i++) {
      const item = lesson[i];
      const section = tag('section', group, undefined, 'slide course');
      section.hidden = true;
      section.id = item.key;
      section.dataset.title = item.title;
      section.dataset.sources = item.refs;
      notes[item.key] = item.notes + '\n\n' + item.km;
      tag('p', section, item.part + '   /   ' + (i + 1) + ' of ' + lesson.length + '     ·     ' + item.label, 'kicker');
      tag('h2', section, item.title);
      tag('p', section, item.question, 'course-question');
      const eq = tag('div', section, undefined, 'course-equation');
      for (const piece of item.formula.split(/(_[A-Za-z]+)/)) {
        if (piece.startsWith('_')) tag('sub', eq, piece.slice(1));
        else eq.append(piece);
      }
      const cols = tag('div', section, undefined, 'course-body');
      const list = tag('ol', cols);
      for (const [heading, body] of item.lines) {
        const li = tag('li', list);
        tag('strong', li, heading);
        tag('p', li, body);
      }
      const figure = tag('figure', cols);
      tag('figcaption', figure, item.cap);
      if (item.rows[0].at(-1).endsWith('%')) {
        item.rows.forEach(([name, pct], j) => {
          const bar = tag('div', figure, undefined, 'course-bar');
          tag('span', bar, name);
          const track = tag('div', bar);
          tag('div', track, undefined, j === item.focus ? 'focus' : '').style.width = pct;
          tag('b', bar, pct);
        });
      } else {
        const table = tag('table', tag('div', figure, undefined, 'table-scroll'));
        const head = tag('thead', table);
        const body = tag('tbody', table);
        item.rows.forEach((values, j) => {
          const row = tag('tr', j ? body : head);
          values.forEach((value, k) => {
            const cell = tag(!j || !k ? 'th' : 'td', row, value);
            if (!j || !k) cell.scope = !j ? 'col' : 'row';
            if (j === item.focus || (item.key === 'column-layout' && k === 4))
              cell.className = 'focus';
            if (/[\u1780-\u17ff]/.test(value)) cell.lang = 'km';
          });
        });
      }
      const action = tag('button', figure, 'Show steps one at a time', 'step-control');
      action.type = 'button';
      const insight = tag('p', section, item.insight, 'course-insight');
      let shown = item.lines.length;
      action.addEventListener('click', () => {
        shown = shown === item.lines.length ? 1 : shown + 1;
        Array.from(list.children).forEach((li, index) => { li.hidden = index >= shown; });
        insight.hidden = shown < item.lines.length;
        action.textContent = insight.hidden ? 'Show step ' + (shown + 1) : 'Replay steps';
      });
    }
    document.getElementById(anchor).after(group);
  }
  return notes;
}
