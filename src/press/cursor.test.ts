import { afterEach, describe, expect, it } from 'vitest';
import { cursorModeFor } from './cursor';

const mount = (html: string) => {
  document.body.innerHTML = html;
  return document.body;
};

describe('cursorModeFor', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is a composing caret over links and buttons, including their children', () => {
    const body = mount('<a href="#x"><span id="inner">Work</span></a><button id="b">Go</button>');
    expect(cursorModeFor(body.querySelector('#inner'))).toBe('caret');
    expect(cursorModeFor(body.querySelector('#b'))).toBe('caret');
  });

  it('follows an explicit data-cursor hint (pull over formes, grab over sorts)', () => {
    const body = mount('<div data-cursor="pull"><a id="link" href="#p">Open</a></div><div data-cursor="grab" id="sort"></div>');
    expect(cursorModeFor(body.querySelector('#sort'))).toBe('grab');
    expect(cursorModeFor(body.querySelector('#link'))).toBe('pull');
  });

  it('is the resting sort everywhere else, and for nothing', () => {
    const body = mount('<p id="text">Plain</p>');
    expect(cursorModeFor(body.querySelector('#text'))).toBe('rest');
    expect(cursorModeFor(null)).toBe('rest');
  });

  it('ignores unknown hints', () => {
    const body = mount('<div data-cursor="sparkle" id="x"></div>');
    expect(cursorModeFor(body.querySelector('#x'))).toBe('rest');
  });
});
