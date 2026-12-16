import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderPage } from '../src/site.mjs';
import { projects } from '../src/content.mjs';

test('both generated languages reference existing media and demos', () => {
  for (const language of ['en', 'ar']) {
    const html = renderPage(language);
    assert.match(html, new RegExp(`<html lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">`));
    assert.doesNotMatch(html, /hreflang=/);
    for (const match of html.matchAll(/(?:\.\/|\.\.\/)media\/([A-Za-z0-9_.-]+)/g)) {
      assert.ok(existsSync(fileURLToPath(new URL('../public/media/' + match[1], import.meta.url))), match[1]);
    }
    assert.doesNotMatch(html, /<a\b(?![^>]*\bhref=)[^>]*>/);
    const socialsStart = html.indexOf('<nav class="socials"');
    const socialsEnd = html.indexOf('</nav>', socialsStart);
    assert.ok(socialsStart >= 0 && socialsEnd > socialsStart);
    const socials = html.slice(socialsStart, socialsEnd);
    assert.equal((socials.match(/<a\b/g) ?? []).length, 3, 'email, GitHub and LinkedIn should be the only contact links');
    assert.match(socials, /<a class="email-pill action-feedback" href="mailto:/);
    const emailLink = socials.match(/<a class="email-pill action-feedback"[^>]*>.*?<\/a>/s)?.[0] ?? '';
    assert.match(emailLink, language === 'ar' ? />راسلني</ : />Email</);
    assert.doesNotMatch(emailLink.replace(/href="mailto:[^"]+"/, ''), /mahammadwael2@gmail\.com/);
    assert.doesNotMatch(socials, /data-copy|copy-email|Copy<\/span>/);
    assert.match(html, /data-stage-shots/);
  }
  for (const project of projects) if (project.demo) {
    assert.ok(existsSync(fileURLToPath(new URL('../public/' + project.demo, import.meta.url))), project.demo);
  }
});

test('screenshot controls live on the preview and physical monitor bezel, with keyboard and mouse support', () => {
  for (const language of ['en', 'ar']) {
    const html = renderPage(language);
    assert.doesNotMatch(html, /data-scene-shots|scene-shots/);
    const viewStart = html.indexOf('<div class="stage-view"');
    const controls = html.indexOf('data-stage-shots', viewStart);
    const stageBottom = html.indexOf('<div class="stage-bottom">', viewStart);
    assert.ok(viewStart >= 0 && controls > viewStart && controls < stageBottom,
      `${language}: screenshot controls must sit inside the preview screen, not its footer`);
    assert.match(html, /data-stage-view role="group" tabindex="0"/);
    assert.match(html, language === 'ar'
      ? /data-work="[^"]*زري السهم الفعليين/
      : /data-work="[^"]*physical arrow buttons/);
    const mediaPath = language === 'ar' ? '../media/' : './media/';
    for (const project of projects.filter(({ images }) => images.length > 1)) {
      for (const image of project.images) {
        assert.ok(html.includes(`${mediaPath}${image.file}-800.webp`),
          `${language}: ${project.key} must provide ${image.file} to the CRT viewer`);
      }
    }
  }

  const display = readFileSync(new URL('../src/display.ts', import.meta.url), 'utf8');
  const machine = readFileSync(new URL('../src/machine.ts', import.meta.url), 'utf8');
  const scene = readFileSync(new URL('../src/scene.ts', import.meta.url), 'utf8');
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(display, /drawShotControls|showShotControls/);
  assert.match(display, /map\.generateMipmaps = false;/);
  assert.match(display, /map\.minFilter = LinearFilter;/);
  assert.match(display, /const phosphor = document\.createElement\('canvas'\)/);
  assert.match(display, /ctx\.drawImage\(phosphor, 0, 0\)/);
  assert.doesNotMatch(display, /for \(let i = 0; i < height; i \+= 4\) ctx\.fillRect/);

  assert.match(machine, /const screen = part\(face, glass\(\)/);
  assert.match(machine, /box\(face, stone, 1\.31, \.152, \.058, \.69, -\.68, 1\.383/);
  assert.match(machine, /box\(face, inset, 1\.148, \.055, \.012, \.69, -\.672, 1\.459/,
    'the narrow recessed floppy slot must remain unobstructed');
  assert.match(machine, /box\(disk, rubber, 1\.105, \.046, \.84/);
  assert.match(machine, /const ejectTime = 430, insertStart = 1100, settleTime = 1900/);
  assert.match(machine, /disk\.position\.set\(\.69, -\.672, 1\.04 \+ extension \* \.86\)/);
  assert.match(machine, /disk\.name = 'floppy-disk'/);
  assert.match(machine, /const buttonY = -\.445/);
  assert.match(machine, /function shotButton\(x: number, direction: -1 \| 1\)/);
  assert.match(machine, /const shotButtons = \[shotButton\(/);
  assert.match(machine, /return \{rig, pose, animateDisk, crt, screen, shotButtons,/);
  assert.match(scene, /animateDisk\(view === 'work' && gallery >= \.9 \? project : null, gallery, time\)/);
  assert.match(scene, /new Raycaster\(\)/);
  assert.match(scene, /intersectObjects\(shotButtons\.map\(button => button\.cap\), false\)/);
  assert.match(scene, /hit === shotButtons\[0\]\.cap/);
  assert.match(scene, /hit === shotButtons\[1\]\.cap/);
  assert.match(scene, /let pendingPointer:/);
  assert.match(scene, /pendingPointer = \{id:e\.pointerId/);
  const pointerMove = scene.slice(
    scene.indexOf("window.addEventListener('pointermove'"),
    scene.indexOf("input.addEventListener('lostpointercapture'")
  );
  assert.doesNotMatch(pointerMove, /getBoundingClientRect|screenControlDirection/,
    'pointer geometry and bezel raycasts must be coalesced into the render frame');

  assert.match(scene, /new CustomEvent<number>\('scene:shot'/);
  assert.match(scene, /input\.addEventListener\('keydown'/);
  assert.match(scene, /input\.addEventListener\('wheel'/);
  assert.match(scene, /button\.group\.visible = showShotControls/);
  assert.match(main, /stageView\.addEventListener\('keydown'/);
  assert.match(main, /stageView\.addEventListener\('wheel'/);
  assert.match(main, /figure\.addEventListener\('scene:shot'/);
  assert.match(main, /activeShots\[visibleProject\].*delta/);
  assert.match(main, /assembly\.setScroll\(\{split, blend, project, shot: activeShots\[project\]/);
});

test('configured public URLs produce absolute reciprocal language links under a subdirectory', () => {
  for (const language of ['en', 'ar']) {
    const html = renderPage(language, {}, 'https://portfolio.example/people/mw/');
    assert.match(html, /hreflang="en" href="https:\/\/portfolio\.example\/people\/mw\/"/);
    assert.match(html, /hreflang="ar" href="https:\/\/portfolio\.example\/people\/mw\/ar\/"/);
    assert.match(html, /property="og:image" content="https:\/\/portfolio\.example\/people\/mw\/media\/assembly-1080\.webp"/);
    assert.match(html, new RegExp(`rel="canonical" href="https://portfolio\\.example/people/mw/${language === 'ar' ? 'ar/' : ''}"`));
  }
});

test('configured demo URLs are escaped when emitted into HTML', () => {
  const html = renderPage('en', { nova: {url: 'https://demo.example/?q=" onmouseover="alert(1)&x=2'} });
  assert.match(html, /href="https:\/\/demo\.example\/\?q=&quot; onmouseover=&quot;alert\(1\)&amp;x=2"/);
});
