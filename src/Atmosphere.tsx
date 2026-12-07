import React from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, useCurrentFrame } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// 全片情绪曲线：warmth 0=冷（长大后） 1=暖（青春/回忆）；light 0=黑 1=亮
const MOOD: [number, number, number][] = [
	// frame, warmth, light
	[0, 1, 0],
	[60, 1, 1],
	[600, 1, 1],
	[730, 0, 0.85],
	[1080, 0, 0.85],
	[1150, 0.4, 0.95],
	[1270, 0.4, 0.95],
	[1320, 0.15, 0.6],
	[1620, 0.15, 0.6],
	[1760, 1, 1],
	[1930, 1, 0.9],
	[2040, 0.8, 0],
];

const curve = (frame: number, idx: 1 | 2) =>
	interpolate(
		frame,
		MOOD.map((m) => m[0]),
		MOOD.map((m) => m[idx]),
		{ ...clamp, easing: Easing.inOut(Easing.sin) },
	);

export const useMood = () => {
	const frame = useCurrentFrame();
	return { warmth: curve(frame, 1), light: curve(frame, 2) };
};

const Background: React.FC = () => {
	const { warmth, light } = useMood();
	const center = interpolateColors(warmth, [0, 1], ['#3a4658', '#b8743c']);
	const mid = interpolateColors(warmth, [0, 1], ['#1a2230', '#5a3018']);
	const edge = interpolateColors(warmth, [0, 1], ['#06090e', '#160b05']);
	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 85% 75% at 50% 45%, ${center} 0%, ${mid} 48%, ${edge} 100%)`,
				}}
			/>
			<AbsoluteFill style={{ background: '#000', opacity: 1 - light }} />
		</AbsoluteFill>
	);
};

const LightLeaks: React.FC = () => {
	const frame = useCurrentFrame();
	const { warmth, light } = useMood();
	const o = warmth * light;
	const blobs = [
		{ x: 78, y: 12, r: 900, c: 'rgba(255,196,120,0.55)', sp: 0.004 },
		{ x: 12, y: 85, r: 700, c: 'rgba(255,140,80,0.28)', sp: 0.006 },
		{ x: 60, y: 60, r: 600, c: 'rgba(255,230,180,0.18)', sp: 0.003 },
	];
	return (
		<AbsoluteFill style={{ opacity: o, mixBlendMode: 'screen' }}>
			{blobs.map((b, i) => {
				const dx = Math.sin(frame * b.sp * 2 + i) * 6;
				const dy = Math.cos(frame * b.sp * 1.6 + i * 2) * 4;
				const pulse = 0.85 + 0.15 * Math.sin(frame * 0.02 + i * 1.7);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: `${b.x + dx}%`,
							top: `${b.y + dy}%`,
							width: b.r * 2,
							height: b.r * 2,
							marginLeft: -b.r,
							marginTop: -b.r,
							opacity: pulse,
							background: `radial-gradient(circle, ${b.c} 0%, rgba(0,0,0,0) 62%)`,
						}}
					/>
				);
			})}
			{/* 斜射的光束，像午后窗户里漏进来的光 */}
			{[0, 1, 2].map((i) => (
				<div
					key={`ray${i}`}
					style={{
						position: 'absolute',
						left: `${55 + i * 9}%`,
						top: '-30%',
						width: 120 + i * 60,
						height: '170%',
						transform: `rotate(${28 + Math.sin(frame * 0.01 + i) * 1.5}deg)`,
						transformOrigin: 'top center',
						background:
							'linear-gradient(180deg, rgba(255,220,160,0.16) 0%, rgba(255,220,160,0.05) 55%, rgba(255,220,160,0) 100%)',
						opacity: 0.6 + 0.4 * Math.sin(frame * 0.015 + i * 2),
					}}
				/>
			))}
		</AbsoluteFill>
	);
};

const DUST = new Array(90).fill(0).map((_, i) => ({
	x: random(`x${i}`) * 1920,
	y: random(`y${i}`) * 1080,
	size: 1 + random(`s${i}`) * 3.2,
	speed: 0.15 + random(`v${i}`) * 0.5,
	sway: 10 + random(`w${i}`) * 30,
	phase: random(`p${i}`) * Math.PI * 2,
	twinkle: 0.02 + random(`t${i}`) * 0.05,
}));

const Dust: React.FC = () => {
	const frame = useCurrentFrame();
	const { warmth, light } = useMood();
	// “后来”那一段，时间被快进：灰尘被吹散得飞快
	const warp = interpolate(frame, [640, 760], [0, 1400], { ...clamp, easing: Easing.inOut(Easing.cubic) });
	const t = frame + warp;
	const color = interpolateColors(warmth, [0, 1], ['rgba(200,220,255,1)', 'rgba(255,236,200,1)']);
	return (
		<AbsoluteFill style={{ opacity: 0.25 + 0.75 * light }}>
			{DUST.map((d, i) => {
				const y = (((d.y - t * d.speed) % 1180) + 1180) % 1180 - 50;
				const x = d.x + Math.sin(t * 0.01 + d.phase) * d.sway;
				const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame * d.twinkle + d.phase));
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: d.size,
							height: d.size,
							borderRadius: '50%',
							background: color,
							opacity: tw * (0.4 + 0.6 * warmth) * 0.8,
							boxShadow: `0 0 ${d.size * 3}px ${color}`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

const Grain: React.FC = () => {
	const frame = useCurrentFrame();
	const seed = frame % 12;
	const flicker = 0.97 + 0.03 * random(`f${frame}`);
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width="1920" height="1080" style={{ position: 'absolute', opacity: 0.11, mixBlendMode: 'overlay' }}>
				<filter id="grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#grain)" />
			</svg>
			<AbsoluteFill style={{ background: '#000', opacity: 1 - flicker }} />
		</AbsoluteFill>
	);
};

const Vignette: React.FC = () => (
	<AbsoluteFill
		style={{
			background: 'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)',
		}}
	/>
);

const Letterbox: React.FC = () => (
	<>
		<div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 92, background: '#000' }} />
		<div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 92, background: '#000' }} />
	</>
);

export const BackLayers: React.FC = () => (
	<>
		<Background />
		<LightLeaks />
		<Dust />
	</>
);

export const FrontLayers: React.FC = () => (
	<>
		<Vignette />
		<Grain />
		<Letterbox />
	</>
);
