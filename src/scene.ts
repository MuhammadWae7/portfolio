import {
  DirectionalLight, Group, HemisphereLight, InstancedMesh, Mesh, NeutralToneMapping,
  OrthographicCamera, Raycaster, Scene, Vector2, WebGLRenderer,
} from 'three';
import type { BufferGeometry, Material } from 'three';
import { machine } from './machine';

type Story = {
  split:number; blend:number; project:number; shot:number; within:number;
  resume:number; contact:number; tab:number;
  view:'home'|'work'|'resume'|'contact';
};

export type Assembly = {
  setScroll(value: Story): void;
  dispose(): void;
};

const clamp = (v:number) => Math.max(-1,Math.min(1,v));

export function mountAssembly(container: HTMLElement, context: WebGL2RenderingContext, setReady: (ready: boolean) => void): Assembly {
  const surface = context.canvas as HTMLCanvasElement;
  const renderer = new WebGLRenderer({canvas:surface, context, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, matchMedia('(pointer: fine)').matches ? 1.6 : 1.25));
  renderer.toneMapping = NeutralToneMapping;
  const world = new Scene();
  const camera = new OrthographicCamera(-3,3,3,-3,.1,55);
  camera.position.z = 17;
  const light = (color: string, amount: number, x: number, y: number, z: number) => {
    const beam = new DirectionalLight(color, amount);
    beam.position.set(x,y,z);
    world.add(beam);
  };
  world.add(new HemisphereLight('#fffaff','#726578',1.12));
  light('#fff8e9',2.34,-4,6,5);
  light('#b3c7ff',.48,5,2,1);
  light('#fff7e2',1.66,1,5,-4);
  const {rig, pose, animateDisk, crt, shotButtons, textures} = machine();
  const turntable = new Group();
  turntable.add(rig);
  world.add(turntable);
  container.append(surface);
  const figure = container.closest('figure')!;
  const sound = figure.querySelector<HTMLButtonElement>('[data-sound]')!;
  const input = figure.querySelector<HTMLButtonElement>('[data-input]')!;
  const events = new AbortController();
  const {signal} = events;
  let audio: AudioContext | undefined;
  let mixBus: GainNode | undefined;
  let output: GainNode | undefined;
  let enabled = false;
  function chime(notes: number[]) {
    if (!enabled || audio?.state !== 'running' || !mixBus) return;
    const ctx = audio;
    const bus = mixBus;
    notes.forEach((frequency, i) => {
      const t = ctx.currentTime + i * .052;
      const filter = ctx.createBiquadFilter();
      const envelope = ctx.createGain();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(4800, t);
      envelope.gain.setValueAtTime(.0001, t);
      envelope.gain.exponentialRampToValueAtTime(.095, t + .016);
      envelope.gain.exponentialRampToValueAtTime(.0001, t + .34);
      filter.connect(envelope).connect(bus);
      for (const [type, pitch, level] of [['sine', frequency, .72], ['triangle', frequency * 2, .12]] as const) {
        const wave = ctx.createOscillator();
        const tone = ctx.createGain();
        wave.type = type;
        wave.frequency.setValueAtTime(pitch, t);
        tone.gain.value = level;
        wave.connect(tone).connect(filter);
        wave.start(t);
        wave.stop(t + .36);
      }
    });
  }
  sound.hidden = !window.AudioContext;
  sound.setAttribute('aria-pressed', 'false');
  sound.addEventListener('click', async () => {
    enabled = !enabled;
    sound.setAttribute('aria-pressed', String(enabled));
    try {
      if (!audio) {
        audio = new AudioContext();
        mixBus = audio.createGain();
        output = audio.createGain();
        const compressor = audio.createDynamicsCompressor();
        const delay = audio.createDelay(.2);
        const echo = audio.createGain();
        mixBus.gain.value = .55;
        delay.delayTime.value = .115;
        echo.gain.value = .16;
        compressor.threshold.value = -24;
        compressor.ratio.value = 4;
        output.gain.value = 0;
        mixBus.connect(compressor);
        mixBus.connect(delay).connect(echo).connect(compressor);
        compressor.connect(output).connect(audio.destination);
      }
      output!.gain.setTargetAtTime(enabled ? 1 : 0, audio.currentTime, .012);
      if (!enabled) return;
      await audio.resume();
      chime([392, 587, 784]);
    } catch {
      enabled = false;
      sound.setAttribute('aria-pressed', 'false');
    }
  }, {signal});
  const entries = document.querySelectorAll<HTMLElement>('[data-case]');
  const entryShots = Array.from(entries, entry => {
    try { return JSON.parse(entry.dataset.shots || '[]') as { file: string }[]; } catch { return []; }
  });
  const projects = new Map<string, HTMLImageElement>();
  function projectImage(index: number, shot = 0) {
    const key = `${index}:${shot}`;
    if (projects.has(key)) return projects.get(key)!;
    const image = new Image();
    image.addEventListener('load', () => {
      if (story.view === 'work' && story.project === index && story.shot === shot) schedule();
    }, {signal});
    image.src = entryShots[index]?.[shot]?.file ?? entries[index].dataset.file!;
    projects.set(key, image);
    return image;
  }
  let story:Story = {split:0,blend:0,project:0,shot:0,within:0,resume:0,contact:0,tab:0,view:'home'};
  let initialized = false;
  const focus = [0,0,0];
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-part]'));
  let selected = -1;
  function inspect(index:number) {
    if (selected === index) return;
    selected = index;
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
    schedule();
  }
  buttons.forEach((button,i) => button.addEventListener('click',()=>{
    const next = i===selected ? -1 : i;
    reset();
    inspect(next);
    chime([392,523+i*132]);
  },{signal}));
  let blend = 0, resume = 0, contact = 0;
  let projectTilt = 0;
  let lastPicture: HTMLImageElement | undefined;
  let progress = 0, targetX = 0, targetY = 0, gazeX = 0, gazeY = 0;
  let angle = 0, heading = 0, mood = 0, blink = false;
  let tapped = -1000, bounce = 0, bounceStart = 0;
  let frame = 0, previous = 0, timer = 0;
  let visible = true, available = true;

  function pulse() {
    bounceStart = bounce;
    tapped = performance.now();
    schedule();
  }
  function paint(time = performance.now()) {
    const split = progress * progress * (3 - 2 * progress);
    const {view, within, project, tab} = story;
    const gallery = blend - resume;
    const yaw = -.46 + angle + gazeX * (.108-gallery*.06) - split * .61
      + blend*.46 + gallery*(projectTilt-.5)*.45 + resume*.47 - contact*.87;
    turntable.rotation.x = .352 + gazeY*.06 + split*.078 - gallery*.28;
    rig.rotation.y = yaw;
    rig.position.set(Math.sin(yaw)*-.76, .345 + split*.06 + bounce*.087 - gallery*.396, -Math.cos(yaw)*.76);
    const rotationFit = Math.min(1, 2 * Math.abs(Math.sin(angle / 2)));
    turntable.scale.setScalar(1 - .285*split + gallery*.485 - rotationFit*.18 - resume*.09);
    pose(split,bounce,gallery,focus);
    const swappingDisk = animateDisk(view === 'work' && gallery >= .9 ? project : null, gallery, time);
    const image = story.blend > 0 ? projectImage(project, story.shot) : undefined;
    const imageReady = Boolean(image?.complete && image.naturalWidth);
    lastPicture = view === 'work' && image ? (imageReady ? image : lastPicture ?? image) : undefined;
    const showShotControls = view === 'work' && (entryShots[project]?.length ?? 0) > 1;
    shotButtons.forEach(button => { button.group.visible = showShotControls; });
    const icon = view==='contact' ? 3 : view==='resume' ? tab : -1;
    const dissolving = crt.draw(gazeX, gazeY, mood, blink, lastPicture, icon, within, time);
    renderer.render(world, camera);
    return dissolving || swappingDisk;
  }
  function schedule() {
    if (!frame && initialized && visible && available && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function animate(time:number) {
    frame = 0;
    if (!visible || !available || document.hidden) return;
    const delta = previous ? Math.min(80,time-previous) : 16.7;
    previous = time;
    if (pendingPointer) {
      const sample = pendingPointer;
      pendingPointer = undefined;
      const rect = container.getBoundingClientRect();
      if (rect.width && rect.height) {
        if (pointer === sample.id) {
          const cursor = dragged ? 'grabbing' : 'grab';
          if (input.style.cursor !== cursor) input.style.cursor = cursor;
        } else if (sample.type === 'mouse' || sample.type === 'pen') {
          const inside = sample.x >= rect.left && sample.x <= rect.right &&
            sample.y >= rect.top && sample.y <= rect.bottom;
          const cursor = inside && screenControlDirection(sample.x, sample.y) !== null ? 'pointer' : 'grab';
          if (input.style.cursor !== cursor) input.style.cursor = cursor;
        }
        targetX = clamp((sample.x - rect.left) * 2 / rect.width - 1);
        targetY = clamp((sample.y - rect.top) * 2 / rect.height - 1);
      }
    }
    const mix = 1 - Math.exp(-delta / 82);
    let focusing = false;
    for (let i = 0; i < focus.length; i++) {
      const target = i === selected ? 1 : 0;
      focus[i] += (target - focus[i]) * mix;
      if (Math.abs(target - focus[i]) > .001) focusing = true;
    }
    progress += (story.split-progress)*mix;
    blend += (story.blend-blend)*mix;
    resume += (story.resume-resume)*mix;
    contact += (story.contact-contact)*mix;
    projectTilt += (story.within-projectTilt)*mix;
    gazeX += (targetX-gazeX)*mix;
    gazeY += (targetY-gazeY)*mix;
    angle += (heading-angle)*mix;
    const inGallery = story.view === 'work';
    const phase = Math.min(1, Math.max(0, (time - tapped) / (inGallery ? 650 : 390)));
    const amplitude = inGallery ? .32 : 1;
    bounce = bounceStart * (1 - phase) + Math.sin(phase * Math.PI) * amplitude * (1 - bounceStart);
    const displayMoving = paint(time);
    const distance = Math.max(
      Math.abs(progress-story.split), Math.abs(blend-story.blend), Math.abs(resume-story.resume),
      Math.abs(contact-story.contact), Math.abs(heading-angle), Math.abs(projectTilt-story.within),
      Math.abs(targetX-gazeX), Math.abs(targetY-gazeY)
    );
    if (displayMoving || phase < 1 || focusing || distance > .001) schedule();
    else previous = 0;
  }

  function resetBlink() {
    clearTimeout(timer);
    blink = false;
    if (story.view !== 'home' || !visible || !available || document.hidden) return;
    timer = window.setTimeout(() => {
      blink = true;
      schedule();
      timer = window.setTimeout(() => {
        resetBlink();
        schedule();
      }, 136);
    }, 4200 + Math.random()*2900);
  }

  function wake() {
    resetBlink();
    if (!visible || !available || document.hidden) {
      cancelAnimationFrame(frame);
      frame = previous = 0;
      return;
    }
    schedule();
  }

  let lastWidth = 0, lastHeight = 0;
  function size() {
    const width = container.clientWidth, height = container.clientHeight;
    if (!width || !height || (width === lastWidth && height === lastHeight)) return false;
    lastWidth = width;
    lastHeight = height;
    renderer.setSize(width,height,false);
    const fit = Math.max(6.88/width,6.22/height) / 2;
    camera.left = -width*fit;
    camera.right = width*fit;
    camera.top = height*fit;
    camera.bottom = -height*fit;
    camera.updateProjectionMatrix();
    return true;
  }

  let pointer = -1, start = 0, origin = 0, dragWidth = 1, dragged = false;
  let pendingPointer: {id:number; x:number; y:number; type:string} | undefined;
  input.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    pointer = e.pointerId;
    input.setPointerCapture(pointer);
    start = e.clientX;
    dragWidth = Math.max(1, container.getBoundingClientRect().width);
    origin = heading;
    dragged = false;
  }, {signal});
  window.addEventListener('pointermove', e => {
    if (!visible || !available || !e.isPrimary || (e.pointerType === 'touch' && pointer !== e.pointerId)) return;
    // Keep drag rotation immediate, but defer hover geometry and raycasting to
    // the next render frame. High-polling mice can otherwise force layout and
    // perform the same bezel hit-test hundreds of times per second.
    if (pointer === e.pointerId) {
      const dx = e.clientX - start;
      if (Math.abs(dx) > 5) dragged = true;
      if (dragged) heading = origin + dx * 2 * Math.PI / dragWidth;
    }
    pendingPointer = {id:e.pointerId, x:e.clientX, y:e.clientY, type:e.pointerType};
    schedule();
  }, {signal, passive:true});
  input.addEventListener('lostpointercapture', () => {
    if (pendingPointer?.id === pointer) pendingPointer = undefined;
    pointer = -1;
    targetX = targetY = 0;
    schedule();
  }, {signal});
  function reset() {
    inspect(-1);
    heading = 0;
    angle %= 2*Math.PI;
    if (Math.abs(angle)>Math.PI) angle -= Math.sign(angle)*Math.PI*2;
    targetX = targetY = mood = 0;
    schedule();
  }
  figure.querySelector('[data-reset]')!.addEventListener('click',reset,{signal});
  const screenRaycaster = new Raycaster();
  const screenPointer = new Vector2();
  function changeScreenShot(direction: -1 | 1) {
    figure.dispatchEvent(new CustomEvent<number>('scene:shot', {detail:direction}));
    chime(direction < 0 ? [659, 494] : [494, 659]);
  }
  function screenControlDirection(clientX: number, clientY: number): -1 | 1 | null {
    if (story.view !== 'work' || (entryShots[story.project]?.length ?? 0) < 2) return null;
    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    screenPointer.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    turntable.updateMatrixWorld(true);
    screenRaycaster.setFromCamera(screenPointer, camera);
    // Raycast the raised bezel keys themselves. The screenshot remains a
    // passive display; only the two tactile hardware buttons change images.
    const hit = screenRaycaster.intersectObjects(shotButtons.map(button => button.cap), false)[0]?.object;
    if (hit === shotButtons[0].cap) return -1;
    if (hit === shotButtons[1].cap) return 1;
    return null;
  }
  function activateScreenControl(clientX: number, clientY: number) {
    const direction = screenControlDirection(clientX, clientY);
    if (direction === null) return false;
    changeScreenShot(direction);
    return true;
  }
  let lastWheelStep = 0;
  input.addEventListener('wheel', event => {
    if (story.view !== 'work' || (entryShots[story.project]?.length ?? 0) < 2) return;
    const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const distance = event.shiftKey ? event.deltaY : event.deltaX;
    const now = performance.now();
    if (!horizontal || Math.abs(distance) < 12 || now - lastWheelStep < 360) return;
    event.preventDefault();
    lastWheelStep = now;
    changeScreenShot(distance > 0 ? 1 : -1);
  }, {signal, passive:false});
  input.addEventListener('click', e => {
    if (dragged && e.detail) return;
    if (story.view === 'work' && activateScreenControl(e.clientX, e.clientY)) return;
    const nextMood = (mood+1)%4;
    reset();
    if (story.view==='work') {
      document.querySelector<HTMLAnchorElement>('[data-stage-preview]')!.click();
      return;
    }
    if (story.view==='contact') {
      document.querySelector<HTMLAnchorElement>('.email-link')!.click();
      return;
    }
    if (story.view==='resume') {
      const tabs = document.querySelectorAll<HTMLButtonElement>('[data-tab]');
      tabs[(story.tab+1)%tabs.length].click();
      return;
    }
    mood = nextMood;
    pulse();
    chime([[523,392],[659,784,988],[440,554,659],[784,988,1175,1568]][mood]);
  },{signal});
  input.addEventListener('keydown', e => {
    if (e.key==='Home') reset();
    else if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      if (story.view === 'work') changeScreenShot(e.key === 'ArrowLeft' ? -1 : 1);
      else {
        heading += e.key==='ArrowLeft' ? -.4 : .4;
        schedule();
      }
    } else return;
    e.preventDefault();
  },{signal});

  const refit = new ResizeObserver(() => {
    if (!initialized || !available || !size()) return;
    if (paint()) schedule();
  });
  refit.observe(container);
  document.addEventListener('visibilitychange', wake, {signal});
  surface.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    available = false;
    setReady(false);
    wake();
  },{signal});
  surface.addEventListener('webglcontextrestored',()=>{
    available = true;
    size();
    paint();
    setReady(true);
    wake();
  },{signal});
  if (import.meta.env.DEV) {
    surface.addEventListener('assembly:snapshot', event => {
      progress = blend = resume = contact = angle = heading = mood = gazeX = gazeY = targetX = targetY = 0;
      bounce = 0;
      blink = false;
      paint();
      (event as CustomEvent<{data?:string}>).detail.data = surface.toDataURL();
    },{signal});
  }
  // Draw the first frame before revealing the canvas, so the poster can hand
  // over without a blank frame if the first scroll update is delayed.
  if (size()) paint();
  setReady(true);

  return {
    setScroll(value) {
      if (!initialized) {
        initialized = true;
        story = value;
        progress = value.split;
        blend = value.blend;
        resume = value.resume;
        contact = value.contact;
        projectTilt = value.within;
        size();
        paint();
        resetBlink();
        return;
      }
      const viewChanged = value.view !== story.view;
      const shotChanged = value.shot !== story.shot && value.project === story.project;
      if (!viewChanged && value.tab === story.tab && value.project === story.project &&
          value.shot === story.shot && value.within === story.within && value.split === story.split &&
          value.blend === story.blend && value.resume === story.resume && value.contact === story.contact) return;
      if (viewChanged || value.tab !== story.tab || value.project !== story.project) {
        reset();
        pulse();
        chime([392,523]);
      } else if (shotChanged) {
        pulse();
        chime([494,659]);
      }
      if (selected>=0 && value.split<.73) inspect(-1);
      story = value;
      if (viewChanged) resetBlink();
      schedule();
    },
    dispose() {
      visible = false;
      inspect(-1);
      wake();
      events.abort();
      refit.disconnect();
      void audio?.close();
      const geometries = new Set<BufferGeometry>(), materials = new Set<Material>();
      world.traverse(item => {
        if (item instanceof InstancedMesh) item.dispose();
        if (item instanceof Mesh) {
          geometries.add(item.geometry);
          materials.add(item.material);
        }
      });
      geometries.forEach(g=>g.dispose());
      materials.forEach(m=>m.dispose());
      textures.forEach(t=>t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      surface.remove();
      setReady(false);
    }
  };
}
