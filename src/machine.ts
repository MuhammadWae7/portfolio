import {
  CatmullRomCurve3, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, TubeGeometry, Vector3,
} from 'three';
import type { BufferGeometry, Material } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { artwork, display } from './display';

const plastic = (color: string, roughness = .52) => new MeshStandardMaterial({ color, roughness });
const rounded = (w: number, h: number, d: number, r: number, steps = 2) =>
  new RoundedBoxGeometry(w, h, d, steps, r);

function part(parent: Group, geometry: BufferGeometry, finish: Material, x: number, y: number, z: number) {
  const item = new Mesh(geometry, finish);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

function box(parent: Group, finish: Material, w: number, h: number, d: number,
  x: number, y: number, z: number, r = .035, steps = 2) {
  return part(parent, rounded(w, h, d, r, steps), finish, x, y, z);
}

type Point = [number, number, number];
function repeats(parent: Group, geometry: BufferGeometry, finish: Material, locations: Point[]) {
  const mesh = new InstancedMesh(geometry, finish, locations.length);
  const matrix = new Matrix4();
  locations.forEach((point, i) => mesh.setMatrixAt(i, matrix.makeTranslation(...point)));
  parent.add(mesh);
}

function cable(parent: Group, finish: Material, radius: number, points: Point[]) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
  part(parent, new TubeGeometry(curve, 64, radius, 10), finish, 0, 0, 0);
}

// Project the screen grid onto a rounded rectangle with a convex center.
function glass() {
  const grid = new PlaneGeometry(2, 2, 72, 56);
  const pos = grid.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const corner = Math.max(0, Math.abs(x) + Math.abs(y) - 1.79);
    const bulge = (1 - x*x) * (1 - y*y);
    pos.setXYZ(i, 1.235 * x * (1 - .034*y*y - 1.43*corner*corner),
      .868 * y * (1 - .04*x*x - 2.1*corner*corner), .107 * bulge);
  }
  grid.computeVertexNormals();
  return grid;
}

