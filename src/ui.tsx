import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';

export const SERIF = '"Noto Serif SC", "Source Han Serif SC", "SimSun", serif';
export const HAND = '"KaiTi", "STKaiti", "Noto Serif SC", serif';
export const INK = '#fbf3e4';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 逐字浮现：每个字带一点模糊和上浮 */
export const Reveal: React.FC<{
	text: string;
	delay?: number;
	size?: number;
	stagger?: number;
	weight?: number;
	opacity?: number;
	font?: string;
	color?: string;
	letterSpacing?: number;
	style?: React.CSSProperties;
}> = ({
	text,
	delay = 0,
	size = 64,
	stagger = 3,
	weight = 400,
	opacity = 1,
	font = SERIF,
	color = INK,
	letterSpacing = 0.12,
	style,
}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				fontFamily: font,
				fontSize: size,
				fontWeight: weight,
				color,
				letterSpacing: `${letterSpacing}em`,
				lineHeight: 1.5,
				whiteSpace: 'pre',
				textShadow: '0 0 24px rgba(255, 214, 150, 0.25), 0 2px 12px rgba(0,0,0,0.35)',
				...style,
			}}
		>
			{[...text].map((ch, i) => {
				const p = interpolate(frame - delay - i * stagger, [0, 22], [0, 1], {
					...clamp,
					easing: Easing.out(Easing.cubic),
				});
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							opacity: p * opacity,
							transform: `translateY(${(1 - p) * 14}px)`,
							filter: `blur(${(1 - p) * 8}px)`,
						}}
					>
						{ch}
					</span>
				);
			})}
		</div>
	);
};

/** 场景整体淡入淡出 + 轻微推镜 */
export const Scene: React.FC<{
	duration: number;
	fadeIn?: number;
	fadeOut?: number;
	zoom?: number;
	children: React.ReactNode;
	style?: React.CSSProperties;
}> = ({ duration, fadeIn = 18, fadeOut = 22, zoom = 0.04, children, style }) => {
	const frame = useCurrentFrame();
	const opacity = Math.min(
		interpolate(frame, [0, fadeIn], [0, 1], clamp),
		interpolate(frame, [duration - fadeOut, duration], [1, 0], clamp),
	);
	const scale = interpolate(frame, [0, duration], [1, 1 + zoom]);
	return (
		<AbsoluteFill
			style={{
				opacity,
				transform: `scale(${scale})`,
				justifyContent: 'center',
				alignItems: 'center',
				flexDirection: 'column',
				...style,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};

export const fadeBetween = (frame: number, a: number, b: number, from = 0, to = 1) =>
	interpolate(frame, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.sin) });
