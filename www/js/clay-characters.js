// Sculpted Plasticine Characters: Clay Popeye & Clay Pirate Enemy
export function buildClayPopeye({ THREE, kit }) {
  const { sd, op, piece, eye, bead } = kit;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Navy sailor torso
  const torso = piece(
    op.blend(0.08,
      sd.ellipsoid(0, 0.56, 0, 0.3, 0.36, 0.24),
      sd.cylinder(0, 0.28, 0, 0.26, 0.14, 0.06)
    ),
    [-0.4, 0.1, -0.35, 0.4, 1.0, 0.35],
    0x274060,
    { seed: 11, lumps: 0.7, dents: 3, detail: 18, floor: null }
  );
  body.add(torso);

  // Red sailor collar
  const collar = piece(
    sd.ellipsoid(0, 0.86, 0.04, 0.24, 0.1, 0.22),
    [-0.32, 0.72, -0.26, 0.32, 1.0, 0.32],
    0xc94230,
    { seed: 12, lumps: 0.6, dents: 1, detail: 18, floor: null }
  );
  body.add(collar);

  // Gold buttons (glossy clay beads)
  const goldMat = bead(0xe6b84c);
  for (const bx of [-0.08, 0.08]) {
    for (const by of [0.52, 0.68]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), goldMat);
      b.position.set(bx, by, 0.22);
      body.add(b);
    }
  }

  // Head with chunky Popeye jaw
  const head = piece(
    op.blend(0.06,
      sd.sphere(0, 1.18, 0, 0.25),
      sd.box(0, 1.04, 0.05, 0.19, 0.11, 0.18, 0.07)
    ),
    [-0.32, 0.88, -0.32, 0.32, 1.48, 0.34],
    0xf0c99e,
    { seed: 13, lumps: 0.6, dents: 2, detail: 20, floor: null }
  );
  body.add(head);

  // Nose
  const nose = piece(
    sd.sphere(0, 1.16, 0.24, 0.065),
    [-0.1, 1.08, 0.16, 0.1, 1.25, 0.34],
    0xe5b88a,
    { seed: 14, lumps: 0.4, dents: 0, detail: 20, floor: null }
  );
  body.add(nose);

  // One open bead eye + one squint clay brow
  const leftEye = eye(0.055);
  leftEye.position.set(-0.09, 1.23, 0.21);
  body.add(leftEye);

  const squint = piece(
    sd.capsule([0.04, 1.23, 0.23], [0.15, 1.22, 0.22], 0.022),
    [0.0, 1.18, 0.18, 0.2, 1.28, 0.28],
    0x3a2414,
    { seed: 15, lumps: 0.2, dents: 0, detail: 24, floor: null }
  );
  body.add(squint);

  // Corncob pipe
  const pipe = piece(
    op.blend(0.02,
      sd.capsule([0.09, 1.06, 0.2], [0.3, 1.05, 0.28], 0.022),
      sd.cylinder(0.32, 1.1, 0.29, 0.052, 0.07, 0.02)
    ),
    [0.04, 0.98, 0.15, 0.42, 1.22, 0.38],
    0xc47e3c,
    { seed: 16, lumps: 0.4, dents: 1, detail: 22, floor: null }
  );
  body.add(pipe);

  // White sailor cap
  const cap = piece(
    op.blend(0.04,
      sd.ellipsoid(0, 1.44, -0.01, 0.27, 0.12, 0.27),
      sd.cylinder(0, 1.36, 0, 0.23, 0.06, 0.03)
    ),
    [-0.34, 1.28, -0.34, 0.34, 1.62, 0.34],
    0xf5ecd8,
    { seed: 17, lumps: 0.7, dents: 2, detail: 18, floor: null }
  );
  body.add(cap);

  // Legs (bell-bottoms + boots)
  const legGeo = piece(
    op.blend(0.03,
      sd.capsule([0, 0, 0], [0, -0.36, 0], 0.1),
      sd.ellipsoid(0, -0.4, 0.05, 0.11, 0.08, 0.15)
    ),
    [-0.18, -0.52, -0.18, 0.18, 0.14, 0.26],
    0x20354f,
    { seed: 18, lumps: 0.6, dents: 1, detail: 18, floor: null }
  );
  const legs = [-0.14, 0.14].map((lx) => {
    const hip = new THREE.Group();
    hip.position.set(lx, 0.46, 0);
    hip.add(legGeo.clone());
    body.add(hip);
    return hip;
  });

  // Huge Popeye forearms & fists
  const armProto = piece(
    op.blend(0.05,
      sd.capsule([0, 0, 0], [0, -0.22, 0], 0.085),
      sd.ellipsoid(0, -0.38, 0.04, 0.14, 0.18, 0.14),
      sd.sphere(0, -0.54, 0.07, 0.13)
    ),
    [-0.22, -0.72, -0.2, 0.22, 0.12, 0.26],
    0xf0c99e,
    { seed: 19, lumps: 0.8, dents: 2, detail: 18, floor: null }
  );
  const arms = [-0.36, 0.36].map((ax) => {
    const sh = new THREE.Group();
    sh.position.set(ax, 0.84, 0);
    sh.add(armProto.clone());
    body.add(sh);
    return sh;
  });

  let punchTimer = 0;
  let punchSide = 1;
  let punchDur = 0.24;

  root.userData = {
    body,
    triggerPunch(dur = 0.24) {
      punchDur = dur;
      punchTimer = dur;
      punchSide = punchSide === 1 ? 0 : 1;
    },
    updateAnim(dt, walked, speed01) {
      const s = Math.sin(walked * 3.4) * speed01;
      legs[0].rotation.x = s * 0.65;
      legs[1].rotation.x = -s * 0.65;
      body.position.y = Math.abs(s) * 0.08;

      if (punchTimer > 0) {
        punchTimer = Math.max(0, punchTimer - dt);
        const t = 1 - punchTimer / punchDur;
        const thrust = Math.sin(t * Math.PI);
        const active = arms[punchSide];
        const other = arms[1 - punchSide];
        active.rotation.x = -thrust * 1.75;
        active.position.z = thrust * 0.45;
        other.rotation.x = thrust * 0.45;
        other.position.z = 0;
        body.rotation.y = (punchSide === 1 ? -1 : 1) * thrust * 0.35;
      } else {
        arms[0].rotation.x = -s * 0.55;
        arms[1].rotation.x = s * 0.55;
        arms[0].position.z = 0;
        arms[1].position.z = 0;
        body.rotation.y *= 0.7;
      }
    },
  };

  return root;
}