export function machine() {
  const rig = new Group(), shell = new Group(), face = new Group(), board = new Group();
  const keyboard = new Group(), base = new Group(), mouse = new Group();
  const accessories = new Group();
  accessories.add(keyboard, base, mouse);
  rig.add(shell, face, board, accessories);
  const ivory = plastic('#f1eddf'), rim = plastic('#ddd8c9'), stone = plastic('#b3afa6');
  const navy = plastic('#262833'), inset = plastic('#10121a'), rubber = plastic('#3c3a39');
  const blue = plastic('#2848ee', .35), amber = plastic('#ff5614', .4);
  const chrome = new MeshStandardMaterial({ color: '#ebecee', metalness: .68, roughness: .25 });
  const mint = new MeshBasicMaterial({ color: '#99ff55', toneMapped: false });

  // Vented housing and recessed rear I/O panel.
  box(shell, rim, 3.17, 3.14, 2.04, 0, .37, -.246, .23, 5);
  box(shell, stone, 3.14, 3.1, .13, 0, .37, .732, .06);
  box(shell, rubber, 3.13, 3.07, .08, 0, .37, .802);
  const sequence = (n: number, point: (i: number) => Point) => Array.from({length:n}, (_,i) => point(i));
  for (const side of [-1, 1]) {
    repeats(shell, rounded(.028, .48, .052, .014, 1), rubber,
      sequence(12, i => [side * 1.58, 1.32, -.87 + .107*i]));
    repeats(shell, rounded(.02, .042, .95, .014, 1), rubber,
      sequence(6, i => [side * 1.585, -.83 + .091*i, -.41]));
  }
  repeats(shell, rounded(.045, .018, .5, .009, 1), rubber, sequence(27, i => [-1.17 + i*.09, 1.94, -.63]));
  box(shell, stone, 2.6, 1.16, .04, 0, -.37, -1.27);
  box(shell, navy, 2.24, .35, .05, 0, -.52, -1.29);
  for (let i = 0; i < 4; i++) {
    box(shell, chrome, .38, .21, .08, -.78 + i*.52, -.52, -1.32);
    box(shell, inset, .32, .15, .08, -.78 + i*.52, -.52, -1.34);
  }
  repeats(shell, rounded(.065, .54, .02, .009, 1), rubber,
    sequence(19, i => [-1.08 + i*.12, 1.26, -1.266]));

  // Rounded front molding with a dark, inset tube and the drive underneath.
  box(face, ivory, 3.26, 3.24, .57, 0, .37, 1.10, .19, 6);
  box(face, stone, 2.876, 2.162, .335, 0, .695, 1.267, .165, 6);
  box(face, rubber, 2.787, 2.09, .42, 0, .695, 1.24, .206, 6);
  box(face, inset, 2.646, 1.966, .43, 0, .695, 1.267, .21, 6);
  const crt = display();
  const screen = part(face, glass(), new MeshBasicMaterial({map: crt.map, toneMapped:false}), 0, .695, 1.489);
  // A layered 3.5-inch drive: a softly machined outer bezel, a narrow
  // metallic inner lip and a genuinely recessed dark slot.
  box(face, stone, 1.31, .152, .058, .69, -.68, 1.383, .026, 4);
  box(face, chrome, 1.245, .103, .026, .69, -.672, 1.423, .021, 4);
  box(face, navy, 1.192, .073, .024, .69, -.672, 1.443, .018, 4);
  box(face, inset, 1.148, .055, .012, .69, -.672, 1.459, .014, 4);
  const buttonRim = new MeshStandardMaterial({ color: '#c2c7d0', metalness: .78, roughness: .24 });
  const buttonEnamel = new MeshStandardMaterial({ color: '#202735', metalness: .46, roughness: .28 });
  const buttonArrow = new MeshBasicMaterial({ color: '#9db5ff', toneMapped: false });
  const buttonY = -.445;
  function shotButton(x: number, direction: -1 | 1) {
    // Round, machined bezel with a graphite enamel cap. The pair sits above
    // the dedicated floppy-drive slot, leaving its full opening unobstructed.
    const group = new Group();
    const rim = part(group, new CylinderGeometry(.102, .102, .05, 40), buttonRim, 0, buttonY, 1.455);
    rim.rotation.x = Math.PI / 2;
    const cap = part(group, new CylinderGeometry(.078, .078, .032, 40), buttonEnamel, 0, buttonY, 1.489);
    cap.rotation.x = Math.PI / 2;
    const arrow = new Shape();
    arrow.moveTo(-direction * .037, -.014);
    arrow.lineTo(direction * .008, -.014);
    arrow.lineTo(direction * .008, -.034);
    arrow.lineTo(direction * .041, 0);
    arrow.lineTo(direction * .008, .034);
    arrow.lineTo(direction * .008, .014);
    arrow.lineTo(-direction * .037, .014);
    arrow.closePath();
    part(group, new ShapeGeometry(arrow), buttonArrow, 0, buttonY, 1.508);
    group.position.x = x;
    face.add(group);
    return {group, cap};
  }
  const shotButtons = [shotButton(.32, -1), shotButton(.72, 1)] as const;
  box(face, rubber, .3, .09, .035, 1.195, -.883, 1.39);
  box(face, amber, .254, .067, .07, 1.197, -.88, 1.407);
  box(face, mint, .116, .04, .02, .102, -.884, 1.389);
  const badge = artwork(448, 144, ctx => {
    ctx.fillStyle = '#2445de';
    ctx.fillRect(0, 0, 144, 144);
    ctx.save();
    ctx.scale(6,6);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D('M3 18V6l4.5 6L12 6v12l3-7 3 7 3-12'));
    ctx.restore();
    ctx.fillStyle = '#35363e';
    ctx.font = 'bold 72px monospace';
    ctx.fillText('MW-01', 185, 98);
  });
  part(face, new PlaneGeometry(.887, .285), new MeshStandardMaterial({
    map:badge, transparent:true, depthWrite:false
  }), -.921, -.764, 1.388);

  box(base, rubber, 2.9, .22, 2.36, 0, -1.235, .08, .067);
  box(base, stone, 3.07, .44, 2.48, 0, -1.477, .08, .12);
  box(base, rim, 3.09, .25, 2.51, 0, -1.416, .08, .07);
  for (const x of [-1.1,1.1]) box(base, rubber, .37, .14, 2, x, -1.694, .07);
  repeats(base, rounded(.053, .14, .02, .01, 1), rubber, sequence(15, i => [-1.29 + i*.099, -1.404, 1.335]));
  box(base, navy, .37, .177, .046, 1.14, -1.413, 1.345);
  box(base, blue, .326, .148, .087, 1.14, -1.413, 1.365);

  // Circuit board sits in the seam until the case separates.
  const pcb = plastic('#1846b7'), copper = plastic('#f9ac47');
  box(board, pcb, 2.97, 2.89, .095, 0, .37, .784);
  for (const x of [-1.26,1.26]) {
    for (const y of [-.88, 1.62]) part(board, new CylinderGeometry(.075,.075,.13,12), chrome, x,y,.792).rotation.x = Math.PI/2;
    for (let i = 0; i < 5; i++) {
      const y = -.54 + i*.461;
      box(board, navy, .56, .3, .135, x*.828, y, .893);
      repeats(board, new PlaneGeometry(.03, .404), copper, sequence(7, j => [x*.828-.22+j*.072, y,.845]));
    }
  }
  for (const side of [-1,1]) {
    repeats(board, new PlaneGeometry(.036, 2.7), copper, sequence(11, i => [side*(.105+.055*i), .37,.835]));
    box(board, navy, 1.29, 1.26, .17, 0, .37, .78+side*.12);
    box(board, chrome, 1.04, 1.04, .22, 0, .37, .78+side*.17);
  }
  part(board, new PlaneGeometry(.98,.32), new MeshBasicMaterial({map:badge,transparent:true}), 0,.37,1.067);
  board.visible = false;

  // Low-profile mechanical keyboard.
  box(keyboard, stone, 3.62, .179, 1.37, 0, -.06, 0, .085);
  box(keyboard, ivory, 3.65, .188, 1.40, 0, .038, 0, .088);
  box(keyboard, rubber, 3.416, .037, 1.167, 0, .135, 0);
  const keycaps: Point[] = [];
  const specials: Point[] = [];
  for (let j=0; j<5; j++) {
    for (let i=0; i<14; i++) {
      if (j === 4 && i > 2 && i < 10) continue;
      const location: Point = [(i-6.5)*.242,.196,(j-2)*.23];
      if (!j && !i) box(keyboard, amber, .22, .151, .21, ...location);
      else if (i===0 || i===13 || (i>9 && j===4)) specials.push(location);
      else keycaps.push(location);
    }
  }
  repeats(keyboard, rounded(.22,.15,.21,.032), ivory, keycaps);
  repeats(keyboard, rounded(.22,.15,.21,.032), blue, specials);
  const space = box(keyboard, blue, 1.67, .15, .21, -.121, .196, .46);
  cable(keyboard, stone, .033, [[-1.31,0,-.68],[-1.45,-.025,-1.01],[-1.81,-.04,-1.14],[-1.98,-.02,-1.74],[-1.8,0,-2.6],[-1.31,0,-2.86]]);
  box(mouse, rubber, .585, .165, .874, 0, -.055, 0, .08);
  box(mouse, ivory, .615, .285, .926, 0, .048, 0, .14, 5);
  box(mouse, stone, .53, .019, .04, 0, .19, -.075);
  box(mouse, blue, .078, .064, .168, 0, .177, -.217);
  cable(mouse, rubber, .031, [[0,0,-.41],[.21,-.036,-1.04],[.56,-.081,-1.38],[.45,-.093,-1.89],[-.32,-.097,-1.94],[-1.07,-.075,-1.79]]);
  mouse.rotation.y = -.2;

  const soft = artwork(128,128, ctx => {
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,'#221d27ce');
    gradient.addColorStop(.54,'#392c285c');
    gradient.addColorStop(1,'#59473700');
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,128,128);
  });
  function shadow(parent: Group, x:number,y:number,z:number,w:number,h:number,opacity:number) {
    const blob = part(parent, new PlaneGeometry(w,h), new MeshBasicMaterial({
      map:soft, transparent:true, depthWrite:false, opacity, toneMapped:false
    }),x,y,z);
    blob.rotation.x = -Math.PI/2;
  }
  shadow(base, .25,-1.77,-.11, 6.2,5.5,.57);
  shadow(base, .01,-1.765,.14, 4.58,3.72,.93);
  shadow(mouse, .035,-.167,.013, 1.21,1.55,.84);
  shadow(keyboard, 0,-.199,.025, 5.65,2.53,.83);
  shadow(keyboard, 0,-.18,.31, 4.95,1.56,.65);

  const disk = new Group();
  const sleeve = plastic('#335de0', .38);
  face.add(disk);
  // The cartridge is a thin, square-edged 3.5-inch disk. Its narrow edge
  // matches the slot; its broad label face is visible as it slides outward.
  box(disk, rubber, 1.105, .046, .84, 0, 0, 0, .035, 4);
  box(disk, sleeve, 1.078, .038, .81, 0, .003, 0, .03, 4);
  box(disk, navy, .81, .010, .345, -.035, .027, .105, .022, 4);
  box(disk, ivory, .755, .009, .292, -.035, .0365, .105, .016, 4);
  // Restrained printed markings and the small metal shutter at the leading edge.
  box(disk, blue, .27, .005, .016, -.19, .044, .035, .004, 2);
  box(disk, rubber, .34, .005, .012, -.16, .044, .105, .003, 2);
  box(disk, rubber, .22, .005, .012, -.10, .044, .148, .003, 2);
  box(disk, chrome, .285, .012, .096, .355, .035, .318, .012, 3);
  box(disk, inset, .07, .008, .055, .355, .045, .318, .008, 3);
  disk.visible = false;
  const diskColors = ['#e14348','#f79232','#a99342','#11a693'].map(color => new Color(color));
  const smoothStep = (value: number) => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };
  let loadedProject = -1;
  let incomingProject = -1;
  let diskStarted: number | undefined;
  function animateDisk(project: number | null, gallery: number, time: number) {
    if (diskStarted === undefined) {
      if (project === null || project === loadedProject) return false;
      diskStarted = time;
      incomingProject = project;
      if (loadedProject < 0) loadedProject = project;
    }
    const elapsed = time - diskStarted;
    const ejectTime = 430, insertStart = 1100, settleTime = 1900;
    // Let the disk clear the slot, pause briefly, then draw it back in.
    // Rapid project changes are coalesced while the disk is still ejecting.
    if (elapsed <= ejectTime && project !== null) incomingProject = project;
    const eject = smoothStep(elapsed / ejectTime);
    const insert = smoothStep((elapsed - insertStart) / (settleTime - insertStart));
    const travel = eject * (1 - insert);
    const stageReveal = smoothStep((gallery - .52) / .34);
    const extension = travel * stageReveal;
    disk.visible = extension > .012;
    disk.position.set(.69, -.672, 1.04 + extension * .86);
    // Swap the disk's project color while it is fully outside the drive.
    sleeve.color.lerpColors(diskColors[loadedProject], diskColors[incomingProject],
      smoothStep((elapsed - ejectTime * .78) / (insertStart - ejectTime * .78)));
    if (elapsed < settleTime) return true;
    loadedProject = incomingProject;
    diskStarted = undefined;
    return project !== null && project !== loadedProject;
  }
  const components = [face,board,shell];
  function pose(split:number, bounce:number, gallery:number, focus:number[]) {
    shell.position.set(.14*split, .4*split, -1.78*split);
    shell.rotation.x = -.15*split;
    face.position.set(-.27*split, .64*split + bounce*.12, 1.94*split);
    face.rotation.y = split*.21;
    board.visible = split > .025;
    board.position.y = .56*split;
    board.rotation.z = .12*split;
    base.position.y = -.78*split;
    keyboard.position.set(-.17, -1.563-.65*split, 2.477 + .38*split);
    keyboard.rotation.x = .085+.2*split;
    components.forEach((item,i) => {
      const amount = focus[i]*split;
      item.position.y += amount*.72;
      item.rotation.y = (i===0 ? .21*split : 0) + amount*.58;
      item.scale.setScalar(1+.12*amount-.22*(1-amount)*Math.max(...focus));
    });
    mouse.position.set(2.287+.47*split, -1.589-.45*split, 1.938+.43*split);
    const stowed = smoothStep(gallery / .62);
    accessories.visible = stowed < 1;
    accessories.scale.setScalar(1 - stowed);
    accessories.position.y = -.75 * stowed;
    space.position.y = .196-.068*bounce;
  }
  disk.name = 'floppy-disk';
  return {rig, pose, animateDisk, crt, screen, shotButtons, textures:[crt.map,badge,soft]};
}
