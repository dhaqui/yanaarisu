(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const memoryCountEl = document.getElementById("memory-count");
  const placeNameEl = document.getElementById("place-name");
  const dreamLineEl = document.getElementById("dream-line");
  const hudTitleEl = document.querySelector(".hud-title");
  const gameShell = document.getElementById("game-shell");
  const projectionButtons = Array.from(document.querySelectorAll("[data-projection-mode]"));
  const colorButtons = Array.from(document.querySelectorAll("[data-color-mode]"));
  const languageButtons = Array.from(document.querySelectorAll("[data-language-mode]"));
  const stageButtons = Array.from(document.querySelectorAll("[data-stage-mode]"));
  const autoButtons = Array.from(document.querySelectorAll("[data-auto-mode]"));
  const figureStudyPanel = document.getElementById("figure-study-panel");
  const touchControls = document.getElementById("touch-controls");

  const WORLD_LIMIT = 1450;
  const WORLD_SPAWN = 1360;
  const RIVER_Z_MIN = -1500;
  const RIVER_Z_MAX = 1500;
  const BRIDGE_Z = 48;
  const BRIDGE_HALF_LENGTH = 222;
  const BRIDGE_HALF_DEPTH = 64;
  const BRIDGE_DECK_HEIGHT = 18;
  const LAOCOON = { x: 92, z: 218 };
  const INN = { x: 370, z: -250 };
  const POND = { x: -610, z: 390, rx: 154, rz: 82 };
  const SEA_COAST_U = -80;
  const SEA_BEACH_WIDTH = 840;
  const SEA_HILL_START = 1050;
  const SEA_STAGE_TILT = 0.74;
  const SEA_FOREST_START = 3400;
  const SEA_FOREST_LINK_START = 5350;
  const SEA_PLAZA = { offset: 2240, v: 270, rx: 430, rz: 300 };
  const SEA_POND = { offset: 2620, v: -270, rx: 320, rz: 205 };
  const SEA_WHITE_HOUSE = { offset: 2260, v: 330, w: 292, d: 218, h: 224 };
  const ACTIVE_FIGURE_VARIANT = 5;
  const SHOW_FIGURE_STUDY_PANEL = false;
  const FIGURE_VARIANTS = [
    { id: "A", bodyWidth: 0.92, headWidth: 0.92, headHeight: 1.02, stanceWidth: 0.82, strideScale: 0.64, gaitReach: 0.82, kneeBend: 0.7, armSwing: 0.78, elbowBend: 0.9, legWidth: 0.94, armWidth: 0.94 },
    { id: "B", bodyWidth: 0.84, headWidth: 0.86, headHeight: 1.08, stanceWidth: 0.76, strideScale: 0.58, gaitReach: 0.72, kneeBend: 0.62, armSwing: 0.68, elbowBend: 0.82, legWidth: 0.86, armWidth: 0.86 },
    { id: "C", bodyWidth: 0.98, headWidth: 0.94, headHeight: 1, stanceWidth: 0.88, strideScale: 0.7, gaitReach: 0.88, kneeBend: 0.72, armSwing: 0.86, elbowBend: 0.88, legWidth: 0.98, armWidth: 0.94 },
    { id: "D", bodyWidth: 0.78, headWidth: 0.82, headHeight: 1.12, stanceWidth: 0.68, strideScale: 0.54, gaitReach: 0.64, kneeBend: 0.56, armSwing: 0.62, elbowBend: 0.74, legWidth: 0.78, armWidth: 0.78 },
    { id: "E", bodyWidth: 0.88, headWidth: 0.88, headHeight: 1.06, stanceWidth: 0.8, strideScale: 0.62, gaitReach: 0.76, kneeBend: 0.66, armSwing: 0.72, elbowBend: 1.02, legWidth: 0.9, armWidth: 0.82 },
    { id: "F", bodyWidth: 1.04, headWidth: 0.96, headHeight: 0.98, stanceWidth: 0.94, strideScale: 0.72, gaitReach: 0.9, kneeBend: 0.68, armSwing: 0.82, elbowBend: 0.86, legWidth: 1.02, armWidth: 0.96 },
    { id: "G", bodyWidth: 0.82, headWidth: 0.8, headHeight: 1.16, stanceWidth: 0.7, strideScale: 0.6, gaitReach: 0.7, kneeBend: 0.58, armSwing: 0.58, elbowBend: 0.78, legWidth: 0.74, armWidth: 0.76 },
    { id: "H", bodyWidth: 0.96, headWidth: 0.9, headHeight: 1.04, stanceWidth: 0.84, strideScale: 0.66, gaitReach: 0.8, kneeBend: 0.64, armSwing: 0.96, elbowBend: 0.92, legWidth: 0.88, armWidth: 0.9 },
    { id: "I", bodyWidth: 0.74, headWidth: 0.76, headHeight: 1.18, stanceWidth: 0.64, strideScale: 0.5, gaitReach: 0.58, kneeBend: 0.5, armSwing: 0.54, elbowBend: 0.68, legWidth: 0.68, armWidth: 0.7 },
    { id: "J", bodyWidth: 0.9, headWidth: 0.84, headHeight: 1.12, stanceWidth: 0.78, strideScale: 0.56, gaitReach: 0.68, kneeBend: 0.6, armSwing: 0.74, elbowBend: 0.78, legWidth: 0.8, armWidth: 0.8 },
  ];
  const CAD_1BIT = true;
  const CAD_PERSON_SCALE = 0.9;
  const SEATED_BODY_WIDTH_SCALE = 0.84;
  const LEAF_DETAIL_SCALE = 4;
  const GRASS_DENSITY_SCALE = 333;
  const PLAYER_WORLD_SPEED = 210;
  const PLAYER_INTERIOR_SPEED = 170;
  const PROCEDURAL_TREE_CELL = 108;
  const TARGET_FRAME_MS = 1000 / 30;
  const PLAYER_SIT_DELAY = 4.2;
  const CAD_BLUE_INK = 0;
  const GRASS_INK = [26, 118, 58];
  const TREE_TRUNK_INK = [54, 45, 34];
  const CEDAR_TRUNK_INK = [28, 48, 35];
  const TREE_BRANCH_INK = [18, 44, 31];
  const TREE_LEAF_INK = [38, 91, 52];
  const CEDAR_LEAF_INK = [22, 76, 48];
  const STONE_FILL_INK = [144, 139, 126];
  const STONE_LINE_INK = [70, 67, 61];
  const WATER_INK = [174, 218, 226];
  const WATER_FLOW_INK = [50, 132, 178];
  const SEA_WATER_INK = [122, 188, 207];
  const SEA_DEEP_INK = [58, 118, 157];
  const SEA_FOAM_INK = [238, 243, 220];
  const SEA_SAND_INK = [218, 196, 139];
  const SEA_SAND_LINE_INK = [143, 124, 83];
  const SEA_HILL_INK = [96, 137, 69];
  const SEA_HILL_LINE_INK = [55, 88, 47];
  const SEA_PLAZA_INK = [204, 189, 126];
  const SEA_POND_INK = [126, 199, 205];
  const SEA_POND_FLOW_INK = [57, 134, 164];
  const SEA_WHITE_WALL_INK = [246, 243, 223];
  const SEA_WHITE_SIDE_INK = [219, 225, 209];
  const SEA_WHITE_ROOF_INK = [236, 236, 225];
  const SEA_WHITE_GLASS_INK = [181, 220, 220];
  const TROPICAL_JUICE_INK = [239, 156, 58];
  const TROPICAL_JUICE_LIGHT_INK = [255, 218, 91];
  const TROPICAL_STRAW_INK = [194, 54, 63];
  const BRIDGE_DECK_INK = [166, 141, 103];
  const BRIDGE_LINE_INK = [70, 55, 40];
  const INN_WALL_INK = [214, 190, 154];
  const INN_SIDE_INK = [178, 154, 126];
  const INN_ROOF_INK = [94, 82, 70];
  const INN_EAVE_INK = [126, 104, 84];
  const INN_FOUNDATION_INK = [142, 132, 116];
  const INN_FOUNDATION_SIDE_INK = [112, 104, 92];
  const INN_LINE_INK = [62, 48, 38];
  const INN_WINDOW_INK = [194, 220, 216];
  const INN_DOOR_INK = [74, 54, 39];
  const PERSPECTIVE_FOCAL = 880;
  const PERSPECTIVE_DEPTH = 0.46;
  const FLOWER_INKS = [
    [28, 86, 210],
    [18, 70, 180],
    [62, 116, 232],
    [0, 54, 164],
  ];
  const PALE_YELLOW_FLOWER_INKS = [
    [239, 224, 132],
    [248, 235, 164],
    [226, 207, 106],
  ];
  const I18N = {
    ja: {
      title: "影の湯宿 ヤナアリスの森",
      seaTitle: "Yanaarisuの海",
      memoryLabel: "夢片",
      controls: {
        projection: { perspective: "透視", axonometric: "軸測" },
        color: { color: "カラー", mono: "白黒" },
        language: { ja: "日本語", en: "EN" },
        stage: { forest: "森", sea: "海" },
        walk: { manual: "手動", auto: "自動" },
      },
      aria: {
        projection: "視点",
        color: "色",
        language: "言語",
        stage: "ステージ",
        walk: "歩行",
      },
      places: {
        "ヤナアリスの森": "ヤナアリスの森",
        "逆流する川": "逆流する川",
        "ラオコーンの空地": "ラオコーンの空地",
        "温泉宿": "温泉宿",
        "温泉宿の玄関": "温泉宿の玄関",
        "深い森": "深い森",
        "石橋": "石橋",
        "石と橋": "石と橋",
        "内湯": "内湯",
        "Yanaarisuの海": "Yanaarisuの海",
        "浜辺": "浜辺",
        "Yanaarisuの丘": "Yanaarisuの丘",
        "丘の森": "丘の森",
        "Yanaarisuの広場": "Yanaarisuの広場",
        "大きな池": "大きな池",
        "白い建物": "白い建物",
        "白い建物の中": "白い建物の中",
        "潮だまり": "潮だまり",
      },
      lines: {
        autoOn: "影は、行き先を決めないまま歩きはじめる。",
        autoOff: "影は、足元の草を見て立ち止まる。",
        innEnter: "戸が開いた気配だけがして、影は宿の中へすべり込む。",
        innExit: "暖簾を抜けると、外の霧が一枚増えている。",
        seaHouseEnter: "白い建物の中は、冷たい果汁の匂いがする。",
        seaHouseExit: "外へ戻ると、丘の草が海の方へ倒れている。",
        seaToForest: "丘の森を抜けると、いつのまにかヤナアリスの森だった。",
        stageForest: "影は、湿った森の方へ戻る。",
        stageSea: "影は、斜め左にひらけた海の音を聞く。",
      },
    },
    en: {
      title: "Shadow Inn: Yanaarisu Forest",
      seaTitle: "Yanaarisu Sea",
      memoryLabel: "Fragments",
      controls: {
        projection: { perspective: "Persp", axonometric: "Axon" },
        color: { color: "Color", mono: "Mono" },
        language: { ja: "JP", en: "English" },
        stage: { forest: "Forest", sea: "Sea" },
        walk: { manual: "Manual", auto: "Auto" },
      },
      aria: {
        projection: "View",
        color: "Color",
        language: "Language",
        stage: "Stage",
        walk: "Walking",
      },
      places: {
        "ヤナアリスの森": "Yanaarisu Forest",
        "逆流する川": "Backflow River",
        "ラオコーンの空地": "Laocoon Clearing",
        "温泉宿": "Hot Spring Inn",
        "温泉宿の玄関": "Inn Entrance",
        "深い森": "Deep Forest",
        "石橋": "Stone Bridge",
        "石と橋": "Stones and Bridge",
        "内湯": "Inner Bath",
        "Yanaarisuの海": "Yanaarisu Sea",
        "浜辺": "Beach",
        "Yanaarisuの丘": "Yanaarisu Hill",
        "丘の森": "Hill Forest",
        "Yanaarisuの広場": "Yanaarisu Plaza",
        "大きな池": "Large Pond",
        "白い建物": "White Building",
        "白い建物の中": "Inside the White Building",
        "潮だまり": "Tide Pool",
      },
      lines: {
        autoOn: "The shadow begins walking without deciding where to go.",
        autoOff: "The shadow stops and looks down at the grass.",
        innEnter: "Only the feeling of a door opening remains as the shadow slips into the inn.",
        innExit: "Passing through the curtain, the mist outside seems to have gained another layer.",
        seaHouseEnter: "Inside the white building, the air smells of cold fruit juice.",
        seaHouseExit: "Outside again, the hill grass leans toward the sea.",
        seaToForest: "Beyond the hill forest, the path has quietly become Yanaarisu Forest.",
        stageForest: "The shadow returns toward the damp forest.",
        stageSea: "The shadow listens to the sea opening on the diagonal left.",
      },
    },
  };

  let W = 1;
  let H = 1;
  let DPR = 1;
  let viewScale = 1;
  let isoX = 0.76;
  let isoY = 0.42;
  let lastNow = performance.now();
  let lineTimer = 0;
  let activeLine = "";
  let currentPlace = "ヤナアリスの森";
  let mode = "world";
  let interiorKind = "inn";
  let projectionMode = "perspective";
  let colorMode = "color";
  let languageMode = "ja";
  let stageMode = "forest";
  let cadImage = null;
  let cadPixels = null;
  let cadPixelView = null;
  let cadW = 0;
  let cadH = 0;
  let figureStudyLabels = [];
  const figureStudyCanvases = [];

  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
  };

  const player = {
    x: -390,
    z: 132,
    roomX: 0,
    roomZ: 120,
    vx: 0,
    vz: 0,
    facing: 0,
    walk: 0,
    steps: 0,
    idleTime: 0,
    sitting: false,
  };

  const stagePositions = {
    forest: { x: player.x, z: player.z, facing: player.facing },
    sea: { x: seaPoint(310, 95).x, z: seaPoint(310, 95).z, facing: -0.35 },
  };

  const camera = {
    x: player.x,
    z: player.z,
  };

  const autoWalk = {
    enabled: true,
    targetX: null,
    targetZ: null,
    targetSpace: "world",
    retargetIn: 0,
    stuckTime: 0,
    lastX: player.x,
    lastZ: player.z,
  };

  const rng = mulberry32(842017);
  const trees = [];
  const grass = [];
  const stones = [];
  const shadows = [];
  const steam = [];
  const fireflies = [];
  const MURMUR_LINES = {
    ja: buildMurmurLines(),
    en: buildEnglishMurmurLines(),
  };
  const SHADOW_SPEECH_LINES = {
    ja: buildShadowSpeechLines(),
    en: buildEnglishShadowSpeechLines(),
  };
  const murmur = {
    text: "",
    timer: 0,
    age: 0,
    duration: 0,
    nextIn: randRange(3.5, 9.5),
    seed: 0,
    recentKeys: [],
    recentFamilies: [],
    recentPlaces: [],
  };

  const memories = [
    {
      id: "river",
      x: riverX(-260) - 48,
      z: -260,
      place: "逆流する川",
      text: "川面だけが、覚えていない空を映している。",
      placeEn: "Backflow River",
      textEn: "Only the river's surface reflects a sky it cannot remember.",
      collected: false,
    },
    {
      id: "bridge",
      x: riverX(BRIDGE_Z),
      z: BRIDGE_Z,
      place: "石と橋",
      text: "橋の下で、誰かの足音が一拍遅れて渡る。",
      placeEn: "Stones and Bridge",
      textEn: "Below the bridge, someone's footsteps cross one beat late.",
      collected: false,
    },
    {
      id: "laocoon",
      x: LAOCOON.x,
      z: LAOCOON.z + 28,
      place: "ラオコーンの空地",
      text: "蛇の輪はほどけず、像だけが少し息をしている。",
      placeEn: "Laocoon Clearing",
      textEn: "The coil of snakes does not loosen; only the statue breathes a little.",
      collected: false,
    },
    {
      id: "inn",
      x: INN.x - 34,
      z: INN.z + 118,
      place: "温泉宿の玄関",
      text: "暖簾の奥から湯気が来て、名前のない部屋へ誘う。",
      placeEn: "Inn Entrance",
      textEn: "Steam arrives from beyond the curtain, inviting the shadow to a nameless room.",
      collected: false,
    },
    {
      id: "forest",
      x: -585,
      z: -280,
      place: "深い森",
      text: "草花は同じ方向に揺れ、影だけが別の風を受ける。",
      placeEn: "Deep Forest",
      textEn: "The flowers sway in one direction, while the shadow receives a different wind.",
      collected: false,
    },
    {
      id: "sea",
      stage: "sea",
      x: seaPoint(96, -180).x,
      z: seaPoint(96, -180).z,
      place: "潮だまり",
      text: "潮だまりの底で、空が小さく割れている。",
      placeEn: "Tide Pool",
      textEn: "At the bottom of the tide pool, the sky is cracked into a small piece.",
      collected: false,
    },
    {
      id: "juice",
      interior: "seaHouse",
      x: -48,
      z: -18,
      place: "白い建物の中",
      text: "トロピカルジュースの氷が、誰も飲まないまま小さく鳴っている。",
      placeEn: "Inside the White Building",
      textEn: "The ice in the tropical juice makes a small sound, though no one drinks it.",
      collected: false,
    },
    {
      id: "bath",
      interior: true,
      x: 112,
      z: -76,
      place: "内湯",
      text: "湯の底で、石の目がゆっくり開いた。",
      placeEn: "Inner Bath",
      textEn: "At the bottom of the bath, the stone's eye slowly opens.",
      collected: false,
    },
  ];

  const innBounds = [
    { x: INN.x, z: INN.z, w: 286, d: 230 },
    { x: INN.x - 154, z: INN.z + 52, w: 142, d: 178 },
    { x: INN.x + 158, z: INN.z + 28, w: 132, d: 188 },
  ];

  setupWorld();
  resize();
  bindInput();
  buildFigureStudyPanel();
  updateModeControls();
  updateHudText();
  requestAnimationFrame(frame);

  function setupWorld() {
    for (let i = 0; i < 190; i += 1) {
      let candidate = null;
      for (let tries = 0; tries < 40; tries += 1) {
        const x = randRange(-WORLD_SPAWN, WORLD_SPAWN);
        const z = randRange(-WORLD_SPAWN, WORLD_SPAWN);
        const density = forestDensity(x, z);
        if (
          rng() < density &&
          !isRiver(x, z, 34) &&
          distance(x, z, LAOCOON.x, LAOCOON.z) > 145 &&
          distance(x, z, INN.x, INN.z) > 210 &&
          distance(x, z, -390, 132) > 110
        ) {
          candidate = { x, z };
          break;
        }
      }
      if (!candidate) continue;
      trees.push({
        x: candidate.x,
        z: candidate.z,
        height: randRange(230, 430),
        crown: randRange(58, 116),
        lean: randRange(-0.25, 0.25),
        phase: rng() * Math.PI * 2,
        kind: rng() > 0.68 ? "cedar" : "broadleaf",
        widthScale: randRange(1.18, 2.35),
      });
    }

    for (let i = 0; i < 170; i += 1) {
      const z = randRange(RIVER_Z_MIN + 60, RIVER_Z_MAX - 60);
      const side = rng() > 0.5 ? 1 : -1;
      const x = riverX(z) + side * (riverWidth(z) * 0.5 + randRange(10, 58));
      stones.push({
        x,
        z,
        r: randRange(8, 25),
        phase: rng() * Math.PI * 2,
      });
    }

    const stoneCircles = [
      { cx: LAOCOON.x, cz: LAOCOON.z, count: 22, rx: 112, rz: 74 },
      { cx: -488, cz: -234, count: 12, rx: 88, rz: 64 },
      { cx: INN.x + 118, cz: INN.z + 130, count: 14, rx: 94, rz: 56 },
    ];
    for (const ring of stoneCircles) {
      for (let i = 0; i < ring.count; i += 1) {
        const a = (i / ring.count) * Math.PI * 2 + rng() * 0.2;
        stones.push({
          x: ring.cx + Math.cos(a) * ring.rx + randRange(-7, 7),
          z: ring.cz + Math.sin(a) * ring.rz + randRange(-7, 7),
          r: randRange(8, 22),
          phase: rng() * Math.PI * 2,
        });
      }
    }

    for (let i = 0; i < 3; i += 1) {
      const anchors = [
        [-520, -305],
        [-610, 250],
        [232, 392],
        [520, 130],
        [INN.x + 55, INN.z + 62],
        [LAOCOON.x - 130, LAOCOON.z - 52],
        [-980, -740],
        [-1120, 680],
        [930, -890],
        [1080, 520],
      ];
      const [ax, az] = anchors[i % anchors.length];
      shadows.push({
        anchorX: ax,
        anchorZ: az,
        x: ax,
        z: az,
        rx: randRange(26, 112),
        rz: randRange(18, 92),
        phase: rng() * Math.PI * 2,
        speed: randRange(0.12, 0.28),
        scale: CAD_PERSON_SCALE,
        facing: rng() > 0.5 ? 1 : -1,
        pose: "walker",
        variant: ACTIVE_FIGURE_VARIANT,
        speechText: "",
        speechTimer: 0,
        speechAge: 0,
        speechCooldown: randRange(3.5, 11),
        speechSeed: rng() * 1000,
        speechKey: "",
      });
    }

    for (let i = 0; i < 42; i += 1) {
      steam.push({
        x: INN.x + randRange(68, 175),
        z: INN.z + randRange(66, 158),
        phase: rng() * Math.PI * 2,
        size: randRange(11, 26),
      });
    }

    for (let i = 0; i < 90; i += 1) {
      fireflies.push({
        x: rng(),
        y: rng(),
        phase: rng() * Math.PI * 2,
        speed: randRange(0.08, 0.24),
        size: randRange(0.8, 2.2),
      });
    }
  }

  function resize() {
    DPR = CAD_1BIT ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * DPR));
    canvas.height = Math.max(1, Math.floor(H * DPR));
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = false;
    cadImage = null;
    cadPixels = null;
    cadPixelView = null;
    viewScale = clamp(Math.min(W / 1120, H / 680), 0.72, 1.14);
    isoX = 0.78 * viewScale;
    isoY = 0.43 * viewScale;
    resetCadTrail();
  }

  function bindInput() {
    window.addEventListener("resize", resize);

    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      if (key === "p") {
        event.preventDefault();
        toggleProjectionMode();
        return;
      }
      if (key === "c") {
        event.preventDefault();
        toggleColorMode();
        return;
      }
      if (key === "m") {
        event.preventDefault();
        toggleAutoWalk();
        return;
      }
      if (key === "e") {
        event.preventDefault();
        toggleLanguageMode();
        return;
      }
      if (key === "g") {
        event.preventDefault();
        toggleStageMode();
        return;
      }
      const mapped = mapKey(key);
      if (!mapped) return;
      event.preventDefault();
      keys[mapped] = true;
    });

    window.addEventListener("keyup", (event) => {
      const mapped = mapKey(event.key.toLowerCase());
      if (!mapped) return;
      event.preventDefault();
      keys[mapped] = false;
    });

    canvas.addEventListener("pointerdown", () => canvas.focus());

    for (const button of projectionButtons) {
      button.addEventListener("click", () => {
        setProjectionMode(button.dataset.projectionMode);
        canvas.focus();
      });
    }

    for (const button of colorButtons) {
      button.addEventListener("click", () => {
        setColorMode(button.dataset.colorMode);
        canvas.focus();
      });
    }

    for (const button of languageButtons) {
      button.addEventListener("click", () => {
        setLanguageMode(button.dataset.languageMode);
        canvas.focus();
      });
    }

    for (const button of stageButtons) {
      button.addEventListener("click", () => {
        setStageMode(button.dataset.stageMode);
        canvas.focus();
      });
    }

    for (const button of autoButtons) {
      button.addEventListener("click", () => {
        setAutoWalk(button.dataset.autoMode === "auto");
        canvas.focus();
      });
    }

    for (const button of touchControls.querySelectorAll("button")) {
      const dir = button.dataset.dir;
      const mapped = dir === "up" || dir === "down" || dir === "left" || dir === "right" ? dir : null;
      if (!mapped) continue;
      const activate = (event) => {
        event.preventDefault();
        button.setPointerCapture?.(event.pointerId);
        keys[mapped] = true;
        button.classList.add("active");
      };
      const release = (event) => {
        event.preventDefault();
        keys[mapped] = false;
        button.classList.remove("active");
      };
      button.addEventListener("pointerdown", activate);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("pointerleave", release);
    }
  }

  function mapKey(key) {
    if (key === "arrowup" || key === "w" || key === "k") return "up";
    if (key === "arrowdown" || key === "s" || key === "j") return "down";
    if (key === "arrowleft" || key === "a" || key === "h") return "left";
    if (key === "arrowright" || key === "d" || key === "l") return "right";
    return null;
  }

  function toggleProjectionMode() {
    setProjectionMode(projectionMode === "axonometric" ? "perspective" : "axonometric");
  }

  function setProjectionMode(nextMode) {
    if (nextMode !== "perspective" && nextMode !== "axonometric") return;
    if (projectionMode === nextMode) {
      updateModeControls();
      return;
    }
    projectionMode = nextMode;
    resetCadTrail();
    updateModeControls();
  }

  function toggleColorMode() {
    setColorMode(colorMode === "color" ? "mono" : "color");
  }

  function setColorMode(nextMode) {
    if (nextMode !== "color" && nextMode !== "mono") return;
    if (colorMode === nextMode) {
      updateModeControls();
      return;
    }
    colorMode = nextMode;
    resetCadTrail();
    updateModeControls();
  }

  function toggleLanguageMode() {
    setLanguageMode(languageMode === "ja" ? "en" : "ja");
  }

  function toggleStageMode() {
    setStageMode(stageMode === "forest" ? "sea" : "forest");
  }

  function toggleAutoWalk() {
    setAutoWalk(!autoWalk.enabled);
  }

  function setLanguageMode(nextMode) {
    if (nextMode !== "ja" && nextMode !== "en") return;
    if (languageMode === nextMode) {
      updateModeControls();
      updateHudText();
      return;
    }
    languageMode = nextMode;
    document.documentElement.lang = languageMode;
    activeLine = "";
    lineTimer = 0;
    murmur.text = "";
    murmur.timer = 0;
    murmur.age = 0;
    murmur.nextIn = randRange(0.8, 2.6);
    murmur.recentKeys.length = 0;
    murmur.recentFamilies.length = 0;
    murmur.recentPlaces.length = 0;
    for (const spirit of shadows) {
      spirit.speechText = "";
      spirit.speechTimer = 0;
      spirit.speechAge = 0;
      spirit.speechCooldown = randRange(1.4, 5.8);
      spirit.speechKey = "";
    }
    updateModeControls();
    updateHudText();
  }

  function setStageMode(nextMode) {
    if (nextMode !== "forest" && nextMode !== "sea") return;
    if (stageMode === nextMode) {
      updateModeControls();
      return;
    }
    if (mode === "world") {
      stagePositions[stageMode] = { x: player.x, z: player.z, facing: player.facing };
    }
    stageMode = nextMode;
    mode = "world";
    const saved = stagePositions[stageMode];
    player.x = saved.x;
    player.z = saved.z;
    player.facing = saved.facing;
    player.vx = 0;
    player.vz = 0;
    player.idleTime = 0;
    player.sitting = false;
    camera.x = player.x;
    camera.z = player.z;
    currentPlace = stageMode === "sea" ? "Yanaarisuの丘" : "ヤナアリスの森";
    resetAutoWalkTarget();
    showLine(localizedLine(stageMode === "sea" ? "stageSea" : "stageForest"));
    updateModeControls();
    updateHudText();
  }

  function setAutoWalk(enabled, announce = true) {
    if (autoWalk.enabled === enabled) {
      updateModeControls();
      return;
    }
    autoWalk.enabled = enabled;
    resetAutoWalkTarget();
    if (autoWalk.enabled) {
      player.sitting = false;
      player.idleTime = 0;
      if (announce) showLine(localizedLine("autoOn"));
    } else {
      player.vx *= 0.35;
      player.vz *= 0.35;
      if (announce) showLine(localizedLine("autoOff"));
    }
    updateModeControls();
  }

  function updateModeControls() {
    const copy = I18N[languageMode] || I18N.ja;
    const title = stageMode === "sea" ? copy.seaTitle : copy.title;
    document.documentElement.lang = languageMode;
    document.title = title;
    updateSegmentButtons(projectionButtons, "projectionMode", projectionMode, copy.controls.projection, copy.aria.projection);
    updateSegmentButtons(colorButtons, "colorMode", colorMode, copy.controls.color, copy.aria.color);
    updateSegmentButtons(languageButtons, "languageMode", languageMode, copy.controls.language, copy.aria.language);
    updateSegmentButtons(stageButtons, "stageMode", stageMode, copy.controls.stage, copy.aria.stage);
    updateSegmentButtons(autoButtons, "autoMode", autoWalk.enabled ? "auto" : "manual", copy.controls.walk, copy.aria.walk);
    if (gameShell) gameShell.setAttribute("aria-label", title);
  }

  function updateSegmentButtons(buttons, dataKey, activeValue, labels, ariaName) {
    for (const button of buttons) {
      const value = button.dataset[dataKey];
      const active = value === activeValue;
      button.textContent = labels[value] || value;
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", `${ariaName}: ${labels[value] || value}`);
    }
  }

  function updateHudText() {
    const copy = I18N[languageMode] || I18N.ja;
    const title = stageMode === "sea" ? copy.seaTitle : copy.title;
    if (hudTitleEl) hudTitleEl.textContent = title;
    if (memoryCountEl) {
      memoryCountEl.textContent = `${copy.memoryLabel} ${memories.filter((m) => m.collected).length} / ${memories.length}`;
    }
    if (placeNameEl) placeNameEl.textContent = localizedPlace(currentPlace);
    if (dreamLineEl) dreamLineEl.textContent = activeLine;
  }

  function localizedPlace(place) {
    const copy = I18N[languageMode] || I18N.ja;
    return copy.places[place] || place;
  }

  function localizedLine(key) {
    const copy = I18N[languageMode] || I18N.ja;
    return copy.lines[key] || I18N.ja.lines[key] || "";
  }

  function localizedMemoryText(memory) {
    return languageMode === "en" && memory.textEn ? memory.textEn : memory.text;
  }

  function currentMurmurLines() {
    return MURMUR_LINES[languageMode] || MURMUR_LINES.ja;
  }

  function currentShadowSpeechLines() {
    return SHADOW_SPEECH_LINES[languageMode] || SHADOW_SPEECH_LINES.ja;
  }

  function resetAutoWalkTarget() {
    autoWalk.targetX = null;
    autoWalk.targetZ = null;
    autoWalk.targetSpace = mode;
    autoWalk.retargetIn = 0;
    autoWalk.stuckTime = 0;
    autoWalk.lastX = mode === "world" ? player.x : player.roomX;
    autoWalk.lastZ = mode === "world" ? player.z : player.roomZ;
  }

  function frame(now) {
    if (document.hidden) {
      lastNow = now;
      requestAnimationFrame(frame);
      return;
    }
    if (now - lastNow < TARGET_FRAME_MS) {
      requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.04, (now - lastNow) / 1000 || 0);
    lastNow = now;
    update(dt, now / 1000);
    render(now / 1000);
    if (SHOW_FIGURE_STUDY_PANEL) drawFigureStudyPanel(now / 1000);
    requestAnimationFrame(frame);
  }

  function update(dt, t) {
    if (lineTimer > 0) {
      lineTimer -= dt;
      if (lineTimer <= 0) activeLine = "";
    }

    if (mode === "world") {
      updateWorldPlayer(dt);
      camera.x = lerp(camera.x, player.x, 1 - Math.pow(0.001, dt));
      camera.z = lerp(camera.z, player.z, 1 - Math.pow(0.001, dt));
      if (stageMode === "forest") maybeEnterInn();
      else {
        maybeEnterSeaWhiteBuilding();
        maybeConnectSeaToForest();
      }
      updatePlacesAndMemories();
    } else {
      updateInteriorPlayer(dt);
      updateInteriorMemory();
    }
    updatePlayerIdleAndMurmur(dt);

    for (const spirit of shadows) {
      spirit.x =
        spirit.anchorX +
        Math.cos(t * spirit.speed + spirit.phase) * spirit.rx +
        Math.sin(t * spirit.speed * 1.8 + spirit.phase) * 18;
      spirit.z =
        spirit.anchorZ +
        Math.sin(t * spirit.speed * 1.24 + spirit.phase) * spirit.rz +
        Math.cos(t * spirit.speed * 1.5) * 11;
    }
    updateShadowSpeech(dt);

    updateHudText();
  }

  function updateWorldPlayer(dt) {
    const vec = movementVector(dt);
    const speed = PLAYER_WORLD_SPEED;
    const targetVX = vec.dx * speed;
    const targetVZ = vec.dz * speed;
    player.vx = lerp(player.vx, targetVX, 1 - Math.pow(0.0002, dt));
    player.vz = lerp(player.vz, targetVZ, 1 - Math.pow(0.0002, dt));

    const moving = Math.hypot(player.vx, player.vz) > 2;
    if (moving) {
      player.facing = Math.atan2(player.vz, player.vx);
      player.walk += dt * Math.hypot(player.vx, player.vz) * 0.065;
    }

    moveWorldAxis("x", player.vx * dt);
    moveWorldAxis("z", player.vz * dt);
  }

  function updatePlayerIdleAndMurmur(dt) {
    const speed = Math.hypot(player.vx, player.vz);
    if (inputActive()) {
      player.idleTime = 0;
      player.sitting = false;
    } else {
      player.idleTime += dt;
      const wasSitting = player.sitting;
      player.sitting = player.idleTime >= PLAYER_SIT_DELAY && speed < 5;
      if (player.sitting && !wasSitting && murmur.timer <= 0) {
        murmur.nextIn = randRange(1.2, 3.8);
      }
    }

    updateMurmur(dt);
  }

  function updateMurmur(dt) {
    if (murmur.timer > 0) {
      murmur.timer -= dt;
      murmur.age += dt;
      if (murmur.timer <= 0) {
        murmur.text = "";
        murmur.age = 0;
        murmur.nextIn = player.sitting ? randRange(4.8, 13.5) : randRange(7.5, 19.5);
      }
      return;
    }

    murmur.nextIn -= dt;
    if (murmur.nextIn > 0) return;
    const nextLine = pickMurmurLine();
    murmur.text = nextLine.text;
    rememberMurmurLine(nextLine);
    murmur.duration = clamp(3.8 + murmur.text.length * 0.055, 4.5, 8.5);
    murmur.timer = murmur.duration;
    murmur.age = 0;
    murmur.seed = rng() * 1000;
  }

  function pickMurmurLine() {
    const lines = currentMurmurLines();
    let best = lines[Math.floor(rng() * lines.length)];
    let bestScore = -Infinity;
    const attempts = Math.min(34, lines.length);
    for (let i = 0; i < attempts; i += 1) {
      const candidate = lines[Math.floor(rng() * lines.length)];
      let score = rng() * 0.35;
      if (candidate.text === murmur.text) score -= 12;
      if (murmur.recentKeys.includes(candidate.key)) score -= 9;
      if (murmur.recentFamilies.includes(candidate.family)) score -= 2.8;
      if (murmur.recentPlaces.includes(candidate.place)) score -= 2.2;
      if (score > bestScore) {
        best = candidate;
        bestScore = score;
      }
    }
    return best;
  }

  function rememberMurmurLine(line) {
    rememberRecent(murmur.recentKeys, line.key, 12);
    rememberRecent(murmur.recentFamilies, line.family, 4);
    rememberRecent(murmur.recentPlaces, line.place, 6);
  }

  function rememberRecent(list, value, limit) {
    if (!value) return;
    const index = list.indexOf(value);
    if (index >= 0) list.splice(index, 1);
    list.unshift(value);
    if (list.length > limit) list.length = limit;
  }

  function updateShadowSpeech(dt) {
    if (stageMode !== "forest") return;
    for (const spirit of shadows) {
      if (spirit.speechTimer > 0) {
        spirit.speechTimer -= dt;
        spirit.speechAge += dt;
        if (spirit.speechTimer <= 0) {
          spirit.speechText = "";
          spirit.speechAge = 0;
          spirit.speechCooldown = randRange(9, 22);
        }
        continue;
      }

      if (spirit.speechCooldown > 0) {
        spirit.speechCooldown -= dt;
        continue;
      }
      if (mode !== "world") continue;

      const d = distance(player.x, player.z, spirit.x, spirit.z);
      const near = d < 132;
      if (!near) {
        spirit.speechCooldown = Math.min(randRange(1.8, 4.8), Math.max(0, spirit.speechCooldown));
        continue;
      }
      const closeness = clamp((132 - d) / 72, 0, 1);
      if (rng() > dt * (0.16 + closeness * 0.34)) continue;
      startShadowSpeech(spirit);
    }
  }

  function startShadowSpeech(spirit) {
    const lines = currentShadowSpeechLines();
    let line = lines[Math.floor(rng() * lines.length)];
    for (let tries = 0; tries < 12; tries += 1) {
      const candidate = lines[Math.floor(rng() * lines.length)];
      if (candidate.key !== spirit.speechKey) {
        line = candidate;
        break;
      }
    }
    spirit.speechText = line.text;
    spirit.speechKey = line.key;
    spirit.speechTimer = clamp(5.2 + line.text.length * 0.058, 6.4, 11.5);
    spirit.speechAge = 0;
    spirit.speechSeed = rng() * 1000;
  }

  function moveWorldAxis(axis, delta) {
    if (!delta) return;
    const nextX = axis === "x" ? player.x + delta : player.x;
    const nextZ = axis === "z" ? player.z + delta : player.z;
    if (!blockedWorld(nextX, nextZ)) {
      player[axis] += delta;
    } else {
      player[axis === "x" ? "vx" : "vz"] *= -0.1;
    }
  }

  function updateInteriorPlayer(dt) {
    const vec = movementVector(dt);
    const speed = PLAYER_INTERIOR_SPEED;
    const targetVX = vec.dx * speed;
    const targetVZ = vec.dz * speed;
    player.vx = lerp(player.vx, targetVX, 1 - Math.pow(0.0002, dt));
    player.vz = lerp(player.vz, targetVZ, 1 - Math.pow(0.0002, dt));

    if (Math.hypot(player.vx, player.vz) > 2) {
      player.facing = Math.atan2(player.vz, player.vx);
      player.walk += dt * Math.hypot(player.vx, player.vz) * 0.07;
    }

    const nx = clamp(player.roomX + player.vx * dt, -190, 190);
    const nz = clamp(player.roomZ + player.vz * dt, -132, 172);
    if (interiorKind !== "inn" || !insideBath(nx, nz)) {
      player.roomX = nx;
      player.roomZ = nz;
    }

    if (player.roomZ > 160 && Math.abs(player.roomX) < 46) {
      const leaving = interiorKind;
      mode = "world";
      if (leaving === "seaHouse") {
        const door = seaWhiteBuildingDoor();
        player.x = door.x;
        player.z = door.z + 72;
      } else {
        player.x = INN.x - 12;
        player.z = INN.z + 153;
      }
      player.vx = 0;
      player.vz = 32;
      resetAutoWalkTarget();
      showLine(localizedLine(leaving === "seaHouse" ? "seaHouseExit" : "innExit"));
      interiorKind = "inn";
    }
  }

  function movementVector(dt = 0) {
    let sx = 0;
    let sy = 0;
    if (keys.left) sx -= 1;
    if (keys.right) sx += 1;
    if (keys.up) sy -= 1;
    if (keys.down) sy += 1;
    if (sx || sy) return screenVectorToWorldVector(sx, sy);
    if (autoWalk.enabled) return autoMovementVector(dt);
    return { dx: 0, dz: 0 };
  }

  function screenVectorToWorldVector(sx, sy) {
    const len = Math.hypot(sx, sy) || 1;
    const nx = sx / len;
    const ny = sy / len;
    const dx = nx * 0.707 + ny * 0.707;
    const dz = -nx * 0.707 + ny * 0.707;
    const worldLen = Math.hypot(dx, dz) || 1;
    return { dx: dx / worldLen, dz: dz / worldLen };
  }

  function autoMovementVector(dt) {
    if (mode !== "world") return autoInteriorMovementVector(dt);
    return autoWorldMovementVector(dt);
  }

  function autoWorldMovementVector(dt) {
    updateAutoWalkProgress(dt, player.x, player.z, "world");
    autoWalk.retargetIn -= dt;
    const targetDistance = autoWalk.targetSpace === "world" && autoWalk.targetX !== null
      ? distance(player.x, player.z, autoWalk.targetX, autoWalk.targetZ)
      : Infinity;
    if (autoWalk.targetSpace !== "world" || targetDistance < 54 || autoWalk.retargetIn <= 0 || autoWalk.stuckTime > 0.85) {
      chooseAutoWorldTarget();
    }
    return vectorToTarget(player.x, player.z, autoWalk.targetX, autoWalk.targetZ);
  }

  function autoInteriorMovementVector(dt) {
    updateAutoWalkProgress(dt, player.roomX, player.roomZ, "inn");
    autoWalk.retargetIn -= dt;
    const targetDistance = autoWalk.targetSpace === "inn" && autoWalk.targetX !== null
      ? distance(player.roomX, player.roomZ, autoWalk.targetX, autoWalk.targetZ)
      : Infinity;
    if (autoWalk.targetSpace !== "inn" || targetDistance < 34 || autoWalk.retargetIn <= 0 || autoWalk.stuckTime > 0.7) {
      chooseAutoInteriorTarget();
    }
    return vectorToTarget(player.roomX, player.roomZ, autoWalk.targetX, autoWalk.targetZ);
  }

  function updateAutoWalkProgress(dt, x, z, space) {
    if (autoWalk.targetSpace !== space) {
      autoWalk.stuckTime = 0;
      autoWalk.lastX = x;
      autoWalk.lastZ = z;
      return;
    }
    const moved = distance(x, z, autoWalk.lastX, autoWalk.lastZ);
    const targetDistance = autoWalk.targetX === null ? 0 : distance(x, z, autoWalk.targetX, autoWalk.targetZ);
    if (targetDistance > 70 && moved < 0.65) autoWalk.stuckTime += dt;
    else autoWalk.stuckTime = Math.max(0, autoWalk.stuckTime - dt * 2.5);
    autoWalk.lastX = x;
    autoWalk.lastZ = z;
  }

  function chooseAutoWorldTarget() {
    if (stageMode === "sea") {
      chooseAutoSeaTarget();
      return;
    }
    const anchors = [
      { x: LAOCOON.x + randRange(-56, 56), z: LAOCOON.z + randRange(56, 132) },
      { x: riverX(BRIDGE_Z) - BRIDGE_HALF_LENGTH + 38, z: BRIDGE_Z + randRange(-18, 18) },
      { x: riverX(BRIDGE_Z) + BRIDGE_HALF_LENGTH - 38, z: BRIDGE_Z + randRange(-18, 18) },
      { x: POND.x + randRange(-120, 120), z: POND.z + randRange(-84, 84) },
      { x: INN.x - 18 + randRange(-44, 44), z: INN.z + 122 + randRange(18, 64) },
      { x: -560 + randRange(-210, 210), z: -260 + randRange(-170, 170) },
    ];
    const playerSide = Math.sign(player.x - riverX(player.z)) || 1;

    for (let tries = 0; tries < 56; tries += 1) {
      let tx;
      let tz;
      if (tries < 14 && rng() < 0.55) {
        const anchor = anchors[Math.floor(rng() * anchors.length)];
        tx = anchor.x;
        tz = anchor.z;
      } else {
        const angle = player.facing + randRange(-1.75, 1.75) + (rng() > 0.78 ? Math.PI : 0);
        const radius = randRange(260, 760);
        tx = player.x + Math.cos(angle) * radius;
        tz = player.z + Math.sin(angle) * radius;
      }
      if (!validAutoWorldTarget(tx, tz, playerSide)) continue;
      setAutoTarget("world", tx, tz, randRange(4.2, 9.5));
      return;
    }

    const fallbackAngle = player.facing + randRange(-0.9, 0.9);
    setAutoTarget("world", player.x + Math.cos(fallbackAngle) * 220, player.z + Math.sin(fallbackAngle) * 220, randRange(2.4, 4.8));
  }

  function validAutoWorldTarget(x, z, playerSide) {
    if (stageMode === "sea") return validAutoSeaTarget(x, z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    if (distance(player.x, player.z, x, z) < 120) return false;
    if (blockedWorld(x, z)) return false;
    if (isRiver(x, z, 18) && !onBridge(x, z)) return false;
    const targetSide = Math.sign(x - riverX(z)) || playerSide;
    if (!onBridge(player.x, player.z) && !onBridge(x, z) && targetSide !== playerSide) return false;
    const midX = (player.x + x) * 0.5;
    const midZ = (player.z + z) * 0.5;
    if (blockedWorld(midX, midZ) || (isRiver(midX, midZ, 6) && !onBridge(midX, midZ))) return false;
    return true;
  }

  function chooseAutoSeaTarget() {
    const playerV = seaV(player.x, player.z);
    for (let tries = 0; tries < 68; tries += 1) {
      const v = playerV + randRange(-1450, 1450);
      let p;
      if (tries < 20 && rng() < 0.66) {
        const anchors = [
          seaPoint(SEA_PLAZA.offset + randRange(-180, 160), SEA_PLAZA.v + randRange(-150, 150)),
          seaPoint(SEA_POND.offset + randRange(-240, 250), SEA_POND.v + randRange(-170, 170)),
          seaWhiteBuildingDoor(),
          seaPoint(SEA_FOREST_START + randRange(280, 1700), playerV + randRange(-640, 640)),
        ];
        p = anchors[Math.floor(rng() * anchors.length)];
      } else {
        const offset = tries < 18 ? randRange(48, 280) : randRange(70, SEA_FOREST_LINK_START + 260);
        p = seaPoint(offset, v);
      }
      if (!validAutoSeaTarget(p.x, p.z)) continue;
      setAutoTarget("world", p.x, p.z, randRange(5.2, 13.5));
      return;
    }
    const fallback = seaPoint(320, playerV + randRange(-380, 380));
    setAutoTarget("world", fallback.x, fallback.z, randRange(3.2, 6.2));
  }

  function validAutoSeaTarget(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    if (distance(player.x, player.z, x, z) < 110) return false;
    const d = seaDistance(x, z);
    return d > 18 && d < SEA_FOREST_LINK_START + 360 && !blockedWorld(x, z);
  }

  function chooseAutoInteriorTarget() {
    for (let tries = 0; tries < 34; tries += 1) {
      const exit = tries < 5 && rng() < 0.36;
      const tx = exit ? randRange(-30, 30) : randRange(-174, 174);
      const tz = exit ? randRange(164, 176) : randRange(-118, 142);
      if (interiorKind === "inn" && insideBath(tx, tz)) continue;
      setAutoTarget("inn", tx, tz, randRange(3.2, 7.6));
      return;
    }
    setAutoTarget("inn", 0, 132, randRange(2.4, 4.8));
  }

  function setAutoTarget(space, x, z, duration) {
    autoWalk.targetSpace = space;
    autoWalk.targetX = x;
    autoWalk.targetZ = z;
    autoWalk.retargetIn = duration;
    autoWalk.stuckTime = 0;
    autoWalk.lastX = space === "world" ? player.x : player.roomX;
    autoWalk.lastZ = space === "world" ? player.z : player.roomZ;
  }

  function vectorToTarget(x, z, targetX, targetZ) {
    if (targetX === null || targetZ === null) return { dx: 0, dz: 0 };
    const dx = targetX - x;
    const dz = targetZ - z;
    const len = Math.hypot(dx, dz) || 1;
    return { dx: dx / len, dz: dz / len };
  }

  function inputActive() {
    return keys.left || keys.right || keys.up || keys.down || autoWalk.enabled;
  }

  function maybeEnterInn() {
    if (stageMode !== "forest") return;
    const doorX = INN.x - 8;
    const doorZ = INN.z + 126;
    if (distance(player.x, player.z, doorX, doorZ) < 42 && player.vz < -4) {
      mode = "inn";
      interiorKind = "inn";
      player.roomX = 0;
      player.roomZ = 142;
      player.vx = 0;
      player.vz = -20;
      currentPlace = "温泉宿";
      resetAutoWalkTarget();
      showLine(localizedLine("innEnter"));
    }
  }

  function maybeEnterSeaWhiteBuilding() {
    if (stageMode !== "sea") return;
    if (!nearSeaWhiteBuildingDoor(player.x, player.z, 50)) return;
    if (Math.hypot(player.vx, player.vz) < 4 && !autoWalk.enabled) return;
    mode = "inn";
    interiorKind = "seaHouse";
    player.roomX = 0;
    player.roomZ = 142;
    player.vx = 0;
    player.vz = -20;
    currentPlace = "白い建物の中";
    resetAutoWalkTarget();
    showLine(localizedLine("seaHouseEnter"));
  }

  function maybeConnectSeaToForest() {
    if (stageMode !== "sea" || mode !== "world") return;
    if (seaDistance(player.x, player.z) < SEA_FOREST_LINK_START) return;
    stagePositions.sea = { x: player.x, z: player.z, facing: player.facing };
    stageMode = "forest";
    mode = "world";
    interiorKind = "inn";
    player.x = -920;
    player.z = -520;
    player.vx = 0;
    player.vz = 0;
    player.facing = -0.35;
    player.idleTime = 0;
    player.sitting = false;
    camera.x = player.x;
    camera.z = player.z;
    currentPlace = "ヤナアリスの森";
    resetAutoWalkTarget();
    showLine(localizedLine("seaToForest"));
    updateModeControls();
  }

  function updatePlacesAndMemories() {
    if (stageMode === "sea") {
      updateSeaPlacesAndMemories();
      return;
    }
    let nearest = { d: Infinity, name: "ヤナアリスの森" };
    const places = [
      { x: riverX(player.z), z: player.z, name: "逆流する川" },
      { x: LAOCOON.x, z: LAOCOON.z, name: "ラオコーンの空地" },
      { x: INN.x, z: INN.z, name: "温泉宿" },
      { x: -560, z: -260, name: "深い森" },
      { x: riverX(BRIDGE_Z), z: BRIDGE_Z, name: "石橋" },
    ];
    for (const place of places) {
      const d = distance(player.x, player.z, place.x, place.z);
      if (d < nearest.d) nearest = { d, name: place.name };
    }
    currentPlace = nearest.d < 185 ? nearest.name : "ヤナアリスの森";

    for (const memory of memories) {
      if (memoryInterior(memory) || memory.collected || memoryStage(memory) !== stageMode) continue;
      const radius = memory.id === "inn" ? 64 : 56;
      if (distance(player.x, player.z, memory.x, memory.z) < radius) {
        memory.collected = true;
        currentPlace = memory.place;
        showLine(localizedMemoryText(memory));
      }
    }
  }

  function updateSeaPlacesAndMemories() {
    const d = seaDistance(player.x, player.z);
    const v = seaV(player.x, player.z);
    if (nearSeaWhiteBuildingDoor(player.x, player.z, 170) || insideSeaWhiteBuilding(player.x, player.z, 72)) {
      currentPlace = "白い建物";
    } else if (insideSeaPondUv(d, v, 130)) {
      currentPlace = "大きな池";
    } else if (seaClearingAmount(d, v) > 0.62) {
      currentPlace = "Yanaarisuの広場";
    } else if (d > SEA_FOREST_START + 220) {
      currentPlace = "丘の森";
    } else {
      currentPlace = d < 80 ? "Yanaarisuの海" : d < SEA_HILL_START ? "浜辺" : "Yanaarisuの丘";
    }
    for (const memory of memories) {
      if (memoryInterior(memory) || memory.collected || memoryStage(memory) !== "sea") continue;
      if (distance(player.x, player.z, memory.x, memory.z) < 62) {
        memory.collected = true;
        currentPlace = memory.place;
        showLine(localizedMemoryText(memory));
      }
    }
  }

  function updateInteriorMemory() {
    currentPlace = interiorKind === "seaHouse" ? "白い建物の中" : "温泉宿";
    for (const memory of memories) {
      if (memoryInterior(memory) !== interiorKind || memory.collected) continue;
      if (distance(player.roomX, player.roomZ, memory.x, memory.z) < 54) {
        memory.collected = true;
        currentPlace = memory.place;
        showLine(localizedMemoryText(memory));
      }
    }
  }

  function showLine(text) {
    activeLine = text;
    lineTimer = 6.4;
    updateHudText();
  }

  function blockedWorld(x, z) {
    if (stageMode === "sea") {
      if (seaDistance(x, z) < 6) return true;
      if (insideSeaPondWorld(x, z, 20)) return true;
      if (insideSeaWhiteBuilding(x, z, 12) && !nearSeaWhiteBuildingDoor(x, z, 58)) return true;
      return false;
    }
    if (isRiver(x, z, -4) && !onBridge(x, z)) return true;
    for (const box of innBounds) {
      if (
        Math.abs(x - box.x) < box.w * 0.5 + 11 &&
        Math.abs(z - box.z) < box.d * 0.5 + 11
      ) {
        const nearDoor = distance(x, z, INN.x - 8, INN.z + 126) < 46;
        if (!nearDoor) return true;
      }
    }
    return false;
  }

  function memoryStage(memory) {
    return memory.stage || "forest";
  }

  function memoryInterior(memory) {
    if (memory.interior === true) return "inn";
    return typeof memory.interior === "string" ? memory.interior : null;
  }

  function render(t) {
    if (CAD_1BIT) {
      renderCad(t);
      return;
    }

    if (mode === "world") {
      renderWorld(t);
    } else {
      renderInterior(t);
    }
    drawFireflies(t);
  }

  function renderCad(t) {
    cadBegin();
    if (mode === "world") {
      if (stageMode === "sea") renderCadSeaWorld(t);
      else renderCadWorld(t);
    } else {
      renderCadInterior(t);
    }
    cadEnd();
    drawMurmurBubble(t);
    drawShadowSpeechBubbles(t);
  }

  function renderCadWorld(t) {
    cadDrawRiver(t);
    cadDrawPaths();
    cadDrawGrass(t);
    cadDrawBridge();

    const drawables = [];
    drawables.push({ sort: INN.x + INN.z + 7, draw: () => cadDrawHotSpring(t) });
    for (const piece of cadInnPieces()) {
      drawables.push({ sort: piece.x + piece.z + piece.d * 0.5, draw: () => cadDrawInnPiece(piece) });
    }
    drawables.push({ sort: LAOCOON.x + LAOCOON.z + 54, draw: () => cadDrawLaocoon(t) });

    for (const stone of stones) {
      const p = project(stone.x, stone.z);
      if (!onScreen(p, 80)) continue;
      drawables.push({ sort: stone.x + stone.z + 2, draw: () => cadDrawStone(stone) });
    }
    for (const tree of trees) {
      const top = project(tree.x, tree.z, tree.height);
      const base = project(tree.x, tree.z);
      if (!onScreen(top, 360) && !onScreen(base, 240)) continue;
      drawables.push({ sort: tree.x + tree.z + 25, draw: () => cadDrawTree(tree, t) });
    }
    cadAddProceduralTrees(drawables, t);

    for (const spirit of shadows) {
      const p = project(spirit.x, spirit.z, figureGroundY(spirit.x, spirit.z));
      if (!onScreen(p, 120)) continue;
      drawables.push({
        sort: cadFigureSort(spirit.x, spirit.z, 30),
        draw: () => cadDrawFigure(p, t, CAD_PERSON_SCALE, false, "walker", spirit.facing, ACTIVE_FIGURE_VARIANT),
      });
    }

    for (const memory of memories) {
      if (memoryInterior(memory) || memory.collected || memoryStage(memory) !== stageMode) continue;
      const p = project(memory.x, memory.z, 14);
      if (!onScreen(p, 110)) continue;
      drawables.push({ sort: memory.x + memory.z + 32, draw: () => cadDrawMemory(memory.x, memory.z, t) });
    }

    const playerFacing = Math.cos(player.facing || 0) < 0 ? -1 : 1;
    const playerGroundY = figureGroundY(player.x, player.z);
    const pose = player.sitting ? "seated" : "walker";
    drawables.push({
      sort: cadFigureSort(player.x, player.z, 34),
      draw: () => cadDrawFigure(project(player.x, player.z, playerGroundY), t, CAD_PERSON_SCALE, true, pose, playerFacing, ACTIVE_FIGURE_VARIANT),
    });

    drawables.sort((a, b) => a.sort - b.sort);
    for (const item of drawables) item.draw();
    cadDrawFrameLabels();
  }

  function renderCadSeaWorld(t) {
    cadDrawSeaStage(t);

    const drawables = [];
    cadAddSeaShells(drawables);
    cadAddSeaHillStones(drawables);
    cadAddSeaBeyondFeatures(drawables, t);
    cadAddSeaSilhouettes(drawables, t);

    for (const memory of memories) {
      if (memoryInterior(memory) || memory.collected || memoryStage(memory) !== "sea") continue;
      const p = project(memory.x, memory.z, 14);
      if (!onScreen(p, 120)) continue;
      drawables.push({ sort: memory.x + memory.z + 32, draw: () => cadDrawMemory(memory.x, memory.z, t) });
    }

    const playerFacing = Math.cos(player.facing || 0) < 0 ? -1 : 1;
    const pose = player.sitting ? "seated" : "walker";
    drawables.push({
      sort: cadFigureSort(player.x, player.z, 34),
      draw: () => cadDrawFigure(project(player.x, player.z, 0), t, CAD_PERSON_SCALE, true, pose, playerFacing, ACTIVE_FIGURE_VARIANT),
    });

    drawables.sort((a, b) => a.sort - b.sort);
    for (const item of drawables) item.draw();
  }

  function renderCadInterior(t) {
    if (interiorKind === "seaHouse") {
      cadDrawSeaHouseInterior(t);
      for (const memory of memories) {
        if (memoryInterior(memory) === "seaHouse" && !memory.collected && memory.id !== "juice") cadDrawInteriorWisp(memory.x, memory.z, t);
      }
      const playerFacing = Math.cos(player.facing || 0) < 0 ? -1 : 1;
      cadDrawFigure(projectRoom(player.roomX, player.roomZ), t, CAD_PERSON_SCALE, true, player.sitting ? "seated" : "walker", playerFacing, ACTIVE_FIGURE_VARIANT);
      cadDashLine(W * 0.5 - 38 * viewScale, H * 0.82, W * 0.5 + 38 * viewScale, H * 0.82, 10, 8, 2, cadSeaSandLineInk());
      return;
    }
    cadDrawInteriorRoom();
    cadDrawInteriorBath(t);
    for (const memory of memories) {
      if (memoryInterior(memory) === "inn" && !memory.collected) cadDrawInteriorWisp(memory.x, memory.z, t);
    }
    const playerFacing = Math.cos(player.facing || 0) < 0 ? -1 : 1;
    cadDrawFigure(projectRoom(player.roomX, player.roomZ), t, CAD_PERSON_SCALE, true, player.sitting ? "seated" : "walker", playerFacing, ACTIVE_FIGURE_VARIANT);
    cadDashLine(W * 0.5 - 34 * viewScale, H * 0.82, W * 0.5 + 34 * viewScale, H * 0.82, 10, 8, 2);
  }

  function cadBegin() {
    const nextW = canvas.width;
    const nextH = canvas.height;
    if (!cadImage || cadW !== nextW || cadH !== nextH) {
      cadW = nextW;
      cadH = nextH;
      cadImage = ctx.createImageData(cadW, cadH);
      cadPixels = cadImage.data;
      cadPixelView = new Uint32Array(cadPixels.buffer);
    }
    figureStudyLabels = [];
    cadPixelView.fill(0xffffffff);
  }

  function cadEnd() {
    ctx.putImageData(cadImage, 0, 0);
  }

  function resetCadTrail() {}

  function drawMurmurBubble(t) {
    if (!murmur.text || murmur.timer <= 0) return;
    const anchor = playerBubbleAnchor();
    const alpha = clamp(Math.min(murmur.age / 0.55, murmur.timer / 0.8), 0, 1);
    const fontSize = Math.round(13 * viewScale);
    const paddingX = 12 * viewScale;
    const paddingY = 9 * viewScale;
    const maxWidth = Math.min(330 * viewScale, W - 32 * viewScale);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `${fontSize}px ui-serif, "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`;
    ctx.textBaseline = "top";
    ctx.lineWidth = Math.max(1, 1.2 * viewScale);

    const lines = wrapMurmurText(murmur.text, maxWidth - paddingX * 2, 5);
    const lineHeight = fontSize * 1.42;
    const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const boxW = Math.min(maxWidth, Math.max(132 * viewScale, textWidth + paddingX * 2));
    const boxH = lines.length * lineHeight + paddingY * 2;
    const sway = Math.sin(t * 0.9 + murmur.seed) * 8 * viewScale;
    const boxX = clamp(anchor.x - boxW * 0.5 + sway, 12 * viewScale, W - boxW - 12 * viewScale);
    const boxY = clamp(anchor.y - boxH - 28 * viewScale, 16 * viewScale, H - boxH - 16 * viewScale);
    const tailX = clamp(anchor.x, boxX + 22 * viewScale, boxX + boxW - 22 * viewScale);
    const tailY = boxY + boxH;

    ctx.fillStyle = colorMode === "mono" ? "rgba(255,255,255,0.94)" : "rgba(255,252,234,0.9)";
    ctx.strokeStyle = colorMode === "mono" ? "#000" : "rgba(36,32,27,0.92)";
    drawRoundedBubble(boxX, boxY, boxW, boxH, 8 * viewScale, tailX, tailY, anchor.x, anchor.y);

    ctx.globalAlpha = alpha * 0.34;
    ctx.strokeStyle = colorMode === "mono" ? "#000" : "rgba(88,86,62,0.82)";
    for (let i = 0; i < 4; i += 1) {
      const yy = boxY + paddingY + i * lineHeight * 0.85 + Math.sin(murmur.seed + i) * 2 * viewScale;
      ctx.beginPath();
      ctx.moveTo(boxX + 10 * viewScale, yy);
      ctx.lineTo(boxX + boxW - 12 * viewScale, yy - 2 * viewScale);
      ctx.stroke();
    }

    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#000";
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], boxX + paddingX, boxY + paddingY + i * lineHeight);
    }
    ctx.restore();
  }

  function drawShadowSpeechBubbles(t) {
    if (mode !== "world" || stageMode !== "forest") return;
    let drawn = 0;
    for (const spirit of shadows) {
      if (!spirit.speechText || spirit.speechTimer <= 0) continue;
      const base = project(spirit.x, spirit.z, figureGroundY(spirit.x, spirit.z));
      if (!onScreen(base, 180)) continue;
      const s = viewScale * CAD_PERSON_SCALE * (base.projScale || 1);
      const anchor = { x: base.x + 10 * s, y: base.y - 146 * s };
      drawNpcSpeechBubble(anchor, spirit.speechText, spirit.speechAge, spirit.speechTimer, t + spirit.speechSeed, drawn);
      drawn += 1;
      if (drawn >= 2) return;
    }
  }

  function drawNpcSpeechBubble(anchor, text, age, timer, seed, index) {
    const alpha = clamp(Math.min(age / 0.45, timer / 0.75), 0, 1) * 0.94;
    const fontSize = Math.round(12 * viewScale);
    const paddingX = 11 * viewScale;
    const paddingY = 8 * viewScale;
    const maxWidth = Math.min(292 * viewScale, W - 34 * viewScale);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `${fontSize}px ui-serif, "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif`;
    ctx.textBaseline = "top";
    ctx.lineWidth = Math.max(1, 1.1 * viewScale);

    const lines = wrapMurmurText(text, maxWidth - paddingX * 2, 4);
    const lineHeight = fontSize * 1.4;
    const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const boxW = Math.min(maxWidth, Math.max(148 * viewScale, textWidth + paddingX * 2));
    const boxH = lines.length * lineHeight + paddingY * 2;
    const sway = Math.sin(seed * 0.017 + index * 1.7) * 10 * viewScale;
    const side = index % 2 === 0 ? -1 : 1;
    const boxX = clamp(anchor.x - boxW * 0.5 + sway + side * 32 * viewScale, 12 * viewScale, W - boxW - 12 * viewScale);
    const boxY = clamp(anchor.y - boxH - 22 * viewScale - index * 18 * viewScale, 16 * viewScale, H - boxH - 16 * viewScale);
    const tailX = clamp(anchor.x, boxX + 20 * viewScale, boxX + boxW - 20 * viewScale);
    const tailY = boxY + boxH;

    ctx.fillStyle = colorMode === "mono" ? "rgba(255,255,255,0.91)" : "rgba(248,246,226,0.88)";
    ctx.strokeStyle = colorMode === "mono" ? "#000" : "rgba(37,36,29,0.9)";
    drawRoundedBubble(boxX, boxY, boxW, boxH, 7 * viewScale, tailX, tailY, anchor.x, anchor.y);

    ctx.globalAlpha = alpha * 0.26;
    ctx.strokeStyle = colorMode === "mono" ? "#000" : "rgba(75,76,58,0.76)";
    for (let i = 0; i < lines.length; i += 1) {
      const yy = boxY + paddingY + i * lineHeight + Math.sin(seed + i) * 1.4 * viewScale;
      ctx.beginPath();
      ctx.moveTo(boxX + 9 * viewScale, yy);
      ctx.lineTo(boxX + boxW - 10 * viewScale, yy - 1 * viewScale);
      ctx.stroke();
    }

    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#000";
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], boxX + paddingX, boxY + paddingY + i * lineHeight);
    }
    ctx.restore();
  }

  function playerBubbleAnchor() {
    if (mode === "world") {
      const p = project(player.x, player.z, figureGroundY(player.x, player.z));
      const s = viewScale * CAD_PERSON_SCALE * (p.projScale || 1);
      return { x: p.x + 12 * s, y: p.y - (player.sitting ? 112 : 152) * s };
    }
    const p = projectRoom(player.roomX, player.roomZ);
    const s = viewScale * CAD_PERSON_SCALE;
    return { x: p.x + 12 * s, y: p.y - (player.sitting ? 112 : 152) * s };
  }

  function wrapMurmurText(text, maxWidth, maxLines = 3) {
    const lines = [];
    let line = "";
    const tokens = /\s/.test(text) ? text.split(/(\s+)/).filter(Boolean) : Array.from(text);
    for (const token of tokens) {
      const next = line + token;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line.trimEnd());
        line = token.trimStart();
      } else {
        line = next;
      }
    }
    if (line) lines.push(line.trim());
    return lines.slice(0, maxLines);
  }

  function drawRoundedBubble(x, y, w, h, r, tailX, tailY, anchorX, anchorY) {
    const tailHalf = 9 * viewScale;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(tailX + tailHalf, tailY);
    ctx.lineTo(anchorX, anchorY);
    ctx.lineTo(tailX - tailHalf, tailY);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function cadDot(x, y, thickness = 1, ink = 0) {
    const px = Math.round(x);
    const py = Math.round(y);
    const [rInk, gInk, bInk] = cadInkRgb(ink);
    const r = Math.max(0, Math.floor((thickness - 1) / 2));
    for (let dy = -r; dy <= r; dy += 1) {
      const yy = py + dy;
      if (yy < 0 || yy >= cadH) continue;
      for (let dx = -r; dx <= r; dx += 1) {
        const xx = px + dx;
        if (xx < 0 || xx >= cadW) continue;
        const o = (yy * cadW + xx) * 4;
        cadPixels[o] = rInk;
        cadPixels[o + 1] = gInk;
        cadPixels[o + 2] = bInk;
      }
    }
  }

  function cadInkRgb(ink) {
    if (Array.isArray(ink)) return colorMode === "mono" ? [0, 0, 0] : ink;
    return [ink, ink, ink];
  }

  function cadLine(x0, y0, x1, y1, thickness = 1, ink = 0) {
    let ax = Math.round(x0);
    let ay = Math.round(y0);
    const bx = Math.round(x1);
    const by = Math.round(y1);
    const dx = Math.abs(bx - ax);
    const sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay);
    const sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      cadDot(ax, ay, thickness, ink);
      if (ax === bx && ay === by) break;
      const e2 = err * 2;
      if (e2 >= dy) {
        err += dy;
        ax += sx;
      }
      if (e2 <= dx) {
        err += dx;
        ay += sy;
      }
    }
  }

  function cadDashLine(x0, y0, x1, y1, dash = 9, gap = 7, thickness = 1, ink = 0) {
    let ax = Math.round(x0);
    let ay = Math.round(y0);
    const bx = Math.round(x1);
    const by = Math.round(y1);
    const dx = Math.abs(bx - ax);
    const sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay);
    const sy = ay < by ? 1 : -1;
    let err = dx + dy;
    let step = 0;
    for (;;) {
      if (step % (dash + gap) < dash) cadDot(ax, ay, thickness, ink);
      if (ax === bx && ay === by) break;
      const e2 = err * 2;
      if (e2 >= dy) {
        err += dy;
        ax += sx;
      }
      if (e2 <= dx) {
        err += dx;
        ay += sy;
      }
      step += 1;
    }
  }

  function cadPolyline(points, thickness = 1, dashed = false, ink = 0) {
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      if (dashed) cadDashLine(a.x, a.y, b.x, b.y, 10, 8, thickness, ink);
      else cadLine(a.x, a.y, b.x, b.y, thickness, ink);
    }
  }

  function cadQuadraticLine(x0, y0, cx, cy, x1, y1, thickness = 1, ink = 0) {
    let prev = { x: x0, y: y0 };
    const steps = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 8));
    for (let i = 1; i <= steps; i += 1) {
      const u = i / steps;
      const a = (1 - u) * (1 - u);
      const b = 2 * (1 - u) * u;
      const c = u * u;
      const next = {
        x: a * x0 + b * cx + c * x1,
        y: a * y0 + b * cy + c * y1,
      };
      cadLine(prev.x, prev.y, next.x, next.y, thickness, ink);
      prev = next;
    }
  }

  function cadQuadraticPoint(x0, y0, cx, cy, x1, y1, u) {
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const c = u * u;
    return {
      x: a * x0 + b * cx + c * x1,
      y: a * y0 + b * cy + c * y1,
    };
  }

  function cadPolygon(points, thickness = 1, dashed = false, ink = 0) {
    cadPolyline(points, thickness, dashed, ink);
    const a = points[points.length - 1];
    const b = points[0];
    if (dashed) cadDashLine(a.x, a.y, b.x, b.y, 10, 8, thickness, ink);
    else cadLine(a.x, a.y, b.x, b.y, thickness, ink);
  }

  function cadFillPolygon(points, ink = 0) {
    if (points.length < 3) return;
    const ys = points.map((p) => Math.round(p.y));
    const minY = clamp(Math.min(...ys), 0, cadH - 1);
    const maxY = clamp(Math.max(...ys), 0, cadH - 1);
    for (let y = minY; y <= maxY; y += 1) {
      const nodes = [];
      for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
        const pi = points[i];
        const pj = points[j];
        if ((pi.y < y && pj.y >= y) || (pj.y < y && pi.y >= y)) {
          nodes.push(pi.x + ((y - pi.y) / (pj.y - pi.y)) * (pj.x - pi.x));
        }
      }
      nodes.sort((a, b) => a - b);
      for (let i = 0; i < nodes.length; i += 2) {
        if (nodes[i + 1] === undefined) break;
        cadLine(nodes[i], y, nodes[i + 1], y, 1, ink);
      }
    }
  }

  function cadEllipse(cx, cy, rx, ry, fill = false, thickness = 1, ink = 0) {
    const steps = Math.max(18, Math.round((rx + ry) * 0.85));
    const pts = [];
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
    }
    if (fill) cadFillPolygon(pts, ink);
    cadPolygon(pts, thickness, false, ink);
  }

  function cadDrawPaperGrid(t) {
    const spacing = 58 * viewScale;
    for (let x = -H; x < W + H; x += spacing) {
      cadDashLine(x, 0, x + H, H, 4, 15, 1);
    }
    for (let x = 0; x < W + H; x += spacing) {
      cadDashLine(x, 0, x - H, H, 4, 15, 1);
    }
    cadDashLine(W - 146 * viewScale, 28 * viewScale, W - 146 * viewScale, H - 34 * viewScale, 16, 12, 1);
    cadEllipse(W - 146 * viewScale, 42 * viewScale, 12 * viewScale, 18 * viewScale, true, 1);
    cadEllipse(W - 146 * viewScale, H - 48 * viewScale, 12 * viewScale, 18 * viewScale, true, 1);
  }

  function cadDrawTerrainGrid() {
    for (let z = -WORLD_LIMIT; z <= WORLD_LIMIT; z += 140) {
      const pts = [];
      for (let x = -WORLD_LIMIT; x <= WORLD_LIMIT; x += 74) {
        pts.push(project(x, z, terrainHeight(x, z) * 0.2));
      }
      cadPolyline(pts, 1, true);
    }
    for (let x = -WORLD_LIMIT; x <= WORLD_LIMIT; x += 140) {
      const pts = [];
      for (let z = -WORLD_LIMIT; z <= WORLD_LIMIT; z += 74) {
        pts.push(project(x, z, terrainHeight(x, z) * 0.2));
      }
      cadPolyline(pts, 1, true);
    }
  }

  function cadDrawLandscape(t) {
    const bounds = visibleWorldBounds(320);
    cadDrawMountainContours(bounds);
    cadDrawSlopeContours(bounds);
    cadDrawFieldBanks(bounds);
    cadDrawPond(t);
  }

  function cadDrawSeaStage(t) {
    const bounds = visibleWorldBounds(980);
    cadFillPolygon(cadSeaBandPoints(bounds, SEA_BEACH_WIDTH, 3800, 0), cadSeaHillInk());
    cadFillPolygon(cadSeaBandPoints(bounds, 0, SEA_BEACH_WIDTH, 0), cadSeaSandInk());
    cadFillPolygon(cadSeaBandPoints(bounds, -4300, 0, 0), cadSeaWaterInk());
    cadFillPolygon(cadSeaBandPoints(bounds, -4300, -980, 0), cadSeaDeepInk());
    cadDrawSeaHillContours(bounds);
    cadDrawBeachGrain(bounds, t);
    cadDrawSeaHillGrass(bounds, t);
    cadDrawSeaBeyondGround(t);
    cadDrawSeaWaves(bounds, t);
    cadDrawSeaCoastLine(bounds, t);
  }

  function cadSeaBandPoints(bounds, fromOffset, toOffset, t) {
    const span = seaVisibleVSpan(bounds, 1450);
    const near = [];
    const far = [];
    for (const v of seaFixedVSamples(span, 88)) {
      const coast = seaCoastU(v, t);
      near.push(projectSeaUv(coast + fromOffset, v));
      far.push(projectSeaUv(coast + toOffset, v));
    }
    return [...near, ...far.reverse()];
  }

  function cadDrawSeaCoastLine(bounds, t) {
    const pts = [];
    const span = seaVisibleVSpan(bounds, 1260);
    for (let i = 0; i <= 60; i += 1) {
      const v = lerp(span.minV, span.maxV, i / 60);
      const foam = seaNearshoreFoamOffset(v, t, 0);
      pts.push(projectSeaUv(seaCoastU(v, 0) + foam, v, 2));
    }
    cadWaveBrokenPolyline(pts, 2, cadSeaFoamInk(), 0, 0.08);
    const wet = pts.map((_, i) => {
      const v = lerp(span.minV, span.maxV, i / Math.max(1, pts.length - 1));
      return projectSeaUv(seaCoastU(v, 0) + 34 + Math.sin(v / 77) * 5, v, 1);
    });
    cadPolyline(wet, 1, true, cadSeaSandLineInk());
  }

  function cadDrawSeaWaves(bounds, t) {
    const span = seaVisibleVSpan(bounds, 1380);
    const waveTrains = [
      { spacing: 118, speed: 54, amp: 30, length: 250, phase: 0.2 },
      { spacing: 176, speed: 38, amp: 22, length: 390, phase: 1.8 },
      { spacing: 260, speed: 27, amp: 16, length: 560, phase: 3.1 },
    ];

    for (let train = 0; train < waveTrains.length; train += 1) {
      const cfg = waveTrains[train];
      for (let lane = -1; lane < 22; lane += 1) {
        const progress = (t * cfg.speed + lane * cfg.spacing) % (cfg.spacing * 22);
        const offset = -26 - progress;
        if (offset < -1800) continue;
        const pts = cadSeaWavePoints(span, offset, t, train, cfg);
        const near = clamp((offset + 640) / 640, 0, 1);
        const thickness = near > 0.62 && train === 0 ? 2 : 1;
        const breakAmount = train === 0 ? 0.16 : 0.28;
        cadWaveBrokenPolyline(pts, thickness, near > 0.18 ? cadSeaFoamInk() : cadSeaFlowInk(), train * 31 + lane, breakAmount);
      }
    }

    for (let lane = 0; lane < 34; lane += 1) {
      const offset = -160 - lane * 46;
      if (offset < -1680) break;
      const pts = [];
      for (let i = 0; i <= 24; i += 1) {
        const v = lerp(span.minV, span.maxV, i / 24);
        const chop = seaFbm1(v / 64 + lane * 0.37, t * 0.82, 201) * 34 - 17;
        const cross = Math.sin(v / 92 + lane * 1.7 + t * 0.65) * 12;
        pts.push(projectSeaUv(seaCoastU(v, 0) + offset + chop + cross, v, 1));
      }
      cadWaveBrokenPolyline(pts, 1, cadSeaFlowInk(), lane + 80, 0.42);
    }
  }

  function cadSeaWavePoints(span, offset, t, train, cfg) {
    const pts = [];
    const count = 54;
    for (let i = 0; i <= count; i += 1) {
      const q = i / count;
      const v = lerp(span.minV, span.maxV, q);
      const phase = v / cfg.length + t * (0.55 + train * 0.13) + cfg.phase;
      const crest = Math.pow(0.5 + Math.sin(phase) * 0.5, 2.8);
      const side = Math.sin(v / (cfg.length * 0.42) - t * 0.9 + train) * cfg.amp;
      const noize = (seaFbm1(v / 118 + train * 2.1, t * 0.2, 241) - 0.5) * cfg.amp * 1.5;
      const shoal = clamp((offset + 720) / 720, 0, 1);
      const u = seaCoastU(v, 0) + offset + side + noize + crest * cfg.amp * shoal;
      pts.push(projectSeaUv(u, v, 2 + shoal * 2));
    }
    return pts;
  }

  function seaNearshoreFoamOffset(v, t, lane) {
    const runup = Math.pow(0.5 + Math.sin(v / 130 - t * 1.8 + lane) * 0.5, 2.2) * 30;
    const jitter = (seaFbm1(v / 58, t * 0.42, 301) - 0.5) * 32;
    return -10 + runup + jitter;
  }

  function cadWaveBrokenPolyline(points, thickness, ink, salt, breakAmount) {
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      const n = seaNoize1(i * 0.71 + salt, 0, 351);
      if (n < breakAmount) continue;
      cadLine(a.x, a.y, b.x, b.y, thickness, ink);
    }
  }

  function cadDrawBeachGrain(bounds, t) {
    const span = seaVisibleVSpan(bounds, 760);
    for (let v = Math.floor(span.minV / 34) * 34; v <= span.maxV; v += 34) {
      for (let band = 0; band < 6; band += 1) {
        const seed = seaNoize1(v / 55 + band, 0, 71);
        if (seed < 0.28) continue;
        const offset = 20 + band * 34 + seed * 28;
        if (offset > SEA_BEACH_WIDTH - 12) continue;
        const p = projectSeaUv(seaCoastU(v, 0) + offset, v + (seed - 0.5) * 26, 1);
        if (!onScreen(p, 60)) continue;
        const len = (6 + seed * 22) * viewScale * (p.projScale || 1);
        const tilt = -0.58 + seed * 0.42;
        cadLine(p.x - len * 0.5, p.y, p.x + len * 0.5, p.y + tilt * len * 0.22, 1, cadSeaSandLineInk());
      }
    }
  }

  function cadDrawSeaHillContours(bounds) {
    const span = seaVisibleVSpan(bounds, 900);
    for (let band = 0; band < 10; band += 1) {
      const offset = SEA_HILL_START + band * 82;
      const pts = [];
      for (const v of seaFixedVSamples(span, 72, band * 17)) {
        const n = seaNoize1(v / 210 + band * 0.7, 0, 111);
        const y = 18 + band * 17 + n * 42 + Math.sin(v / 180 + band) * 16;
        pts.push(projectSeaUv(seaCoastU(v, 0) + offset + (n - 0.5) * 70, v, y));
      }
      cadPolyline(pts, band < 2 ? 2 : 1, false, cadSeaHillLineInk());
    }
  }

  function cadDrawSeaHillGrass(bounds, t) {
    const span = seaVisibleVSpan(bounds, 920);
    for (let v = Math.floor(span.minV / 24) * 24; v <= span.maxV; v += 24) {
      for (let row = 0; row < 15; row += 1) {
        const seed = seaNoize1(v / 83 + row * 0.7, 0, 131);
        if (seed < 0.2) continue;
        const offset = SEA_HILL_START + row * 43 + seed * 116;
        const p = projectSeaUv(seaCoastU(v, 0) + offset, v + (seed - 0.5) * 40, seaHillHeight(offset, v) * 0.32);
        if (!onScreen(p, 80)) continue;
        const size = (9 + seed * 28) * viewScale * (p.projScale || 1);
        const wave = Math.sin(t * 1.4 + v * 0.021 + row * 0.73) * size * 0.12;
        cadDrawGrassTuft(p.x, p.y, size, wave, seed, seed + row, cadSeaHillGrassInk(p, seed + row));
        if (seed > 0.58) cadDrawFlower(p.x + wave * 0.6, p.y - size * (0.65 + seed * 0.28), seed + row * 0.37, 0.7, size);
      }
    }
  }

  function cadDrawSeaBeyondGround(t) {
    cadDrawSeaPlaza(t);
    cadDrawSeaPond(t);
  }

  function cadDrawSeaPlaza(t) {
    const pts = cadSeaEllipseUvPoints(SEA_PLAZA.offset, SEA_PLAZA.v, SEA_PLAZA.rx, SEA_PLAZA.rz, seaHillHeight(SEA_PLAZA.offset, SEA_PLAZA.v) * 0.2, 48);
    if (!pts.some((p) => onScreen(p, 140))) return;
    cadFillPolygon(pts, cadSeaPlazaInk());
    cadPolygon(pts, 1, false, cadSeaSandLineInk());
    for (let ring = 1; ring < 4; ring += 1) {
      const q = 1 - ring * 0.18;
      const inner = cadSeaEllipseUvPoints(SEA_PLAZA.offset, SEA_PLAZA.v, SEA_PLAZA.rx * q, SEA_PLAZA.rz * q, seaHillHeight(SEA_PLAZA.offset, SEA_PLAZA.v) * 0.2 + 1, 38);
      cadPolyline(inner, 1, ring > 1, cadSeaSandLineInk());
    }
  }

  function cadDrawSeaPond(t) {
    const baseY = seaHillHeight(SEA_POND.offset, SEA_POND.v) * 0.2 + 1;
    const pts = cadSeaEllipseUvPoints(SEA_POND.offset, SEA_POND.v, SEA_POND.rx, SEA_POND.rz, baseY, 54);
    if (!pts.some((p) => onScreen(p, 160))) return;
    cadFillPolygon(pts, cadSeaPondInk());
    cadPolygon(pts, 1, false, cadSeaPondFlowInk());
    for (let lane = -2; lane <= 2; lane += 1) {
      const wave = [];
      const rz = SEA_POND.rz * (0.18 + Math.abs(lane) * 0.12);
      for (let i = -16; i <= 16; i += 1) {
        const q = i / 16;
        const edge = Math.sqrt(Math.max(0, 1 - q * q));
        const u = SEA_POND.offset + q * SEA_POND.rx * 0.82;
        const v = SEA_POND.v + lane * 42 + Math.sin(q * 4.2 + t * 0.45 + lane) * 7 + edge * rz * 0.12;
        wave.push(projectSeaUv(u, v, baseY + 1));
      }
      cadWaveBrokenPolyline(wave, 1, cadSeaPondFlowInk(), lane + 240, 0.22);
    }
  }

  function cadAddSeaShells(drawables) {
    const bounds = visibleWorldBounds(360);
    const span = seaVisibleVSpan(bounds, 700);
    const hillSideStart = SEA_BEACH_WIDTH * 0.66;
    for (let v = Math.floor(span.minV / 96) * 96; v <= span.maxV; v += 96) {
      for (let lane = 0; lane < 3; lane += 1) {
        const seed = seaNoize1(v / 74 + lane * 2.3, 0, 151);
        if (seed < 0.76) continue;
        const shellV = v + (seed - 0.5) * 54;
        const offset = SEA_BEACH_WIDTH - 38 - lane * 78 - seaNoize1(v / 91 + lane, 0, 152) * 42;
        if (offset < hillSideStart || offset > SEA_BEACH_WIDTH - 22) continue;
        const p = seaPoint(offset, shellV);
        const screen = project(p.x, p.z, 2);
        if (!onScreen(screen, 70)) continue;
        drawables.push({
          sort: p.x + p.z + 7,
          draw: () => cadDrawTinyShell(p.x, p.z, seed + lane * 0.13),
        });
      }
    }
  }

  function cadAddSeaHillStones(drawables) {
    const bounds = visibleWorldBounds(520);
    const span = seaVisibleVSpan(bounds, 760);
    for (let v = Math.floor(span.minV / 178) * 178; v <= span.maxV; v += 178) {
      for (let row = 0; row < 5; row += 1) {
        const seed = seaNoize1(v / 137 + row * 2.17, 0, 181);
        if (seed < 0.72) continue;
        const stoneV = v + (seed - 0.5) * 96;
        const offset = SEA_HILL_START + 76 + row * 162 + seaNoize1(v / 103 + row, 0, 182) * 148;
        const u = seaCoastU(stoneV, 0) + offset;
        const world = seaWorldFromUv(u, stoneV);
        const screen = projectSeaUv(u, stoneV, seaHillHeight(offset, stoneV) * 0.28 + 3);
        if (!onScreen(screen, 96)) continue;
        drawables.push({
          sort: world.x + world.z + 11,
          draw: () => cadDrawSeaHillStone(u, stoneV, offset, seed + row * 0.19),
        });
      }
    }
  }

  function cadAddSeaBeyondFeatures(drawables, t) {
    cadAddSeaForestTrees(drawables, t);
    cadAddSeaWhiteBuilding(drawables, t);
  }

  function cadAddSeaForestTrees(drawables, t) {
    const playerInland = seaDistance(player.x, player.z);
    if (playerInland < SEA_FOREST_START - 1150) return;
    const approach = clamp((playerInland - (SEA_FOREST_START - 1150)) / 1250, 0, 1);
    const bounds = visibleWorldBounds(720);
    const span = seaVisibleVSpan(bounds, 900);
    for (let v = Math.floor(span.minV / 126) * 126; v <= span.maxV; v += 126) {
      for (let row = 0; row < 12; row += 1) {
        const seed = seaNoize1(v / 94 + row * 1.91, 0, 211);
        const treeV = v + (seed - 0.5) * 92;
        const offset = SEA_FOREST_START + row * 148 + seaNoize1(v / 147 + row, 0, 212) * 190;
        const depth = clamp((offset - SEA_FOREST_START) / Math.max(1, SEA_FOREST_LINK_START - SEA_FOREST_START), 0, 1);
        const density = clamp(approach * 0.55 + depth * 0.72, 0, 1);
        if (seed < lerp(0.92, 0.3, density)) continue;
        if (seaClearingAmount(offset, treeV) > 0.28 || insideSeaPondUv(offset, treeV, 110)) continue;
        const house = seaWhiteBuildingCenter();
        const world = seaPoint(offset, treeV);
        if (distance(world.x, world.z, house.x, house.z) < 300) continue;
        const emerge = clamp(0.48 + density * 0.72, 0.48, 1.15);
        const tree = {
          x: world.x,
          z: world.z,
          height: (260 + seed * 280 + row * 5) * emerge,
          crown: (68 + seaNoize1(seed * 13 + row, 0, 213) * 86) * emerge,
          lean: (seaNoize1(seed * 17, 0, 214) - 0.5) * 0.32,
          phase: seed * Math.PI * 2,
          kind: seaNoize1(seed * 23, 0, 215) > 0.58 ? "cedar" : "broadleaf",
          widthScale: 1.22 + seaNoize1(seed * 29 + row, 0, 216) * 1.45,
        };
        const top = project(tree.x, tree.z, tree.height);
        const base = project(tree.x, tree.z);
        if (!onScreen(top, 420) && !onScreen(base, 260)) continue;
        drawables.push({ sort: tree.x + tree.z + 25, draw: () => cadDrawTree(tree, t) });
      }
    }
  }

  function cadAddSeaWhiteBuilding(drawables, t) {
    const c = seaWhiteBuildingCenter();
    const base = project(c.x, c.z);
    const top = project(c.x, c.z, SEA_WHITE_HOUSE.h + 46);
    if (!onScreen(base, 260) && !onScreen(top, 260)) return;
    drawables.push({
      sort: c.x + c.z + SEA_WHITE_HOUSE.d * 0.5,
      draw: () => cadDrawSeaWhiteBuilding(t),
    });
  }

  function cadDrawTinyShell(x, z, seed) {
    const p = project(x, z, 1.5);
    const s = viewScale * (p.projScale || 1) * (0.42 + seed * 0.28);
    const rx = Math.max(1, 4.2 * s);
    const ry = Math.max(1, 2.5 * s);
    cadEllipse(p.x, p.y, rx, ry, true, 1, cadSeaShellInk(seed));
    if (rx > 1.6) {
      cadLine(p.x - rx * 0.42, p.y, p.x + rx * 0.42, p.y - ry * 0.25, 1, cadSeaSandLineInk());
    }
  }

  function cadDrawShell(x, z, seed) {
    cadDrawTinyShell(x, z, seed);
  }

  function cadDrawSeaHillStone(u, v, offset, seed) {
    const p = projectSeaUv(u, v, seaHillHeight(offset, v) * 0.28 + 3);
    const depthScale = perspectiveStoneScale(p);
    const rx = (18 + seed * 34) * viewScale * depthScale;
    const ry = rx * (0.42 + seaNoize1(seed * 21, 0, 183) * 0.18);
    const pts = [];
    const steps = 10;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const wobble = 0.74 + seaNoize1(seed * 19 + i * 0.73, 0, 184) * 0.38;
      pts.push({
        x: p.x + Math.cos(a) * rx * wobble,
        y: p.y + Math.sin(a) * ry * wobble - Math.max(0, Math.sin(a)) * ry * 0.22,
      });
    }
    cadFillPolygon(pts, cadStoneFillInk());
    cadPolygon(pts, 1, false, cadStoneLineInk());
    if (rx > 8) {
      const a = pts[Math.floor(seaNoize1(seed * 31, 0, 185) * pts.length)];
      const b = pts[Math.floor(seaNoize1(seed * 37, 0, 186) * pts.length)];
      cadLine(a.x, a.y, b.x, b.y, 1, cadStoneLineInk());
    }
  }

  function cadDrawSeaWhiteBuilding(t) {
    const c = seaWhiteBuildingCenter();
    const lineInk = cadSeaWhiteLineInk();
    const w = SEA_WHITE_HOUSE.w;
    const d = SEA_WHITE_HOUSE.d;
    const h = SEA_WHITE_HOUSE.h;
    cadIsoBox(c.x, c.z, w, d, h, cadSeaWhiteWallInk(), cadSeaWhiteSideInk(), null, lineInk);
    cadDrawRoof(c.x, c.z, w + 30, d + 24, h + 4, 30, cadSeaWhiteRoofInk(), lineInk);
    cadDrawRoofFascia(c.x, c.z, w + 30, d + 24, h + 4, 10, cadSeaWhiteRoofInk(), lineInk);

    const frontZ = c.z + d / 2 + 1;
    cadFaceRect(c.x - 32, c.x + 30, frontZ, 0, 102, cadSeaWhiteDoorInk(), lineInk);
    const step = w / 5.2;
    for (let i = -2; i <= 2; i += 1) {
      if (i === 0) continue;
      const wx = c.x + i * step * 0.78;
      cadFaceRect(wx - 20, wx + 20, frontZ, 118, 178, cadSeaWhiteGlassInk(), lineInk);
    }
    const sideX = c.x + w / 2 + 1;
    for (let i = 0; i < 3; i += 1) {
      const wz = c.z - d * 0.28 + i * d * 0.28;
      cadSideFaceRect(sideX, wz - 17, wz + 17, 94, 164, cadSeaWhiteGlassInk(), lineInk);
    }

    const door = seaWhiteBuildingDoor();
    const mat = [
      project(door.x - 46, door.z + 4, 1),
      project(door.x + 46, door.z + 4, 1),
      project(door.x + 58, door.z + 78, 1),
      project(door.x - 58, door.z + 78, 1),
    ];
    cadFillPolygon(mat, cadSeaPlazaInk());
    cadPolygon(mat, 1, false, cadSeaSandLineInk());
    const glint = project(c.x - 76, frontZ + 2, 192 + Math.sin(t * 0.9) * 3);
    cadLine(glint.x - 18 * viewScale, glint.y, glint.x + 18 * viewScale, glint.y - 8 * viewScale, 1, lineInk);
  }

  function cadAddSeaSilhouettes(drawables, t) {
    const figures = [
      { offset: 210, v: -420, scale: 1, facing: 1 },
      { offset: 430, v: 360, scale: 0.96, facing: -1 },
    ];
    for (const f of figures) {
      const p = seaPoint(f.offset, f.v + Math.sin(t * 0.16 + f.offset) * 32);
      const screen = project(p.x, p.z, 0);
      if (!onScreen(screen, 160)) continue;
      drawables.push({
        sort: p.x + p.z + 30,
        draw: () => cadDrawFigure(screen, t * 0.45 + f.v, CAD_PERSON_SCALE * f.scale, false, "walker", f.facing, ACTIVE_FIGURE_VARIANT),
      });
    }
  }

  function cadDrawShellAtScreen(x, y, seed) {
    const s = viewScale * (0.75 + seed * 0.7);
    cadEllipse(x, y, 4.8 * s, 3.2 * s, true, 1, cadSeaShellInk(seed));
    cadEllipse(x, y, 4.8 * s, 3.2 * s, false, 1, cadSeaSandLineInk());
  }

  function cadSeaWaterInk() {
    return colorMode === "mono" ? 255 : SEA_WATER_INK;
  }

  function cadSeaDeepInk() {
    return colorMode === "mono" ? 255 : SEA_DEEP_INK;
  }

  function cadSeaFoamInk() {
    return colorMode === "mono" ? 0 : SEA_FOAM_INK;
  }

  function cadSeaFlowInk() {
    return colorMode === "mono" ? 0 : WATER_FLOW_INK;
  }

  function cadSeaSandInk() {
    return colorMode === "mono" ? 255 : SEA_SAND_INK;
  }

  function cadSeaSandLineInk() {
    return colorMode === "mono" ? 0 : SEA_SAND_LINE_INK;
  }

  function cadSeaHillInk() {
    return colorMode === "mono" ? 255 : SEA_HILL_INK;
  }

  function cadSeaHillLineInk() {
    return colorMode === "mono" ? 0 : SEA_HILL_LINE_INK;
  }

  function cadSeaHillGrassInk(p, seed) {
    return colorMode === "mono" ? 0 : cadAtmosphericInk(SEA_HILL_LINE_INK, p, seed, 0.72);
  }

  function cadSeaPlazaInk() {
    return colorMode === "mono" ? 255 : SEA_PLAZA_INK;
  }

  function cadSeaPondInk() {
    return colorMode === "mono" ? 255 : SEA_POND_INK;
  }

  function cadSeaPondFlowInk() {
    return colorMode === "mono" ? 0 : SEA_POND_FLOW_INK;
  }

  function cadSeaWhiteWallInk() {
    return colorMode === "mono" ? 255 : SEA_WHITE_WALL_INK;
  }

  function cadSeaWhiteSideInk() {
    return colorMode === "mono" ? 255 : SEA_WHITE_SIDE_INK;
  }

  function cadSeaWhiteRoofInk() {
    return colorMode === "mono" ? 255 : SEA_WHITE_ROOF_INK;
  }

  function cadSeaWhiteGlassInk() {
    return colorMode === "mono" ? 255 : SEA_WHITE_GLASS_INK;
  }

  function cadSeaWhiteDoorInk() {
    return colorMode === "mono" ? 0 : [196, 199, 184];
  }

  function cadSeaWhiteLineInk() {
    return colorMode === "mono" ? 0 : [64, 75, 68];
  }

  function cadTropicalJuiceInk() {
    return colorMode === "mono" ? 255 : TROPICAL_JUICE_INK;
  }

  function cadTropicalJuiceLightInk() {
    return colorMode === "mono" ? 255 : TROPICAL_JUICE_LIGHT_INK;
  }

  function cadTropicalStrawInk() {
    return colorMode === "mono" ? 0 : TROPICAL_STRAW_INK;
  }

  function cadSeaShellInk(seed) {
    if (colorMode === "mono") return 255;
    const warm = seaNoize1(seed * 11, 0, 171);
    return warm > 0.55 ? [236, 218, 176] : [210, 198, 184];
  }

  function cadDrawPainterlyUnderstory(t) {
    if (colorMode === "mono") return;
    const bounds = visibleWorldBounds(180);
    const step = projectionMode === "perspective" ? 36 : 42;
    const startGX = Math.floor(bounds.minX / step);
    const endGX = Math.ceil(bounds.maxX / step);
    const startGZ = Math.floor(bounds.minZ / step);
    const endGZ = Math.ceil(bounds.maxZ / step);

    for (let gz = startGZ; gz <= endGZ; gz += 1) {
      for (let gx = startGX; gx <= endGX; gx += 1) {
        const seed = hash2(gx, gz, 701);
        if (seed < 0.12) continue;
        const wx = gx * step + (hash2(gx, gz, 702) - 0.5) * step * 1.1;
        const wz = gz * step + (hash2(gx, gz, 703) - 0.5) * step * 1.1;
        if (isRiver(wx, wz, -10) || distance(wx, wz, INN.x, INN.z) < 82) continue;
        const p = project(wx, wz, terrainHeight(wx, wz) * 0.18);
        if (!onScreen(p, 80)) continue;
        const ps = p.projScale || 1;
        const foreground = clamp((p.y - H * 0.48) / Math.max(1, H * 0.48), 0, 1);
        const field = forestDensity(wx, wz);
        const scale = viewScale * ps * clamp(0.78 + foreground * 1.85, 0.65, 2.55);
        const strokes = 1 + Math.floor((field + seed) * 1.9);
        for (let i = 0; i < strokes; i += 1) {
          const n = hash2(gx + i * 19, gz - i * 23, 704);
          const x = p.x + (hash2(gx, gz, 705 + i) - 0.5) * 25 * scale;
          const y = p.y + (hash2(gx, gz, 709 + i) - 0.5) * 14 * scale;
          const len = (7 + n * 25) * scale;
          const slant = -Math.PI / 2 + (hash2(gx, gz, 713 + i) - 0.5) * 0.95;
          const sway = Math.sin(t * 0.8 + wx * 0.018 + wz * 0.011 + i) * 3.2 * scale;
          const x2 = x + Math.cos(slant) * len * 0.42 + sway;
          const y2 = y + Math.sin(slant) * len;
          const ink = cadMeadowStrokeInk(p, seed + i * 0.37, field);
          cadLine(x, y, x2, y2, n > 0.8 && foreground > 0.34 ? 2 : 1, ink);
          if (n > 0.9) cadDot(x2, y2, Math.max(1, Math.round(scale * 1.3)), cadFlowerInk(seed + i * 0.21));
        }
      }
    }
  }

  function cadMeadowStrokeInk(p, seed, density) {
    const palette = [
      [62, 117, 35],
      [90, 139, 38],
      [132, 144, 50],
      [172, 151, 49],
      [67, 104, 41],
      [52, 84, 37],
      [190, 170, 74],
    ];
    const choice = hash2(seed * 911, density * 701, 715);
    const base = palette[Math.min(palette.length - 1, Math.floor(choice * palette.length))];
    return cadAtmosphericInk(base, p, seed, 0.74);
  }

  function cadLandscapeInk(seed = 0) {
    if (colorMode === "mono") return 0;
    const base = hash2(seed, seed * 0.37, 718) > 0.5 ? [88, 101, 48] : [122, 112, 48];
    return cadAtmosphericInk(base, { x: W * 0.5, y: H * 0.34, projScale: 0.78 }, seed, 0.82);
  }

  function cadPathInk(seed = 0) {
    if (colorMode === "mono") return 0;
    const base = hash2(seed, seed * 0.41, 719) > 0.48 ? [157, 139, 67] : [102, 111, 52];
    return cadAtmosphericInk(base, { x: W * 0.5, y: H * 0.58, projScale: 1 }, seed, 0.68);
  }

  function cadAtmosphericInk(baseInk, p, seed = 0, strength = 1) {
    if (colorMode === "mono") return 0;
    if (projectionMode !== "perspective") {
      const wobble = (hash2(seed * 1.7, seed * 0.31, 716) - 0.5) * 18 * strength;
      return baseInk.map((v, i) => Math.round(clamp(v + (i === 1 ? wobble : wobble * 0.45), 0, 255)));
    }
    const far = clamp((H * 0.55 - p.y) / Math.max(1, H * 0.44), 0, 1);
    const foreground = clamp((p.y - H * 0.54) / Math.max(1, H * 0.42), 0, 1);
    const haze = [211, 207, 166];
    const blueAir = [121, 146, 181];
    const wobble = (hash2(seed * 1.7, seed * 0.31, 717) - 0.5) * 22 * strength;
    return baseInk.map((v, i) => {
      const lively = v + (i === 1 ? wobble : wobble * 0.42);
      const airy = lerp(lively, haze[i], far * 0.28 * strength);
      const cool = lerp(airy, blueAir[i], far * far * 0.14 * strength);
      const near = lerp(cool, i === 1 ? Math.min(255, cool + 16) : cool * 0.9, foreground * 0.16);
      return Math.round(clamp(near, 0, 255));
    });
  }

  function cadDrawMountainContours(bounds) {
    const cell = 760;
    const startX = Math.floor(bounds.minX / cell) * cell;
    const startZ = Math.floor(bounds.minZ / cell) * cell;
    for (let z = startZ; z <= bounds.maxZ; z += cell) {
      for (let x = startX; x <= bounds.maxX; x += cell) {
        const gx = Math.floor(x / cell);
        const gz = Math.floor(z / cell);
        const seed = hash2(gx, gz, 207);
        if (seed < 0.52) continue;
        const cx = x + (hash2(gx, gz, 208) - 0.5) * 280;
        const cz = z + (hash2(gx, gz, 209) - 0.5) * 260;
        if (distance(cx, cz, INN.x, INN.z) < 260 || distance(cx, cz, LAOCOON.x, LAOCOON.z) < 190) continue;
        for (let band = 0; band < 5; band += 1) {
          const pts = [];
          const width = 240 + band * 58 + hash2(gx, gz, 211 + band) * 80;
          for (let i = -8; i <= 8; i += 1) {
            const u = i / 8;
            const ridge = Math.max(0, 1 - Math.abs(u));
            const xx = cx + u * width + Math.sin(i * 0.7 + seed * 8) * 22;
            const zz = cz + band * 46 + Math.sin(u * 3 + seed * 5) * 30;
            const yy = 22 + ridge * (105 + seed * 45) - band * 13;
            pts.push(project(xx, zz, yy));
          }
          cadPolyline(pts, band === 0 ? 2 : 1, band > 1, cadLandscapeInk(seed + band));
        }
      }
    }
  }

  function cadDrawSlopeContours(bounds) {
    const stepZ = 118;
    const stepX = 74;
    const startZ = Math.floor(bounds.minZ / stepZ) * stepZ;
    for (let z = startZ; z <= bounds.maxZ; z += stepZ) {
      const pts = [];
      for (let x = bounds.minX; x <= bounds.maxX; x += stepX) {
        const density = forestDensity(x, z);
        if (density > 0.82 && hash2(Math.floor(x / stepX), Math.floor(z / stepZ), 218) > 0.62) continue;
        const yy = terrainHeight(x, z) * 0.42 + Math.max(0, density - 0.36) * 16;
        pts.push(project(x, z + Math.sin(x / 180 + z / 240) * 14, yy));
      }
      if (pts.length > 2) cadPolyline(pts, 1, true, cadLandscapeInk(z));
    }
  }

  function cadDrawFieldBanks(bounds) {
    const fields = [
      { x: POND.x - 225, z: POND.z + 8, w: 260, d: 112, skew: 36 },
      { x: POND.x + 188, z: POND.z + 116, w: 300, d: 98, skew: -28 },
      { x: riverX(BRIDGE_Z) + 270, z: BRIDGE_Z + 250, w: 360, d: 124, skew: -42 },
    ];
    for (const field of fields) {
      if (field.x + field.w < bounds.minX || field.x - field.w > bounds.maxX) continue;
      if (field.z + field.d < bounds.minZ || field.z - field.d > bounds.maxZ) continue;
      for (let row = 0; row < 5; row += 1) {
        const u = row / 4;
        const z = field.z - field.d * 0.5 + u * field.d;
        const left = { x: field.x - field.w * 0.5 + field.skew * u, z };
        const right = { x: field.x + field.w * 0.5 + field.skew * u, z: z + Math.sin(u * Math.PI) * 10 };
        const pts = [];
        for (let i = 0; i <= 8; i += 1) {
          const q = i / 8;
          pts.push(project(lerp(left.x, right.x, q), lerp(left.z, right.z, q), 4));
        }
        cadPolyline(pts, row === 0 || row === 4 ? 2 : 1, row > 0 && row < 4, cadPathInk(row));
      }
      for (let col = 0; col <= 4; col += 1) {
        const q = col / 4;
        const pts = [];
        for (let row = 0; row <= 5; row += 1) {
          const u = row / 5;
          const z = field.z - field.d * 0.5 + u * field.d;
          const x = field.x - field.w * 0.5 + field.w * q + field.skew * u;
          pts.push(project(x, z, 3));
        }
        cadPolyline(pts, col === 0 || col === 4 ? 2 : 1, true, cadPathInk(col + 9));
      }
    }
  }

  function cadDrawPond(t) {
    const c = project(POND.x, POND.z);
    if (!onScreen(c, 260)) return;
    cadGroundEllipse(POND.x, POND.z, POND.rx, POND.rz, 0, 2, false, cadWaterFlowInk());
    cadGroundEllipse(POND.x + 8, POND.z - 4, POND.rx * 0.78, POND.rz * 0.62, 1, 1, true, cadWaterFlowInk());
    for (let i = -3; i <= 3; i += 1) {
      const pts = [];
      for (let k = -6; k <= 6; k += 1) {
        const u = k / 6;
        const x = POND.x + u * POND.rx * 0.72;
        const z = POND.z + i * 17 + Math.sin(t * 1.4 + u * 3 + i) * 6;
        if (Math.pow((x - POND.x) / POND.rx, 2) + Math.pow((z - POND.z) / POND.rz, 2) < 0.92) {
          pts.push(project(x, z, 2));
        }
      }
      if (pts.length > 2) cadPolyline(pts, 1, true, cadWaterFlowInk());
    }
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      const x = POND.x + Math.cos(a) * POND.rx * (0.9 + hash2(i, 3, 301) * 0.18);
      const z = POND.z + Math.sin(a) * POND.rz * (0.9 + hash2(i, 4, 302) * 0.18);
      const p = project(x, z, 2);
      if (!onScreen(p, 40)) continue;
      const h = (15 + hash2(i, 7, 303) * 28) * viewScale;
      const reedInk = cadGrassInk(p, i + 300);
      cadLine(p.x, p.y, p.x + Math.sin(i) * 7 * viewScale, p.y - h, 1, reedInk);
      if (i % 3 === 0) cadEllipse(p.x + Math.sin(i) * 7 * viewScale, p.y - h, 2 * viewScale, 6 * viewScale, false, 1, reedInk);
    }
  }

  function cadGroundEllipse(cx, cz, rx, rz, y = 0, thickness = 1, dashed = false, ink = 0) {
    const pts = [];
    const steps = 44;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      pts.push(project(cx + Math.cos(a) * rx, cz + Math.sin(a) * rz, y));
    }
    cadPolyline(pts, thickness, dashed, ink);
  }

  function cadDrawRiver(t) {
    const bounds = visibleWorldBounds(260);
    const minZ = Math.floor((bounds.minZ - 160) / 32) * 32;
    const maxZ = Math.ceil((bounds.maxZ + 160) / 32) * 32;
    const left = [];
    const right = [];
    const flowLines = [[], [], [], []];
    for (let z = minZ; z <= maxZ; z += 32) {
      const hw = riverVisualWidth(z) * 0.5;
      left.push(project(riverX(z) - hw, z));
      right.push(project(riverX(z) + hw, z));
      flowLines[0].push(project(riverX(z) - hw * 0.32 + Math.sin(z / 73 + t * 1.4) * 7, z));
      flowLines[1].push(project(riverX(z) - hw * 0.08 + Math.sin(z / 61 - t * 1.7) * 11, z));
      flowLines[2].push(project(riverX(z) + hw * 0.18 + Math.sin(z / 87 + t * 1.2) * 8, z));
      flowLines[3].push(project(riverX(z) + hw * 0.34 + Math.sin(z / 69 - t * 1.5) * 6, z));
    }
    cadFillPolygon([...left, ...right.slice().reverse()], cadWaterInk());
    for (const line of flowLines) cadPolyline(line, 1, true, cadWaterFlowInk());
    for (let z = minZ + 24; z <= maxZ - 24; z += 44) {
      const hw = riverVisualWidth(z) * 0.42;
      const phase = t * 2.5 + z * 0.018;
      const a = project(riverX(z) - hw + Math.sin(phase) * 7, z);
      const b = project(riverX(z) + hw + Math.sin(phase + 1.4) * 7, z + Math.cos(phase) * 5);
      cadDashLine(a.x, a.y, b.x, b.y, 12, 13, 1, cadWaterFlowInk());
    }
    cadDrawRiverWaves(t, minZ, maxZ);
  }

  function cadDrawRiverWaves(t, minZ, maxZ) {
    for (let z = minZ + 18; z <= maxZ; z += 34) {
      const hw = riverVisualWidth(z) * 0.34;
      const lanes = [-0.55, -0.2, 0.18, 0.52];
      for (let i = 0; i < lanes.length; i += 1) {
        if (hash2(Math.floor(z / 34), i, 44) < 0.18) continue;
        const pts = [];
        const drift = (t * 62 + z * 0.7 + i * 19) % 68;
        for (let k = 0; k < 6; k += 1) {
          const zz = z + k * 11 - drift;
          const localHw = riverVisualWidth(zz) * 0.34;
          const center = riverX(zz);
          const wave = Math.sin(t * 3.6 + zz / 23 + k * 0.75 + i) * 12;
          pts.push(project(center + lanes[i] * localHw + wave, zz));
        }
        cadPolyline(pts, 1, false, cadWaterFlowInk());
      }
    }
  }

  function riverVisualWidth(z) {
    const width = riverWidth(z);
    if (projectionMode !== "perspective") return width;
    const p = project(riverX(z), z);
    const foreground = clamp((p.y - H * 0.52) / Math.max(1, H * 0.45), 0, 1);
    const distance = clamp((H * 0.52 - p.y) / Math.max(1, H * 0.42), 0, 1);
    const projectionPush = Math.max(0, (p.projScale || 1) - 1) * 0.22;
    return width * clamp(1 + foreground * foreground * 0.58 + projectionPush - distance * 0.22, 0.66, 1.7);
  }

  function cadWaterInk() {
    return colorMode === "mono" ? 255 : WATER_INK;
  }

  function cadWaterFlowInk() {
    return colorMode === "mono" ? 0 : WATER_FLOW_INK;
  }

  function cadDrawPaths() {
    const paths = [
      [
        { x: -420, z: 122 },
        { x: -236, z: 120 },
        { x: riverX(BRIDGE_Z) - 118, z: BRIDGE_Z + 12 },
        { x: riverX(BRIDGE_Z) + 118, z: BRIDGE_Z - 8 },
        { x: 232, z: -72 },
        { x: INN.x - 22, z: INN.z + 118 },
      ],
      [
        { x: riverX(BRIDGE_Z) + 70, z: BRIDGE_Z - 28 },
        { x: 74, z: 142 },
        { x: LAOCOON.x, z: LAOCOON.z + 80 },
      ],
    ];
    for (const path of paths) cadPolyline(path.map((p) => project(p.x, p.z)), 2, true);
  }

  function cadDrawGrass(t) {
    const bounds = visibleWorldBounds(110);
    const minX = bounds.minX;
    const maxX = bounds.maxX;
    const minZ = bounds.minZ;
    const maxZ = bounds.maxZ;
    const step = Math.max(9, 25 / Math.sqrt(GRASS_DENSITY_SCALE / 100));
    const startGX = Math.floor(minX / step);
    const endGX = Math.ceil(maxX / step);
    const startGZ = Math.floor(minZ / step);
    const endGZ = Math.ceil(maxZ / step);

    for (let gz = startGZ; gz <= endGZ; gz += 1) {
      for (let gx = startGX; gx <= endGX; gx += 1) {
        const x = gx * step;
        const z = gz * step;
        const h0 = hash2(gx, gz, 19);
        const skipLimit = 0.22;
        if (h0 < skipLimit || isRiver(x, z, 12) || distance(x, z, INN.x, INN.z) < 88) continue;
        const ox = (hash2(gx, gz, 3) - 0.5) * step * 0.9;
        const oz = (hash2(gx, gz, 7) - 0.5) * step * 0.9;
        const p = project(x + ox, z + oz);
        if (!onScreen(p, projectionMode === "perspective" ? 90 : 42)) continue;
        const detail = monoPerspectiveDistanceDetail(p);
        if (hash2(gx, gz, 521) > detail) continue;
        const baseClump = 2 + Math.floor(hash2(gx, gz, 11) * 3);
        const clump = Math.max(1, Math.floor(baseClump * clamp(0.42 + detail * 0.72, 0.45, 1)));
        for (let k = 0; k < clump; k += 1) {
          const r = hash2(gx + k * 13, gz - k * 17, 23);
          const ps = p.projScale || 1;
          const perspectiveScale = perspectiveGrassScale(p);
          const spreadScale = clamp(perspectiveScale, 1, 1.85);
          const px = p.x + (hash2(gx, gz, 41 + k) - 0.5) * 18 * viewScale * ps * spreadScale;
          const py = p.y + (hash2(gx, gz, 71 + k) - 0.5) * 12 * viewScale * ps * spreadScale;
          const size = (6 + r * 22) * viewScale * ps * perspectiveScale;
          const wave = Math.sin(t * 1.6 + x * 0.03 + z * 0.01 + k) * size * 0.16;
          const grassInk = cadGrassInk({ x: px, y: py, projScale: ps }, x + z * 0.37 + k * 11.7);
          cadDrawGrassTuft(px, py, size, wave, r, h0, grassInk);
        }
      }
    }
  }

  function perspectiveGrassScale(p) {
    if (projectionMode !== "perspective") return 1;
    const yDepth = clamp((p.y - H * 0.5) / Math.max(1, H * 0.48), 0, 1);
    const screenPush = 1 + yDepth * yDepth * 1.35;
    const projPush = 1 + Math.max(0, (p.projScale || 1) - 1) * 0.48;
    return clamp(screenPush * projPush, 0.92, 2.85);
  }

  function monoPerspectiveDistanceDetail(p) {
    if (colorMode !== "mono" || projectionMode !== "perspective") return 1;
    const farY = clamp((H * 0.54 - p.y) / Math.max(1, H * 0.45), 0, 1);
    const scaleLoss = clamp((0.86 - (p.projScale || 1)) / 0.34, 0, 1);
    return clamp(1 - farY * 0.62 - scaleLoss * 0.34, 0.24, 1);
  }

  function cadGrassInk(p, seed) {
    const palettes = [
      GRASS_INK,
      [36, 135, 64],
      [18, 96, 50],
      [48, 126, 58],
      [22, 105, 70],
    ];
    const base = palettes[Math.min(palettes.length - 1, Math.floor(hash2(seed, seed * 0.43, 510) * palettes.length))];
    return cadGreenDepthInk(base, p, seed, 0.92);
  }

  function cadGreenDepthInk(baseInk, p, seed = 0, strength = 1) {
    const wobble = (hash2(seed * 1.7, seed * 0.31, 511) - 0.5) * 22 * strength;
    return baseInk.map((v, i) => {
      const varied = v + (i === 1 ? wobble : wobble * 0.34);
      return Math.round(clamp(varied, 0, 255));
    });
  }

  function cadDrawGrassTuft(x, y, size, wave, form, flowerSeed, grassInk = GRASS_INK) {
    if (form < 0.36) {
      for (let i = -2; i <= 2; i += 1) {
        const spread = i * 3 * viewScale;
        cadLine(
          x + spread * 0.35,
          y,
          x + spread + wave * (0.3 + i * 0.05),
          y - size * (0.7 + Math.abs(i) * 0.08),
          1,
          grassInk,
        );
      }
      if (flowerSeed > 0.93) cadDrawFlower(x + wave * 0.5, y - size * 0.92, flowerSeed + form, 0.72, size);
    } else if (form < 0.64) {
      const top = { x: x + wave, y: y - size };
      cadLine(x, y, top.x, top.y, 1, grassInk);
      for (let k = 1; k <= 4; k += 1) {
        const u = k / 5;
        const sx = lerp(x, top.x, u);
        const sy = lerp(y, top.y, u);
        const side = k % 2 ? 1 : -1;
        cadLine(sx, sy, sx + side * (7 + k) * viewScale, sy - (3 + k) * viewScale, 1, grassInk);
        cadLine(sx, sy, sx - side * (5 + k) * viewScale, sy - 3 * viewScale, 1, grassInk);
      }
      if (flowerSeed > 0.91) cadDrawFlower(top.x, top.y - 2 * viewScale, flowerSeed + form, 0.78, size);
    } else if (form < 0.84) {
      const top = { x: x + wave * 0.45, y: y - size * 1.2 };
      cadLine(x, y, top.x, top.y, 1, grassInk);
      if (flowerSeed > 0.9) {
        cadDrawFlower(top.x, top.y - 3 * viewScale, flowerSeed + form, 0.74, size);
      } else {
        const budR = Math.max(1, size * 0.055);
        cadEllipse(top.x, top.y - 3 * viewScale, budR, budR, false, 1, grassInk);
      }
      cadLine(x - 5 * viewScale, y - size * 0.34, x + 8 * viewScale, y - size * 0.52, 1, grassInk);
    } else {
      const top = { x: x + wave, y: y - size * 0.78 };
      cadLine(x, y, top.x, top.y, 1, grassInk);
      cadLine(x - 5 * viewScale, y - size * 0.25, x + 6 * viewScale, y - size * 0.42, 1, grassInk);
      cadLine(x + 3 * viewScale, y - size * 0.17, x - 6 * viewScale, y - size * 0.34, 1, grassInk);
      if (flowerSeed > 0.9) {
        cadDrawFlower(top.x, top.y - 2 * viewScale, flowerSeed + form, 0.82, size);
      }
    }
  }

  function cadDrawGrassImpasto(x, y, size, wave, form, seed, grassInk) {
    if (colorMode === "mono") return;
    const noise = hash2(seed * 911, form * 619, 720);
    if (noise < 0.43) return;
    const flecks = noise > 0.86 ? 3 : noise > 0.64 ? 2 : 1;
    for (let i = 0; i < flecks; i += 1) {
      const n = hash2(seed * (31 + i), form * (47 + i), 721);
      const ox = (hash2(seed, i, 722) - 0.5) * size * 0.8;
      const oy = -size * (0.18 + hash2(seed, i, 723) * 0.7);
      const len = Math.max(2, size * (0.12 + n * 0.18));
      const angle = -Math.PI / 2 + (hash2(seed, i, 724) - 0.5) * 1.7;
      const ink =
        n > 0.72
          ? cadFlowerInk(seed + i * 0.17)
          : cadAtmosphericInk(grassInk, { x, y, projScale: 1 }, seed + i, 0.62);
      cadLine(
        x + ox,
        y + oy,
        x + ox + Math.cos(angle) * len + wave * 0.22,
        y + oy + Math.sin(angle) * len,
        n > 0.88 ? 2 : 1,
        ink,
      );
    }
  }

  function cadDrawFlower(x, y, seed, scale = 1, tuftSize = 0) {
    const ink = cadFlowerInk(seed);
    const distanceScale =
      tuftSize > 0
        ? clamp(tuftSize / Math.max(1, 21 * viewScale), 0.76, projectionMode === "perspective" ? 3.15 : 1.45)
        : 1;
    const r = Math.max(1.15, 1.85 * viewScale * scale * distanceScale);
    const petals = 5;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2 + seed * 5.1;
      const px = x + Math.cos(a) * r * 0.92;
      const py = y + Math.sin(a) * r * 0.72;
      cadEllipse(px, py, r * 0.72, r * 0.68, true, 1, ink);
    }
    cadEllipse(x, y, r * 0.62, r * 0.58, true, 1, ink);
  }

  function cadFlowerInk(seed) {
    const choice = hash2(seed * 997, seed * 331, 147);
    if (choice > 0.84) {
      const yellow = Math.min(PALE_YELLOW_FLOWER_INKS.length - 1, Math.floor((choice - 0.84) / 0.16 * PALE_YELLOW_FLOWER_INKS.length));
      return PALE_YELLOW_FLOWER_INKS[yellow];
    }
    if (choice > 0.76) return FLOWER_INKS[3];
    return FLOWER_INKS[Math.min(2, Math.floor(choice * 3))];
  }

  function cadDrawBridge() {
    const cx = riverX(BRIDGE_Z);
    const z = BRIDGE_Z;
    const w = BRIDGE_HALF_LENGTH * 2;
    const d = BRIDGE_HALF_DEPTH * 2;
    const h = BRIDGE_DECK_HEIGHT;
    const pts = [
      project(cx - w / 2, z - d / 2, h),
      project(cx + w / 2, z - d / 2, h),
      project(cx + w / 2, z + d / 2, h),
      project(cx - w / 2, z + d / 2, h),
    ];
    cadFillPolygon(pts, cadBridgeDeckInk());
    cadPolygon(pts, 2, false, cadBridgeLineInk());
    for (let x = cx - w / 2 + 18; x < cx + w / 2; x += 28) {
      const a = project(x, z - d / 2 + 5, h + 1);
      const b = project(x, z + d / 2 - 5, h + 1);
      cadLine(a.x, a.y, b.x, b.y, 1, cadBridgeLineInk());
    }
    for (const rz of [-d / 2 - 9, d / 2 + 9]) {
      const a = project(cx - w / 2 - 8, z + rz, h + 24);
      const b = project(cx + w / 2 + 8, z + rz, h + 24);
      cadLine(a.x, a.y, b.x, b.y, 3, cadBridgeLineInk());
      for (let x = cx - w / 2; x <= cx + w / 2; x += 72) {
        const base = project(x, z + rz, h);
        const top = project(x, z + rz, h + 34);
        cadLine(base.x, base.y, top.x, top.y, 2, cadBridgeLineInk());
      }
    }
  }

  function cadBridgeDeckInk() {
    return colorMode === "mono" ? 255 : BRIDGE_DECK_INK;
  }

  function cadBridgeLineInk() {
    return colorMode === "mono" ? 0 : BRIDGE_LINE_INK;
  }

  function cadInnPieces() {
    return [
      { x: INN.x, z: INN.z, w: 286, d: 230, h: 268, roof: 54, label: "main" },
      { x: INN.x - 154, z: INN.z + 52, w: 142, d: 178, h: 204, roof: 42, label: "left" },
      { x: INN.x + 158, z: INN.z + 28, w: 132, d: 188, h: 222, roof: 44, label: "right" },
    ];
  }

  function cadDrawInnPiece(piece) {
    const lineInk = cadInnLineInk();
    cadIsoBox(piece.x, piece.z, piece.w, piece.d, piece.h, cadInnWallInk(), cadInnSideInk(), null, lineInk);
    cadDrawRoof(piece.x, piece.z, piece.w + 36, piece.d + 34, piece.h + 4, piece.roof, cadInnRoofInk(), lineInk);
    cadDrawRoofFascia(piece.x, piece.z, piece.w + 36, piece.d + 34, piece.h + 4, 12, cadInnEaveInk(), lineInk);
    cadDrawInnFoundation(piece, lineInk);
    cadDrawInnDepthLines(piece, lineInk);
    if (piece.label === "main") cadDrawInnPorch(piece, lineInk);
    const frontZ = piece.z + piece.d / 2 + 0.5;
    const windowCount = piece.label === "main" ? 5 : 3;
    const windowRows =
      piece.h > 240
        ? [
            [piece.h * 0.18, piece.h * 0.31],
            [piece.h * 0.43, piece.h * 0.56],
            [piece.h * 0.68, piece.h * 0.81],
          ]
        : [
            [piece.h * 0.24, piece.h * 0.42],
            [piece.h * 0.58, piece.h * 0.76],
          ];
    for (const row of windowRows) {
      for (let i = 0; i < windowCount; i += 1) {
        const wx = piece.x - piece.w * 0.34 + i * (piece.w * 0.68) / Math.max(1, windowCount - 1);
        const ww = piece.label === "main" ? 15 : 13;
        cadFaceRect(wx - ww, wx + ww, frontZ, row[0], row[1], cadInnWindowInk(), lineInk);
        const mid = project(wx, frontZ + 0.5, row[0]);
        const top = project(wx, frontZ + 0.5, row[1]);
        cadLine(mid.x, mid.y, top.x, top.y, 1, lineInk);
      }
    }
    const sideX = piece.x + piece.w / 2 + 0.5;
    const sideWindowCount = piece.label === "main" ? 4 : 3;
    for (const row of windowRows) {
      for (let i = 0; i < sideWindowCount; i += 1) {
        const wz = piece.z - piece.d * 0.3 + i * (piece.d * 0.6) / Math.max(1, sideWindowCount - 1);
        cadSideFaceRect(sideX, wz - 12, wz + 12, row[0], row[1], cadInnWindowInk(), lineInk);
      }
    }
    if (piece.label === "main") {
      const doorTop = Math.min(118, piece.h * 0.48);
      const door = [
        project(piece.x - 24, frontZ + 1, 0),
        project(piece.x + 22, frontZ + 1, 0),
        project(piece.x + 22, frontZ + 1, doorTop),
        project(piece.x - 24, frontZ + 1, doorTop),
      ];
      cadFillPolygon(door, cadInnDoorInk());
      cadPolygon(door, 1, false, lineInk);
    }
  }

  function cadDrawInnFoundation(piece, lineInk) {
    const frontZ = piece.z + piece.d / 2 + 1;
    const sideX = piece.x + piece.w / 2 + 1;
    cadFaceRect(piece.x - piece.w * 0.5, piece.x + piece.w * 0.5, frontZ, 0, 22, cadInnFoundationInk(), lineInk);
    cadSideFaceRect(sideX, piece.z - piece.d * 0.5, piece.z + piece.d * 0.5, 0, 22, cadInnFoundationSideInk(), lineInk);
  }

  function cadDrawInnDepthLines(piece, lineInk) {
    const frontZ = piece.z + piece.d / 2 + 1;
    const sideX = piece.x + piece.w / 2 + 1;
    for (const y of [piece.h * 0.33, piece.h * 0.62, piece.h * 0.88]) {
      const fa = project(piece.x - piece.w * 0.5, frontZ, y);
      const fb = project(piece.x + piece.w * 0.5, frontZ, y);
      const sa = project(sideX, piece.z - piece.d * 0.5, y);
      const sb = project(sideX, piece.z + piece.d * 0.5, y);
      cadLine(fa.x, fa.y, fb.x, fb.y, 2, lineInk);
      cadLine(sa.x, sa.y, sb.x, sb.y, 2, lineInk);
    }
    for (let i = 1; i <= 3; i += 1) {
      const u = i / 4;
      const x = piece.x - piece.w * 0.5 + piece.w * u;
      const a = project(x, frontZ, 24);
      const b = project(x, frontZ, piece.h * 0.94);
      cadDashLine(a.x, a.y, b.x, b.y, 12, 14, 1, lineInk);
    }
    for (let i = 1; i <= 4; i += 1) {
      const u = i / 5;
      const z = piece.z - piece.d * 0.5 + piece.d * u;
      const a = project(sideX, z, 24);
      const b = project(sideX, z, piece.h * 0.94);
      cadDashLine(a.x, a.y, b.x, b.y, 12, 14, 1, lineInk);
    }
  }

  function cadDrawInnPorch(piece, lineInk) {
    const porchZ = piece.z + piece.d / 2 + 34;
    cadIsoBox(piece.x - 2, porchZ, 184, 56, 12, cadBridgeDeckInk(), cadInnFoundationSideInk(), cadBridgeDeckInk(), lineInk);
    for (let x = piece.x - 82; x <= piece.x + 78; x += 28) {
      const a = project(x, porchZ - 22, 13);
      const b = project(x, porchZ + 22, 13);
      cadLine(a.x, a.y, b.x, b.y, 1, lineInk);
    }
  }

  function cadInnWallInk() {
    return colorMode === "mono" ? 255 : INN_WALL_INK;
  }

  function cadInnSideInk() {
    return colorMode === "mono" ? 255 : INN_SIDE_INK;
  }

  function cadInnRoofInk() {
    return colorMode === "mono" ? 255 : INN_ROOF_INK;
  }

  function cadInnEaveInk() {
    return colorMode === "mono" ? 255 : INN_EAVE_INK;
  }

  function cadInnFoundationInk() {
    return colorMode === "mono" ? 255 : INN_FOUNDATION_INK;
  }

  function cadInnFoundationSideInk() {
    return colorMode === "mono" ? 255 : INN_FOUNDATION_SIDE_INK;
  }

  function cadInnLineInk() {
    return colorMode === "mono" ? 0 : INN_LINE_INK;
  }

  function cadInnWindowInk() {
    return colorMode === "mono" ? 255 : INN_WINDOW_INK;
  }

  function cadInnDoorInk() {
    return colorMode === "mono" ? 0 : INN_DOOR_INK;
  }

  function cadDrawHotSpring(t) {
    const p = project(INN.x + 132, INN.z + 124, 0);
    cadEllipse(p.x, p.y, 88 * viewScale, 37 * viewScale, false, 2);
    for (let i = 0; i < 6; i += 1) {
      cadEllipse(
        p.x + (i - 2.5) * 20 * viewScale,
        p.y - 6 * viewScale + Math.sin(t * 1.6 + i) * 3 * viewScale,
        15 * viewScale,
        4 * viewScale,
        false,
        1,
      );
    }
    for (let i = 0; i < 9; i += 1) {
      const sx = p.x - 44 * viewScale + i * 11 * viewScale;
      cadDashLine(sx, p.y - 34 * viewScale, sx + 18 * viewScale, p.y - 74 * viewScale, 6, 8, 1);
    }
  }

  function cadDrawLaocoon(t) {
    cadIsoBox(LAOCOON.x, LAOCOON.z, 94, 62, 26);
    cadIsoBox(LAOCOON.x, LAOCOON.z - 1, 64, 42, 38);
    const p = project(LAOCOON.x, LAOCOON.z, 42);
    cadDrawStatueHuman(p.x, p.y, 1.05 * viewScale, true);
    cadDrawStatueHuman(p.x - 28 * viewScale, p.y + 14 * viewScale, 0.72 * viewScale, false);
    cadDrawStatueHuman(p.x + 31 * viewScale, p.y + 17 * viewScale, 0.68 * viewScale, false);
    const serpent = [];
    for (let i = 0; i <= 24; i += 1) {
      const u = i / 24;
      const x = p.x + (-54 + u * 108) * viewScale;
      const y = p.y + (-12 - Math.sin(u * Math.PI * 2.1 + t * 0.05) * 38 - u * 18) * viewScale;
      serpent.push({ x, y });
    }
    cadPolyline(serpent, 3);
    cadEllipse(p.x, p.y + 9 * viewScale, 116 * viewScale, 50 * viewScale, false, 1);
  }

  function cadDrawStatueHuman(x, y, s, central) {
    cadEllipse(x, y - 42 * s, (central ? 9 : 7) * s, (central ? 10 : 8) * s, false, 2);
    cadLine(x, y - 33 * s, x - 8 * s, y - 12 * s, 3);
    cadLine(x - 8 * s, y - 12 * s, x - 3 * s, y + 8 * s, 3);
    cadLine(x, y - 33 * s, x + 9 * s, y - 12 * s, 3);
    cadLine(x + 9 * s, y - 12 * s, x + 2 * s, y + 8 * s, 3);
    cadLine(x - 6 * s, y - 24 * s, x - 24 * s, y - 35 * s, 2);
    cadLine(x + 6 * s, y - 23 * s, x + 23 * s, y - 47 * s, 2);
  }

  function cadDrawMemory(x, z, t) {
    const p = project(x, z, 24 + Math.sin(t * 2.2 + x) * 5);
    const r = 13 * viewScale;
    cadPolygon([
      { x: p.x, y: p.y - r },
      { x: p.x + r * 0.75, y: p.y },
      { x: p.x, y: p.y + r },
      { x: p.x - r * 0.75, y: p.y },
    ], 2);
    cadDashLine(p.x - r * 1.8, p.y, p.x + r * 1.8, p.y, 4, 5, 1);
  }

  function cadDrawStone(stone) {
    const p = project(stone.x, stone.z, 2);
    const depthScale = perspectiveStoneScale(p);
    const rx = stone.r * viewScale * depthScale;
    const ry = stone.r * 0.5 * viewScale * depthScale;
    const pts = [];
    const steps = 9;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const wobble = 0.78 + hash2(stone.x * 0.31 + i, stone.z * 0.27, 640) * 0.34;
      pts.push({
        x: p.x + Math.cos(a) * rx * wobble,
        y: p.y + Math.sin(a) * ry * wobble - Math.max(0, Math.sin(a)) * ry * 0.25,
      });
    }
    cadFillPolygon(pts, cadStoneFillInk());
    cadPolygon(pts, 1, false, cadStoneLineInk());
    for (let i = 0; i < 2; i += 1) {
      const a = pts[Math.floor(hash2(stone.x, stone.z, 650 + i) * pts.length)];
      const b = pts[Math.floor(hash2(stone.x, stone.z, 660 + i) * pts.length)];
      cadDashLine(a.x, a.y, b.x, b.y, 4, 6, 1, cadStoneLineInk());
    }
  }

  function perspectiveStoneScale(p) {
    if (projectionMode !== "perspective") return 1;
    const foreground = clamp((p.y - H * 0.52) / Math.max(1, H * 0.45), 0, 1);
    const distance = clamp((H * 0.52 - p.y) / Math.max(1, H * 0.42), 0, 1);
    const projectionPush = (p.projScale || 1) * 0.62;
    return clamp(0.52 + projectionPush + foreground * foreground * 0.95 - distance * 0.18, 0.52, 2.25);
  }

  function cadStoneFillInk() {
    return colorMode === "mono" ? 255 : STONE_FILL_INK;
  }

  function cadStoneLineInk() {
    return colorMode === "mono" ? 0 : STONE_LINE_INK;
  }

  function cadAddProceduralRocks(drawables) {
    const bounds = visibleWorldBounds(180);
    const cell = 210;
    const startX = Math.floor(bounds.minX / cell) * cell;
    const startZ = Math.floor(bounds.minZ / cell) * cell;
    for (let z = startZ; z <= bounds.maxZ; z += cell) {
      for (let x = startX; x <= bounds.maxX; x += cell) {
        const gx = Math.floor(x / cell);
        const gz = Math.floor(z / cell);
        const seed = hash2(gx, gz, 330);
        const density = forestDensity(x, z);
        if (seed < 0.68 && density < 0.5) continue;
        if (seed < 0.82 && density >= 0.5) continue;
        const rx = x + (hash2(gx, gz, 331) - 0.5) * cell;
        const rz = z + (hash2(gx, gz, 332) - 0.5) * cell;
        if (isRiver(rx, rz, -20) || distance(rx, rz, INN.x, INN.z) < 150) continue;
        const p = project(rx, rz);
        if (!onScreen(p, 120)) continue;
        drawables.push({
          sort: rx + rz + 5,
          draw: () => cadDrawBoulder(rx, rz, 16 + hash2(gx, gz, 333) * 42, seed),
        });
      }
    }
  }

  function cadDrawBoulder(x, z, r, seed) {
    const p = project(x, z, 4);
    const rx = r * viewScale;
    const ry = r * (0.42 + hash2(seed, r, 335) * 0.2) * viewScale;
    const points = [];
    const steps = 11;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const wobble = 0.76 + hash2(seed * 13, i, 336) * 0.34;
      points.push({
        x: p.x + Math.cos(a) * rx * wobble,
        y: p.y + Math.sin(a) * ry * wobble - Math.max(0, Math.sin(a)) * rx * 0.18,
      });
    }
    cadFillPolygon(points, cadStoneFillInk());
    cadPolygon(points, 2, false, cadStoneLineInk());
    for (let i = 0; i < 3; i += 1) {
      const a = points[Math.floor(hash2(seed, i, 337) * points.length)];
      const b = points[Math.floor(hash2(seed, i, 338) * points.length)];
      cadDashLine(a.x, a.y, b.x, b.y, 4, 7, 1, cadStoneLineInk());
    }
  }

  function cadDrawTree(tree, t) {
    const base = project(tree.x, tree.z);
    const treeDepthScale = perspectiveTreeScale(base);
    const treeHeight = tree.height * viewScale * treeDepthScale;
    const trunkLen = treeHeight * 0.42;
    const trunkAngle = -Math.PI / 2 + tree.lean * 0.18;
    const farMonoTree = colorMode === "mono" && projectionMode === "perspective" && (base.projScale || 1) < 0.76;
    const depth = Math.max(2, (tree.kind === "cedar" ? 5 : 4) - (farMonoTree ? 1 : 0));
    const widthScale = tree.widthScale || 1;
    const trunkWidth = Math.max(2, Math.round(tree.height * 0.017 * widthScale * viewScale * treeDepthScale));
    const leafAnchors = [];
    cadRecursiveTreeBranch(
      base.x,
      base.y,
      trunkLen,
      trunkAngle,
      depth,
      trunkWidth,
      tree.phase,
      tree.kind,
      0,
      cadTreeBranchInk(tree),
      cadTreeLeafInk(tree, base, tree.phase),
      leafAnchors,
    );
    cadDrawTreeLeafMasses(base, tree, trunkLen, trunkAngle, leafAnchors);
  }

  function perspectiveTreeScale(p) {
    if (projectionMode !== "perspective") return 1;
    const yDepth = clamp((p.y - H * 0.48) / Math.max(1, H * 0.52), 0, 1);
    const ps = p.projScale || 1;
    const projPush = 1 + Math.max(0, ps - 1) * 0.68 - Math.max(0, 1 - ps) * 0.46;
    return clamp(projPush + yDepth * yDepth * 0.62, 0.68, 2.2);
  }

  function cadAddProceduralTrees(drawables, t) {
    const bounds = visibleWorldBounds(460);
    const cell = PROCEDURAL_TREE_CELL;
    const startX = Math.floor(bounds.minX / cell) * cell;
    const startZ = Math.floor(bounds.minZ / cell) * cell;

    for (let z = startZ; z <= bounds.maxZ; z += cell) {
      for (let x = startX; x <= bounds.maxX; x += cell) {
        const gx = Math.floor(x / cell);
        const gz = Math.floor(z / cell);
        const seed = hash2(gx, gz, 91);
        const px = x + (hash2(gx, gz, 92) - 0.5) * cell * 1.1;
        const pz = z + (hash2(gx, gz, 93) - 0.5) * cell * 1.1;
        const density = forestDensity(px, pz);
        const grove = hash2(Math.floor(px / 360), Math.floor(pz / 360), 94);
        const threshold = Math.pow(density, 1.12) * (0.08 + grove * 0.25);
        if (seed > threshold) continue;
        if (isRiver(px, pz, 52) || distance(px, pz, INN.x, INN.z) < 150 || distance(px, pz, LAOCOON.x, LAOCOON.z) < 120) continue;

        const tree = makeProceduralTree(px, pz, gx, gz, seed, density);
        const base = project(tree.x, tree.z);
        const top = project(tree.x, tree.z, tree.height);
        if (!onScreen(top, 400) && !onScreen(base, 260)) continue;
        drawables.push({ sort: tree.x + tree.z + 25, draw: () => cadDrawTree(tree, t) });

        if (density > 0.78 && hash2(gx, gz, 101) > 0.66) {
          const ox = (hash2(gx, gz, 102) - 0.5) * cell * 0.72;
          const oz = (hash2(gx, gz, 103) - 0.5) * cell * 0.72;
          const sibling = makeProceduralTree(px + ox, pz + oz, gx + 17, gz - 11, seed + 0.27, density);
          if (!isRiver(sibling.x, sibling.z, 46)) {
            drawables.push({ sort: sibling.x + sibling.z + 25, draw: () => cadDrawTree(sibling, t) });
          }
        }
      }
    }
  }

  function makeProceduralTree(x, z, gx, gz, seed, density) {
    const broad = hash2(gx, gz, 95) > 0.36 + density * 0.22;
    return {
      x,
      z,
      height: 230 + hash2(gx, gz, 96) * 250 + density * 80,
      crown: 38 + hash2(gx, gz, 97) * 70 + density * 28,
      lean: (hash2(gx, gz, 98) - 0.5) * 0.7,
      phase: seed * Math.PI * 2 + gx * 0.13 + gz * 0.07,
      kind: broad ? "broadleaf" : "cedar",
      widthScale: 0.95 + density * 0.42 + Math.pow(hash2(gx, gz, 99), 1.55) * 2.65,
    };
  }

  function cadDrawTreeLeafMasses(base, tree, trunkLen, trunkAngle, branchAnchors = []) {
    const seed = tree.phase * 1000;
    const treeDepthScale = perspectiveTreeScale(base);
    const top = {
      x: base.x + Math.cos(trunkAngle) * trunkLen,
      y: base.y + Math.sin(trunkAngle) * trunkLen,
    };
    const crown = Math.max(12 * viewScale, tree.crown * 0.34 * viewScale * treeDepthScale);
    const farMonoTree = colorMode === "mono" && projectionMode === "perspective" && (base.projScale || 1) < 0.76;
    const fallbackAnchors = [];
    const fallbackCount = farMonoTree ? 3 : tree.kind === "cedar" ? 11 : 13;
    for (let i = 0; i < fallbackCount; i += 1) {
      const u = i / Math.max(1, fallbackCount - 1);
      const side = hash2(seed, i, 117) > 0.5 ? 1 : -1;
      const spread = tree.kind === "cedar" ? 0.18 + u * 0.58 : 0.24 + hash2(seed, i, 118) * 0.82;
      fallbackAnchors.push({
        x: top.x + side * crown * spread + Math.cos(trunkAngle) * crown * (u - 0.35) * 0.55,
        y: top.y + crown * (tree.kind === "cedar" ? -0.55 + u * 1.28 : (hash2(seed, i, 119) - 0.48) * 1.08),
        angle: trunkAngle + side * 0.52,
        width: crown * 0.08,
        depth: 0,
        len: crown,
        seed: seed + i * 19,
      });
    }

    const anchors = branchAnchors.length ? branchAnchors : fallbackAnchors;
    const anchorLimit = farMonoTree ? 7 : tree.kind === "cedar" ? 24 : 34;
    const count = Math.min(anchorLimit, anchors.length);
    const step = Math.max(1, Math.floor(anchors.length / Math.max(1, count)));
    const start = Math.floor(hash2(seed, tree.height, 115) * Math.max(1, anchors.length));
    for (let i = 0; i < count; i += 1) {
      const anchor = anchors[(start + i * step) % anchors.length];
      const n = hash2(anchor.seed, i, 116);
      const side = hash2(anchor.seed, i, 117) > 0.5 ? 1 : -1;
      const branchWeight = clamp((anchor.width || 1) / Math.max(1, crown * 0.09), 0.5, 1.9);
      const along = (tree.kind === "cedar" ? 0.18 : 0.28) * crown * (n - 0.35);
      const across = side * crown * (tree.kind === "cedar" ? 0.14 : 0.2) * (0.35 + n);
      const cx =
        anchor.x +
        Math.cos(anchor.angle || trunkAngle) * along +
        Math.cos((anchor.angle || trunkAngle) + Math.PI / 2) * across;
      const cy =
        anchor.y +
        Math.sin(anchor.angle || trunkAngle) * along +
        Math.sin((anchor.angle || trunkAngle) + Math.PI / 2) * across;
      const rx = crown * (tree.kind === "cedar" ? 0.16 : 0.22) * (0.72 + n * 0.72) * branchWeight;
      const ry =
        crown *
        (tree.kind === "cedar" ? 0.08 : 0.14) *
        (0.62 + hash2(anchor.seed, i, 118) * 0.78) *
        clamp(branchWeight, 0.65, 1.38);
      const clusterP = { x: cx, y: cy, projScale: base.projScale || 1 };
      cadDrawBranchLeafCluster(cx, cy, Math.max(3, rx), Math.max(2, ry), anchor.angle || trunkAngle, anchor.seed + i * 23, tree, clusterP, farMonoTree);
    }

    const canopyCount = farMonoTree ? 1 : tree.kind === "cedar" ? 3 : 5;
    for (let i = 0; i < canopyCount; i += 1) {
      const n = hash2(seed, i, 120);
      const side = hash2(seed, i, 121) > 0.5 ? 1 : -1;
      const cx = top.x + side * crown * (0.18 + n * 0.42);
      const cy = top.y + crown * ((hash2(seed, i, 122) - 0.48) * (tree.kind === "cedar" ? 0.86 : 1.1));
      const rx = crown * (tree.kind === "cedar" ? 0.22 : 0.34) * (0.75 + n * 0.62);
      const ry = crown * (tree.kind === "cedar" ? 0.12 : 0.2) * (0.72 + hash2(seed, i, 123) * 0.55);
      const p = { x: cx, y: cy, projScale: base.projScale || 1 };
      cadDrawBranchLeafCluster(cx, cy, rx, ry, trunkAngle + side * 0.4, seed + i * 41, tree, p, farMonoTree);
    }
  }

  function cadDrawBranchLeafCluster(cx, cy, rx, ry, angle, seed, tree, p, farMonoTree) {
    const outlineInk = cadTreeHatchInk(tree, p, seed + 3);
    const detailScale = farMonoTree ? 1.35 : LEAF_DETAIL_SCALE;
    const markBase = (farMonoTree ? 5 : tree.kind === "cedar" ? 15 : 22) * detailScale;
    const markDensity = (tree.kind === "cedar" ? 0.32 : 0.46) * detailScale;
    const markCount = clamp(
      Math.round(markBase + (rx + ry) * markDensity),
      farMonoTree ? 5 : 48,
      farMonoTree ? 12 : 144,
    );
    if (!farMonoTree && rx > 5 * viewScale) {
      cadEllipse(cx, cy, rx * 0.68, ry * 0.56, false, 1, outlineInk);
    }
    for (let i = 0; i < markCount; i += 1) {
      const a = hash2(seed, i, 124) * Math.PI * 2;
      const r = Math.sqrt(hash2(seed, i, 125));
      const along = Math.cos(a) * rx * r;
      const across = Math.sin(a) * ry * r;
      const x =
        cx +
        Math.cos(angle) * along +
        Math.cos(angle + Math.PI / 2) * across;
      const y =
        cy +
        Math.sin(angle) * along +
        Math.sin(angle + Math.PI / 2) * across;
      const leafInk = cadTreeLeafInk(tree, { x, y, projScale: p.projScale || 1 }, seed + i * 13);
      const leafAngle = angle + (hash2(seed, i, 126) - 0.5) * (tree.kind === "cedar" ? 0.82 : 1.7);
      const len = Math.max(1.4, (1.8 + hash2(seed, i, 127) * 4.6) * viewScale * (p.projScale || 1));
      const thickness = hash2(seed, i, 128) > 0.72 && !farMonoTree ? 2 : 1;
      if (hash2(seed, i, 129) > 0.38) {
        cadLine(
          x - Math.cos(leafAngle) * len * 0.45,
          y - Math.sin(leafAngle) * len * 0.25,
          x + Math.cos(leafAngle) * len * 0.55,
          y + Math.sin(leafAngle) * len * 0.3,
          thickness,
          leafInk,
        );
      } else {
        cadDot(x, y, thickness + (hash2(seed, i, 130) > 0.86 && !farMonoTree ? 1 : 0), leafInk);
      }
    }
  }

  function cadDrawLeafBrushCluster(cx, cy, rx, ry, seed, tree, p) {
    const count = clamp(Math.round((rx + ry) * 0.12), 3, 14);
    for (let i = 0; i < count; i += 1) {
      const a = hash2(seed, i, 742) * Math.PI * 2;
      const r = Math.sqrt(hash2(seed, i, 743));
      const x = cx + Math.cos(a) * rx * r;
      const y = cy + Math.sin(a) * ry * r;
      const len = (3 + hash2(seed, i, 744) * 8) * viewScale * (p.projScale || 1);
      const angle = -0.35 + (hash2(seed, i, 745) - 0.5) * 1.4;
      const glint = hash2(seed, i, 746);
      const ink =
        glint > 0.84
          ? cadAtmosphericInk([188, 167, 62], p, seed + i, 0.76)
          : glint > 0.68
            ? cadAtmosphericInk([74, 116, 42], p, seed + i, 0.82)
            : cadTreeLeafInk(tree, p, seed + i * 11);
      cadLine(x, y, x + Math.cos(angle) * len, y + Math.sin(angle) * len * 0.55, glint > 0.9 ? 2 : 1, ink);
    }
  }

  function cadRecursiveTreeBranch(x, y, len, angle, depth, width, seed, kind, lineage = 0, branchInk = 0, leafInk = 0, leafAnchors = null) {
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;
    const curve = hash2(seed * 97 + lineage * 13, depth * 31, 12) - 0.5;
    const bend = curve * len * (kind === "cedar" ? 0.16 : 0.3);
    const forward = (hash2(seed * 61, depth * 43 + lineage, 18) - 0.5) * len * 0.08;
    const mx =
      (x + x2) * 0.5 +
      Math.cos(angle + Math.PI / 2) * bend +
      Math.cos(angle) * forward;
    const my =
      (y + y2) * 0.5 +
      Math.sin(angle + Math.PI / 2) * bend +
      Math.sin(angle) * forward;
    cadQuadraticLine(x, y, mx, my, x2, y2, Math.max(1, Math.round(width)), branchInk);
    if (leafAnchors && leafAnchors.length < 140 && (depth <= 2 || hash2(seed * 41, lineage, 14) > 0.62)) {
      leafAnchors.push({ x: x2, y: y2, angle, width, depth, len, seed: seed + lineage * 9.7 });
    }

    if (depth <= 0 || len < 7 * viewScale) {
      if (kind === "broadleaf" && hash2(seed * 37, x2 + y2, 4) > 0.64) {
        cadEllipse(x2, y2, 3 * viewScale, 2 * viewScale, false, 1, leafInk);
      }
      return;
    }

    const baseNoise = hash2(seed * 1000, depth * 17, 5);
    const mainWidth = Math.max(1, width * (0.58 + baseNoise * 0.1));
    const mainAngle = angle + (hash2(seed * 53, depth * 29, 6) - 0.5) * (kind === "cedar" ? 0.14 : 0.24);
    const mainLen = len * (kind === "cedar" ? 0.66 + baseNoise * 0.12 : 0.57 + baseNoise * 0.18);
    cadRecursiveTreeBranch(x2, y2, mainLen, mainAngle, depth - 1, mainWidth, seed + 1.31, kind, lineage + 1.7, branchInk, leafInk, leafAnchors);

    const sideCount =
      kind === "cedar"
        ? 1 + (baseNoise > 0.78 ? 1 : 0)
        : 1 + (baseNoise > 0.45 ? 1 : 0) + (baseNoise > 0.88 ? 1 : 0);
    const firstSide = hash2(seed * 71, depth * 11, lineage + 4) > 0.5 ? 1 : -1;
    for (let i = 0; i < sideCount; i += 1) {
      const n = hash2(seed * (37 + i * 11), depth * (19 + i * 7), 9 + i);
      const side = i % 2 === 0 ? firstSide : -firstSide;
      const attachU = 0.34 + hash2(seed * 23, depth * 59, i + 2) * 0.42;
      const origin = cadQuadraticPoint(x, y, mx, my, x2, y2, attachU);
      const tangent = cadQuadraticPoint(x, y, mx, my, x2, y2, Math.min(0.98, attachU + 0.04));
      const tangentAngle = Math.atan2(tangent.y - origin.y, tangent.x - origin.x);
      const spread = side * (kind === "cedar" ? 0.34 + n * 0.42 : 0.46 + n * 0.72);
      const drift = (hash2(seed * 83, depth * 13, i + lineage) - 0.5) * (kind === "cedar" ? 0.2 : 0.36);
      const childAngle = tangentAngle + spread + drift;
      const childLen = len * (kind === "cedar" ? 0.34 + n * 0.2 : 0.43 + n * 0.24);
      const childDepth = depth - (kind === "cedar" ? 2 : 1 + (n > 0.55 ? 1 : 0));
      if (childDepth < 0) continue;
      if (leafAnchors && leafAnchors.length < 140 && (depth <= 3 || n > 0.7)) {
        leafAnchors.push({
          x: origin.x,
          y: origin.y,
          angle: childAngle,
          width: Math.max(1, width * (0.42 + n * 0.12)),
          depth: childDepth,
          len: childLen,
          seed: seed + i * 5.11 + lineage,
        });
      }
      cadRecursiveTreeBranch(
        origin.x,
        origin.y,
        childLen,
        childAngle,
        childDepth,
        Math.max(1, width * (0.42 + n * 0.12)),
        seed + 2.47 + i * 2.11,
        kind,
        lineage + i + 3.3,
        branchInk,
        leafInk,
        leafAnchors,
      );
    }
  }

  function cadTreeBranchInk(tree) {
    if (tree.kind === "cedar") return CEDAR_TRUNK_INK;
    return TREE_TRUNK_INK;
  }

  function cadTreeLeafInk(tree, p = null, seed = 0) {
    const base = tree.kind === "cedar" ? CEDAR_LEAF_INK : TREE_LEAF_INK;
    return p ? cadGreenDepthInk(base, p, seed || tree.phase, 1.14) : base;
  }

  function cadTreeHatchInk(tree, p = null, seed = 0) {
    const base = tree.kind === "cedar" ? CEDAR_LEAF_INK : TREE_BRANCH_INK;
    return p ? cadGreenDepthInk(base, p, seed || tree.phase, 1.2) : base;
  }

  function cadAddWildlife(drawables, t) {
    const bounds = visibleWorldBounds(180);
    const cell = 360;
    const startX = Math.floor(bounds.minX / cell) * cell;
    const startZ = Math.floor(bounds.minZ / cell) * cell;
    for (let z = startZ; z <= bounds.maxZ; z += cell) {
      for (let x = startX; x <= bounds.maxX; x += cell) {
        const gx = Math.floor(x / cell);
        const gz = Math.floor(z / cell);
        const seed = hash2(gx, gz, 410);
        if (seed < 0.76) continue;
        const wx = x + (hash2(gx, gz, 411) - 0.5) * cell * 0.72;
        const wz = z + (hash2(gx, gz, 412) - 0.5) * cell * 0.72;
        if (isRiver(wx, wz, 18) || distance(wx, wz, INN.x, INN.z) < 110) continue;
        const p = project(wx, wz, 7);
        if (!onScreen(p, 70)) continue;
        const kind = seed > 0.92 ? "fox" : seed > 0.84 ? "bird" : "hare";
        drawables.push({
          sort: wx + wz + 14,
          draw: () => cadDrawAnimal(wx, wz, kind, t + seed * 8),
        });
      }
    }
  }

  function cadDrawAnimal(x, z, kind, t) {
    const p = project(x, z, 6);
    const s = viewScale * (kind === "fox" ? 1.2 : 1);
    const dir = Math.sin(t * 0.6 + x * 0.01) > 0 ? 1 : -1;
    if (kind === "hare") {
      cadEllipse(p.x, p.y, 10 * s, 5 * s, true, 1);
      cadEllipse(p.x + dir * 9 * s, p.y - 5 * s, 5 * s, 4 * s, true, 1);
      cadLine(p.x + dir * 8 * s, p.y - 9 * s, p.x + dir * 4 * s, p.y - 22 * s, 2);
      cadLine(p.x + dir * 11 * s, p.y - 9 * s, p.x + dir * 15 * s, p.y - 22 * s, 2);
      cadLine(p.x - dir * 4 * s, p.y + 4 * s, p.x - dir * 14 * s, p.y + 8 * s, 2);
      cadEllipse(p.x - dir * 12 * s, p.y - 1 * s, 2 * s, 2 * s, true, 1);
    } else if (kind === "fox") {
      cadEllipse(p.x, p.y, 16 * s, 6 * s, true, 1);
      cadPolygon([
        { x: p.x + dir * 11 * s, y: p.y - 4 * s },
        { x: p.x + dir * 22 * s, y: p.y - 7 * s },
        { x: p.x + dir * 18 * s, y: p.y + 2 * s },
      ], 1);
      cadLine(p.x - dir * 13 * s, p.y - 2 * s, p.x - dir * 29 * s, p.y - 12 * s, 4);
      cadLine(p.x - 6 * s, p.y + 5 * s, p.x - 10 * s, p.y + 14 * s, 2);
      cadLine(p.x + 5 * s, p.y + 5 * s, p.x + 9 * s, p.y + 14 * s, 2);
    } else {
      cadLine(p.x - 10 * s, p.y, p.x, p.y - 6 * s, 2);
      cadLine(p.x, p.y - 6 * s, p.x + 10 * s, p.y, 2);
      cadLine(p.x, p.y - 5 * s, p.x + dir * 5 * s, p.y + 6 * s, 1);
    }
  }

  function cadDrawSkyBirds(t) {
    for (let i = 0; i < 10; i += 1) {
      const x = camera.x - 520 + i * 118 + Math.sin(t * 0.4 + i) * 26;
      const z = camera.z - 620 + Math.sin(i * 1.7) * 250;
      const y = 210 + (i % 4) * 32 + Math.sin(t + i) * 8;
      const p = project(x, z, y);
      if (!onScreen(p, 80)) continue;
      const s = (5 + (i % 3) * 2) * viewScale;
      cadLine(p.x - s * 2.2, p.y, p.x, p.y - s, 1);
      cadLine(p.x, p.y - s, p.x + s * 2.2, p.y, 1);
    }
  }

  function cadDrawInsects(t) {
    const bounds = visibleWorldBounds(70);
    for (let i = 0; i < 34; i += 1) {
      const seed = i * 17.23;
      const wx = lerp(bounds.minX, bounds.maxX, hash2(seed, 1, 430)) + Math.sin(t * 1.7 + i) * 14;
      const wz = lerp(bounds.minZ, bounds.maxZ, hash2(seed, 2, 431)) + Math.cos(t * 1.1 + i) * 14;
      if (isRiver(wx, wz, 10) || hash2(Math.floor(wx / 90), Math.floor(wz / 90), 432) < 0.48) continue;
      const p = project(wx, wz, 20 + hash2(seed, 3, 433) * 18 + Math.sin(t * 4 + i) * 4);
      if (!onScreen(p, 20)) continue;
      const s = (1.4 + hash2(seed, 4, 434) * 1.6) * viewScale;
      cadEllipse(p.x - s, p.y, s, s * 0.7, false, 1);
      cadEllipse(p.x + s, p.y, s, s * 0.7, false, 1);
      cadLine(p.x, p.y - s, p.x, p.y + s * 1.4, 1);
    }
  }

  function cadDrawColorAirFlecks(t) {
    if (colorMode === "mono") return;
    const count = Math.round(clamp((W * H) / 12800, 48, 150));
    for (let i = 0; i < count; i += 1) {
      const baseX = hash2(i, 1, 801) * W;
      const baseY = hash2(i, 2, 802) * H;
      const x = (baseX + Math.sin(t * 0.18 + i * 1.9) * 7 + W) % W;
      const y = (baseY + Math.cos(t * 0.15 + i * 2.3) * 5 + H) % H;
      const far = clamp((H * 0.5 - y) / Math.max(1, H * 0.5), 0, 1);
      const near = clamp((y - H * 0.54) / Math.max(1, H * 0.46), 0, 1);
      const palette =
        hash2(i, 3, 803) > 0.58
          ? [223, 211, 139]
          : hash2(i, 4, 804) > 0.52
            ? [138, 154, 198]
            : [231, 225, 196];
      const len = (2 + hash2(i, 5, 805) * 8) * viewScale * (0.6 + near * 0.9);
      const angle = -0.22 + (hash2(i, 6, 806) - 0.5) * 0.9;
      const ink = palette.map((v, channel) => Math.round(lerp(v, channel === 2 ? 180 : 218, far * 0.3)));
      if (hash2(i, 7, 807) > 0.64) {
        cadLine(x, y, x + Math.cos(angle) * len, y + Math.sin(angle) * len * 0.45, 1, ink);
      } else {
        cadDot(x, y, near > 0.62 ? 2 : 1, ink);
      }
    }
  }

  function buildFigureStudyPanel() {
    if (!figureStudyPanel) return;
    figureStudyPanel.hidden = !SHOW_FIGURE_STUDY_PANEL;
    if (!SHOW_FIGURE_STUDY_PANEL) return;
    figureStudyPanel.innerHTML = "";
    figureStudyCanvases.length = 0;
    for (const variant of FIGURE_VARIANTS) {
      const cell = document.createElement("div");
      cell.className = "figure-study-cell";
      const canvasEl = document.createElement("canvas");
      canvasEl.width = 86;
      canvasEl.height = 112;
      const label = document.createElement("div");
      label.className = "figure-study-label";
      label.textContent = variant.id;
      cell.append(canvasEl, label);
      figureStudyPanel.append(cell);
      figureStudyCanvases.push({ canvas: canvasEl, variant });
    }
  }

  function drawFigureStudyPanel(t) {
    if (!figureStudyPanel || !figureStudyCanvases.length) return;
    if (!SHOW_FIGURE_STUDY_PANEL) {
      figureStudyPanel.style.display = "none";
      return;
    }
    figureStudyPanel.style.display = window.innerWidth >= 360 && window.innerHeight >= 360 ? "grid" : "none";
    if (figureStudyPanel.style.display === "none") return;
    const phase = t * 2.25;
    for (const item of figureStudyCanvases) {
      const c = item.canvas;
      const g = c.getContext("2d");
      g.clearRect(0, 0, c.width, c.height);
      g.imageSmoothingEnabled = false;
      drawPanelFigureSilhouette(g, c.width * 0.5, c.height - 13, 0.62, phase, item.variant);
    }
  }

  function drawPanelFigureSilhouette(g, baseX, baseY, s, phase, variant) {
    const pt = (x, y) => ({ x: baseX + x * s, y: baseY + y * s });
    const line = (a, b, width, endWidth = width * 0.72) =>
      drawPanelTaperedSegment(g, a, b, Math.max(1, width * s), Math.max(1, endWidth * s));
    const gaits = cadWalkingGaits(phase, variant);

    g.fillStyle = "#000";
    g.strokeStyle = "#000";
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(baseX, baseY + 13 * s, 18 * s, 5 * s, 0, 0, Math.PI * 2);
    g.stroke();
    drawPanelLeg(pt, line, gaits.rearLeg, false);
    drawPanelLeg(pt, line, gaits.frontLeg, true);
    drawPanelBody(g, pt, 0, variant);
    drawPanelHead(g, pt, 0, variant);
    drawPanelArm(pt, line, gaits.rearArm, false);
    drawPanelArm(pt, line, gaits.frontArm, true);
  }

  function drawPanelTaperedSegment(g, a, b, widthA, widthB) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    g.beginPath();
    g.moveTo(a.x + nx * widthA * 0.5, a.y + ny * widthA * 0.5);
    g.lineTo(b.x + nx * widthB * 0.5, b.y + ny * widthB * 0.5);
    g.lineTo(b.x - nx * widthB * 0.5, b.y - ny * widthB * 0.5);
    g.lineTo(a.x - nx * widthA * 0.5, a.y - ny * widthA * 0.5);
    g.closePath();
    g.fill();
  }

  function drawPanelLeg(pt, line, gait, front) {
    const widthScale = gait.variant?.legWidth || 1;
    const w = (front ? 3.4 : 2.7) * widthScale;
    line(pt(gait.hip.x, gait.hip.y), pt(gait.knee.x, gait.knee.y), w);
    line(pt(gait.knee.x, gait.knee.y), pt(gait.foot.x, gait.foot.y), w);
    line(pt(gait.foot.x, gait.foot.y), pt(gait.toe.x, gait.toe.y), (front ? 2.2 : 1.8) * widthScale);
  }

  function drawPanelArm(pt, line, gait, front) {
    const variant = gait.variant || FIGURE_VARIANTS[0];
    const armAngle = gait.armAngle ?? gait.hipAngle * (variant.armSwing || 0.74);
    const elbowFlex = cadCycleValue(gait.cycle, [
      [0, 10],
      [0.32, 8],
      [0.62, 13],
      [0.78, 18],
      [1, 10],
    ]) * (variant.elbowBend || 1);
    const bendSide = armAngle >= 0 ? 1 : -1;
    const widthScale = variant.armWidth || 1;
    const shoulder = { x: gait.side * 4.2 * (variant.bodyWidth || 1), y: -91 };
    const elbow = cadJointPoint(shoulder, 28, armAngle);
    const hand = cadJointPoint(elbow, 25, armAngle + bendSide * elbowFlex * 0.38);
    hand.y = Math.min(hand.y, -41 + Math.abs(Math.sin(gait.phase)) * 1.4);
    line(pt(shoulder.x, shoulder.y), pt(elbow.x, elbow.y), (front ? 2.5 : 2.1) * widthScale);
    line(pt(elbow.x, elbow.y), pt(hand.x, hand.y), (front ? 2.5 : 2.1) * widthScale);
  }

  function drawPanelBody(g, pt, lean, variant) {
    const bw = variant.bodyWidth || 1;
    drawPanelPolygon(g, [
      pt(-2.2 * bw + lean, -112),
      pt(2.8 * bw + lean, -112),
      pt(3.5 * bw + lean, -101),
      pt(-3 * bw + lean, -101),
    ]);
    drawPanelPolygon(g, [
      pt(-4.8 * bw + lean, -104),
      pt(5.1 * bw + lean, -104),
      pt(8 * bw + lean, -89),
      pt(7.2 * bw + lean, -62),
      pt(4.8 * bw + lean, -35),
      pt(0.6 * bw + lean, -30),
      pt(-5.2 * bw + lean, -36),
      pt(-7.8 * bw + lean, -63),
      pt(-8.3 * bw + lean, -88),
    ]);
  }

  function drawPanelHead(g, pt, lean, variant) {
    const hw = variant.headWidth || 1;
    const hh = variant.headHeight || 1;
    const hy = (y) => -122 + (y + 122) * hh;
    drawPanelPolygon(g, [
      pt(lean - 2.3 * hw, hy(-133)),
      pt(lean + 2.6 * hw, hy(-132)),
      pt(lean + 5.1 * hw, hy(-128)),
      pt(lean + 5.2 * hw, hy(-121)),
      pt(lean + 6.4 * hw, hy(-118)),
      pt(lean + 3.1 * hw, hy(-114)),
      pt(lean + 1.3 * hw, hy(-112)),
      pt(lean - 2.9 * hw, hy(-112)),
      pt(lean - 4.7 * hw, hy(-117)),
      pt(lean - 4.8 * hw, hy(-127)),
    ]);
  }

  function drawPanelPolygon(g, points) {
    if (!points.length) return;
    g.beginPath();
    g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) g.lineTo(points[i].x, points[i].y);
    g.closePath();
    g.fill();
  }

  function cadDrawFigureStudies(t) {
    const count = FIGURE_VARIANTS.length;
    if (!count || H < 420 || W < 640) return;
    const bandH = clamp(116 * viewScale, 88, 132);
    const top = H - bandH;
    cadFillPolygon([
      { x: 14 * viewScale, y: top },
      { x: W - 14 * viewScale, y: top },
      { x: W - 14 * viewScale, y: H - 8 * viewScale },
      { x: 14 * viewScale, y: H - 8 * viewScale },
    ], 255);
    cadPolygon([
      { x: 14 * viewScale, y: top },
      { x: W - 14 * viewScale, y: top },
      { x: W - 14 * viewScale, y: H - 8 * viewScale },
      { x: 14 * viewScale, y: H - 8 * viewScale },
    ], 1, false, 0);

    const left = 42 * viewScale;
    const right = W - 42 * viewScale;
    const gap = (right - left) / Math.max(1, count - 1);
    for (let i = 0; i < count; i += 1) {
      const x = left + gap * i;
      const p = { x, y: H - 26 * viewScale, projScale: 1 };
      cadDrawFigure(p, t, 0.54, false, "walker", 1, i);
      figureStudyLabels.push({ text: FIGURE_VARIANTS[i].id, x, y: top + 15 * viewScale });
    }
  }

  function drawFigureStudyLabels() {
    if (!figureStudyLabels.length) return;
    ctx.save();
    ctx.font = `${Math.round(12 * viewScale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000";
    for (const label of figureStudyLabels) {
      ctx.fillText(label.text, label.x, label.y);
    }
    ctx.restore();
  }

  function drawFigureStudyOverlay(t) {
    if (mode !== "world" || H < 420 || W < 640) return;
    const count = FIGURE_VARIANTS.length;
    const bandH = clamp(118 * viewScale, 92, 136);
    const top = H - bandH - 8 * viewScale;
    const leftEdge = 12 * viewScale;
    const rightEdge = W - 12 * viewScale;
    const bottom = H - 8 * viewScale;

    ctx.save();
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = Math.max(1, viewScale);
    ctx.fillRect(leftEdge, top, rightEdge - leftEdge, bottom - top);
    ctx.strokeRect(leftEdge, top, rightEdge - leftEdge, bottom - top);

    const left = 42 * viewScale;
    const right = W - 42 * viewScale;
    const gap = (right - left) / Math.max(1, count - 1);
    const phase = t * 2.25;
    for (let i = 0; i < count; i += 1) {
      const x = left + gap * i;
      drawFigureStudySilhouette(x, bottom - 22 * viewScale, 0.58 * viewScale, phase, cadFigureVariant(i));
      ctx.font = `${Math.round(12 * viewScale)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#000";
      ctx.fillText(FIGURE_VARIANTS[i].id, x, top + 15 * viewScale);
    }
    ctx.restore();
  }

  function drawFigureStudySilhouette(baseX, baseY, s, phase, variant) {
    const pt = (x, y) => ({ x: baseX + x * s, y: baseY + y * s });
    const line = (a, b, width, endWidth = width * 0.72) =>
      drawStudyTaperedSegment(a, b, Math.max(1, width * s), Math.max(1, endWidth * s));
    const gaits = cadWalkingGaits(phase, variant);

    ctx.fillStyle = "#000";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = Math.max(1, s * 1.2);
    ctx.beginPath();
    ctx.ellipse(baseX, baseY + 13 * s, 18 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawStudyLeg(pt, line, gaits.rearLeg, false);
    drawStudyLeg(pt, line, gaits.frontLeg, true);
    drawStudyBody(pt, 0, variant);
    drawStudyHead(pt, 0, variant);
    drawStudyArm(pt, line, gaits.rearArm, false);
    drawStudyArm(pt, line, gaits.frontArm, true);
  }

  function drawStudyTaperedSegment(a, b, widthA, widthB) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(a.x + nx * widthA * 0.5, a.y + ny * widthA * 0.5);
    ctx.lineTo(b.x + nx * widthB * 0.5, b.y + ny * widthB * 0.5);
    ctx.lineTo(b.x - nx * widthB * 0.5, b.y - ny * widthB * 0.5);
    ctx.lineTo(a.x - nx * widthA * 0.5, a.y - ny * widthA * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  function drawStudyLeg(pt, line, gait, front) {
    const widthScale = gait.variant?.legWidth || 1;
    const w = (front ? 3.4 : 2.7) * widthScale;
    line(pt(gait.hip.x, gait.hip.y), pt(gait.knee.x, gait.knee.y), w);
    line(pt(gait.knee.x, gait.knee.y), pt(gait.foot.x, gait.foot.y), w);
    line(pt(gait.foot.x, gait.foot.y), pt(gait.toe.x, gait.toe.y), (front ? 2.2 : 1.8) * widthScale);
  }

  function drawStudyArm(pt, line, gait, front) {
    const variant = gait.variant || FIGURE_VARIANTS[0];
    const armAngle = gait.armAngle ?? gait.hipAngle * (variant.armSwing || 0.74);
    const elbowFlex = cadCycleValue(gait.cycle, [
      [0, 10],
      [0.32, 8],
      [0.62, 13],
      [0.78, 18],
      [1, 10],
    ]) * (variant.elbowBend || 1);
    const bendSide = armAngle >= 0 ? 1 : -1;
    const widthScale = variant.armWidth || 1;
    const shoulder = { x: gait.side * 4.2 * (variant.bodyWidth || 1), y: -91 };
    const elbow = cadJointPoint(shoulder, 28, armAngle);
    const hand = cadJointPoint(elbow, 25, armAngle + bendSide * elbowFlex * 0.38);
    hand.y = Math.min(hand.y, -41 + Math.abs(Math.sin(gait.phase)) * 1.4);
    line(pt(shoulder.x, shoulder.y), pt(elbow.x, elbow.y), (front ? 2.5 : 2.1) * widthScale);
    line(pt(elbow.x, elbow.y), pt(hand.x, hand.y), (front ? 2.5 : 2.1) * widthScale);
  }

  function drawStudyBody(pt, lean, variant) {
    const bw = variant.bodyWidth || 1;
    drawStudyPolygon([
      pt(-2.2 * bw + lean, -112),
      pt(2.8 * bw + lean, -112),
      pt(3.5 * bw + lean, -101),
      pt(-3 * bw + lean, -101),
    ]);
    drawStudyPolygon([
      pt(-4.8 * bw + lean, -104),
      pt(5.1 * bw + lean, -104),
      pt(8 * bw + lean, -89),
      pt(7.2 * bw + lean, -62),
      pt(4.8 * bw + lean, -35),
      pt(0.6 * bw + lean, -30),
      pt(-5.2 * bw + lean, -36),
      pt(-7.8 * bw + lean, -63),
      pt(-8.3 * bw + lean, -88),
    ]);
  }

  function drawStudyHead(pt, lean, variant) {
    const hw = variant.headWidth || 1;
    const hh = variant.headHeight || 1;
    const hy = (y) => -122 + (y + 122) * hh;
    drawStudyPolygon([
      pt(lean - 2.3 * hw, hy(-133)),
      pt(lean + 2.6 * hw, hy(-132)),
      pt(lean + 5.1 * hw, hy(-128)),
      pt(lean + 5.2 * hw, hy(-121)),
      pt(lean + 6.4 * hw, hy(-118)),
      pt(lean + 3.1 * hw, hy(-114)),
      pt(lean + 1.3 * hw, hy(-112)),
      pt(lean - 2.9 * hw, hy(-112)),
      pt(lean - 4.7 * hw, hy(-117)),
      pt(lean - 4.8 * hw, hy(-127)),
    ]);
  }

  function drawStudyPolygon(points) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    ctx.fill();
  }

  function cadTaperedSegment(a, b, widthA, widthB, ink = 0) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const pts = [
      { x: a.x + nx * widthA * 0.5, y: a.y + ny * widthA * 0.5 },
      { x: b.x + nx * widthB * 0.5, y: b.y + ny * widthB * 0.5 },
      { x: b.x - nx * widthB * 0.5, y: b.y - ny * widthB * 0.5 },
      { x: a.x - nx * widthA * 0.5, y: a.y - ny * widthA * 0.5 },
    ];
    cadFillPolygon(pts, ink);
  }

  function cadDrawFigure(p, t, scale, isPlayer = false, pose = "walker", facing = 1, variantIndex = 0) {
    const variant = cadFigureVariant(variantIndex);
    const s = viewScale * scale * (p.projScale || 1);
    const figureInk = CAD_BLUE_INK;
    const moving = pose === "walker" && (!isPlayer || Math.hypot(player.vx, player.vz) > 8);
    const phase = moving ? (isPlayer ? player.walk * 0.58 : t * 2.35 + p.x * 0.013) : 0;
    const bob = moving ? -Math.pow(Math.max(0, Math.sin(phase * 2)), 0.7) * 1.25 * s : 0;
    const lean = isPlayer ? clamp(player.vx * 0.006, -1.5, 1.5) : 0;
    const pt = (x, y) => ({ x: p.x + x * s * facing, y: p.y + y * s + bob });
    const line = (a, b, width, endWidth = width * 0.72) =>
      cadTaperedSegment(a, b, Math.max(1, width * s), Math.max(1, endWidth * s), figureInk);

    if (cadShouldOutlineFigures()) {
      cadDrawFigureHalo(p, s, pt, pose, moving, phase, lean, variant);
    }
    cadEllipse(p.x, p.y + 13 * s, 20 * s, 6 * s, false, 1);

    if (pose === "seated") {
      cadDrawSeatedLegs(pt, line);
      cadDrawSeatedBody(pt, lean, figureInk, SEATED_BODY_WIDTH_SCALE);
      cadDrawSeatedHead(pt, lean, figureInk);
      cadDrawSeatedArms(pt, line);
      return;
    }

    let walkingGaits = null;
    if (pose === "walker" && moving) {
      walkingGaits = cadWalkingGaits(phase, variant);
      cadDrawWalkingLegs(pt, line, walkingGaits);
    } else {
      cadDrawStandingLimbs(pt, line, variant);
    }

    if (pose === "stoop") {
      cadDrawFigureBody(pt, lean - 4, s, facing, -7, figureInk, variant);
      cadDrawFigureHead(pt, lean - 8, s, facing, figureInk, variant);
    } else {
      cadDrawFigureBody(pt, lean, s, facing, 0, figureInk, variant);
      cadDrawFigureHead(pt, lean, s, facing, figureInk, variant);
    }

    if (walkingGaits) cadDrawWalkingArms(pt, line, walkingGaits);
  }

  function cadFigureVariant(index = 0) {
    const count = FIGURE_VARIANTS.length;
    return FIGURE_VARIANTS[((index % count) + count) % count] || FIGURE_VARIANTS[0];
  }

  function cadShouldOutlineFigures() {
    return colorMode === "mono" && projectionMode === "perspective";
  }

  function cadDrawFigureHalo(p, s, pt, pose, moving, phase, lean, variant = FIGURE_VARIANTS[0]) {
    const haloInk = 255;
    const line = (a, b, width, endWidth = width * 0.72) =>
      cadTaperedSegment(
        a,
        b,
        Math.max(1, (width + 4.8) * s),
        Math.max(1, (endWidth + 4.2) * s),
        haloInk,
      );
    const bodyHalo = (bodyLean, y = -69, rx = 15, ry = 43) => {
      const c = pt(bodyLean, y);
      cadEllipse(c.x, c.y, rx * s, ry * s, true, 1, haloInk);
    };
    const headHalo = (headLean) => {
      const c = pt(headLean, -122);
      cadEllipse(c.x, c.y, 9 * s, 13 * s, true, 1, haloInk);
    };

    cadEllipse(p.x, p.y + 13 * s, 25 * s, 9 * s, true, 1, haloInk);

    if (pose === "seated") {
      cadDrawSeatedLegs(pt, line);
      bodyHalo(lean - 6, -26, 12, 39);
      const c = pt(lean - 7, -78);
      cadEllipse(c.x, c.y, 9 * s, 12 * s, true, 1, haloInk);
      cadDrawSeatedArms(pt, line);
      return;
    }

    const gaits = pose === "walker" && moving ? cadWalkingGaits(phase, variant) : null;
    if (gaits) cadDrawWalkingLegs(pt, line, gaits);
    else cadDrawStandingLimbs(pt, line, variant);

    if (pose === "stoop") {
      bodyHalo(lean - 4, -66, 17, 42);
      headHalo(lean - 8);
    } else {
      bodyHalo(lean);
      headHalo(lean);
    }

    if (gaits) cadDrawWalkingArms(pt, line, gaits);
  }

  function cadDrawWalkingLimbs(pt, line, phase, s, variant = FIGURE_VARIANTS[0]) {
    const gaits = cadWalkingGaits(phase, variant);
    cadDrawWalkingLegs(pt, line, gaits);
    cadDrawWalkingArms(pt, line, gaits);
  }

  function cadWalkingGaits(phase, variant = FIGURE_VARIANTS[0]) {
    const left = cadGaitSide(phase, -1, variant);
    const right = cadGaitSide(phase + Math.PI, 1, variant);
    const rearLeg = left.stride < right.stride ? left : right;
    const frontLeg = rearLeg === left ? right : left;
    const leftArm = cadArmGaitFromOppositeLeg(right, -1, variant);
    const rightArm = cadArmGaitFromOppositeLeg(left, 1, variant);
    const rearArm = leftArm.armAngle < rightArm.armAngle ? leftArm : rightArm;
    const frontArm = rearArm === leftArm ? rightArm : leftArm;
    return { rearLeg, frontLeg, rearArm, frontArm };
  }

  function cadDrawWalkingLegs(pt, line, gaits) {
    cadDrawLeg(pt, line, gaits.rearLeg, false);
    cadDrawLeg(pt, line, gaits.frontLeg, true);
  }

  function cadDrawWalkingArms(pt, line, gaits) {
    cadDrawArm(pt, line, gaits.rearArm, false);
    cadDrawArm(pt, line, gaits.frontArm, true);
  }

  function cadDrawSeatedLegs(pt, line) {
    line(pt(-2.5, 5), pt(25, -3), 5.6, 4.9);
    line(pt(1.5, 10), pt(30, 2), 5.0, 4.3);
    line(pt(25, -3), pt(25, 24), 4.8, 3.7);
    line(pt(30, 2), pt(30, 26), 4.3, 3.4);
    line(pt(25, 24), pt(35, 27), 2.8, 2.1);
    line(pt(30, 26), pt(39, 27), 2.6, 2.0);
  }

  function cadDrawSeatedArms(pt, line) {
    line(pt(-10, -50), pt(4, -28), 3.2, 2.8);
    line(pt(4, -28), pt(25, -3), 3.1, 2.5);
    line(pt(-2, -49), pt(12, -24), 3.2, 2.8);
    line(pt(12, -24), pt(30, 2), 3.1, 2.5);
    line(pt(25, -3), pt(31, 0), 2.2, 1.7);
    line(pt(30, 2), pt(35, 4), 2.2, 1.7);
  }

  function cadDrawSeatedBody(pt, lean, ink = 0, widthScale = 1) {
    const sx = (x) => -7 + (x + 7) * widthScale;
    const body = [
      pt(sx(-14) + lean, -62),
      pt(sx(-2) + lean, -63),
      pt(sx(4) + lean, -49),
      pt(sx(4) + lean, -22),
      pt(sx(1) + lean, 5),
      pt(sx(-5) + lean, 16),
      pt(sx(-13) + lean, 14),
      pt(sx(-18) + lean, -1),
      pt(sx(-18) + lean, -32),
      pt(sx(-17) + lean, -51),
    ];
    cadFillPolygon(body, ink);
    cadPolygon(body, 1, false, ink);
  }

  function cadDrawSeatedHead(pt, lean, ink = 0) {
    const head = [
      pt(lean - 10.8, -88),
      pt(lean - 5.4, -87),
      pt(lean - 3, -83),
      pt(lean - 3.4, -75),
      pt(lean - 6.3, -69),
      pt(lean - 11.4, -69),
      pt(lean - 13.2, -75),
      pt(lean - 13, -83),
    ];
    cadFillPolygon(head, ink);
    cadPolygon(head, 1, false, ink);
  }

  function cadGaitSide(phase, side, variant = FIGURE_VARIANTS[0]) {
    const cycle = cadNormalizeCycle(phase);
    const swing = cycle >= 0.62;
    const swingU = swing ? (cycle - 0.62) / 0.38 : 0;
    const hipAngle = cadCycleValue(cycle, [
      [0, 16],
      [0.12, 12],
      [0.32, 3],
      [0.5, -5],
      [0.62, -3],
      [0.74, 9],
      [0.88, 18],
      [1, 16],
    ]) * (variant.gaitReach || 1);
    const kneeFlex = cadCycleValue(cycle, [
      [0, 4],
      [0.12, 9],
      [0.34, 3],
      [0.52, 6],
      [0.62, 18],
      [0.74, 34],
      [0.88, 18],
      [1, 4],
    ]) * (variant.kneeBend || 1);
    const ankleAngle = cadCycleValue(cycle, [
      [0, 0],
      [0.1, -6],
      [0.42, 6],
      [0.62, -10],
      [0.78, -3],
      [1, 0],
    ]);
    const hip = {
      x: side * (variant.stanceWidth || 0.82) + Math.sin(phase * 2) * 0.28,
      y: -50 + Math.sin(phase * 2 + Math.PI) * 0.45,
    };
    const thighLen = 42 * (variant.legLength || 1);
    const shankLen = 43 * (variant.legLength || 1);
    const strideScale = variant.strideScale || 0.62;
    const knee = cadJointPoint(hip, thighLen, hipAngle);
    const foot = cadJointPoint(knee, shankLen, hipAngle - kneeFlex);
    knee.x = hip.x + (knee.x - hip.x) * strideScale;
    foot.x = hip.x + (foot.x - hip.x) * strideScale + side * 0.35;
    const footLift = swing ? Math.sin(swingU * Math.PI) * 4.6 : 0;
    foot.y = swing ? Math.min(31, foot.y - footLift * 0.32) : 32;
    const toeDir = swing && cycle < 0.82 ? 0.72 : 1;
    const toe = {
      x: foot.x + (7.8 + Math.max(0, hipAngle) * 0.03) * toeDir,
      y: foot.y + Math.sin((ankleAngle * Math.PI) / 180) * 2.6,
    };
    const stride = foot.x;
    return { side, phase, cycle, swing, hipAngle, kneeFlex, ankleAngle, hip, knee, foot, toe, stride, variant };
  }

  function cadArmGaitFromOppositeLeg(oppositeLeg, side, variant) {
    return {
      ...oppositeLeg,
      side,
      armAngle: oppositeLeg.hipAngle * (variant.armSwing || 0.74),
      variant,
    };
  }

  function cadDrawLeg(pt, line, gait, front) {
    const widthScale = gait.variant?.legWidth || 1;
    const w = (front ? 3.4 : 2.7) * widthScale;
    line(pt(gait.hip.x, gait.hip.y), pt(gait.knee.x, gait.knee.y), w);
    line(pt(gait.knee.x, gait.knee.y), pt(gait.foot.x, gait.foot.y), w);
    line(pt(gait.foot.x, gait.foot.y), pt(gait.toe.x, gait.toe.y), (front ? 2.2 : 1.8) * widthScale);
  }

  function cadDrawArm(pt, line, gait, front) {
    const variant = gait.variant || FIGURE_VARIANTS[0];
    const armAngle = gait.armAngle ?? gait.hipAngle * (variant.armSwing || 0.74);
    const elbowFlex = cadCycleValue(gait.cycle, [
      [0, 10],
      [0.32, 8],
      [0.62, 13],
      [0.78, 18],
      [1, 10],
    ]) * (variant.elbowBend || 1);
    const bendSide = armAngle >= 0 ? 1 : -1;
    const widthScale = variant.armWidth || 1;
    const shoulder = { x: gait.side * 4.2 * (variant.bodyWidth || 1), y: -91 };
    const elbow = cadJointPoint(shoulder, 28, armAngle);
    const hand = cadJointPoint(elbow, 25, armAngle + bendSide * elbowFlex * 0.38);
    hand.y = Math.min(hand.y, -41 + Math.abs(Math.sin(gait.phase)) * 1.4);
    line(pt(shoulder.x, shoulder.y), pt(elbow.x, elbow.y), (front ? 2.5 : 2.1) * widthScale);
    line(pt(elbow.x, elbow.y), pt(hand.x, hand.y), (front ? 2.5 : 2.1) * widthScale);
  }

  function cadDrawStandingLimbs(pt, line, variant = FIGURE_VARIANTS[0]) {
    const stance = variant.stanceWidth || 0.82;
    const legW = 3 * (variant.legWidth || 1);
    const armW = 2.4 * (variant.armWidth || 1);
    line(pt(-stance, -49), pt(-stance * 1.1, 32), legW);
    line(pt(stance, -49), pt(stance * 1.1, 32), legW);
    line(pt(-stance * 1.1, 32), pt(-8, 32), 2);
    line(pt(stance * 1.1, 32), pt(8, 32), 2);
    line(pt(-4.4 * (variant.bodyWidth || 1), -91), pt(-7, -42), armW);
    line(pt(4.4 * (variant.bodyWidth || 1), -91), pt(7, -42), armW);
  }

  function cadNormalizeCycle(phase) {
    const raw = phase / (Math.PI * 2);
    return raw - Math.floor(raw);
  }

  function cadCycleValue(u, keys) {
    for (let i = 0; i < keys.length - 1; i += 1) {
      const a = keys[i];
      const b = keys[i + 1];
      if (u >= a[0] && u <= b[0]) {
        const q = (u - a[0]) / Math.max(0.0001, b[0] - a[0]);
        const eased = q * q * (3 - 2 * q);
        return lerp(a[1], b[1], eased);
      }
    }
    return keys[keys.length - 1][1];
  }

  function cadJointPoint(origin, length, angleDegrees) {
    const a = (angleDegrees * Math.PI) / 180;
    return {
      x: origin.x + Math.sin(a) * length,
      y: origin.y + Math.cos(a) * length,
    };
  }

  function cadDrawFigureBody(pt, lean, s, facing, hemLift, ink = 0, variant = FIGURE_VARIANTS[0]) {
    const bw = variant.bodyWidth || 1;
    cadFillPolygon([
      pt(-2.2 * bw + lean, -112),
      pt(2.8 * bw + lean, -112),
      pt(3.5 * bw + lean, -101),
      pt(-3 * bw + lean, -101),
    ], ink);
    const body = [
      pt(-4.8 * bw + lean, -104),
      pt(5.1 * bw + lean, -104),
      pt(8 * bw + lean, -89),
      pt(7.2 * bw + lean, -62 + hemLift),
      pt(4.8 * bw + lean, -35 + hemLift),
      pt(0.6 * bw + lean, -30 + hemLift),
      pt(-5.2 * bw + lean, -36 + hemLift),
      pt(-7.8 * bw + lean, -63 + hemLift),
      pt(-8.3 * bw + lean, -88),
    ];
    cadFillPolygon(body, ink);
    cadPolygon(body, 1, false, ink);
    cadFillPolygon([
      pt(-7.2 * bw + lean, -94),
      pt(-2.8 * bw + lean, -104),
      pt(-0.7 * bw + lean, -88),
      pt(-4.1 * bw + lean, -79),
    ], ink);
    cadFillPolygon([
      pt(7 * bw + lean, -93),
      pt(2.8 * bw + lean, -104),
      pt(0.7 * bw + lean, -88),
      pt(3.9 * bw + lean, -79),
    ], ink);
  }

  function cadDrawFigureHead(pt, lean, s, facing, ink = 0, variant = FIGURE_VARIANTS[0]) {
    const hw = variant.headWidth || 1;
    const hh = variant.headHeight || 1;
    const hy = (y) => -122 + (y + 122) * hh;
    const head = [
      pt(lean - 2.3 * hw, hy(-133)),
      pt(lean + 2.6 * hw, hy(-132)),
      pt(lean + 5.1 * hw, hy(-128)),
      pt(lean + 5.2 * hw, hy(-121)),
      pt(lean + 6.4 * hw, hy(-118)),
      pt(lean + 3.1 * hw, hy(-114)),
      pt(lean + 1.3 * hw, hy(-112)),
      pt(lean - 2.9 * hw, hy(-112)),
      pt(lean - 4.7 * hw, hy(-117)),
      pt(lean - 4.8 * hw, hy(-127)),
    ];
    cadFillPolygon(head, ink);
    cadPolygon(head, 1, false, ink);
  }

  function cadDrawWind(t) {
    for (let i = 0; i < 14; i += 1) {
      const y = ((i * 79 + t * 20) % (H + 120)) - 60;
      const x = ((i * 173 + Math.sin(t + i) * 80) % (W + 200)) - 100;
      cadDashLine(x, y, x + 130 * viewScale, y + Math.sin(i) * 12 * viewScale, 14, 18, 1);
    }
  }

  function cadDrawFrameLabels() {
    cadPolygon([
      { x: 18 * viewScale, y: 18 * viewScale },
      { x: 212 * viewScale, y: 18 * viewScale },
      { x: 212 * viewScale, y: 88 * viewScale },
      { x: 18 * viewScale, y: 88 * viewScale },
    ], 1);
  }

  function cadDrawInteriorRoom() {
    const floor = [
      projectRoom(-240, -170),
      projectRoom(240, -170),
      projectRoom(240, 205),
      projectRoom(-240, 205),
    ];
    cadPolygon(floor, 2);
    for (let x = -220; x <= 220; x += 44) {
      cadLine(projectRoom(x, -150).x, projectRoom(x, -150).y, projectRoom(x, 185).x, projectRoom(x, 185).y, 1);
    }
    for (let z = -150; z <= 185; z += 44) {
      cadLine(projectRoom(-220, z).x, projectRoom(-220, z).y, projectRoom(220, z).x, projectRoom(220, z).y, 1);
    }
    const back = [
      projectRoom(-240, -170, 0),
      projectRoom(240, -170, 0),
      projectRoom(240, -170, 118),
      projectRoom(-240, -170, 118),
    ];
    cadPolygon(back, 2);
    for (let i = 0; i < 5; i += 1) {
      const x1 = -214 + i * 88;
      cadPolygon([
        projectRoom(x1, -171, 18),
        projectRoom(x1 + 58, -171, 18),
        projectRoom(x1 + 58, -171, 95),
        projectRoom(x1, -171, 95),
      ], 1);
    }
  }

  function cadDrawInteriorBath(t) {
    const p = projectRoom(104, -78);
    cadEllipse(p.x, p.y, 76 * viewScale, 36 * viewScale, false, 2);
    for (let i = 0; i < 5; i += 1) {
      cadEllipse(
        p.x + (i - 2) * 18 * viewScale,
        p.y - 5 * viewScale + Math.sin(t * 1.8 + i) * 3 * viewScale,
        12 * viewScale,
        3.5 * viewScale,
        false,
        1,
      );
    }
  }

  function cadDrawInteriorWisp(x, z, t) {
    const p = projectRoom(x, z, 28 + Math.sin(t * 2.2) * 4);
    cadPolygon([
      { x: p.x, y: p.y - 12 * viewScale },
      { x: p.x + 9 * viewScale, y: p.y },
      { x: p.x, y: p.y + 12 * viewScale },
      { x: p.x - 9 * viewScale, y: p.y },
    ], 2);
  }

  function cadDrawSeaHouseInterior(t) {
    const floorInk = colorMode === "mono" ? 255 : [228, 221, 184];
    const wallInk = colorMode === "mono" ? 255 : [239, 238, 222];
    const lineInk = cadSeaWhiteLineInk();
    const floor = [
      projectRoom(-240, -170),
      projectRoom(240, -170),
      projectRoom(240, 205),
      projectRoom(-240, 205),
    ];
    cadFillPolygon(floor, floorInk);
    cadPolygon(floor, 2, false, lineInk);
    for (let x = -220; x <= 220; x += 44) {
      cadLine(projectRoom(x, -150).x, projectRoom(x, -150).y, projectRoom(x, 185).x, projectRoom(x, 185).y, 1, cadSeaSandLineInk());
    }
    for (let z = -150; z <= 185; z += 44) {
      cadLine(projectRoom(-220, z).x, projectRoom(-220, z).y, projectRoom(220, z).x, projectRoom(220, z).y, 1, cadSeaSandLineInk());
    }

    const back = [
      projectRoom(-240, -170, 0),
      projectRoom(240, -170, 0),
      projectRoom(240, -170, 132),
      projectRoom(-240, -170, 132),
    ];
    cadFillPolygon(back, wallInk);
    cadPolygon(back, 2, false, lineInk);
    for (let i = 0; i < 4; i += 1) {
      const x1 = -196 + i * 104;
      const window = [
        projectRoom(x1, -171, 28),
        projectRoom(x1 + 70, -171, 28),
        projectRoom(x1 + 70, -171, 108),
        projectRoom(x1, -171, 108),
      ];
      cadFillPolygon(window, cadSeaWhiteGlassInk());
      cadPolygon(window, 1, false, lineInk);
      const mid = projectRoom(x1 + 35, -172, 28);
      const top = projectRoom(x1 + 35, -172, 108);
      cadLine(mid.x, mid.y, top.x, top.y, 1, lineInk);
    }

    const counter = [
      projectRoom(-92, 8, 0),
      projectRoom(74, 8, 0),
      projectRoom(98, 54, 0),
      projectRoom(-70, 54, 0),
    ];
    cadFillPolygon(counter, colorMode === "mono" ? 255 : [222, 213, 178]);
    cadPolygon(counter, 1, false, lineInk);
    const top = [
      projectRoom(-92, 8, 36),
      projectRoom(74, 8, 36),
      projectRoom(98, 54, 36),
      projectRoom(-70, 54, 36),
    ];
    cadFillPolygon(top, colorMode === "mono" ? 255 : [240, 232, 199]);
    cadPolygon(top, 1, false, lineInk);

    cadDrawTropicalJuice(-42, 18, t);
    const exitA = projectRoom(-50, 205, 0);
    const exitB = projectRoom(50, 205, 0);
    cadDashLine(exitA.x, exitA.y, exitB.x, exitB.y, 10, 8, 2, lineInk);
  }

  function cadDrawTropicalJuice(x, z, t) {
    const p = projectRoom(x, z, 54);
    const s = viewScale;
    const glass = [
      { x: p.x - 16 * s, y: p.y - 36 * s },
      { x: p.x + 16 * s, y: p.y - 36 * s },
      { x: p.x + 11 * s, y: p.y + 8 * s },
      { x: p.x - 11 * s, y: p.y + 8 * s },
    ];
    cadFillPolygon(glass, colorMode === "mono" ? 255 : [231, 248, 238]);
    cadPolygon(glass, 1, false, cadSeaWhiteLineInk());
    const juice = [
      { x: p.x - 13 * s, y: p.y - 22 * s },
      { x: p.x + 13 * s, y: p.y - 22 * s },
      { x: p.x + 9 * s, y: p.y + 5 * s },
      { x: p.x - 9 * s, y: p.y + 5 * s },
    ];
    cadFillPolygon(juice, cadTropicalJuiceInk());
    cadEllipse(p.x, p.y - 24 * s, 13 * s, 4 * s, true, 1, cadTropicalJuiceLightInk());
    cadLine(p.x + 4 * s, p.y - 42 * s, p.x + 30 * s, p.y - 74 * s, 2, cadTropicalStrawInk());
    const umbY = p.y - 74 * s + Math.sin(t * 1.1) * s;
    cadFillPolygon([
      { x: p.x + 18 * s, y: umbY },
      { x: p.x + 42 * s, y: umbY - 8 * s },
      { x: p.x + 33 * s, y: umbY + 12 * s },
    ], cadFlowerInk(0.93));
    cadLine(p.x + 30 * s, p.y - 74 * s, p.x + 34 * s, p.y - 40 * s, 1, cadTropicalStrawInk());
  }

  function cadIsoBox(x, z, w, d, h, wallInk = null, sideInk = null, topInk = null, lineInk = 0) {
    const p0 = project(x - w / 2, z - d / 2, 0);
    const p1 = project(x + w / 2, z - d / 2, 0);
    const p2 = project(x + w / 2, z + d / 2, 0);
    const p3 = project(x - w / 2, z + d / 2, 0);
    const t0 = project(x - w / 2, z - d / 2, h);
    const t1 = project(x + w / 2, z - d / 2, h);
    const t2 = project(x + w / 2, z + d / 2, h);
    const t3 = project(x - w / 2, z + d / 2, h);
    if (topInk !== null) cadFillPolygon([t0, t1, t2, t3], topInk);
    if (wallInk !== null) cadFillPolygon([t1, p1, p2, t2], wallInk);
    if (sideInk !== null) cadFillPolygon([t3, t2, p2, p3], sideInk);
    cadPolygon([t0, t1, t2, t3], 2, false, lineInk);
    cadPolygon([t1, p1, p2, t2], 1, false, lineInk);
    cadPolygon([t3, t2, p2, p3], 1, false, lineInk);
    cadLine(t0.x, t0.y, p0.x, p0.y, 1, lineInk);
    cadLine(t1.x, t1.y, p1.x, p1.y, 1, lineInk);
    cadLine(t2.x, t2.y, p2.x, p2.y, 1, lineInk);
    cadLine(t3.x, t3.y, p3.x, p3.y, 1, lineInk);
  }

  function cadDrawRoof(x, z, w, d, y, h, roofInk = null, lineInk = 0) {
    const top = [
      project(x - w / 2, z - d / 2, y + h),
      project(x + w / 2, z - d / 2, y + h),
      project(x + w / 2, z + d / 2, y + h),
      project(x - w / 2, z + d / 2, y + h),
    ];
    const low = [
      project(x - w / 2, z + d / 2, y),
      project(x + w / 2, z + d / 2, y),
      project(x + w / 2, z - d / 2, y),
      project(x - w / 2, z - d / 2, y),
    ];
    if (roofInk !== null) {
      cadFillPolygon([top[0], top[1], low[2], low[3]], roofInk);
      cadFillPolygon([top[3], top[2], low[1], low[0]], roofInk);
    }
    cadPolygon([top[0], top[1], low[2], low[3]], 2, false, lineInk);
    cadPolygon([top[3], top[2], low[1], low[0]], 2, false, lineInk);
    for (let i = 0; i <= 7; i += 1) {
      const u = i / 7;
      const a = { x: lerp(top[0].x, top[1].x, u), y: lerp(top[0].y, top[1].y, u) };
      const b = { x: lerp(low[3].x, low[2].x, u), y: lerp(low[3].y, low[2].y, u) };
      cadDashLine(a.x, a.y, b.x, b.y, 13, 9, 1, lineInk);
    }
  }

  function cadDrawRoofFascia(x, z, w, d, y, drop, fillInk = null, lineInk = 0) {
    const frontTop = [
      project(x - w / 2, z + d / 2, y),
      project(x + w / 2, z + d / 2, y),
    ];
    const frontLow = [
      project(x - w / 2, z + d / 2, y - drop),
      project(x + w / 2, z + d / 2, y - drop),
    ];
    const sideTop = [
      project(x + w / 2, z - d / 2, y),
      project(x + w / 2, z + d / 2, y),
    ];
    const sideLow = [
      project(x + w / 2, z - d / 2, y - drop),
      project(x + w / 2, z + d / 2, y - drop),
    ];
    if (fillInk !== null) {
      cadFillPolygon([frontTop[0], frontTop[1], frontLow[1], frontLow[0]], fillInk);
      cadFillPolygon([sideTop[0], sideTop[1], sideLow[1], sideLow[0]], fillInk);
    }
    cadPolygon([frontTop[0], frontTop[1], frontLow[1], frontLow[0]], 1, false, lineInk);
    cadPolygon([sideTop[0], sideTop[1], sideLow[1], sideLow[0]], 1, false, lineInk);
  }

  function cadFaceRect(x1, x2, z, y1, y2, fillInk = null, lineInk = 0) {
    const pts = [
      project(x1, z, y1),
      project(x2, z, y1),
      project(x2, z, y2),
      project(x1, z, y2),
    ];
    if (fillInk !== null && fillInk !== false) cadFillPolygon(pts, fillInk);
    cadPolygon(pts, 1, false, lineInk);
  }

  function cadSideFaceRect(x, z1, z2, y1, y2, fillInk = null, lineInk = 0) {
    const pts = [
      project(x, z1, y1),
      project(x, z2, y1),
      project(x, z2, y2),
      project(x, z1, y2),
    ];
    if (fillInk !== null && fillInk !== false) cadFillPolygon(pts, fillInk);
    cadPolygon(pts, 1, false, lineInk);
  }

  function renderWorld(t) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#16251f");
    sky.addColorStop(0.52, "#253e31");
    sky.addColorStop(1, "#18262b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    drawGround(t);
    drawRiver(t);
    drawPaths(t);
    drawGrass(t);

    const drawables = [];

    addBridge(drawables, t);
    addInn(drawables, t);
    addLaocoon(drawables, t);

    for (const stone of stones) {
      const p = project(stone.x, stone.z);
      if (!onScreen(p, 80)) continue;
      drawables.push({
        sort: stone.x + stone.z + 2,
        draw: () => drawStone(stone, t),
      });
    }

    for (const tree of trees) {
      const p = project(tree.x, tree.z, tree.height);
      if (!onScreen(p, 170)) continue;
      drawables.push({
        sort: tree.x + tree.z + 25,
        draw: () => drawTree(tree, t),
      });
    }

    for (const spirit of shadows) {
      const p = project(spirit.x, spirit.z);
      if (!onScreen(p, 120)) continue;
      drawables.push({
        sort: spirit.x + spirit.z + 30,
        draw: () =>
          drawShadowFigure(project(spirit.x, spirit.z), t, spirit.scale, 0.82, false, spirit.pose, spirit.facing),
      });
    }

    for (const memory of memories) {
      if (memoryInterior(memory) || memory.collected) continue;
      const p = project(memory.x, memory.z, 14);
      if (!onScreen(p, 110)) continue;
      drawables.push({
        sort: memory.x + memory.z + 32,
        draw: () => drawMemoryWisp(memory.x, memory.z, t),
      });
    }

    drawables.push({
      sort: player.x + player.z + 34,
      draw: () => drawPlayer(project(player.x, player.z), t),
    });

    drawables.sort((a, b) => a.sort - b.sort);
    for (const item of drawables) item.draw();

    drawWind(t);
  }

  function drawGround(t) {
    const corners = [
      project(-920, -920),
      project(920, -920),
      project(920, 920),
      project(-920, 920),
    ];
    const ground = ctx.createLinearGradient(0, H * 0.18, W, H);
    ground.addColorStop(0, "#20382a");
    ground.addColorStop(0.48, "#2c4b35");
    ground.addColorStop(1, "#172a2a");
    polygon(corners, ground);

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = "#b7cf96";
    ctx.lineWidth = 1;
    for (let z = -840; z <= 840; z += 84) {
      ctx.beginPath();
      for (let x = -840; x <= 840; x += 44) {
        const y = terrainHeight(x, z) * 0.34;
        const p = project(x, z, y);
        if (x === -840) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.08;
    for (let x = -840; x <= 840; x += 126) {
      ctx.beginPath();
      for (let z = -840; z <= 840; z += 46) {
        const y = terrainHeight(x, z) * 0.28;
        const p = project(x, z, y);
        if (z === -840) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();

    const moon = project(-650, -620, 320);
    ctx.save();
    ctx.globalAlpha = 0.24;
    radialCircle(moon.x, moon.y, 92 * viewScale, "rgba(239, 222, 169, 0.18)", "rgba(239, 222, 169, 0)");
    ctx.restore();
  }

  function drawRiver(t) {
    const points = [];
    for (let z = RIVER_Z_MIN; z <= RIVER_Z_MAX; z += 34) {
      points.push({ x: riverX(z), z });
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    drawProjectedStroke(points, riverWidth(0) * 1.22 * viewScale, "rgba(26, 37, 34, 0.76)");
    drawProjectedStroke(points, riverWidth(0) * 1.08 * viewScale, "rgba(76, 74, 55, 0.58)");

    const waterGradient = ctx.createLinearGradient(0, H * 0.2, W, H);
    waterGradient.addColorStop(0, "#2d7477");
    waterGradient.addColorStop(0.5, "#63bbb0");
    waterGradient.addColorStop(1, "#204f63");
    drawProjectedStroke(points, riverWidth(0) * 0.88 * viewScale, waterGradient);

    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.5 * viewScale;
    ctx.strokeStyle = "#c6ebdc";
    for (let i = 0; i < 34; i += 1) {
      const z = -820 + i * 50;
      const x = riverX(z) + Math.sin(t * 1.6 + i) * riverWidth(z) * 0.22;
      const p1 = project(x - 34, z + Math.sin(i) * 6);
      const p2 = project(x + 34, z + Math.cos(i) * 6);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPaths(t) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const paths = [
      [
        { x: -420, z: 122 },
        { x: -236, z: 120 },
        { x: riverX(BRIDGE_Z) - 118, z: BRIDGE_Z + 12 },
        { x: riverX(BRIDGE_Z) + 118, z: BRIDGE_Z - 8 },
        { x: 232, z: -72 },
        { x: INN.x - 22, z: INN.z + 118 },
      ],
      [
        { x: riverX(BRIDGE_Z) + 70, z: BRIDGE_Z - 28 },
        { x: 74, z: 142 },
        { x: LAOCOON.x, z: LAOCOON.z + 80 },
      ],
    ];

    for (const path of paths) {
      drawProjectedStroke(path, 30 * viewScale, "rgba(42, 45, 36, 0.58)");
      drawProjectedStroke(path, 18 * viewScale, "rgba(126, 115, 83, 0.34)");
      ctx.globalAlpha = 0.38;
      ctx.strokeStyle = "rgba(219, 203, 142, 0.28)";
      ctx.lineWidth = 1;
      for (let i = 0; i < path.length - 1; i += 1) {
        const a = path[i];
        const b = path[i + 1];
        const steps = 9;
        for (let s = 0; s <= steps; s += 1) {
          const u = s / steps;
          const x = lerp(a.x, b.x, u) + Math.sin(t + i * 3 + s) * 3;
          const z = lerp(a.z, b.z, u) + Math.cos(t * 0.9 + s) * 3;
          const p = project(x, z, 1);
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, 1.8 * viewScale, 1 * viewScale, 0, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(221, 210, 160, 0.24)";
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawGrass(t) {
    ctx.save();
    ctx.lineCap = "round";
    for (const blade of grass) {
      const p = project(blade.x, blade.z);
      if (!onScreen(p, 26)) continue;
      const wave = Math.sin(t * 2.05 + blade.phase + blade.x * 0.018) * blade.size * 0.21;
      const h = blade.size * viewScale;
      const color = blade.tint > 0.55 ? "#7eaa68" : blade.tint > 0.24 ? "#4e794e" : "#9baa65";
      ctx.globalAlpha = blade.tint > 0.9 ? 0.78 : 0.58;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, 1.2 * viewScale);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(p.x + wave * 0.4, p.y - h * 0.48, p.x + wave, p.y - h);
      ctx.stroke();
      if (blade.flower) {
        ctx.globalAlpha = 0.84;
        ctx.fillStyle = blade.tint > 0.84 ? "#d4b14d" : blade.tint > 0.62 ? "#c58399" : "#e2e5b7";
        ctx.beginPath();
        ctx.ellipse(p.x + wave, p.y - h - 1, 2.1 * viewScale, 1.6 * viewScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function addBridge(drawables, t) {
    drawables.push({
      sort: riverX(BRIDGE_Z) + BRIDGE_Z + 24,
      draw: () => drawBridge(t),
    });
  }

  function drawBridge(t) {
    const cx = riverX(BRIDGE_Z);
    const z = BRIDGE_Z;
    const w = 260;
    const d = 72;
    const h = 14;
    const a = project(cx - w / 2, z - d / 2, h);
    const b = project(cx + w / 2, z - d / 2, h);
    const c = project(cx + w / 2, z + d / 2, h);
    const dpt = project(cx - w / 2, z + d / 2, h);
    polygon([a, b, c, dpt], "#604b31", "rgba(248, 219, 147, 0.24)");

    ctx.save();
    ctx.lineWidth = 2 * viewScale;
    ctx.strokeStyle = "rgba(35, 23, 18, 0.55)";
    for (let x = cx - w / 2 + 18; x < cx + w / 2; x += 23) {
      const p1 = project(x, z - d / 2 + 5, h + 1);
      const p2 = project(x, z + d / 2 - 5, h + 1);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#8b6c3d";
    ctx.lineWidth = 5 * viewScale;
    for (const rz of [-d / 2 - 9, d / 2 + 9]) {
      const p1 = project(cx - w / 2 - 8, z + rz, h + 24);
      const p2 = project(cx + w / 2 + 8, z + rz, h + 24);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      for (let x = cx - w / 2; x <= cx + w / 2; x += 62) {
        const base = project(x, z + rz, h);
        const top = project(x, z + rz, h + 34);
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.lineTo(top.x, top.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function addInn(drawables, t) {
    const pieces = [
      { x: INN.x, z: INN.z, w: 245, d: 158, h: 84, roof: 24, label: "main" },
      { x: INN.x - 132, z: INN.z + 42, w: 102, d: 120, h: 62, roof: 19, label: "left" },
      { x: INN.x + 138, z: INN.z + 20, w: 92, d: 106, h: 68, roof: 18, label: "right" },
    ];

    drawables.push({
      sort: INN.x + INN.z + 8,
      draw: () => drawHotSpring(t),
    });

    for (const piece of pieces) {
      drawables.push({
        sort: piece.x + piece.z + piece.d * 0.5,
        draw: () => drawInnPiece(piece, t),
      });
    }
  }

  function drawInnPiece(piece, t) {
    drawIsoBox(piece.x, piece.z, piece.w, piece.d, piece.h, {
      top: "#6b5141",
      right: "#4f3b34",
      front: "#352a28",
      stroke: "rgba(246, 215, 166, 0.14)",
    });
    drawRoof(piece.x, piece.z, piece.w + 36, piece.d + 34, piece.h + 4, piece.roof);

    const frontZ = piece.z + piece.d / 2 + 0.5;
    const windowCount = piece.label === "main" ? 4 : 2;
    for (let i = 0; i < windowCount; i += 1) {
      const wx = piece.x - piece.w * 0.34 + i * (piece.w * 0.68) / Math.max(1, windowCount - 1);
      drawFaceRect(wx - 16, wx + 16, frontZ, 22, 54, "rgba(232, 178, 93, 0.62)");
      drawFaceMullions(wx - 16, wx + 16, frontZ, 22, 54);
    }

    if (piece.label === "main") {
      drawFaceRect(piece.x - 24, piece.x + 22, frontZ + 1, 0, 58, "rgba(9, 8, 8, 0.82)");
      const n1 = project(piece.x - 38, frontZ + 5, 64);
      const n2 = project(piece.x + 37, frontZ + 5, 64);
      const n3 = project(piece.x + 25, frontZ + 5, 24);
      const n4 = project(piece.x - 26, frontZ + 5, 24);
      polygon([n1, n2, n3, n4], "rgba(81, 36, 45, 0.75)");
      const lanternLeft = project(piece.x - 58, frontZ + 7, 42);
      const lanternRight = project(piece.x + 56, frontZ + 7, 42);
      drawLantern(lanternLeft.x, lanternLeft.y, t + 1.1);
      drawLantern(lanternRight.x, lanternRight.y, t + 2.2);
    }
  }

  function drawHotSpring(t) {
    const cx = INN.x + 132;
    const cz = INN.z + 124;
    const p = project(cx, cz, 0);
    const rx = 86 * viewScale;
    const ry = 35 * viewScale;

    ctx.save();
    ctx.fillStyle = "rgba(32, 29, 27, 0.62)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 5 * viewScale, rx + 11, ry + 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5e665f";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    const water = ctx.createRadialGradient(p.x - rx * 0.25, p.y - ry * 0.18, 2, p.x, p.y, rx);
    water.addColorStop(0, "rgba(198, 237, 219, 0.85)");
    water.addColorStop(0.55, "rgba(83, 158, 145, 0.82)");
    water.addColorStop(1, "rgba(39, 74, 81, 0.94)");
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 4 * viewScale, rx - 12, ry - 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(238, 255, 232, 0.38)";
    ctx.lineWidth = 1.4 * viewScale;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      const yy = p.y - 7 * viewScale + Math.sin(t * 1.6 + i) * 4 * viewScale;
      ctx.ellipse(p.x + (i - 2.5) * 20 * viewScale, yy, 17 * viewScale, 4 * viewScale, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const puff of steam) drawSteamPuff(puff, t, 0.7);
    ctx.restore();
  }

  function drawLantern(x, y, t) {
    ctx.save();
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 32 * viewScale);
    glow.addColorStop(0, "rgba(255, 206, 115, 0.42)");
    glow.addColorStop(1, "rgba(255, 206, 115, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 34 * viewScale, y - 34 * viewScale, 68 * viewScale, 68 * viewScale);
    ctx.fillStyle = `rgba(214, ${Math.floor(116 + Math.sin(t * 5) * 20)}, 72, 0.92)`;
    ctx.strokeStyle = "rgba(55, 31, 24, 0.72)";
    ctx.lineWidth = 1.4 * viewScale;
    ctx.beginPath();
    ctx.ellipse(x, y, 8 * viewScale, 12 * viewScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function addLaocoon(drawables, t) {
    drawables.push({
      sort: LAOCOON.x + LAOCOON.z + 54,
      draw: () => drawLaocoon(t),
    });
  }

  function drawLaocoon(t) {
    const base = project(LAOCOON.x, LAOCOON.z);
    drawIsoBox(LAOCOON.x, LAOCOON.z, 94, 62, 26, {
      top: "#a8a996",
      right: "#767c72",
      front: "#626961",
      stroke: "rgba(245, 242, 216, 0.24)",
    });
    drawIsoBox(LAOCOON.x, LAOCOON.z - 1, 64, 42, 38, {
      top: "#c7c6af",
      right: "#8e9387",
      front: "#777e75",
      stroke: "rgba(247, 247, 226, 0.28)",
    });

    const p = project(LAOCOON.x, LAOCOON.z, 42);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(viewScale, viewScale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.globalAlpha = 0.32;
    radialCircle(0, -45, 72, "rgba(239, 231, 188, 0.28)", "rgba(239, 231, 188, 0)");

    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#d5d0b8";
    ctx.fillStyle = "#bfc0ad";
    ctx.lineWidth = 7;
    humanStatue(0, -42, 1.05, t, true);
    ctx.lineWidth = 5;
    humanStatue(-28, -28, 0.72, t + 1.8, false);
    humanStatue(31, -25, 0.68, t + 2.4, false);

    ctx.strokeStyle = "#9da08e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-54, -12);
    ctx.bezierCurveTo(-28, -60, 3, -12, 28, -71);
    ctx.bezierCurveTo(41, -101, 66, -73, 42, -36);
    ctx.stroke();
    ctx.strokeStyle = "#d0cdb8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-50, -10);
    ctx.bezierCurveTo(-24, -57, 6, -8, 30, -67);
    ctx.bezierCurveTo(39, -93, 59, -69, 39, -39);
    ctx.stroke();

    ctx.fillStyle = "rgba(30, 28, 23, 0.34)";
    ctx.font = "10px serif";
    ctx.textAlign = "center";
    ctx.fillText("LAOCOON", 0, 19);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = "#ece2b7";
    ctx.lineWidth = 1.2 * viewScale;
    for (let i = 0; i < 7; i += 1) {
      const a = t * 0.15 + i * Math.PI * 2 / 7;
      const p1 = project(LAOCOON.x + Math.cos(a) * 82, LAOCOON.z + Math.sin(a) * 56, 2);
      const p2 = project(LAOCOON.x + Math.cos(a + 0.34) * 100, LAOCOON.z + Math.sin(a + 0.34) * 68, 2);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#edf1c6";
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 8 * viewScale, 118 * viewScale, 52 * viewScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function humanStatue(x, y, s, t, central) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const sway = Math.sin(t * 0.8) * 0.8;
    ctx.beginPath();
    ctx.arc(0, -42, central ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -33);
    ctx.lineTo(-8 + sway, -12);
    ctx.lineTo(-3, 8);
    ctx.moveTo(0, -33);
    ctx.lineTo(9 + sway, -12);
    ctx.lineTo(2, 8);
    ctx.moveTo(-6, -24);
    ctx.lineTo(-24, -35 + sway);
    ctx.moveTo(6, -23);
    ctx.lineTo(23, -47 - sway);
    ctx.stroke();
    ctx.restore();
  }

  function drawMemoryWisp(x, z, t) {
    const p = project(x, z, 24 + Math.sin(t * 2.4 + x) * 5);
    ctx.save();
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 38 * viewScale);
    glow.addColorStop(0, "rgba(249, 234, 170, 0.5)");
    glow.addColorStop(1, "rgba(249, 234, 170, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(p.x - 42 * viewScale, p.y - 42 * viewScale, 84 * viewScale, 84 * viewScale);
    ctx.fillStyle = "#f3df92";
    ctx.strokeStyle = "rgba(66, 45, 33, 0.38)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 18 * viewScale);
    ctx.quadraticCurveTo(p.x + 12 * viewScale, p.y - 2 * viewScale, p.x, p.y + 16 * viewScale);
    ctx.quadraticCurveTo(p.x - 11 * viewScale, p.y - 1 * viewScale, p.x, p.y - 18 * viewScale);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawStone(stone, t) {
    const p = project(stone.x, stone.z, 2);
    const r = stone.r * viewScale;
    ctx.save();
    ctx.fillStyle = "rgba(8, 10, 8, 0.25)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + r * 0.28, r * 1.15, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createLinearGradient(p.x - r, p.y - r, p.x + r, p.y + r);
    g.addColorStop(0, "#a9ab98");
    g.addColorStop(0.42, "#7d8379");
    g.addColorStop(1, "#4b5554");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r, r * 0.56, Math.sin(stone.phase) * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = "#e6e1bb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(p.x - r * 0.28, p.y - r * 0.12, r * 0.26, Math.PI * 0.95, Math.PI * 1.78);
    ctx.stroke();
    ctx.restore();
  }

  function drawTree(tree, t) {
    const base = project(tree.x, tree.z);
    const sway = Math.sin(t * 1.25 + tree.phase) * 5.5 * viewScale;
    const h = tree.height * viewScale;
    const crown = tree.crown * viewScale;
    ctx.save();
    ctx.fillStyle = "rgba(5, 8, 6, 0.28)";
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 5 * viewScale, crown * 0.78, crown * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#3c2d24";
    ctx.lineWidth = Math.max(3, 6 * viewScale);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.quadraticCurveTo(base.x + tree.lean * 12 * viewScale, base.y - h * 0.48, base.x + sway * 0.3, base.y - h);
    ctx.stroke();

    if (tree.kind === "cedar") {
      drawCedar(base.x + sway, base.y - h * 0.86, crown, h, tree.phase);
    } else {
      drawBroadleaf(base.x + sway, base.y - h * 0.86, crown, tree.phase);
    }
    ctx.restore();
  }

  function drawCedar(x, y, crown, h, phase) {
    const colors = ["#1e3f2e", "#355d3b", "#6d8c55"];
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.9 - i * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.35 - i * crown * 0.16);
      ctx.lineTo(x + crown * (0.95 - i * 0.12), y + i * crown * 0.16);
      ctx.lineTo(x - crown * (0.95 - i * 0.12), y + i * crown * 0.16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawBroadleaf(x, y, crown, phase) {
    const colors = ["#2d5834", "#476b40", "#7a9860"];
    for (let i = 0; i < 7; i += 1) {
      const a = i * 1.72 + phase;
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.ellipse(
        x + Math.cos(a) * crown * 0.34,
        y + Math.sin(a) * crown * 0.22,
        crown * (0.62 + (i % 2) * 0.16),
        crown * (0.42 + (i % 3) * 0.06),
        a * 0.16,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPlayer(p, t) {
    drawShadowFigure(p, t, 1.2, 0.98, true, "walker", player.vx < -4 ? -1 : 1);
  }

  function drawShadowFigure(p, t, scale, alpha, isPlayer = false, pose = "walker", facing = 1) {
    const s = viewScale * scale;
    const gait = isPlayer ? Math.sin(player.walk) : Math.sin(t * 1.45 + p.x * 0.018);
    const bob = pose === "walker" ? Math.abs(gait) * 2.2 * s : Math.sin(t + p.y) * 0.7 * s;
    const lean = isPlayer ? clamp(player.vx * 0.02, -3, 3) : Math.sin(t * 0.9 + p.x) * 1.8;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.scale(s * facing, s);

    ctx.globalAlpha = 0.28 * alpha;
    ctx.fillStyle = "#020302";
    ctx.beginPath();
    ctx.ellipse(0, 8, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.18 * alpha;
    ctx.strokeStyle = "#edf0d0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-28, 8);
    ctx.lineTo(22, 22);
    ctx.moveTo(-18, 15);
    ctx.lineTo(33, 3);
    ctx.stroke();

    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#020202";
    ctx.strokeStyle = "#020202";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (pose === "seated") {
      drawCadSeatedPerson(lean, gait, isPlayer);
    } else if (pose === "stoop") {
      drawCadStoopingPerson(lean, gait, isPlayer);
    } else {
      drawCadStandingPerson(lean, gait, isPlayer, pose === "standing");
    }

    if (isPlayer) {
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = "#f0e6bb";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lean - 10, -74);
      ctx.lineTo(lean - 4, -82);
      ctx.lineTo(lean + 8, -80);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCadStandingPerson(lean, gait, isPlayer, still) {
    const stride = still ? 0 : gait;
    drawCadLeg(-6, -26, -10 - stride * 4, -4, -17 - stride * 9, 16);
    drawCadLeg(7, -26, 9 + stride * 5, -3, 15 + stride * 10, 15);
    drawCadArm(-10, -56, -20 - stride * 4, -32, -17 - stride * 6, -13, isPlayer ? 7 : 6);
    drawCadArm(10, -55, 18 + stride * 4, -34, 16 + stride * 7, -17, isPlayer ? 7 : 6);
    drawCadCoat(lean, isPlayer ? 1.04 : 0.94);
    drawCadHead(lean + 1, -86, isPlayer ? 13 : 11.5);
  }

  function drawCadStoopingPerson(lean, gait, isPlayer) {
    ctx.save();
    ctx.rotate(-0.12);
    drawCadLeg(-7, -25, -13, -4, -21, 15);
    drawCadLeg(7, -24, 11, -1, 18, 15);
    drawCadArm(-12, -52, -25, -28, -25, -6, 7);
    drawCadArm(10, -50, 20, -32, 23, -10, 6);
    drawCadCoat(lean - 3, isPlayer ? 1 : 0.92, -7);
    drawCadHead(lean - 7, -83, 11.5);
    ctx.restore();
  }

  function drawCadSeatedPerson(lean, gait, isPlayer) {
    drawCadLeg(-3, 5, 25, -3, 25, 24, 9);
    drawCadLeg(2, 10, 30, 2, 30, 26, 8);
    drawCadCoat(lean - 7, isPlayer ? 0.74 : 0.68, 12);
    drawCadHead(lean - 7, -68, 9.2);
    drawCadArm(-10, -48, 5, -27, 25, -3, 6);
    drawCadArm(-2, -47, 12, -23, 30, 2, 6);
  }

  function drawCadCoat(lean, size = 1, hemLift = 0) {
    ctx.beginPath();
    ctx.moveTo(lean - 9 * size, -72);
    ctx.lineTo(lean + 8 * size, -72);
    ctx.bezierCurveTo(lean + 18 * size, -58, lean + 19 * size, -38, lean + 13 * size, -21 + hemLift);
    ctx.lineTo(lean + 5 * size, 0 + hemLift);
    ctx.lineTo(lean - 11 * size, 0 + hemLift);
    ctx.lineTo(lean - 17 * size, -20 + hemLift);
    ctx.bezierCurveTo(lean - 20 * size, -42, lean - 19 * size, -60, lean - 9 * size, -72);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha *= 0.8;
    ctx.strokeStyle = "rgba(239, 237, 212, 0.28)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lean - 8 * size, -68);
    ctx.lineTo(lean - 13 * size, -23 + hemLift);
    ctx.moveTo(lean + 7 * size, -67);
    ctx.lineTo(lean + 9 * size, -23 + hemLift);
    ctx.stroke();
    ctx.globalAlpha /= 0.8;
  }

  function drawCadHead(x, y, radius) {
    const points = 8;
    ctx.beginPath();
    for (let i = 0; i < points; i += 1) {
      const a = -Math.PI / 2 + (i / points) * Math.PI * 2;
      const px = x + Math.cos(a) * radius * (i % 2 ? 0.92 : 1);
      const py = y + Math.sin(a) * radius * (i % 2 ? 0.94 : 1);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawCadArm(x1, y1, x2, y2, x3, y3, width) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x3, y3, width * 0.5, width * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCadLeg(x1, y1, x2, y2, x3, y3, width = 8) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
    ctx.lineWidth = width * 0.75;
    ctx.beginPath();
    ctx.moveTo(x3 - 6, y3 + 1);
    ctx.lineTo(x3 + 8, y3 + 1);
    ctx.stroke();
  }

  function renderInterior(t) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1f1717");
    bg.addColorStop(0.55, "#302823");
    bg.addColorStop(1, "#111718");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawInteriorRoom(t);
    const drawables = [];
    drawables.push({
      sort: -100,
      draw: () => drawInteriorBath(t),
    });
    for (const memory of memories) {
      if (memoryInterior(memory) !== interiorKind || memory.collected) continue;
      drawables.push({
        sort: memory.x + memory.z + 15,
        draw: () => drawInteriorWisp(memory.x, memory.z, t),
      });
    }
    drawables.push({
      sort: player.roomX + player.roomZ + 34,
      draw: () => drawShadowFigure(projectRoom(player.roomX, player.roomZ), t, 1.12, 0.94, true),
    });
    drawables.sort((a, b) => a.sort - b.sort);
    for (const item of drawables) item.draw();
    drawInteriorSteam(t);
  }

  function drawInteriorRoom(t) {
    const floor = [
      projectRoom(-240, -170),
      projectRoom(240, -170),
      projectRoom(240, 205),
      projectRoom(-240, 205),
    ];
    polygon(floor, "#705940", "rgba(245, 218, 160, 0.22)");

    ctx.save();
    ctx.strokeStyle = "rgba(39, 27, 22, 0.5)";
    ctx.lineWidth = 1.2 * viewScale;
    for (let x = -220; x <= 220; x += 44) {
      const a = projectRoom(x, -150, 1);
      const b = projectRoom(x, 185, 1);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let z = -150; z <= 185; z += 44) {
      const a = projectRoom(-220, z, 1);
      const b = projectRoom(220, z, 1);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    const back = [
      projectRoom(-240, -170, 0),
      projectRoom(240, -170, 0),
      projectRoom(240, -170, 118),
      projectRoom(-240, -170, 118),
    ];
    polygon(back, "#4d3d35", "rgba(236, 210, 150, 0.16)");
    for (let i = 0; i < 5; i += 1) {
      const x1 = -214 + i * 88;
      const a = projectRoom(x1, -171, 18);
      const b = projectRoom(x1 + 58, -171, 18);
      const c = projectRoom(x1 + 58, -171, 95);
      const d = projectRoom(x1, -171, 95);
      polygon([a, b, c, d], "rgba(225, 205, 151, 0.38)", "rgba(48, 31, 24, 0.42)");
      ctx.strokeStyle = "rgba(44, 30, 24, 0.48)";
      for (let k = 1; k < 3; k += 1) {
        const u = x1 + (58 * k) / 3;
        const p1 = projectRoom(u, -172, 19);
        const p2 = projectRoom(u, -172, 94);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }

    const exitA = projectRoom(-46, 205, 0);
    const exitB = projectRoom(46, 205, 0);
    ctx.strokeStyle = "rgba(236, 203, 137, 0.68)";
    ctx.lineWidth = 4 * viewScale;
    ctx.beginPath();
    ctx.moveTo(exitA.x, exitA.y);
    ctx.lineTo(exitB.x, exitB.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawInteriorBath(t) {
    const p = projectRoom(104, -78);
    ctx.save();
    ctx.fillStyle = "#4e5550";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 76 * viewScale, 36 * viewScale, 0, 0, Math.PI * 2);
    ctx.fill();
    const water = ctx.createRadialGradient(p.x - 12 * viewScale, p.y - 8 * viewScale, 1, p.x, p.y, 72 * viewScale);
    water.addColorStop(0, "rgba(223, 239, 217, 0.85)");
    water.addColorStop(0.64, "rgba(90, 163, 151, 0.82)");
    water.addColorStop(1, "rgba(38, 74, 79, 0.92)");
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 4 * viewScale, 62 * viewScale, 26 * viewScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(238, 255, 231, 0.44)";
    ctx.lineWidth = 1.4 * viewScale;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(
        p.x + (i - 2) * 18 * viewScale,
        p.y - 5 * viewScale + Math.sin(t * 1.8 + i) * 3 * viewScale,
        12 * viewScale,
        3.5 * viewScale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInteriorSteam(t) {
    for (let i = 0; i < 18; i += 1) {
      const puff = {
        x: 104 + Math.sin(i * 7.3) * 58,
        z: -82 + Math.cos(i * 4.7) * 24,
        phase: i * 0.9,
        size: 18 + (i % 5) * 4,
      };
      const p = projectRoom(puff.x, puff.z, 30 + ((t * 18 + i * 12) % 70));
      ctx.save();
      ctx.globalAlpha = 0.13 + Math.sin(t + i) * 0.03;
      ctx.fillStyle = "#ecf1dd";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, puff.size * viewScale, puff.size * 0.55 * viewScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawInteriorWisp(x, z, t) {
    const p = projectRoom(x, z, 28 + Math.sin(t * 2.2) * 4);
    ctx.save();
    radialCircle(p.x, p.y, 38 * viewScale, "rgba(247, 220, 151, 0.42)", "rgba(247, 220, 151, 0)");
    ctx.fillStyle = "#ecd88e";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 7 * viewScale, 14 * viewScale, 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFireflies(t) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const bug of fireflies) {
      const x = ((bug.x * W + Math.sin(t * bug.speed + bug.phase) * 46 + W) % W);
      const y = ((bug.y * H + Math.cos(t * bug.speed * 0.8 + bug.phase) * 28 + H) % H);
      const alpha = 0.1 + Math.sin(t * 2.2 + bug.phase) * 0.07;
      ctx.globalAlpha = Math.max(0.02, alpha);
      radialCircle(x, y, bug.size * 6 * viewScale, "rgba(238, 222, 129, 0.75)", "rgba(238, 222, 129, 0)");
    }
    ctx.restore();
  }

  function drawWind(t) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = "#e8efd2";
    ctx.lineWidth = 1.2 * viewScale;
    for (let i = 0; i < 18; i += 1) {
      const y = ((i * 79 + t * 26) % (H + 140)) - 70;
      const x = ((i * 173 + Math.sin(t + i) * 90) % (W + 220)) - 110;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 38 * viewScale, y - 12 * viewScale, x + 82 * viewScale, y + 14 * viewScale, x + 132 * viewScale, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSteamPuff(puff, t, alpha = 1) {
    const lift = ((t * 18 + puff.phase * 10) % 86);
    const p = project(puff.x + Math.sin(t + puff.phase) * 5, puff.z, 26 + lift);
    ctx.save();
    ctx.globalAlpha = (0.16 - lift / 720) * alpha;
    ctx.fillStyle = "#edf1dd";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, puff.size * viewScale, puff.size * 0.52 * viewScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawIsoBox(x, z, w, d, h, colors) {
    const p0 = project(x - w / 2, z - d / 2, 0);
    const p1 = project(x + w / 2, z - d / 2, 0);
    const p2 = project(x + w / 2, z + d / 2, 0);
    const p3 = project(x - w / 2, z + d / 2, 0);
    const t0 = project(x - w / 2, z - d / 2, h);
    const t1 = project(x + w / 2, z - d / 2, h);
    const t2 = project(x + w / 2, z + d / 2, h);
    const t3 = project(x - w / 2, z + d / 2, h);
    polygon([t0, t1, t2, t3], colors.top, colors.stroke);
    polygon([t1, p1, p2, t2], colors.right, colors.stroke);
    polygon([t3, t2, p2, p3], colors.front, colors.stroke);
  }

  function drawRoof(x, z, w, d, y, h) {
    const top = [
      project(x - w / 2, z - d / 2, y + h),
      project(x + w / 2, z - d / 2, y + h),
      project(x + w / 2, z + d / 2, y + h),
      project(x - w / 2, z + d / 2, y + h),
    ];
    const low = [
      project(x - w / 2, z + d / 2, y),
      project(x + w / 2, z + d / 2, y),
      project(x + w / 2, z - d / 2, y),
      project(x - w / 2, z - d / 2, y),
    ];
    polygon([top[0], top[1], low[2], low[3]], "#8c4e43", "rgba(245, 209, 161, 0.15)");
    polygon([top[3], top[2], low[1], low[0]], "#5b3435", "rgba(245, 209, 161, 0.13)");
    polygon(top, "#9e5c4a", "rgba(249, 224, 176, 0.16)");
  }

  function drawFaceRect(x1, x2, z, y1, y2, fill) {
    const a = project(x1, z, y1);
    const b = project(x2, z, y1);
    const c = project(x2, z, y2);
    const d = project(x1, z, y2);
    polygon([a, b, c, d], fill, "rgba(247, 228, 177, 0.18)");
  }

  function drawFaceMullions(x1, x2, z, y1, y2) {
    ctx.save();
    ctx.strokeStyle = "rgba(57, 37, 28, 0.5)";
    ctx.lineWidth = 1 * viewScale;
    for (let i = 1; i <= 2; i += 1) {
      const x = lerp(x1, x2, i / 3);
      const a = project(x, z + 0.5, y1);
      const b = project(x, z + 0.5, y2);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    const mid = project((x1 + x2) / 2, z + 0.5, (y1 + y2) / 2);
    const left = project(x1, z + 0.5, (y1 + y2) / 2);
    const right = project(x2, z + 0.5, (y1 + y2) / 2);
    ctx.beginPath();
    ctx.moveTo(left.x, left.y);
    ctx.lineTo(right.x, right.y);
    ctx.stroke();
    ctx.restore();
  }

  function polygon(points, fill, stroke) {
    ctx.beginPath();
    points.forEach((p, index) => {
      if (index === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1 * viewScale;
      ctx.stroke();
    }
  }

  function drawProjectedStroke(points, lineWidth, strokeStyle) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeStyle;
    ctx.beginPath();
    points.forEach((point, index) => {
      const p = project(point.x, point.z);
      if (index === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }

  function project(x, z, y = 0) {
    const dx = x - camera.x;
    const dz = z - camera.z;
    if (projectionMode === "perspective") {
      return projectPerspective(dx, dz, y);
    }
    return {
      x: W * 0.5 + (dx - dz) * isoX,
      y: H * 0.56 + (dx + dz) * isoY - y * viewScale,
      projScale: 1,
    };
  }

  function projectPerspective(dx, dz, y = 0) {
    const side = (dx - dz) * Math.SQRT1_2;
    const depth = (dx + dz) * Math.SQRT1_2;
    const scale = perspectiveScale(depth);
    const x = W * 0.5 + side * 0.88 * viewScale * scale;
    const screenY = H * 0.62 + depth * 0.34 * viewScale * scale - y * viewScale * scale;
    return { x, y: screenY, projScale: scale };
  }

  function perspectiveScale(depth) {
    const denom = PERSPECTIVE_FOCAL - depth * PERSPECTIVE_DEPTH;
    const raw = PERSPECTIVE_FOCAL / Math.max(320, denom);
    return clamp(raw, 0.58, 1.72);
  }

  function unprojectGround(sx, sy) {
    if (projectionMode === "perspective") return unprojectPerspectiveGround(sx, sy);
    const a = (sx - W * 0.5) / isoX;
    const b = (sy - H * 0.56) / isoY;
    return {
      x: camera.x + (a + b) * 0.5,
      z: camera.z + (b - a) * 0.5,
    };
  }

  function unprojectPerspectiveGround(sx, sy) {
    const yFromBase = sy - H * 0.62;
    const vertical = 0.34 * viewScale;
    const horizontal = 0.88 * viewScale;
    const depthDenom = vertical * PERSPECTIVE_FOCAL + yFromBase * PERSPECTIVE_DEPTH;
    const rawDepth =
      depthDenom <= 0 && yFromBase < 0
        ? -1800
        : Math.abs(depthDenom) < 0.001
          ? 0
          : (yFromBase * PERSPECTIVE_FOCAL) / depthDenom;
    const depth = clamp(rawDepth, -1800, 1650);
    const scale = perspectiveScale(depth);
    const side = (sx - W * 0.5) / Math.max(0.001, horizontal * scale);
    return {
      x: camera.x + (side + depth) * Math.SQRT1_2,
      z: camera.z + (depth - side) * Math.SQRT1_2,
    };
  }

  function visibleWorldBounds(margin = 80) {
    const corners = [
      unprojectGround(-margin, -margin),
      unprojectGround(W + margin, -margin),
      unprojectGround(W + margin, H + margin),
      unprojectGround(-margin, H + margin),
    ];
    const pad = projectionMode === "perspective" ? margin * 2.2 + 420 : margin;
    return {
      minX: Math.min(...corners.map((p) => p.x)) - pad,
      maxX: Math.max(...corners.map((p) => p.x)) + pad,
      minZ: Math.min(...corners.map((p) => p.z)) - pad,
      maxZ: Math.max(...corners.map((p) => p.z)) + pad,
    };
  }

  function projectRoom(x, z, y = 0) {
    return {
      x: W * 0.5 + (x - z) * isoX,
      y: H * 0.58 + (x + z) * isoY - y * viewScale,
    };
  }

  function riverX(z) {
    return -112 + Math.sin(z / 154) * 86 + Math.sin(z / 61) * 25;
  }

  function riverWidth(z) {
    return 220 + Math.sin(z / 143) * 34 + Math.sin(z / 311) * 22;
  }

  function seaU(x, z) {
    const screenX = x - z;
    const screenY = x + z;
    return screenX + SEA_STAGE_TILT * screenY;
  }

  function seaV(x, z) {
    const screenX = x - z;
    const screenY = x + z;
    return screenY - SEA_STAGE_TILT * screenX;
  }

  function seaCoastU(v, t = 0) {
    const slow = (seaNoize1(v / 220, 0, 5) - 0.5) * 130;
    const small = (seaNoize1(v / 70, 0, 6) - 0.5) * 36;
    return SEA_COAST_U + Math.sin(v / 185) * 54 + Math.sin(v / 72) * 10 + slow + small;
  }

  function seaDistance(x, z) {
    const v = seaV(x, z);
    return seaU(x, z) - seaCoastU(v, 0);
  }

  function seaPoint(offset, v) {
    return seaWorldFromUv(seaCoastU(v, 0) + offset, v);
  }

  function seaWorldFromUv(u, v) {
    const denom = 1 + SEA_STAGE_TILT * SEA_STAGE_TILT;
    const screenX = (u - SEA_STAGE_TILT * v) / denom;
    const screenY = (SEA_STAGE_TILT * u + v) / denom;
    return { x: (screenX + screenY) * 0.5, z: (screenY - screenX) * 0.5 };
  }

  function projectSeaUv(u, v, y = 0) {
    const p = seaWorldFromUv(u, v);
    return project(p.x, p.z, y);
  }

  function cadSeaEllipseUvPoints(offset, vCenter, rx, rz, y = 0, steps = 40) {
    const pts = [];
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const v = vCenter + Math.sin(a) * rz;
      const u = seaCoastU(v, 0) + offset + Math.cos(a) * rx;
      pts.push(projectSeaUv(u, v, y));
    }
    return pts;
  }

  function seaHillHeight(offset, v) {
    const rise = Math.max(0, offset - SEA_HILL_START);
    return 16 + rise * 0.16 + seaNoize1(v / 180 + offset / 260, 0, 12) * 80;
  }

  function seaClearingAmount(offset, v) {
    const dx = (offset - SEA_PLAZA.offset) / SEA_PLAZA.rx;
    const dz = (v - SEA_PLAZA.v) / SEA_PLAZA.rz;
    return 1 - Math.sqrt(dx * dx + dz * dz);
  }

  function insideSeaPondUv(offset, v, padding = 0) {
    const dx = (offset - SEA_POND.offset) / (SEA_POND.rx + padding);
    const dz = (v - SEA_POND.v) / (SEA_POND.rz + padding);
    return dx * dx + dz * dz < 1;
  }

  function insideSeaPondWorld(x, z, padding = 0) {
    return insideSeaPondUv(seaDistance(x, z), seaV(x, z), padding);
  }

  function seaWhiteBuildingCenter() {
    return seaPoint(SEA_WHITE_HOUSE.offset, SEA_WHITE_HOUSE.v);
  }

  function seaWhiteBuildingDoor() {
    const c = seaWhiteBuildingCenter();
    return { x: c.x - 8, z: c.z + SEA_WHITE_HOUSE.d / 2 + 42 };
  }

  function insideSeaWhiteBuilding(x, z, padding = 0) {
    const c = seaWhiteBuildingCenter();
    return (
      Math.abs(x - c.x) < SEA_WHITE_HOUSE.w * 0.5 + padding &&
      Math.abs(z - c.z) < SEA_WHITE_HOUSE.d * 0.5 + padding
    );
  }

  function nearSeaWhiteBuildingDoor(x, z, radius = 52) {
    const door = seaWhiteBuildingDoor();
    return distance(x, z, door.x, door.z) < radius;
  }

  function seaNoize1(value, t = 0, salt = 0) {
    const x = value + t;
    const i = Math.floor(x);
    const f = x - i;
    const s = f * f * (3 - f * 2);
    return lerp(hash2(i, salt, 881), hash2(i + 1, salt, 881), s);
  }

  function seaFbm1(value, t = 0, salt = 0) {
    return (
      seaNoize1(value, t, salt) * 0.55 +
      seaNoize1(value * 2.03 + 13.1, t * 1.7, salt + 17) * 0.29 +
      seaNoize1(value * 4.11 + 31.7, t * 2.6, salt + 29) * 0.16
    );
  }

  function seaVisibleVSpan(bounds, margin = 0) {
    const corners = [
      { x: bounds.minX, z: bounds.minZ },
      { x: bounds.maxX, z: bounds.minZ },
      { x: bounds.maxX, z: bounds.maxZ },
      { x: bounds.minX, z: bounds.maxZ },
    ];
    return {
      minV: Math.min(...corners.map((p) => seaV(p.x, p.z))) - margin,
      maxV: Math.max(...corners.map((p) => seaV(p.x, p.z))) + margin,
    };
  }

  function seaFixedVSamples(span, step, phase = 0) {
    const values = [];
    const start = Math.floor((span.minV - phase) / step) * step + phase;
    const end = Math.ceil((span.maxV - phase) / step) * step + phase;
    for (let v = start; v <= end + 0.001; v += step) values.push(v);
    return values;
  }

  function isRiver(x, z, padding = 0) {
    return Math.abs(x - riverX(z)) < riverWidth(z) * 0.48 + padding;
  }

  function onBridge(x, z) {
    const cx = riverX(BRIDGE_Z);
    return Math.abs(z - BRIDGE_Z) < BRIDGE_HALF_DEPTH + 8 && Math.abs(x - cx) < BRIDGE_HALF_LENGTH + 18;
  }

  function figureGroundY(x, z) {
    return onBridge(x, z) ? BRIDGE_DECK_HEIGHT + 2 : 0;
  }

  function cadFigureSort(x, z, bias = 34) {
    if (onBridge(x, z)) return 100000 + x * 0.001 + z * 0.001;
    return x + z + bias;
  }

  function insideBath(x, z) {
    return Math.pow((x - 104) / 82, 2) + Math.pow((z + 78) / 43, 2) < 1;
  }

  function terrainHeight(x, z) {
    return Math.sin(x / 87) * 8 + Math.cos(z / 109) * 10 + Math.sin((x + z) / 142) * 7;
  }

  function forestDensity(x, z) {
    const macro = hash2(Math.floor(x / 520), Math.floor(z / 520), 131);
    const mid = hash2(Math.floor(x / 230), Math.floor(z / 230), 132);
    const pockets = [
      [-560, -285, 0.95, 310],
      [-602, 280, 0.85, 260],
      [220, 420, 0.86, 300],
      [524, 120, 0.62, 260],
      [-130, 590, 0.5, 240],
      [-1040, -760, 0.74, 360],
      [1020, -900, 0.7, 340],
      [-1160, 780, 0.68, 330],
      [1180, 610, 0.64, 360],
      [0, -1180, 0.58, 380],
    ];
    let d = 0.08 + Math.max(0, macro - 0.46) * 0.94 + Math.max(0, mid - 0.58) * 0.42;
    for (const [cx, cz, strength, radius] of pockets) {
      const q = distance(x, z, cx, cz) / radius;
      d += strength * Math.exp(-q * q * 1.8);
    }
    return clamp(d, 0, 0.96);
  }

  function onScreen(p, margin = 0) {
    return p.x > -margin && p.x < W + margin && p.y > -margin && p.y < H + margin;
  }

  function radialCircle(x, y, radius, inner, outer) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function buildMurmurLines() {
    const places = [
      "川の裏側で",
      "橋のまんなかで",
      "温泉宿の二階で",
      "畦道の曲がり角で",
      "ラオコーン像の影で",
      "草花のすぐ下で",
      "石の割れ目で",
      "湯気の奥で",
      "森の入口で",
      "木の根のあいだで",
      "池の水面で",
      "山の輪郭で",
      "古い屋根の下で",
      "窓の反射の中で",
      "鳥の声の隙間で",
      "虫の羽音の近くで",
      "夕方ではない明るさで",
      "名前のない部屋で",
      "白い余白の端で",
      "ヤナアリスの森で",
    ];
    const observations = [
      "誰かが一拍遅れて息をしている。",
      "さっきの足跡だけが乾いている。",
      "風が同じ線を何度も描き直す。",
      "影が自分の形を選び直している。",
      "道が行き先をまだ決めていない。",
    ];
    const objects = [
      "濡れた石",
      "橋板の節",
      "青い花",
      "薄黄色の花",
      "屋根の縁",
      "湯気の柱",
      "川岸の草",
      "苔の斜面",
      "池の泡",
      "山の輪郭",
      "窓の反射",
      "遠い木立",
      "ラオコーンの腕",
      "古い梁",
      "畦道の砂",
      "葉の裏側",
      "虫の羽音",
      "鳥の声",
      "自分の影",
      "白い余白",
    ];
    const objectActions = [
      "ゆっくり向きを変えた気がする。",
      "まだこちらを覚えていない。",
      "小さな熱をしまいこんでいる。",
      "水の中から描き直されている。",
      "触る前に少し遠ざかる。",
    ];
    const questions = [
      "ここへ来る前の道はどこに畳まれたのだろう。",
      "この明るさは朝なのか、夢の裏なのか。",
      "さっき見た人は先に着いた自分なのか。",
      "水面が黙ると何の音が残るのだろう。",
      "森は名前を聞き返しているのだろうか。",
    ];
    const sensorySources = [
      "湯の匂い",
      "湿った土",
      "枝先の影",
      "川の水色",
      "草の擦れる音",
      "遠い軒下",
      "石橋の冷たさ",
      "池の反射",
      "山の眠気",
      "木漏れ日の残り",
      "苔の色",
      "葉の重なり",
      "窓明かり",
      "花粉の粒",
      "湯宿の壁",
      "古い畳",
      "泥の足跡",
      "倒れた枝",
      "昼ではない白",
      "夜ではない黒",
    ];
    const sensoryPredicates = [
      "が先に歩いていく。",
      "だけがほんの少し温かい。",
      "の輪郭が遅れて戻ってくる。",
      "が耳の奥でほどける。",
      "に知らない季節が混ざっている。",
    ];
    const fragmentStarts = [
      "部屋番号を思い出せそうで",
      "橋を渡る前から",
      "花の青を数えていたら",
      "像の腕の隙間から",
      "川の曲がり方を見ていると",
      "足音がひとつ減って",
      "草の密度が急に変わって",
      "窓の奥の森だけが",
      "石の影を踏んだ瞬間",
      "湯気が低く流れて",
      "道の端が少し白くて",
      "葉っぱの裏で何かが",
      "池の円がほどけて",
      "山の線が眠そうで",
      "屋根の下の暗さが",
      "遠くの人影が",
      "苔が濡れたまま",
      "虫の音が止まったあと",
      "鳥の声が曲がって",
      "名前を呼ばれた気がして",
    ];
    const fragmentEnds = [
      "まだ戻らなくていい気がした。",
      "昔の自分とすれ違った気がした。",
      "水だけが先に返事をした。",
      "森の奥が一枚めくれた。",
      "ここに座る理由が少し増えた。",
    ];
    const philosophicalSubjects = [
      "もし記憶が場所に先立っているなら",
      "同じ道を二度歩けないのではなく",
      "忘れるという働きが本当に消去ではないなら",
      "影が身体より先に曲がる瞬間には",
      "名前を持たないものを見つめ続けると",
      "川が流れているのではなく時間が傾いているなら",
      "誰かに見られていない時の自分も自分なのかと考えると",
      "ここで立ち止まることが選択ではなく記憶の癖なら",
      "世界が一枚の絵ではなく何度も上書きされた紙なら",
      "帰る場所という言葉が、場所ではなく速度のことなら",
      "夢が現実の反対側ではなく現実の余白だとしたら",
      "沈黙にも持ち主がいるのだとしたら",
    ];
    const philosophicalTurns = [
      "足音だけが先に結論を出して、身体はあとからそこへ追いつくのかもしれない。",
      "いま見えている森は、見なかったことにした過去の輪郭だけでできているのかもしれない。",
      "わたしは進んでいるのではなく、同じ問いの周りを少しずつ違う角度で回っているだけかもしれない。",
      "水面に映らないものほど、ほんとうは長く残ってしまうのかもしれない。",
      "失くしたものは遠くへ行ったのではなく、近すぎて名前を呼べなくなっただけかもしれない。",
      "この景色が美しいのは、まだ意味になる前のものだけが息をしているからかもしれない。",
    ];
    const pastSources = [
      "小さいころ、雨の日の玄関で片方だけ濡れた靴を隠したこと",
      "母が湯気の向こうで名前を呼び間違えた夕方のこと",
      "父の古い手帳から、知らない温泉宿の領収書が落ちたこと",
      "転校する朝、机の奥に入れた紙切れを取りに戻らなかったこと",
      "祖母の家の廊下で、開けてはいけない襖の木目を数えたこと",
      "川沿いで待っていた人に、最後まで手を振れなかったこと",
      "修学旅行の夜、誰かの寝息を聞きながら眠れなかったこと",
      "病院の自動ドアが開くたびに、知らない季節の匂いがしたこと",
      "古い写真の裏に書かれた日付だけが、どうしても読めなかったこと",
      "誰にも言わずに捨てた手紙の内容を、今でも正確に覚えていること",
      "夕暮れのバス停で、来ないバスの番号だけを見続けたこと",
      "湯宿の廊下に似た場所で、知らない部屋の鍵を握っていたこと",
      "家族写真を撮る瞬間だけ、自分の立ち位置が少し余っていたこと",
      "夜中に台所で飲んだ水が、なぜか川の味に似ていたこと",
      "謝るべき相手の顔より先に、その日の天井の染みを思い出すこと",
      "なくしたはずのハンカチが、何年もあとに別の鞄から出てきたこと",
    ];
    const pastTurns = [
      "それだけが、ここへ来る前からずっと足首に結ばれている。",
      "思い出すたびに、出来事ではなくその周りの空気だけが濃くなる。",
      "たぶん大したことではなかったのに、夢の中ではいつも中心に置かれている。",
      "忘れたふりをしても、草の揺れ方がその日の返事をまだ持っている。",
      "あの時の自分が何を見なかったことにしたのか、ここでは少しだけわかりそうになる。",
    ];
    const lines = [];
    const addLine = (family, place, index, text) => {
      lines.push({ family, place, key: `${family}:${place}:${index}`, text });
    };
    for (let p = 0; p < places.length; p += 1) {
      for (let i = 0; i < observations.length; i += 1) {
        addLine("場所", places[p], i, `${places[p]}、${observations[i]}`);
      }
      for (let i = 0; i < questions.length; i += 1) {
        addLine("問い", places[p], i, `${places[p]}、${questions[i]}`);
      }
    }
    for (let p = 0; p < objects.length; p += 1) {
      for (let i = 0; i < objectActions.length; i += 1) {
        addLine("物", objects[p], i, `${objects[p]}が${objectActions[i]}`);
      }
    }
    for (let p = 0; p < sensorySources.length; p += 1) {
      for (let i = 0; i < sensoryPredicates.length; i += 1) {
        addLine("感覚", sensorySources[p], i, `${sensorySources[p]}${sensoryPredicates[i]}`);
      }
    }
    for (let p = 0; p < fragmentStarts.length; p += 1) {
      for (let i = 0; i < fragmentEnds.length; i += 1) {
        addLine("断片", fragmentStarts[p], i, `${fragmentStarts[p]}、${fragmentEnds[i]}`);
      }
    }
    for (let p = 0; p < philosophicalSubjects.length; p += 1) {
      for (let i = 0; i < philosophicalTurns.length; i += 1) {
        addLine("思弁", philosophicalSubjects[p], i, `${philosophicalSubjects[p]}、${philosophicalTurns[i]}`);
      }
    }
    for (let p = 0; p < pastSources.length; p += 1) {
      for (let i = 0; i < pastTurns.length; i += 1) {
        addLine("過去", pastSources[p], i, `${pastSources[p]}。${pastTurns[i]}`);
      }
    }
    return lines;
  }

  function buildEnglishMurmurLines() {
    const places = [
      "behind the river",
      "at the middle of the bridge",
      "on the second floor of the inn",
      "where the ridge path bends",
      "inside the Laocoon statue's shadow",
      "just beneath the flowers",
      "in the crack of a stone",
      "beyond the steam",
      "at the forest mouth",
      "between the tree roots",
      "on the pond's surface",
      "along the mountain outline",
      "under the old roof",
      "inside the window reflection",
      "between the birds' calls",
      "near the wingbeat of insects",
      "in a brightness that is not evening",
      "inside a room without a name",
      "at the edge of the white margin",
      "in Yanaarisu Forest",
    ];
    const observations = [
      "someone is breathing one beat late.",
      "only the last footprints have dried.",
      "the wind keeps redrawing the same line.",
      "the shadow is choosing its shape again.",
      "the road has not decided where it leads.",
    ];
    const objects = [
      "a wet stone",
      "a knot in the bridge plank",
      "a blue flower",
      "a pale yellow flower",
      "the edge of the roof",
      "a column of steam",
      "grass on the riverbank",
      "a mossy slope",
      "a bubble in the pond",
      "the mountain outline",
      "a window reflection",
      "a far stand of trees",
      "Laocoon's arm",
      "an old beam",
      "sand on the ridge path",
      "the underside of a leaf",
      "an insect's wingbeat",
      "a bird call",
      "my own shadow",
      "a white margin",
    ];
    const objectActions = [
      "seems to turn slowly toward me.",
      "has not remembered me yet.",
      "is storing a small warmth.",
      "is being redrawn from inside the water.",
      "moves slightly farther away before I touch it.",
    ];
    const questions = [
      "where was the path before this place folded away?",
      "is this light morning, or the back side of a dream?",
      "was the person I just saw a version of me who arrived first?",
      "when the water goes quiet, what sound is left?",
      "is the forest asking my name back to me?",
    ];
    const sensorySources = [
      "the smell of hot water",
      "the damp soil",
      "the shadow on the branch tip",
      "the river's pale blue",
      "the sound of grass rubbing together",
      "the distant eaves",
      "the coldness of the stone bridge",
      "the pond reflection",
      "the sleepiness of the mountain",
      "the remainder of filtered light",
      "the color of moss",
      "the overlapping leaves",
      "the window glow",
      "a grain of pollen",
      "the inn wall",
      "an old tatami room",
      "a muddy footprint",
      "a fallen branch",
      "a white that is not noon",
      "a black that is not night",
    ];
    const sensoryPredicates = [
      "walks ahead of me.",
      "is the only thing still a little warm.",
      "returns to its outline a moment late.",
      "comes undone deep inside my ear.",
      "has an unknown season mixed into it.",
    ];
    const fragmentStarts = [
      "Just as I almost remember the room number",
      "Before I cross the bridge",
      "While I count the blue of the flowers",
      "Through the gap in the statue's arm",
      "Watching the river decide how to bend",
      "After one footstep disappears",
      "When the density of the grass changes",
      "When only the forest behind the window",
      "The instant I step on the stone's shadow",
      "As the steam drifts low",
      "When the edge of the path turns white",
      "When something under the leaf",
      "As the circle of the pond loosens",
      "When the mountain line looks half asleep",
      "When the darkness under the roof",
      "When the distant figure",
      "While the moss remains wet",
      "After the insect sound stops",
      "When the bird's call bends",
      "When I think I hear my name",
    ];
    const fragmentEnds = [
      "I feel I do not need to return yet.",
      "I think I have passed my earlier self.",
      "only the water answers first.",
      "the back of the forest lifts like a page.",
      "I gain one more reason to sit here.",
    ];
    const philosophicalSubjects = [
      "If memory comes before place",
      "If it is not that the same road cannot be walked twice",
      "If forgetting is not truly erasure",
      "When a shadow turns before the body does",
      "If I keep looking at something without a name",
      "If the river is not flowing, but time is leaning",
      "If the self unseen by anyone is still the self",
      "If stopping here is not a choice, but a habit of memory",
      "If the world is not a single picture, but paper overwritten many times",
      "If the phrase home does not mean a place, but a speed",
      "If a dream is not the opposite of reality, but its margin",
      "If silence also has an owner",
    ];
    const philosophicalTurns = [
      "perhaps the footsteps reach the conclusion first, and the body arrives afterward.",
      "perhaps this visible forest is made only from the outlines of a past I pretended not to see.",
      "perhaps I am not moving forward, only circling the same question from a slightly different angle.",
      "perhaps the things that do not appear on the water are the things that remain longest.",
      "perhaps what I lost did not go far away, but came too close to call by name.",
      "perhaps this view is beautiful because only things before meaning are still breathing.",
    ];
    const pastSources = [
      "When I was small, I hid one wet shoe in the entryway on a rainy day",
      "One evening my mother called the wrong name through the steam",
      "A receipt from an unfamiliar hot spring inn fell from my father's old notebook",
      "On the morning I transferred schools, I never went back for the note in my desk",
      "In my grandmother's hallway, I counted the grain of a sliding door I was told not to open",
      "I could not wave until the end to the person waiting by the river",
      "On a school trip night, I stayed awake listening to someone breathing in their sleep",
      "Whenever the hospital doors opened, they smelled like a season I did not know",
      "On the back of an old photograph, only the date would not become readable",
      "I still remember exactly what I wrote in the letter I threw away without telling anyone",
      "At a dusk bus stop, I kept watching the number of a bus that never came",
      "In a place like the corridor of this inn, I held the key to a room I did not know",
      "At the edge of a family photograph, my place in the frame felt slightly left over",
      "The water I drank in the kitchen at midnight somehow tasted like the river",
      "Before the face of the person I should have apologized to, I remember a stain on the ceiling",
      "A handkerchief I thought I had lost appeared years later in a different bag",
    ];
    const pastTurns = [
      "that alone has been tied around my ankle since before I came here.",
      "whenever I remember it, not the event but the air around it grows thicker.",
      "it was probably nothing serious, yet in dreams it is always placed at the center.",
      "even when I pretend to forget, the way the grass moves still holds that day's reply.",
      "here I almost understand what my past self chose not to see.",
    ];
    const lines = [];
    const addLine = (family, place, index, text) => {
      lines.push({ family, place, key: `en:${family}:${place}:${index}`, text });
    };
    for (let p = 0; p < places.length; p += 1) {
      for (let i = 0; i < observations.length; i += 1) {
        addLine("place", places[p], i, `${places[p]}, ${observations[i]}`);
      }
      for (let i = 0; i < questions.length; i += 1) {
        addLine("question", places[p], i, `${places[p]}, ${questions[i]}`);
      }
    }
    for (let p = 0; p < objects.length; p += 1) {
      for (let i = 0; i < objectActions.length; i += 1) {
        addLine("object", objects[p], i, `${objects[p]} ${objectActions[i]}`);
      }
    }
    for (let p = 0; p < sensorySources.length; p += 1) {
      for (let i = 0; i < sensoryPredicates.length; i += 1) {
        addLine("sense", sensorySources[p], i, `${sensorySources[p]} ${sensoryPredicates[i]}`);
      }
    }
    for (let p = 0; p < fragmentStarts.length; p += 1) {
      for (let i = 0; i < fragmentEnds.length; i += 1) {
        addLine("fragment", fragmentStarts[p], i, `${fragmentStarts[p]}, ${fragmentEnds[i]}`);
      }
    }
    for (let p = 0; p < philosophicalSubjects.length; p += 1) {
      for (let i = 0; i < philosophicalTurns.length; i += 1) {
        addLine("speculation", philosophicalSubjects[p], i, `${philosophicalSubjects[p]}, ${philosophicalTurns[i]}`);
      }
    }
    for (let p = 0; p < pastSources.length; p += 1) {
      for (let i = 0; i < pastTurns.length; i += 1) {
        addLine("past", pastSources[p], i, `${pastSources[p]}. ${pastTurns[i]}`);
      }
    }
    return lines;
  }

  function buildShadowSpeechLines() {
    const lines = [
      "あなたは橋の上で笑っていた。けれど、写真に残ったのは背中だけだった。",
      "あの宿の二階には、まだ開けていない部屋がある。鍵はたしか、あなたが捨てた手紙の中に挟まっていた。",
      "川沿いで待っていた人は怒っていなかった。ただ、待っていた時間の置き場所がわからなくなっただけだ。",
      "あなたが忘れた名前は、忘れられたことをまだ知らない。だから時々、草の間から返事をする。",
      "古い写真の端を切ったのは誰でもない。映らなかった人のために、余白だけを残したのだと思う。",
      "あの日、靴の中に入った水の冷たさを覚えているなら、まだ帰り道は完全には消えていない。",
      "あなたは一度だけ、謝る言葉を最後まで言えた。相手には届かなかったけれど、壁だけがそれを聞いていた。",
      "湯気の向こうで呼ばれた名前は、あなたのものではなかった。それでも振り向いたことを、森は覚えている。",
      "なくしたものを探していたのではない。探している姿を誰かに見つけてほしかったのだろう。",
      "机の奥に残した紙切れには、未来のことではなく、帰らないための小さな理由が書いてあった。",
      "あなたが通らなかった道にも、あなたの足音だけは残った。だからこの森では、ときどき先に歩かれている。",
      "家族写真の一番端で、あなたは少しだけ画面の外を見ていた。その外側が、いま歩いている場所だ。",
      "あの人は約束を破ったのではない。約束した時の自分を、もう持っていなかっただけだ。",
      "忘れることに失敗した記憶は、いつも美しい場所の形を借りて戻ってくる。",
      "あなたが捨てた手紙は燃えなかった。文字だけが先に灰になって、意味は水辺まで逃げた。",
      "ここで会う影は、知らない人ではない。あなたが話しかけなかった過去が、人の形を真似ている。",
      "湯宿の廊下で振り返らなかったことを、誰も責めていない。ただ、廊下だけがまだ続きを待っている。",
      "あなたは昔、誰かのために嘘をついた。その嘘だけが、ほんとうのことより長く生き残った。",
      "池の水面を見ているとき、あなたはいつも同じ顔を探している。見つけたら困る顔だ。",
      "帰りたいと言わなかった夜のことを、身体のほうが先に覚えている。だから足は時々、勝手に曲がる。",
      "あの部屋の窓は外ではなく、言えなかった言葉のほうへ開いていた。",
      "あなたが忘れた季節は消えていない。森の奥で、まだ少しだけ明るさを間違えている。",
      "その鍵は扉を開けるためではなく、閉じたままにしておく勇気のために渡されたものだった。",
      "橋の下で聞いた足音は、追ってくる音ではない。あなたより先に許された誰かの音だ。",
    ];
    return lines.map((text, index) => ({ key: `shadow:${index}`, text }));
  }

  function buildEnglishShadowSpeechLines() {
    const lines = [
      "You were laughing on the bridge. But the photograph kept only your back.",
      "There is still an unopened room on the inn's second floor. The key, I think, was tucked inside the letter you threw away.",
      "The person waiting by the river was not angry. They simply no longer knew where to put the waiting.",
      "The name you forgot does not yet know it was forgotten. That is why it sometimes answers from between the grass.",
      "No one cut the edge from the old photograph. I think the margin was left for the person who failed to appear.",
      "If you remember the cold water inside your shoe that day, the way home has not completely vanished.",
      "Once, you managed to say every word of an apology. It did not reach the other person, but the wall heard it.",
      "The name called through the steam was not yours. Even so, the forest remembers that you turned around.",
      "You were not searching for what you lost. You wanted someone to find you searching.",
      "The note left inside the desk did not describe the future. It held a small reason not to return.",
      "Even on roads you never took, your footsteps remained. In this forest, something sometimes walks ahead of you.",
      "At the far edge of the family photograph, you were looking slightly outside the frame. That outside is where you are walking now.",
      "That person did not break the promise. They simply no longer had the self who made it.",
      "Memories that fail to be forgotten always come back wearing the shape of a beautiful place.",
      "The letter you threw away did not burn. Only the characters became ash first; the meaning escaped to the water.",
      "The shadows you meet here are not strangers. They are pasts you never spoke to, imitating human shape.",
      "No one blames you for not turning back in the inn corridor. Only the corridor is still waiting for the continuation.",
      "Long ago, you lied for someone else. That lie outlived the truth.",
      "Whenever you look at the pond, you search for the same face. A face it would trouble you to find.",
      "Your body remembers the night you did not say you wanted to go home before your mind does. That is why your feet sometimes turn by themselves.",
      "The window in that room did not open outside. It opened toward the words you could not say.",
      "The season you forgot has not disappeared. Deep in the forest, it still misremembers the light.",
      "That key was not given to open the door. It was given for the courage to leave it closed.",
      "The footsteps you heard under the bridge were not following you. They belonged to someone forgiven before you.",
    ];
    return lines.map((text, index) => ({ key: `shadow-en:${index}`, text }));
  }

  function distance(x1, z1, x2, z2) {
    return Math.hypot(x1 - x2, z1 - z2);
  }

  function randRange(min, max) {
    return min + (max - min) * rng();
  }

  function hash2(x, z, salt = 0) {
    const n = Math.sin(x * 127.1 + z * 311.7 + salt * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function mulberry32(seed) {
    return function next() {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
})();
