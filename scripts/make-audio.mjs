// 生成一段 68 秒的氛围配乐（纯合成，无外部素材）：柔和 pad + 稀疏钢琴拨弦 + 混响 + 一点点黑胶底噪
import { writeFileSync, mkdirSync } from 'node:fs';

const SR = 44100;
const DURATION = 68;
const N = SR * DURATION;
const L = new Float32Array(N);
const R = new Float32Array(N);

// 可复现的伪随机
let seed = 20161;
const rand = () => {
	seed = (seed * 1664525 + 1013904223) % 4294967296;
	return seed / 4294967296;
};

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// IV – V – iii – vi（C 大调），怀旧感很强的进行
const CHORDS = [
	{ notes: [53, 57, 60, 64], bass: 41 }, // Fmaj7
	{ notes: [55, 59, 62, 64], bass: 43 }, // G6
	{ notes: [52, 55, 59, 62], bass: 40 }, // Em7
	{ notes: [57, 60, 64, 67], bass: 45 }, // Am7
];
const CHORD_LEN = 4; // 秒

const addSample = (i, v, pan) => {
	if (i < 0 || i >= N) return;
	L[i] += v * Math.cos(pan * Math.PI / 2);
	R[i] += v * Math.sin(pan * Math.PI / 2);
};

// 柔和 pad
const pad = (midi, start, len, amp, pan) => {
	const f = mtof(midi);
	const atk = 1.4;
	const rel = 1.8;
	const total = len + rel;
	const s0 = Math.floor(start * SR);
	const n = Math.floor(total * SR);
	for (let k = 0; k < n; k++) {
		const t = k / SR;
		let env;
		if (t < atk) env = Math.sin((t / atk) * Math.PI / 2) ** 2;
		else if (t < len) env = 1;
		else env = Math.cos(((t - len) / rel) * Math.PI / 2) ** 2;
		const w =
			Math.sin(2 * Math.PI * f * t) +
			0.6 * Math.sin(2 * Math.PI * f * 1.004 * t + 1.3) +
			0.18 * Math.sin(2 * Math.PI * f * 2 * t) +
			0.05 * Math.sin(2 * Math.PI * f * 3 * t);
		const trem = 1 + 0.08 * Math.sin(2 * Math.PI * 0.3 * t + midi);
		addSample(s0 + k, w * env * amp * trem, pan);
	}
};

// 钢琴感的拨弦
const pluck = (midi, start, amp, pan) => {
	const f = mtof(midi);
	const s0 = Math.floor(start * SR);
	const len = 3.2;
	const n = Math.floor(len * SR);
	for (let k = 0; k < n; k++) {
		const t = k / SR;
		const atk = Math.min(1, t / 0.004);
		let v = 0;
		for (let h = 1; h <= 5; h++) {
			const decay = Math.exp(-t * (1.1 + h * 0.9));
			v += (Math.sin(2 * Math.PI * f * h * t * (1 + 0.0004 * h * h)) / Math.pow(h, 1.6)) * decay;
		}
		addSample(s0 + k, v * atk * amp, pan);
	}
};

// ---- 编排 ----
const nChords = Math.ceil(DURATION / CHORD_LEN);
for (let c = 0; c < nChords; c++) {
	const t0 = c * CHORD_LEN;
	const isLast = t0 >= 64;
	const chord = isLast ? CHORDS[0] : CHORDS[c % 4];
	const len = isLast ? DURATION - t0 - 1.8 : CHORD_LEN;
	chord.notes.forEach((m, i) => pad(m, t0, len, 0.028, 0.25 + i * 0.17));
	pad(chord.bass, t0, len, 0.05, 0.5);

	// 拨弦密度随段落变化
	let density;
	if (t0 < 4) density = 0;
	else if (t0 >= 20 && t0 < 27) density = 0; // “后来”——时间跳跃，只留 pad
	else if (t0 >= 44 && t0 < 54) density = 0.35; // 主旨段落，留白
	else if (isLast) density = 0;
	else density = 0.78;

	const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
	for (let s = 0; s < 8; s++) {
		if (rand() > density) continue;
		const note = chord.notes[pattern[s]] + 12;
		const swing = (rand() - 0.5) * 0.03;
		const vel = 0.05 + rand() * 0.03;
		pluck(note, t0 + s * 0.5 + swing, vel, 0.3 + rand() * 0.4);
	}
}
// 结尾一个单音
pluck(CHORDS[0].notes[3] + 12, 64.2, 0.07, 0.55);
pluck(CHORDS[0].notes[1] + 24, 65.4, 0.035, 0.4);

// ---- 混响（简化版 Freeverb）----
const reverb = (input, spread) => {
	const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => d + spread);
	const aps = [556, 441, 341].map((d) => d + spread);
	const out = new Float32Array(N);
	for (const d of combs) {
		const buf = new Float32Array(d);
		let idx = 0;
		let store = 0;
		for (let i = 0; i < N; i++) {
			const y = buf[idx];
			store = y * 0.6 + store * 0.4; // 阻尼
			buf[idx] = input[i] * 0.015 + store * 0.86;
			out[i] += y;
			idx = (idx + 1) % d;
		}
	}
	for (const d of aps) {
		const buf = new Float32Array(d);
		let idx = 0;
		for (let i = 0; i < N; i++) {
			const b = buf[idx];
			const x = out[i];
			out[i] = -x + b;
			buf[idx] = x + b * 0.5;
			idx = (idx + 1) % d;
		}
	}
	return out;
};
const wetL = reverb(L, 0);
const wetR = reverb(R, 23);

// ---- 黑胶底噪 ----
let lp = 0;
const noise = new Float32Array(N);
for (let i = 0; i < N; i++) {
	lp = lp * 0.97 + (rand() * 2 - 1) * 0.03;
	noise[i] = lp * 0.05;
	if (rand() < 0.00006) {
		const amp = (rand() * 0.5 + 0.2) * 0.04;
		for (let k = 0; k < 40 && i + k < N; k++) noise[i + k] += amp * Math.exp(-k / 6) * (rand() * 2 - 1);
	}
}

// ---- 混合 + 淡入淡出 + 归一化 ----
const mixL = new Float32Array(N);
const mixR = new Float32Array(N);
let peak = 0;
for (let i = 0; i < N; i++) {
	const t = i / SR;
	const fadeIn = Math.min(1, t / 3);
	const fadeOut = Math.min(1, (DURATION - t) / 5);
	const g = fadeIn * Math.max(0, fadeOut);
	mixL[i] = (L[i] * 0.7 + wetL[i] * 0.55 + noise[i]) * g;
	mixR[i] = (R[i] * 0.7 + wetR[i] * 0.55 + noise[i]) * g;
	peak = Math.max(peak, Math.abs(mixL[i]), Math.abs(mixR[i]));
}
const norm = 0.7 / peak;

// ---- 写 WAV ----
const dataLen = N * 4;
const buf = Buffer.alloc(44 + dataLen);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + dataLen, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(dataLen, 40);
for (let i = 0; i < N; i++) {
	buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mixL[i] * norm)) * 32767), 44 + i * 4);
	buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mixR[i] * norm)) * 32767), 46 + i * 4);
}
mkdirSync(new URL('../public/', import.meta.url), { recursive: true });
writeFileSync(new URL('../public/ambient.wav', import.meta.url), buf);
console.log('ambient.wav written, peak before norm =', peak.toFixed(3));