export function buildClayPirate({ THREE, kit }) {
  const { sd, op, piece, eye } = kit;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Red pirate shirt torso
  const torso = piece(
    op.blend(0.08,
      sd.ellipsoid(0, 0.56, 0, 0.29, 0.35, 0.24),
      sd.cylinder(0, 0.28, 0, 0.25, 0.13, 0.06)
    ),
    [-0.38, 0.1, -0.34, 0.38, 0.98, 0.34],
    0xc43f30,
    { seed: 31, lumps: 0.7, dents: 3, detail: 18, floor: null }
  );
  body.add(torso);

  // Cream stripe band around belly
  const stripe = piece(
    sd.cylinder(0, 0.56, 0, 0.305, 0.09, 0.03),
    [-0.36, 0.44, -0.36, 0.36, 0.68, 0.36],
    0xf2e6cc,
    { seed: 32, lumps: 0.5, dents: 1, detail: 18, floor: null }
  );
  body.add(stripe);

  // Head
  const head = piece(
    sd.sphere(0, 1.15, 0, 0.24),
    [-0.3, 0.88, -0.3, 0.3, 1.44, 0.3],
    0xe6ba8e,
    { seed: 33, lumps: 0.6, dents: 2, detail: 18, floor: null }
  );
  body.add(head);

  // Dark pirate beard
  const beard = piece(
    sd.ellipsoid(0, 1.02, 0.14, 0.21, 0.15, 0.14),
    [-0.26, 0.84, -0.05, 0.26, 1.2, 0.34],
    0x2c2320,
    { seed: 34, lumps: 0.9, dents: 2, detail: 18, floor: null }
  );
  body.add(beard);

  // One bead eye + eyepatch
  const rightEye = eye(0.052);
  rightEye.position.set(0.09, 1.2, 0.2);
  body.add(rightEye);

  const patch = piece(
    sd.ellipsoid(-0.09, 1.2, 0.22, 0.065, 0.06, 0.03),
    [-0.18, 1.12, 0.16, 0.0, 1.28, 0.28],
    0x221c1a,
    { seed: 35, lumps: 0.3, dents: 0, detail: 22, floor: null }
  );
  body.add(patch);

  // Tricorn pirate hat
  const hat = piece(
    op.blend(0.05,
      sd.ellipsoid(0, 1.42, 0, 0.38, 0.08, 0.3),
      sd.ellipsoid(0, 1.5, 0, 0.22, 0.14, 0.2)
    ),
    [-0.45, 1.32, -0.38, 0.45, 1.7, 0.38],
    0x2c2422,
    { seed: 36, lumps: 0.8, dents: 2, detail: 16, floor: null }
  );
  body.add(hat);

  // Legs
  const legGeo = piece(
    op.blend(0.03,
      sd.capsule([0, 0, 0], [0, -0.36, 0], 0.095),
      sd.ellipsoid(0, -0.4, 0.05, 0.1, 0.075, 0.14)
    ),
    [-0.16, -0.5, -0.16, 0.16, 0.14, 0.24],
    0x332926,
    { seed: 37, lumps: 0.6, dents: 1, detail: 16, floor: null }
  );
  const legs = [-0.13, 0.13].map((lx) => {
    const hip = new THREE.Group();
    hip.position.set(lx, 0.46, 0);
    hip.add(legGeo.clone());
    body.add(hip);
    return hip;
  });

  // Arms
  const armGeo = piece(
    op.blend(0.04,
      sd.capsule([0, 0, 0], [0, -0.38, 0], 0.085),
      sd.sphere(0, -0.44, 0.03, 0.095)
    ),
    [-0.16, -0.58, -0.16, 0.16, 0.12, 0.18],
    0xe6ba8e,
    { seed: 38, lumps: 0.7, dents: 1, detail: 16, floor: null }
  );
  const arms = [-0.34, 0.34].map((ax) => {
    const sh = new THREE.Group();
    sh.position.set(ax, 0.82, 0);
    sh.add(armGeo.clone());
    body.add(sh);
    return sh;
  });

  root.userData = {
    body,
    animateWalk(walked, speed01) {
      const s = Math.sin(walked * 3.4) * speed01;
      legs[0].rotation.x = s * 0.6;
      legs[1].rotation.x = -s * 0.6;
      arms[0].rotation.x = -s * 0.5;
      arms[1].rotation.x = s * 0.5;
      body.position.y = Math.abs(s) * 0.07;
    },
  };

  return root;
}
