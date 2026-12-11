import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "audio", "manifest.json"), "utf8"));
const d = (id) => manifest[id].duration;

const episode = {
  slug: "rafa_ep01_cuti",
  titleEn: "RAFA EP. 01 · CUTI DI KALENDER, JAGA DI GRUP",
  titleZh: "RAFA EP. 01 · CUTI DI KALENDER, JAGA DI GRUP",
  tone: "comedy",
  rig: "r6",
  quality: "standard",
  fps: 24,
  style: "cinematic",
  motion: "smooth",
  lipSync: false,
  captions: "en",
  platform: "universal",
  hookText: { en: "CUTI, TAPI DISURUH *STANDBY*", sec: 2.3 },
  publish: {
    cover: {
      shot: 4,
      at: 0.5,
      title: "CUTI, TAPI DISURUH *STANDBY*",
      sub: "RAFA EP. 01",
      position: "top"
    },
    coverTitle: "CUTI, TAPI DISURUH *STANDBY*",
    coverSub: "RAFA EP. 01",
    badge: "KOMEDI KANTOR",
    coverPosition: "top",
    titleOptions: [
      "Cuti di Kalender, Jaga di Grup | RAFA EP. 01",
      "Laptop Tetap Ditutup: Siapa Backup Saat Cuti?",
      "Cuti, Tapi Disuruh Standby — Cerita Tim IT"
    ],
    description:
      "Rafa sudah menyiapkan serah terima sebelum cuti. Begitu laporan bermasalah, timnya baru sadar siapa yang sebenarnya harus mengambil keputusan.",
    hashtags: ["RafaEp01", "KomediKantor", "AnakIT", "RobloxAnimasi", "CutiKerja"],
    commentPrompt: "Di kantor lo, kalau laptop masih wajib dibawa, itu cuti atau standby?"
  },
  audio: {
    mood: "cozy",
    bpm: 102,
    score: true,
    sfx: true,
    blips: false
  },
  environmentEn:
    "Modern IT office and cozy morning desk in smooth studless SmoothPlastic Roblox Studio architecture, crisp 2mm chamfered edges, zero raised Lego floor studs, flat 2D screen-printed face decals, fingerless and clawless 1x2x1 solid rectangular block hands.",
  assets: {
    kartu_cuti: {
      description: "laminated white leave approval card with teal header and green approved stamp",
      parts: [
        { shape: "box", size: [0.36, 0.24, 0.018], color: "#F8FAFC", material: "plastic" },
        { shape: "box", size: [0.36, 0.055, 0.020], at: [0, 0.088, 0.002], color: "#0F766E", material: "plastic" },
        { shape: "box", size: [0.11, 0.05, 0.022], at: [0.09, 0.01, 0.004], color: "#22C55E", material: "plastic" },
        { shape: "box", size: [0.16, 0.022, 0.020], at: [-0.06, 0.015, 0.003], color: "#334155", material: "matte" },
        { shape: "box", size: [0.24, 0.020, 0.020], at: [-0.02, -0.045, 0.003], color: "#64748B", material: "matte" }
      ]
    },
    catatan_serah: {
      description: "cream handover note sheet on dark clipboard with two highlighted responsibility lines",
      parts: [
        { shape: "box", size: [0.42, 0.022, 0.30], color: "#475569", material: "plastic" },
        { shape: "box", size: [0.38, 0.026, 0.27], at: [0, 0.004, 0.006], color: "#FEFCE8", material: "matte" },
        { shape: "box", size: [0.14, 0.030, 0.045], at: [0, 0.014, -0.125], color: "#1E293B", material: "metal" },
        { shape: "box", size: [0.28, 0.028, 0.036], at: [0, 0.012, -0.03], color: "#2563EB", material: "plastic" },
        { shape: "box", size: [0.28, 0.028, 0.036], at: [0, 0.012, 0.045], color: "#DC2626", material: "plastic" }
      ]
    },
    laptop_closed: {
      description: "sleek closed metallic charcoal laptop clamshell that remains firmly shut",
      parts: [
        { shape: "box", size: [0.52, 0.026, 0.36], at: [0, 0.013, 0], color: "#334155", material: "metal" },
        { shape: "box", size: [0.52, 0.016, 0.36], at: [0, 0.034, 0], color: "#94A3B8", material: "metal" },
        { shape: "box", size: [0.09, 0.006, 0.06], at: [0, 0.043, 0], color: "#64748B", material: "glossy" },
        { shape: "box", size: [0.035, 0.008, 0.010], at: [0.18, 0.016, 0.18], color: "#F59E0B", material: "neon", glow: true }
      ]
    },
    hp_phone: {
      description: "slim dark smartphone with lit cyan-white chat screen",
      parts: [
        { shape: "box", size: [0.14, 0.26, 0.018], color: "#0F172A", material: "glossy" },
        { shape: "box", size: [0.12, 0.22, 0.020], at: [0, 0.004, 0.002], color: "#38BDF8", material: "screen", glow: true },
        { shape: "box", size: [0.09, 0.036, 0.022], at: [0, 0.055, 0.004], color: "#FFFFFF", material: "screen", glow: true },
        { shape: "box", size: [0.09, 0.036, 0.022], at: [0, -0.015, 0.004], color: "#DCFCE7", material: "screen", glow: true }
      ]
    },
    mug_kopi: {
      description: "warm ceramic coffee mug filled with dark coffee",
      parts: [
        { shape: "cylinder", size: [0.15, 0.18], at: [0, 0.09, 0], color: "#F8FAFC", material: "glossy" },
        { shape: "cylinder", size: [0.125, 0.02], at: [0, 0.172, 0], color: "#451A03", material: "glossy" },
        { shape: "torus", radius: 0.055, thickness: 0.016, at: [0.085, 0.095, 0], rotate: [0, 90, 0], color: "#E2E8F0", material: "glossy" }
      ]
    },
    board_status: {
      description: "office status folder and report card board with held/dated tags",
      parts: [
        { shape: "box", size: [0.56, 0.025, 0.38], color: "#1E293B", material: "plastic" },
        { shape: "box", size: [0.22, 0.032, 0.26], at: [-0.13, 0.015, 0.01], color: "#F1F5F9", material: "matte" },
        { shape: "box", size: [0.22, 0.032, 0.26], at: [0.13, 0.015, 0.01], color: "#FEE2E2", material: "matte" },
        { shape: "box", size: [0.18, 0.038, 0.06], at: [0.13, 0.024, -0.06], color: "#DC2626", material: "plastic" }
      ]
    },
    label_selasa: {
      description: "bright green dated report tag DATA PER SELASA",
      parts: [
        { shape: "box", size: [0.24, 0.042, 0.08], color: "#16A34A", material: "plastic" },
        { shape: "box", size: [0.18, 0.046, 0.03], at: [0, 0.004, 0], color: "#DCFCE7", material: "matte" }
      ]
    },
    red_lanyard: {
      description: "crimson office lanyard strap with white ID badge",
      parts: [
        { shape: "box", size: [0.045, 0.26, 0.025], at: [-0.10, 0.15, 0.175], rotate: [0, 0, -18], color: "#DC2626", material: "fabric" },
        { shape: "box", size: [0.045, 0.26, 0.025], at: [0.10, 0.15, 0.175], rotate: [0, 0, 18], color: "#DC2626", material: "fabric" },
        { shape: "box", size: [0.13, 0.17, 0.028], at: [0, -0.02, 0.182], color: "#F8FAFC", material: "plastic" },
        { shape: "box", size: [0.09, 0.04, 0.032], at: [0, 0.02, 0.184], color: "#DC2626", material: "plastic" }
      ]
    },
    meja_kantor: {
      description: "wide oak office desk with dark steel frame",
      parts: [
        { shape: "box", size: [2.75, 0.07, 0.72], at: [0, 0.74, 0], color: "#C69B6D", material: "wood" },
        { shape: "box", size: [0.08, 0.72, 0.64], at: [-1.22, 0.36, 0], color: "#334155", material: "metal" },
        { shape: "box", size: [0.08, 0.72, 0.64], at: [1.22, 0.36, 0], color: "#334155", material: "metal" }
      ]
    },
    monitor_pc: {
      description: "office widescreen monitor on desk corner",
      parts: [
        { shape: "box", size: [0.56, 0.34, 0.032], at: [0, 0.25, 0], color: "#1E293B", material: "plastic" },
        { shape: "box", size: [0.50, 0.28, 0.036], at: [0, 0.25, 0.004], color: "#0EA5E9", material: "screen", glow: true },
        { shape: "box", size: [0.07, 0.12, 0.05], at: [0, 0.06, -0.01], color: "#475569", material: "metal" },
        { shape: "box", size: [0.22, 0.02, 0.14], at: [0, 0.01, 0], color: "#475569", material: "metal" }
      ]
    },
    meja_rumah: {
      description: "warm wooden home coffee table",
      parts: [
        { shape: "box", size: [1.35, 0.065, 0.64], at: [0, 0.72, 0], color: "#B88456", material: "wood" },
        { shape: "cylinder", size: [0.07, 0.70], at: [-0.55, 0.35, -0.22], color: "#785334", material: "wood" },
        { shape: "cylinder", size: [0.07, 0.70], at: [0.55, 0.35, -0.22], color: "#785334", material: "wood" },
        { shape: "cylinder", size: [0.07, 0.70], at: [-0.55, 0.35, 0.22], color: "#785334", material: "wood" },
        { shape: "cylinder", size: [0.07, 0.70], at: [0.55, 0.35, 0.22], color: "#785334", material: "wood" }
      ]
    }
  },
  backdrops: {
    office_it: {
      base: "none",
      sky: ["#DBEAFE", "#F1F5F9"],
      floor: { style: "wood_planks", colors: ["#B88B61", "#A67B52"] },
      wall: { color: "#E2E8F0", pattern: "stripes", color2: "#DAE2EC" },
      parts: [
        { asset: "meja_kantor", id: "desk", pos: [0, 0, -0.04] },
        { asset: "monitor_pc", id: "monitor", pos: [-1.18, 0.775, -0.18], turn: 24 }
      ],
      landmarks: { desk: [0, 0.78, -0.04] }
    },
    home_rafa: {
      base: "none",
      sky: ["#FEF3C7", "#FFFBEB"],
      floor: { style: "wood_planks", colors: ["#A67B5B", "#946B4C"] },
      wall: { color: "#FEF9C3", pattern: "plain" },
      parts: [{ asset: "meja_rumah", id: "home_table", pos: [0, 0, -0.04] }],
      landmarks: { home_table: [0, 0.75, -0.04] }
    }
  },
  cast: [
    {
      id: "rafa",
      name: "Rafa",
      rig: "r6",
      theme3d: "commuter",
      face: "deadpan",
      colors: {
        top: "#34373D",
        trim: "#23262B",
        accent: "#5D6646",
        pants: "#34373D",
        shoes: "#9CA3AF",
        skin: "#DDA163",
        hairColor: "#1C1E22",
        hairStyle: "side_part",
        outfitStyle: "jacket",
        sleeves: "long",
        details: ["hood", "zipper", "cuffs"],
        features: ["glasses"]
      },
      performanceDNA: {
        defaultTemperament: "deadpan-office",
        signatureGaze: "side-glance-raised-brow",
        signatureGesture: "calm-point",
        conflictReaction: "eyebrow-lift",
        actingMomentEn: "Rafa raises one brow with deadpan patience over his closed laptop"
      }
    },
    {
      id: "niko",
      name: "Niko",
      rig: "r6",
      theme3d: "obby",
      face: "deadpan",
      colors: {
        top: "#2563EB",
        trim: "#1D4ED8",
        accent: "#EFF6FF",
        pants: "#1E293B",
        shoes: "#E2E8F0",
        skin: "#EAC096",
        hairColor: "#3B2820",
        hairStyle: "short",
        outfitStyle: "shirt",
        sleeves: "short",
        hat: null,
        details: ["collar", "buttons"]
      },
      performanceDNA: {
        defaultTemperament: "practical-fast",
        signatureGaze: "focused-check",
        signatureGesture: "present-note",
        conflictReaction: "hold-report",
        actingMomentEn: "Niko checks the numbers and holds the unverified report"
      }
    },
    {
      id: "damar",
      name: "Pak Damar",
      rig: "r6",
      theme3d: "theo",
      face: "deadpan",
      colors: {
        top: "#EADCC3",
        trim: "#CBB89A",
        accent: "#F8FAFC",
        pants: "#27272A",
        shoes: "#1F2937",
        skin: "#D8A170",
        hairColor: "#27272A",
        hairStyle: "short",
        outfitStyle: "shirt",
        sleeves: "long",
        details: ["collar", "buttons"]
      },
      accessories: [{ asset: "red_lanyard", attach: "torso" }],
      performanceDNA: {
        defaultTemperament: "measured-manager",
        signatureGaze: "look-to-subordinate",
        signatureGesture: "nod-decision",
        conflictReaction: "voice-note-ping",
        actingMomentEn: "Pak Damar in cream shirt and red lanyard weighs the decision"
      }
    }
  ],
  stageTargets: [
    { id: "desk_center", pos: [0, 0.78, 0.04] },
    { id: "kartu_hand", pos: [0.16, 0.96, -0.35] },
    { id: "mug_hand", pos: [-0.08, 0.96, -0.35] },
    { id: "hp_damar", pos: [0.22, 0.96, -0.35] },
    { id: "hp_rafa", pos: [-0.10, 0.96, -0.35] },
    { id: "label_hand", pos: [-0.25, 0.88, -0.20] },
    { id: "catatan", pos: [0.02, 0.78, 0.02] },
    { id: "board", pos: [0.05, 0.78, 0.02] },
    { id: "laptop", pos: [-0.36, 0.78, 0.04] }
  ],
  shots: [
    // ==================== S1 · Hook (s1_rafa_vo = 9.12s -> 9.6s across 4 shots) ====================
    {
      id: "s1a_hook_card",
      scene: 1,
      beat: "hook",
      backdrop: "office_it",
      durationSec: 2.5,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.45 },
      beatIntent: "Show approved Wednesday leave card before the laptop condition arrives",
      audienceRead: "Rafa holds an approved Wednesday leave card",
      performance: { gazeTarget: "kartu_hand", reactionCause: "checking leave approval card", primaryEmotion: "deadpan" },
      camera: { size: "mcu", subject: "rafa", angle: "eye", side: "right", lens: 48, move: "push_in", intensity: 0.35 },
      actors: [
        {
          castId: "rafa",
          pos: [0.0, 0, -0.62],
          yaw: 0.14,
          pose: "idle",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "kartu_hand" },
          handPropR: "kartu_cuti",
          interaction: { actorId: "rafa", hand: "right", propId: "kartu_hand", intent: "present", visibility: "camera-facing" }
        }
      ],
      props: [{ id: "laptop", asset: "laptop_closed", pos: [-0.42, 0.775, 0.04], turn: -10 }],
      stickers: [{ text: "CUTI: RABU", at: 0.15, dur: 2.1, x: 0.72, y: 0.56, color: "#22C55E", size: 0.050, angle: -4 }],
      sfx: [{ cue: "pop", at: 0.25 }],
      dialogue: [{ speaker: "rafa", en: "Gue masuk IT tahun 2018.", start: 0.15, dur: 2.3, emotion: "deadpan", audio: manifest.s1_rafa_vo.file }],
      actionEn: "Rafa presents his approved Wednesday leave card beside his closed laptop"
    },
    {
      id: "s1b_hook_notif",
      scene: 1,
      beat: "hook",
      backdrop: "office_it",
      durationSec: 2.4,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.45 },
      beatIntent: "Notification undercuts leave freedom and lifts Rafa's eyebrow",
      audienceRead: "Laptop must still be brought on leave",
      performance: { gazeTarget: "hp_rafa", reactionCause: "notification demands laptop standby", primaryEmotion: "deadpan" },
      camera: { size: "cu", subject: "rafa", angle: "eye", side: "left", lens: 55, move: "tilt_up", intensity: 0.4 },
      actors: [
        {
          castId: "rafa",
          pos: [0.0, 0, -0.62],
          yaw: -0.10,
          pose: "idle",
          expression: "deadpan",
          brows: "right-up-left-down",
          gaze: { targetId: "hp_rafa" },
          handPropR: "hp_phone",
          interaction: { actorId: "rafa", hand: "right", propId: "hp_rafa", intent: "hold", visibility: "camera-facing" }
        }
      ],
      props: [{ id: "laptop", asset: "laptop_closed", pos: [-0.42, 0.775, 0.04], turn: -10 }],
      stickers: [{ text: "LAPTOP DIBAWA, YA?", at: 0.15, dur: 2.1, x: 0.50, y: 0.12, color: "#FACC15", size: 0.046, angle: 0 }],
      sfx: [{ cue: "chime", at: 0.15 }],
      dialogue: [{ speaker: "rafa", en: "Tahun 2026,", start: 0.0, dur: 2.2, emotion: "deadpan" }],
      actionEn: "Rafa lifts one brow at the laptop standby notification"
    },
    {
      id: "s1c_hook_syarat",
      scene: 1,
      beat: "hook",
      backdrop: "office_it",
      durationSec: 2.3,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.42 },
      beatIntent: "Hold on Rafa's deadpan reaction before revealing the laptop",
      audienceRead: "Leave still comes with a condition",
      performance: { gazeTarget: "laptop", reactionCause: "reading laptop condition", primaryEmotion: "deadpan" },
      camera: { size: "mcu", subject: "rafa", angle: "eye", side: "right", lens: 48, move: "static" },
      actors: [
        {
          castId: "rafa",
          pos: [0.12, 0, -0.62],
          yaw: 0.18,
          pose: "arms_crossed",
          expression: "deadpan",
          brows: "right-up-left-down",
          gaze: { targetId: "laptop" }
        }
      ],
      props: [
        { id: "laptop", asset: "laptop_closed", pos: [-0.36, 0.775, 0.04], turn: 14 },
        { id: "kartu", asset: "kartu_cuti", pos: [0.22, 0.775, 0.06], turn: -8 }
      ],
      dialogue: [{ speaker: "rafa", en: "cuti masih pakai syarat:", start: 0.0, dur: 2.2, emotion: "deadpan" }],
      actionEn: "Rafa crosses his arms eyeing the desk"
    },
    {
      id: "s1d_hook_laptop",
      scene: 1,
      beat: "setup",
      backdrop: "office_it",
      durationSec: 2.5,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.4 },
      beatIntent: "Establish the closed laptop as the central anchor prop",
      audienceRead: "The laptop sits closed beside the leave card",
      performance: { gazeTarget: "laptop", reactionCause: "resigned deadpan glance at laptop", primaryEmotion: "deadpan" },
      camera: { size: "ms", subject: "rafa", angle: "high", side: "left", lens: 40, move: "pull_out", intensity: 0.35 },
      actors: [
        {
          castId: "rafa",
          pos: [0.15, 0, -0.62],
          yaw: 0.24,
          pose: "idle",
          expression: "deadpan",
          brows: "right-up-left-down",
          gaze: { targetId: "laptop" }
        }
      ],
      props: [
        { id: "laptop", asset: "laptop_closed", pos: [-0.36, 0.775, 0.04], turn: 14 },
        { id: "kartu", asset: "kartu_cuti", pos: [0.22, 0.775, 0.06], turn: -8 }
      ],
      dialogue: [{ speaker: "rafa", en: "jangan jauh dari laptop.", start: 0.0, dur: 2.4, emotion: "deadpan" }],
      actionEn: "High-angle pull out reveals the closed laptop on the desk"
    },

    // ==================== S2 · Serah terima (s2_rafa_dlg = 7.38s, s2_damar_dlg = 3.49s) ====================
    {
      id: "s2a_handover_slide",
      scene: 2,
      beat: "setup",
      backdrop: "office_it",
      durationSec: 3.1,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.42 },
      beatIntent: "Rafa hands off operational check duty to Niko at the office desk",
      audienceRead: "Rafa slides the handover note to Niko",
      performance: { gazeTarget: "niko", reactionCause: "assigning pre-leave handover", primaryEmotion: "calm" },
      camera: { size: "fs", subject: ["rafa", "niko", "damar"], angle: "eye", side: "left", lens: 35, move: "truck_right", intensity: 0.25 },
      actors: [
        {
          castId: "rafa",
          pos: [-1.00, 0, -0.58],
          yaw: 0.45,
          pose: "talk",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "niko" },
          interaction: { actorId: "rafa", hand: "right", propId: "catatan", intent: "tap", visibility: "camera-facing" }
        },
        { castId: "niko", pos: [0.0, 0, -0.66], yaw: -0.20, pose: "nod", expression: "deadpan", gaze: { targetId: "catatan" } },
        { castId: "damar", pos: [1.00, 0, -0.58], yaw: -0.48, pose: "idle", expression: "deadpan", gaze: { targetId: "rafa" } }
      ],
      props: [
        { id: "catatan", asset: "catatan_serah", pos: [-0.45, 0.775, 0.02], moveTo: [0.02, 0.775, 0.02], moveWindow: [0.15, 0.65], turn: 4 },
        { id: "laptop", asset: "laptop_closed", pos: [-0.78, 0.775, -0.02], turn: 12 }
      ],
      sfx: [{ cue: "whoosh", at: 0.55 }],
      dialogue: [{ speaker: "rafa", en: "Panduan udah gue kirim. Niko cek laporan.", start: 0.15, dur: 2.9, emotion: "calm", audio: manifest.s2_rafa_dlg.file }],
      actionEn: "Rafa slides the handover note across the desk toward Niko"
    },
    {
      id: "s2b_handover_question_a",
      scene: 2,
      beat: "setup",
      backdrop: "office_it",
      durationSec: 2.5,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.42 },
      beatIntent: "Show the two-line role split clearly on screen",
      audienceRead: "Check duty is Niko, decision owner is still blank",
      performance: { gazeTarget: "damar", reactionCause: "asking who owns interim decision", primaryEmotion: "calm" },
      camera: { size: "mcu", subject: "rafa", angle: "eye", side: "right", lens: 48, move: "push_in", intensity: 0.3 },
      actors: [
        { castId: "rafa", pos: [-0.95, 0, -0.58], yaw: 0.45, pose: "point", expression: "deadpan", brows: "right-up-left-down", gaze: { targetId: "damar" } },
        { castId: "niko", pos: [0.0, 0, -0.66], yaw: -0.18, pose: "idle", expression: "deadpan", gaze: { targetId: "catatan" } },
        { castId: "damar", pos: [0.98, 0, -0.58], yaw: -0.48, pose: "idle", expression: "deadpan", gaze: { targetId: "rafa" } }
      ],
      props: [{ id: "catatan", asset: "catatan_serah", pos: [0.02, 0.775, 0.02], turn: 4 }],
      stickers: [{ text: "CEK: NIKO", at: 0.15, dur: 2.2, x: 0.34, y: 0.25, color: "#60A5FA", size: 0.046, angle: 0 }],
      dialogue: [{ speaker: "rafa", en: "Kalau divisi minta angka,", start: 0.0, dur: 2.4, emotion: "calm" }],
      actionEn: "Rafa glances toward Pak Damar as the check tag appears"
    },
    {
      id: "s2b_handover_question_b",
      scene: 2,
      beat: "setup",
      backdrop: "office_it",
      durationSec: 2.4,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.42 },
      beatIntent: "Highlight decision ownership question on the handover note",
      audienceRead: "Decision line assigns responsibility to Pak Damar",
      performance: { gazeTarget: "catatan", reactionCause: "pressing for clear sign-off owner", primaryEmotion: "calm" },
      camera: { size: "ms", subject: ["rafa", "niko"], angle: "high", side: "left", lens: 44, move: "static" },
      actors: [
        { castId: "rafa", pos: [-0.72, 0, -0.58], yaw: 0.45, pose: "idle", expression: "deadpan", brows: "right-up-left-down", gaze: { targetId: "damar" } },
        { castId: "niko", pos: [0.35, 0, -0.66], yaw: -0.25, pose: "nod", expression: "deadpan", gaze: { targetId: "catatan" } }
      ],
      props: [{ id: "catatan", asset: "catatan_serah", pos: [0.02, 0.775, 0.02], turn: 4 }],
      stickers: [{ text: "KEPUTUSAN: DAMAR", at: 0.20, dur: 2.0, x: 0.56, y: 0.31, color: "#F87171", size: 0.046, angle: 0 }],
      dialogue: [{ speaker: "rafa", en: "siapa yang mutusin, Pak?", start: 0.0, dur: 2.2, emotion: "calm" }],
      actionEn: "High angle frames the handover note as the decision tag locks in"
    },
    {
      id: "s2c_damar_promise",
      scene: 2,
      beat: "setup",
      backdrop: "office_it",
      durationSec: 3.8,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.42 },
      beatIntent: "Pak Damar verbally accepts decision ownership before Rafa leaves",
      audienceRead: "Pak Damar commits to making urgent calls",
      performance: { gazeTarget: "rafa", reactionCause: "accepting decision ownership", primaryEmotion: "calm" },
      camera: { size: "mcu", subject: "damar", angle: "eye", side: "left", lens: 50, move: "static" },
      actors: [
        { castId: "damar", pos: [0.82, 0, -0.58], yaw: -0.45, pose: "nod", expression: "smirk", brows: "flat", gaze: { targetId: "rafa" } },
        { castId: "rafa", pos: [-0.72, 0, -0.58], yaw: 0.50, pose: "idle", expression: "deadpan", gaze: { targetId: "damar" } }
      ],
      props: [{ id: "catatan", asset: "catatan_serah", pos: [0.02, 0.775, 0.02], turn: 4 }],
      dialogue: [{ speaker: "damar", en: "Tulis nama saya. Saya putuskan.", start: 0.15, dur: d("s2_damar_dlg"), emotion: "calm", audio: manifest.s2_damar_dlg.file }],
      actionEn: "Pak Damar nods steadily accepting the decision role"
    },

    // ==================== S3 · Hari cuti (s3_rafa_vo = 7.79s) ====================
    {
      id: "s3a_home_coffee",
      scene: 3,
      beat: "setup",
      backdrop: "home_rafa",
      durationSec: 3.1,
      transitionIn: "dissolve",
      grade: "warm",
      music: { energy: 0.38 },
      beatIntent: "Establish Rafa at home on Wednesday morning with coffee and closed laptop",
      audienceRead: "Rafa starts his leave morning with coffee while laptop stays closed",
      performance: { gazeTarget: "mug_hand", reactionCause: "enjoying morning coffee off duty", primaryEmotion: "deadpan" },
      camera: { size: "fs", subject: "rafa", angle: "eye", side: "right", lens: 40, move: "push_in", intensity: 0.3 },
      actors: [
        {
          castId: "rafa",
          pos: [-0.15, 0, -0.56],
          yaw: 0.18,
          pose: "idle",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "mug_hand" },
          handPropR: "mug_kopi",
          interaction: { actorId: "rafa", hand: "right", propId: "mug_hand", intent: "present", visibility: "camera-facing" }
        }
      ],
      props: [{ id: "laptop", asset: "laptop_closed", pos: [0.34, 0.755, 0.02], turn: -15 }],
      sfx: [{ cue: "chime", at: 2.25 }],
      dialogue: [{ speaker: "rafa", en: "Rabu pagi gue baru ngopi.", start: 0.15, dur: 2.9, emotion: "deadpan", audio: manifest.s3_rafa_vo.file }],
      actionEn: "Rafa lifts his coffee mug at home beside his closed laptop"
    },
    {
      id: "s3b_niko_compare",
      scene: 3,
      beat: "realize",
      backdrop: "office_it",
      durationSec: 2.8,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.42 },
      beatIntent: "Establish office issue: Niko spots mismatch between report and source",
      audienceRead: "Niko spots a discrepancy in the report data",
      performance: { gazeTarget: "board", reactionCause: "data mismatch discovered", primaryEmotion: "deadpan" },
      camera: { size: "fs", subject: "niko", angle: "eye", side: "left", lens: 42, move: "truck_left", intensity: 0.25 },
      actors: [{ castId: "niko", pos: [0.05, 0, -0.62], yaw: -0.15, pose: "idle", expression: "deadpan", brows: "furrowed", gaze: { targetId: "board" } }],
      props: [
        { id: "board", asset: "board_status", pos: [0.05, 0.775, 0.02], turn: 0 },
        { id: "catatan", asset: "catatan_serah", pos: [-0.55, 0.775, 0.02], turn: 8 }
      ],
      dialogue: [{ speaker: "rafa", en: "Angka laporan beda sama sumber.", start: 0.0, dur: 2.7, emotion: "deadpan" }],
      actionEn: "Niko frowns comparing two report columns on the office desk"
    },
    {
      id: "s3c_niko_hold",
      scene: 3,
      beat: "action",
      backdrop: "office_it",
      durationSec: 2.5,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.35 },
      beatIntent: "Niko properly blocks release pending verification",
      audienceRead: "Report release is held",
      performance: { gazeTarget: "board", reactionCause: "holding unverified report", primaryEmotion: "deadpan" },
      camera: { size: "mcu", subject: "niko", angle: "high", side: "right", lens: 50, move: "push_in", intensity: 0.28 },
      actors: [
        {
          castId: "niko",
          pos: [0.05, 0, -0.62],
          yaw: 0.12,
          pose: "idle",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "board" },
          interaction: { actorId: "niko", hand: "right", propId: "board", intent: "tap", visibility: "camera-facing" }
        }
      ],
      props: [{ id: "board", asset: "board_status", pos: [0.05, 0.775, 0.02], moveTo: [0.24, 0.775, 0.02], moveWindow: [0.15, 0.75], turn: 0 }],
      stickers: [{ text: "DITAHAN", at: 0.45, dur: 1.9, x: 0.58, y: 0.32, color: "#EF4444", size: 0.056, angle: -5 }],
      sfx: [{ cue: "clack", at: 0.85 }],
      dialogue: [{ speaker: "rafa", en: "Dia udah tahan pengiriman.", start: 0.0, dur: 2.3, emotion: "deadpan" }],
      actionEn: "Niko slides the report card into the held column"
    },

    // ==================== S4 · "Sebentar aja" (s4_damar_vn = 4.41s PHONE FX, s4_rafa_dlg = 6.83s) ====================
    {
      id: "s4a_damar_alerts",
      scene: 4,
      beat: "realize",
      backdrop: "office_it",
      durationSec: 2.5,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Establish Pak Damar alone at office receiving repeated division pings",
      audienceRead: "Other divisions ping Pak Damar twice",
      performance: { gazeTarget: "hp_damar", reactionCause: "two urgent division messages", primaryEmotion: "worried" },
      camera: { size: "fs", subject: "damar", angle: "eye", side: "left", lens: 40, move: "push_in", intensity: 0.25 },
      actors: [
        {
          castId: "damar",
          pos: [0.22, 0, -0.60],
          yaw: -0.20,
          pose: "idle",
          expression: "deadpan",
          brows: "worried",
          gaze: { targetId: "hp_damar" },
          handPropR: "hp_phone",
          interaction: { actorId: "damar", hand: "right", propId: "hp_damar", intent: "hold", visibility: "camera-facing" }
        }
      ],
      props: [],
      stickers: [
        { text: "DIVISI: ?", at: 0.25, dur: 1.9, x: 0.78, y: 0.18, color: "#F87171", size: 0.042, angle: 4 },
        { text: "DIVISI: ?!", at: 1.05, dur: 1.2, x: 0.78, y: 0.26, color: "#EF4444", size: 0.044, angle: -3 }
      ],
      sfx: [{ cue: "tick", at: 0.2 }],
      dialogue: [{ speaker: "damar", en: "Raf, bisa masuk sebentar?", start: 0.25, dur: 2.2, emotion: "calm", audio: manifest.s4_damar_vn.file }],
      actionEn: "Pak Damar checks two urgent division pings on his phone"
    },
    {
      id: "s4a_damar_voicenote",
      scene: 4,
      beat: "realize",
      backdrop: "office_it",
      durationSec: 2.6,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Close-up of Pak Damar sending voice message asking Rafa to log in",
      audienceRead: "Pak Damar sends a voice note asking Rafa to step in",
      performance: { gazeTarget: "hp_damar", reactionCause: "sending voice note to Rafa", primaryEmotion: "calm" },
      camera: { size: "mcu", subject: "damar", angle: "eye", side: "right", lens: 52, move: "static" },
      actors: [
        {
          castId: "damar",
          pos: [0.22, 0, -0.60],
          yaw: -0.15,
          pose: "idle",
          expression: "deadpan",
          brows: "worried",
          gaze: { targetId: "hp_damar" },
          handPropR: "hp_phone",
          interaction: { actorId: "damar", hand: "right", propId: "hp_damar", intent: "tap", visibility: "camera-facing" }
        }
      ],
      props: [],
      stickers: [{ text: "PESAN SUARA", at: 0.10, dur: 2.2, x: 0.50, y: 0.21, color: "#38BDF8", size: 0.044, angle: 0 }],
      dialogue: [{ speaker: "damar", en: "Laporan udah ditanya dua kali.", start: 0.0, dur: 2.4, emotion: "calm" }],
      actionEn: "Pak Damar taps his phone finishing the voice message"
    },
    {
      id: "s4b_rafa_checks_phone",
      scene: 4,
      beat: "reaction",
      backdrop: "home_rafa",
      durationSec: 3.1,
      transitionIn: "cut",
      grade: "warm",
      music: { cue: "stop" },
      beatIntent: "Establish Rafa at home checking handover note on phone while laptop stays shut",
      audienceRead: "Rafa checks phone instead of opening his laptop",
      performance: { gazeTarget: "hp_rafa", reactionCause: "redirecting decision back to Pak Damar", primaryEmotion: "calm" },
      camera: { size: "fs", subject: "rafa", angle: "eye", side: "left", lens: 42, move: "static" },
      actors: [
        {
          castId: "rafa",
          pos: [-0.10, 0, -0.56],
          yaw: 0.16,
          pose: "idle",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "hp_rafa" },
          handPropR: "hp_phone",
          interaction: { actorId: "rafa", hand: "right", propId: "hp_rafa", intent: "hold", visibility: "camera-facing" }
        }
      ],
      props: [
        { id: "laptop", asset: "laptop_closed", pos: [0.32, 0.755, 0.02], turn: -15 },
        { id: "mug", asset: "mug_kopi", pos: [-0.42, 0.755, 0.02] }
      ],
      sfx: [{ cue: "tick", at: 0.2 }],
      dialogue: [{ speaker: "rafa", en: "Niko udah cek, Pak.", start: 0.15, dur: 2.9, emotion: "calm", audio: manifest.s4_rafa_dlg.file }],
      actionEn: "Rafa checks the handover note on his phone beside his closed laptop"
    },
    {
      id: "s4c_rafa_option_a",
      scene: 4,
      beat: "reaction",
      backdrop: "home_rafa",
      durationSec: 2.1,
      transitionIn: "cut",
      grade: "warm",
      music: { cue: "stop" },
      beatIntent: "Highlight Pak Damar as the designated decision maker",
      audienceRead: "Niko is waiting on Pak Damar's decision",
      performance: { gazeTarget: "hp_rafa", reactionCause: "handing decision back to manager", primaryEmotion: "calm" },
      camera: { size: "mcu", subject: "rafa", angle: "eye", side: "right", lens: 50, move: "static" },
      actors: [
        {
          castId: "rafa",
          pos: [-0.10, 0, -0.56],
          yaw: -0.10,
          pose: "idle",
          expression: "deadpan",
          brows: "right-up-left-down",
          gaze: { targetId: "hp_rafa" },
          handPropR: "hp_phone",
          interaction: { actorId: "rafa", hand: "right", propId: "hp_rafa", intent: "hold", visibility: "camera-facing" }
        }
      ],
      props: [{ id: "laptop", asset: "laptop_closed", pos: [0.26, 0.755, 0.02], turn: -15 }],
      stickers: [{ text: "KEPUTUSAN: DAMAR", at: 0.25, dur: 1.7, x: 0.50, y: 0.24, color: "#FACC15", size: 0.044, angle: 0 }],
      dialogue: [{ speaker: "rafa", en: "Dia nunggu keputusan Bapak:", start: 0.0, dur: 2.0, emotion: "calm" }],
      actionEn: "Rafa calmly reads the decision owner from his phone"
    },
    {
      id: "s4c_rafa_option_b",
      scene: 4,
      beat: "reaction",
      backdrop: "home_rafa",
      durationSec: 2.3,
      transitionIn: "cut",
      grade: "warm",
      music: { cue: "stop" },
      beatIntent: "Rafa presents the binary choice clearly without logging in",
      audienceRead: "Pak Damar must choose old valid number or wait",
      performance: { gazeTarget: "laptop", reactionCause: "keeping laptop firmly shut", primaryEmotion: "calm" },
      camera: { size: "cu", subject: "rafa", angle: "high", side: "left", lens: 54, move: "push_in", intensity: 0.28 },
      actors: [
        {
          castId: "rafa",
          pos: [-0.10, 0, -0.56],
          yaw: -0.14,
          pose: "idle",
          expression: "deadpan",
          brows: "right-up-left-down",
          gaze: { targetId: "laptop" }
        }
      ],
      props: [{ id: "laptop", asset: "laptop_closed", pos: [0.26, 0.755, 0.02], turn: -15 }],
      dialogue: [{ speaker: "rafa", en: "angka valid, atau tunggu?", start: 0.0, dur: 2.2, emotion: "calm" }],
      actionEn: "Close-up of Rafa looking at his closed laptop"
    },

    // ==================== S5 · Yang ternyata ditunggu (damar1=3.82s, niko=4.22s, damar2=2.41s) ====================
    {
      id: "s5a_damar_concern",
      scene: 5,
      beat: "standoff",
      backdrop: "office_it",
      durationSec: 4.1,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Establish office resolution: Pak Damar voices his real concern to Niko",
      audienceRead: "Pak Damar fears old data looks like today's data",
      performance: { gazeTarget: "niko", reactionCause: "explaining risk of stale numbers", primaryEmotion: "calm" },
      camera: { size: "fs", subject: ["damar", "niko"], angle: "eye", side: "left", lens: 38, move: "static" },
      actors: [
        { castId: "damar", pos: [0.56, 0, -0.60], yaw: -0.45, pose: "idle", expression: "deadpan", brows: "furrowed", gaze: { targetId: "niko" } },
        { castId: "niko", pos: [-0.52, 0, -0.62], yaw: 0.45, pose: "idle", expression: "deadpan", gaze: { targetId: "damar" } }
      ],
      props: [{ id: "board", asset: "board_status", pos: [-0.10, 0.775, 0.02] }],
      dialogue: [{ speaker: "damar", en: "Kirim angka lama, dikira hari ini.", start: 0.15, dur: d("s5_damar_dlg1"), emotion: "calm", audio: manifest.s5_damar_dlg1.file }],
      actionEn: "Pak Damar discusses the interim report risk directly with Niko"
    },
    {
      id: "s5b_niko_label",
      scene: 5,
      beat: "action",
      backdrop: "office_it",
      durationSec: 2.6,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Niko solves the timestamp worry with a date label",
      audienceRead: "Niko sticks DATA PER SELASA onto the report",
      performance: { gazeTarget: "board", reactionCause: "labeling interim report date", primaryEmotion: "calm" },
      camera: { size: "mcu", subject: "niko", angle: "eye", side: "right", lens: 50, move: "push_in", intensity: 0.25 },
      actors: [
        {
          castId: "niko",
          pos: [-0.36, 0, -0.62],
          yaw: 0.36,
          pose: "idle",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "board" },
          handPropR: "label_selasa",
          interaction: { actorId: "niko", hand: "right", propId: "board", intent: "tap", visibility: "camera-facing" }
        },
        { castId: "damar", pos: [0.62, 0, -0.60], yaw: -0.52, pose: "idle", expression: "deadpan", gaze: { targetId: "niko" } }
      ],
      props: [{ id: "board", asset: "board_status", pos: [-0.10, 0.775, 0.02] }],
      stickers: [{ text: "DATA PER SELASA", at: 0.85, dur: 1.6, x: 0.48, y: 0.26, color: "#22C55E", size: 0.048, angle: -2 }],
      sfx: [{ cue: "tick", at: 0.85 }],
      dialogue: [{ speaker: "niko", en: "Gue tulis tanggal datanya, Pak.", start: 0.15, dur: 2.35, emotion: "calm", audio: manifest.s5_niko_dlg.file }],
      actionEn: "Niko sticks the DATA PER SELASA tag onto the report"
    },
    {
      id: "s5b_niko_followup",
      scene: 5,
      beat: "action",
      backdrop: "office_it",
      durationSec: 2.2,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Show both teammates aligned as Niko confirms verified follow-up",
      audienceRead: "Updated numbers will follow once verified",
      performance: { gazeTarget: "damar", reactionCause: "confirming follow-up plan", primaryEmotion: "calm" },
      camera: { size: "ms", subject: ["niko", "damar"], angle: "eye", side: "left", lens: 42, move: "static" },
      actors: [
        { castId: "niko", pos: [-0.36, 0, -0.62], yaw: 0.40, pose: "nod", expression: "deadpan", gaze: { targetId: "damar" } },
        { castId: "damar", pos: [0.62, 0, -0.60], yaw: -0.52, pose: "nod", expression: "deadpan", gaze: { targetId: "niko" } }
      ],
      props: [{ id: "board", asset: "board_status", pos: [-0.10, 0.775, 0.02] }],
      stickers: [{ text: "DATA PER SELASA", at: 0.05, dur: 1.9, x: 0.48, y: 0.26, color: "#22C55E", size: 0.044, angle: -2 }],
      dialogue: [{ speaker: "niko", en: "Versi baru menyusul.", start: 0.0, dur: 2.0, emotion: "calm" }],
      actionEn: "Niko and Pak Damar nod in agreement across the office desk"
    },
    {
      id: "s5c_damar_send",
      scene: 5,
      beat: "reveal",
      backdrop: "office_it",
      durationSec: 2.8,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Pak Damar closes the loop and messages the division himself",
      audienceRead: "Pak Damar sends the update without waking Rafa",
      performance: { gazeTarget: "hp_damar", reactionCause: "sending division update", primaryEmotion: "calm" },
      camera: { size: "mcu", subject: "damar", angle: "eye", side: "right", lens: 52, move: "static" },
      actors: [
        {
          castId: "damar",
          pos: [0.42, 0, -0.60],
          yaw: -0.32,
          pose: "nod",
          expression: "smirk",
          brows: "flat",
          gaze: { targetId: "hp_damar" },
          handPropR: "hp_phone",
          interaction: { actorId: "damar", hand: "right", propId: "hp_damar", intent: "tap", visibility: "camera-facing" }
        }
      ],
      props: [],
      sfx: [{ cue: "pop", at: 2.1 }],
      dialogue: [{ speaker: "damar", en: "Oke. Saya kabarin divisinya.", start: 0.15, dur: d("s5_damar_dlg2"), emotion: "calm", audio: manifest.s5_damar_dlg2.file }],
      actionEn: "Pak Damar taps his phone sending the message to the division"
    },

    // ==================== S6 · Timnya bisa jalan (s6_rafa_vo = 7.60s, music returns) ====================
    {
      id: "s6a_home_replies",
      scene: 6,
      beat: "reveal",
      backdrop: "home_rafa",
      durationSec: 2.4,
      transitionIn: "dissolve",
      grade: "warm",
      music: { energy: 0.45 },
      beatIntent: "Return to Rafa at home watching the team coordinate in the group chat",
      audienceRead: "Group reply confirms interim report went out",
      performance: { gazeTarget: "hp_rafa", reactionCause: "reading first group update", primaryEmotion: "deadpan" },
      camera: { size: "fs", subject: "rafa", angle: "eye", side: "right", lens: 42, move: "static" },
      actors: [
        {
          castId: "rafa",
          pos: [-0.08, 0, -0.56],
          yaw: 0.12,
          pose: "idle",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "hp_rafa" },
          handPropR: "hp_phone",
          interaction: { actorId: "rafa", hand: "right", propId: "hp_rafa", intent: "hold", visibility: "camera-facing" }
        }
      ],
      props: [
        { id: "laptop", asset: "laptop_closed", pos: [0.36, 0.755, 0.02], turn: -12 },
        { id: "mug", asset: "mug_kopi", pos: [-0.42, 0.755, 0.02] }
      ],
      stickers: [{ text: "LAPORAN SEMENTARA DIKIRIM", at: 0.25, dur: 2.0, x: 0.50, y: 0.11, color: "#4ADE80", size: 0.038, angle: 0 }],
      dialogue: [{ speaker: "rafa", en: "Niko ngecek. Pak Damar mutusin.", start: 0.15, dur: 2.2, emotion: "deadpan", audio: manifest.s6_rafa_vo.file }],
      actionEn: "Rafa watches the first group update arrive on his phone"
    },
    {
      id: "s6b_group_update",
      scene: 6,
      beat: "reveal",
      backdrop: "home_rafa",
      durationSec: 2.3,
      transitionIn: "cut",
      grade: "warm",
      music: { energy: 0.48 },
      beatIntent: "Second group reply lands while Rafa watches calmly",
      audienceRead: "Both teammates communicate in the same group",
      performance: { gazeTarget: "hp_rafa", reactionCause: "seeing smooth group coordination", primaryEmotion: "warm" },
      camera: { size: "cu", subject: "rafa", angle: "eye", side: "left", lens: 52, move: "push_in", intensity: 0.25 },
      actors: [
        {
          castId: "rafa",
          pos: [-0.08, 0, -0.56],
          yaw: -0.08,
          pose: "idle",
          expression: "smirk",
          brows: "right-up-left-down",
          gaze: { targetId: "hp_rafa" },
          handPropR: "hp_phone",
          interaction: { actorId: "rafa", hand: "right", propId: "hp_rafa", intent: "hold", visibility: "camera-facing" }
        }
      ],
      props: [{ id: "laptop", asset: "laptop_closed", pos: [0.36, 0.755, 0.02], turn: -12 }],
      stickers: [{ text: "UPDATE MENYUSUL", at: 0.15, dur: 2.0, x: 0.50, y: 0.13, color: "#93C5FD", size: 0.042, angle: 0 }],
      dialogue: [{ speaker: "rafa", en: "Dua orang itu ngobrol,", start: 0.0, dur: 2.15, emotion: "deadpan" }],
      actionEn: "Close-up of Rafa smirking slightly as the second reply arrives"
    },
    {
      id: "s6c_rafa_coffee_peace",
      scene: 6,
      beat: "celebrate",
      backdrop: "home_rafa",
      durationSec: 3.3,
      transitionIn: "cut",
      grade: "warm",
      music: { energy: 0.52 },
      beatIntent: "Rafa puts phone face-down and drinks his coffee with satisfied brow",
      audienceRead: "Rafa flips phone down and finally enjoys his coffee",
      performance: { gazeTarget: "mug_hand", reactionCause: "team works without him opening laptop", primaryEmotion: "warm" },
      camera: { size: "ms", subject: "rafa", angle: "eye", side: "right", lens: 44, move: "pull_out", intensity: 0.28 },
      actors: [
        {
          castId: "rafa",
          pos: [-0.08, 0, -0.56],
          yaw: -0.14,
          pose: "idle",
          expression: "smirk",
          brows: "right-up-left-down",
          gaze: { targetId: "mug_hand" },
          handPropR: "mug_kopi",
          interaction: { actorId: "rafa", hand: "right", propId: "mug_hand", intent: "present", visibility: "camera-facing" }
        }
      ],
      props: [
        { id: "hp_table", asset: "hp_phone", pos: [-0.42, 0.765, 0.04], rot: [90, 0, 15] },
        { id: "laptop", asset: "laptop_closed", pos: [0.36, 0.755, 0.02], turn: -12 }
      ],
      sfx: [{ cue: "clack", at: 0.45 }],
      dialogue: [{ speaker: "rafa", en: "di grup yang sama.", start: 0.0, dur: 2.8, emotion: "deadpan" }],
      actionEn: "Rafa lifts his coffee mug with a satisfied smirk beside his closed laptop"
    },

    // ==================== S7 · Balik ke kantor (damar=2.64s, rafa=5.82s) ====================
    {
      id: "s7a_back_question",
      scene: 7,
      beat: "setup",
      backdrop: "office_it",
      durationSec: 3.1,
      transitionIn: "dissolve",
      grade: "neutral",
      music: { energy: 0.40 },
      beatIntent: "Establish Rafa back at office desk as Pak Damar asks about next leave",
      audienceRead: "Pak Damar asks who the backup is for the next leave",
      performance: { gazeTarget: "rafa", reactionCause: "planning future leave coverage", primaryEmotion: "calm" },
      camera: { size: "fs", subject: ["damar", "rafa"], angle: "eye", side: "right", lens: 38, move: "static" },
      actors: [
        { castId: "damar", pos: [0.56, 0, -0.60], yaw: -0.52, pose: "idle", expression: "deadpan", brows: "flat", gaze: { targetId: "rafa" } },
        { castId: "rafa", pos: [-0.52, 0, -0.60], yaw: 0.50, pose: "idle", expression: "deadpan", brows: "flat", gaze: { targetId: "damar" } }
      ],
      props: [
        { id: "catatan", asset: "catatan_serah", pos: [0.02, 0.775, 0.02], turn: 6 },
        { id: "laptop", asset: "laptop_closed", pos: [-0.46, 0.775, 0.04], turn: -8 }
      ],
      dialogue: [{ speaker: "damar", en: "Cuti berikutnya, backup siapa?", start: 0.15, dur: d("s7_damar_dlg"), emotion: "calm", audio: manifest.s7_damar_dlg.file }],
      actionEn: "Pak Damar asks Rafa about backup coverage back at the office desk"
    },
    {
      id: "s7b_rafa_points_note",
      scene: 7,
      beat: "reveal",
      backdrop: "office_it",
      durationSec: 3.4,
      transitionIn: "cut",
      grade: "neutral",
      music: { energy: 0.35 },
      beatIntent: "Rafa points to the exact same two lines on the handover note",
      audienceRead: "The exact same handover structure stands",
      performance: { gazeTarget: "catatan", reactionCause: "pointing to proven handover lines", primaryEmotion: "deadpan" },
      camera: { size: "mcu", subject: "rafa", angle: "eye", side: "left", lens: 48, move: "static" },
      actors: [
        {
          castId: "rafa",
          pos: [-0.48, 0, -0.60],
          yaw: 0.42,
          pose: "point",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "catatan" },
          interaction: { actorId: "rafa", hand: "right", propId: "catatan", intent: "point", visibility: "camera-facing" }
        },
        { castId: "damar", pos: [0.56, 0, -0.60], yaw: -0.52, pose: "idle", expression: "deadpan", gaze: { targetId: "catatan" } }
      ],
      props: [
        { id: "catatan", asset: "catatan_serah", pos: [0.02, 0.775, 0.02], turn: 6 },
        { id: "laptop", asset: "laptop_closed", pos: [-0.46, 0.775, 0.04], turn: -8 }
      ],
      stickers: [
        { text: "CEK: NIKO", at: 0.20, dur: 2.9, x: 0.32, y: 0.25, color: "#60A5FA", size: 0.044, angle: 0 },
        { text: "KEPUTUSAN: DAMAR", at: 1.35, dur: 1.8, x: 0.56, y: 0.33, color: "#F87171", size: 0.044, angle: 0 }
      ],
      dialogue: [{ speaker: "rafa", en: "Cek: Niko. Mutusin: Bapak.", start: 0.15, dur: 3.15, emotion: "deadpan", audio: manifest.s7_rafa_dlg.file }],
      actionEn: "Rafa points to Niko and Pak Damar on the handover note"
    },
    {
      id: "s7c_laptop_shut_pause",
      scene: 7,
      beat: "button",
      backdrop: "office_it",
      durationSec: 3.4,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Rafa closes/taps the laptop shut on the punchline with half-second pause",
      audienceRead: "Laptop stays in the office; Pak Damar nods; Rafa lifts a brow",
      performance: { gazeTarget: "damar", reactionCause: "final punchline on laptop placement", primaryEmotion: "deadpan" },
      camera: { size: "ms", subject: ["rafa", "damar"], angle: "eye", side: "right", lens: 45, move: "static" },
      actors: [
        {
          castId: "rafa",
          pos: [-0.48, 0, -0.60],
          yaw: 0.26,
          pose: "idle",
          expression: "deadpan",
          brows: "right-up-left-down",
          gaze: { targetId: "damar" },
          interaction: { actorId: "rafa", hand: "right", propId: "laptop", intent: "tap", visibility: "camera-facing" }
        },
        { castId: "damar", pos: [0.56, 0, -0.60], yaw: -0.52, pose: "nod", expression: "deadpan", gaze: { targetId: "rafa" } }
      ],
      props: [
        { id: "laptop", asset: "laptop_closed", pos: [-0.36, 0.775, 0.04], turn: 4 },
        { id: "catatan", asset: "catatan_serah", pos: [0.16, 0.775, 0.02], turn: 6 }
      ],
      sfx: [{ cue: "clack", at: 2.35 }],
      dialogue: [{ speaker: "rafa", en: "Laptop gue: di sini.", start: 0.0, dur: 2.35, emotion: "deadpan" }],
      actionEn: "Rafa taps his closed laptop firmly on the desk while Pak Damar nods"
    },

    // ==================== S8 · Pertanyaan penutup (s8_rafa_vo = 5.52s) ====================
    {
      id: "s8a_walk_out",
      scene: 8,
      beat: "exit",
      backdrop: "office_it",
      durationSec: 3.5,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Rafa walks out with his coffee mug leaving the closed laptop on the desk",
      audienceRead: "Rafa leaves the laptop behind at the office",
      performance: { gazeTarget: "desk_center", reactionCause: "walking out off-duty with mug", primaryEmotion: "deadpan" },
      camera: { size: "fs", subject: "desk_center", angle: "eye", side: "left", lens: 35, move: "static" },
      actors: [
        {
          castId: "rafa",
          pos: [-0.35, 0, -0.60],
          fromPos: [-0.35, 0, -0.60],
          toPos: [1.55, 0, -0.45],
          yaw: 1.35,
          pose: "walk",
          expression: "deadpan",
          brows: "flat",
          gaze: { targetId: "desk_center" },
          handPropR: "mug_kopi",
          interaction: { actorId: "rafa", hand: "right", propId: "mug_hand", intent: "hold", visibility: "camera-facing" }
        }
      ],
      props: [
        { id: "laptop", asset: "laptop_closed", pos: [-0.25, 0.775, 0.04], turn: 4 },
        { id: "catatan", asset: "catatan_serah", pos: [0.22, 0.775, 0.02], turn: 6 }
      ],
      sfx: [{ cue: "step", at: 0.45 }],
      dialogue: [{ speaker: "rafa", en: "Kalau laptop wajib dibawa,", start: 0.15, dur: 3.2, emotion: "deadpan", audio: manifest.s8_rafa_vo.file }],
      actionEn: "Rafa walks out carrying his coffee mug past the closed laptop"
    },
    {
      id: "s8b_end_card",
      scene: 8,
      beat: "cta",
      backdrop: "office_it",
      durationSec: 4.5,
      transitionIn: "cut",
      grade: "neutral",
      music: { cue: "stop" },
      beatIntent: "Hold on the closed laptop with closing question in silence",
      audienceRead: "Closing question: CUTI ATAU STANDBY?",
      performance: { gazeTarget: "laptop", reactionCause: "silent punchline hold on laptop", primaryEmotion: "deadpan" },
      camera: { size: "ms", subject: "laptop", angle: "high", side: "right", lens: 45, move: "push_in", intensity: 0.25 },
      actors: [],
      props: [
        { id: "laptop", asset: "laptop_closed", pos: [-0.15, 0.775, 0.04], turn: 8 },
        { id: "catatan", asset: "catatan_serah", pos: [0.34, 0.775, 0.02], turn: -6 }
      ],
      titleCard: { en: "CUTI ATAU STANDBY?", position: "center", sec: 4.3 },
      dialogue: [{ speaker: "rafa", en: "itu cuti atau standby?", start: 0.0, dur: 2.3, emotion: "deadpan" }],
      actionEn: "Camera pushes in on the closed laptop alone on the desk"
    }
  ]
};

episode.durationSeconds = Number(
  episode.shots.reduce((sum, s) => sum + s.durationSec, 0).toFixed(2)
);

const outPath = path.join(__dirname, "episode.json");
fs.writeFileSync(outPath, `${JSON.stringify(episode, null, 2)}\n`, "utf8");

const durs = episode.shots.map((s) => s.durationSec).sort((a, b) => a - b);
const median = durs[durs.length >> 1];
console.log(`Wrote ${outPath}`);
console.log(`Shots: ${episode.shots.length} | Total: ${episode.durationSeconds}s | Median shot: ${median}s`);
let t = 0;
for (const s of episode.shots) {
  const dlg = (s.dialogue || [])
    .map((x) => `${x.speaker}${x.audio ? ` [${path.basename(x.audio)} ${d(path.basename(x.audio, ".wav"))}s]` : ""}`)
    .join(", ");
  console.log(`  ${s.id.padEnd(24)} ${t.toFixed(2)}s - ${(t + s.durationSec).toFixed(2)}s (${s.durationSec}s) | ${dlg}`);
  t += s.durationSec;
}
