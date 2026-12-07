import React from 'react';
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, useCurrentFrame } from 'remotion';
import { HAND, INK, Reveal, Scene, SERIF, fadeBetween } from './ui';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/* 一 · 那时候，夏天很长 */
export const S1: React.FC<{ d: number }> = ({ d }) => (
	<Scene duration={d} fadeIn={40}>
		<Reveal text="那时候，" delay={25} size={42} opacity={0.75} />
		<div style={{ height: 18 }} />
		<Reveal text="夏天很长，" delay={60} size={76} stagger={5} />
		<Reveal text="长得像永远不会结束。" delay={110} size={76} stagger={4} />
	</Scene>
);

/* 二 · 嫌日子太慢 */
// [文字, x%, y%]——避开画面中间的正文区域
const COMPLAINTS: [string, number, number][] = [
	['嫌操场太晒', 10, 18],
	['嫌晚自习太长', 58, 16],
	['等放学', 34, 26],
	['嫌校服不好看', 72, 30],
	['等暑假', 8, 70],
	['嫌作业太多', 30, 76],
	['等长大', 80, 68],
	['等下一个夏天', 56, 80],
];
export const S2: React.FC<{ d: number }> = ({ d }) => {
	const frame = useCurrentFrame();
	return (
		<Scene duration={d}>
			<AbsoluteFill>
				{COMPLAINTS.map(([c, x, y], i) => {
					const appear = interpolate(frame - i * 9, [0, 30], [0, 1], clamp);
					return (
						<div
							key={c}
							style={{
								position: 'absolute',
								left: `${x}%`,
								top: `${y}%`,
								fontFamily: HAND,
								fontSize: 30 + random(`cs${i}`) * 14,
								color: INK,
								opacity: appear * (0.16 + random(`co${i}`) * 0.14),
								transform: `translateX(${frame * (0.15 + random(`cv${i}`) * 0.25) * (i % 2 ? 1 : -1)}px) rotate(${(random(`cr${i}`) - 0.5) * 8}deg)`,
								filter: 'blur(0.6px)',
							}}
						>
							{c}
						</div>
					);
				})}
			</AbsoluteFill>
			<Reveal text="我们总嫌日子太慢，" delay={35} size={70} />
			<Reveal text="盼着快一点长大。" delay={95} size={70} />
		</Scene>
	);
};

/* 三 · 身在其中 */
export const S3: React.FC<{ d: number }> = ({ d }) => {
	const frame = useCurrentFrame();
	const r = interpolate(frame, [0, d], [260, 560], { easing: Easing.out(Easing.quad) });
	const ringO = interpolate(frame, [0, 40], [0, 1], clamp);
	return (
		<Scene duration={d} zoom={0.02}>
			<AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
				<div
					style={{
						width: r * 2,
						height: r * 2,
						borderRadius: '50%',
						border: '1.5px solid rgba(255,225,175,0.45)',
						boxShadow: '0 0 60px rgba(255,200,130,0.25), inset 0 0 120px rgba(255,200,130,0.18)',
						opacity: ringO,
					}}
				/>
			</AbsoluteFill>
			<Reveal text="身在其中的人，" delay={15} size={64} />
			<Reveal text="从来不知道自己身在其中。" delay={65} size={64} />
		</Scene>
	);
};

/* 四 · 后来（时间快进） */
export const S4: React.FC<{ d: number }> = ({ d }) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [45, 135], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
	const age = Math.round(17 + p * 10);
	const speed = Math.sin(p * Math.PI); // 中途最快
	const numO = interpolate(frame, [35, 55], [0, 1], clamp);
	return (
		<Scene duration={d} zoom={0.03}>
			{/* 时间流逝的横向光痕 */}
			<AbsoluteFill style={{ opacity: speed * 0.9 }}>
				{new Array(26).fill(0).map((_, i) => {
					const y = 120 + random(`ly${i}`) * 840;
					const w = 200 + random(`lw${i}`) * 700;
					const raw = random(`lx${i}`) * 2600 - frame * (40 + random(`lv${i}`) * 60);
					const x = (((raw % 2600) + 2600) % 2600) - 600;
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: x,
								top: y,
								width: w,
								height: 1.5,
								background: 'linear-gradient(90deg, rgba(200,220,255,0), rgba(220,235,255,0.7), rgba(200,220,255,0))',
							}}
						/>
					);
				})}
			</AbsoluteFill>
			<Reveal text="后来，" delay={8} size={42} opacity={0.75} />
			<div
				style={{
					fontFamily: SERIF,
					fontWeight: 200,
					fontSize: 230,
					color: INK,
					opacity: numO,
					lineHeight: 1.1,
					filter: `blur(${speed * 5}px)`,
					transform: `translateY(${speed * -6}px)`,
					letterSpacing: '0.04em',
					textShadow: '0 0 40px rgba(180,210,255,0.25)',
					fontVariantNumeric: 'tabular-nums',
				}}
			>
				{age}
				<span style={{ fontSize: 56, marginLeft: 14, opacity: 0.7 }}>岁</span>
			</div>
			<Reveal text="我们终于长大了。" delay={145} size={60} />
		</Scene>
	);
};

/* 五 · 某个傍晚，被击中（宝丽来慢慢显影） */
export const S5: React.FC<{ d: number }> = ({ d }) => {
	const frame = useCurrentFrame();
	const photoIn = interpolate(frame, [10, 50], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
	const develop = interpolate(frame, [40, 200], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
	const inner = interpolateColors(develop, [0, 1], ['#4c4a47', '#e0a45c']);
	const innerEdge = interpolateColors(develop, [0, 1], ['#2b2a28', '#6b3518']);
	return (
		<Scene duration={d} zoom={0.025} style={{ flexDirection: 'row', justifyContent: 'center', gap: 120 }}>
			<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: 820 }}>
				<Reveal text="某个平常的傍晚，" delay={20} size={50} opacity={0.85} />
				<div style={{ height: 26 }} />
				<div style={{ display: 'flex', gap: 34 }}>
					<Reveal text="一首旧歌" delay={70} size={36} opacity={0.7} />
					<Reveal text="一阵风" delay={95} size={36} opacity={0.7} />
					<Reveal text="一股晒过的被子味" delay={120} size={36} opacity={0.7} />
				</div>
				<div style={{ height: 30 }} />
				<Reveal text="忽然就被击中了。" delay={175} size={72} stagger={5} />
			</div>
			<div
				style={{
					opacity: photoIn,
					transform: `translateY(${(1 - photoIn) * 40}px) rotate(${-5 + (1 - photoIn) * 6}deg)`,
					background: '#efe8dc',
					padding: '26px 26px 92px 26px',
					boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
					position: 'relative',
				}}
			>
				<div
					style={{
						width: 440,
						height: 440,
						position: 'relative',
						overflow: 'hidden',
						background: `radial-gradient(circle at 70% 28%, ${inner} 0%, ${innerEdge} 85%)`,
					}}
				>
					{/* 照片里的夕阳与远处的操场线 */}
					<div
						style={{
							position: 'absolute',
							left: 260,
							top: 70,
							width: 110,
							height: 110,
							borderRadius: '50%',
							background: 'radial-gradient(circle, rgba(255,245,220,1) 0%, rgba(255,210,150,0.6) 45%, rgba(255,200,140,0) 70%)',
							opacity: develop,
						}}
					/>
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 300,
							bottom: 0,
							background: 'linear-gradient(180deg, rgba(60,30,15,0.2), rgba(40,20,10,0.75))',
						}}
					/>
					{[0, 1, 2, 3].map((i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: -40,
								right: -40,
								top: 320 + i * 26,
								height: 2,
								background: 'rgba(255,230,190,0.35)',
								transform: `rotate(${-3 + i * 0.8}deg)`,
								opacity: develop,
							}}
						/>
					))}
					{/* 一个小小的身影 */}
					<div
						style={{
							position: 'absolute',
							left: 150,
							top: 262,
							width: 14,
							height: 46,
							borderRadius: '7px 7px 2px 2px',
							background: 'rgba(40,20,10,0.85)',
							opacity: develop,
						}}
					/>
					<div
						style={{
							position: 'absolute',
							left: 151,
							top: 246,
							width: 13,
							height: 13,
							borderRadius: '50%',
							background: 'rgba(40,20,10,0.85)',
							opacity: develop,
						}}
					/>
					<AbsoluteFill style={{ background: 'rgba(255,255,255,0.06)', mixBlendMode: 'screen' }} />
				</div>
				<div
					style={{
						position: 'absolute',
						bottom: 26,
						left: 0,
						right: 0,
						textAlign: 'center',
						fontFamily: HAND,
						fontSize: 34,
						color: '#4a3a2c',
						opacity: develop,
					}}
				>
					2016 · 夏
				</div>
			</div>
		</Scene>
	);
};

/* 六 · 原来那就是青春 */
export const S6: React.FC<{ d: number }> = ({ d }) => (
	<Scene duration={d} zoom={0.035}>
		<Reveal text="原来，" delay={12} size={44} opacity={0.75} />
		<Reveal text="那就是青春。" delay={40} size={104} stagger={7} weight={500} />
		<div style={{ height: 34 }} />
		<Reveal text="可那时候，我们正忙着长大。" delay={125} size={40} opacity={0.65} stagger={2} />
	</Scene>
);

/* 七 · 主旨：拥有 与 感受，永不重叠 */
export const S7: React.FC<{ d: number }> = ({ d }) => {
	const frame = useCurrentFrame();
	const R = 190;
	const p = interpolate(frame, [20, 210], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
	// 两圆相向而行，距离最终刚好等于 2R ——相切，却永不重叠
	const gap = interpolate(p, [0, 1], [820, 2 * R + 6]);
	const leftX = 960 - gap / 2;
	const rightX = 960 + gap / 2;
	const leftO = interpolate(p, [0, 1], [1, 0.12]);
	const rightO = interpolate(p, [0, 1], [0.15, 1]);
	const circlesIn = interpolate(frame, [0, 30], [0, 1], clamp);
	const cy = 390;

	const circle = (x: number, o: number, label: string, warm: boolean) => (
		<div
			style={{
				position: 'absolute',
				left: x - R,
				top: cy - R,
				width: R * 2,
				height: R * 2,
				borderRadius: '50%',
				opacity: o * circlesIn,
				background: warm
					? 'radial-gradient(circle at 40% 40%, rgba(255,205,140,0.55), rgba(220,130,60,0.18) 70%, rgba(220,130,60,0.05))'
					: 'radial-gradient(circle at 40% 40%, rgba(190,215,255,0.45), rgba(110,140,200,0.16) 70%, rgba(110,140,200,0.05))',
				border: `1.5px solid ${warm ? 'rgba(255,215,160,0.7)' : 'rgba(200,220,255,0.7)'}`,
				boxShadow: warm ? '0 0 80px rgba(255,180,100,0.35)' : '0 0 80px rgba(160,190,255,0.3)',
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center',
				fontFamily: SERIF,
				fontSize: 58,
				letterSpacing: '0.3em',
				color: INK,
				paddingLeft: '0.3em',
			}}
		>
			{label}
		</div>
	);

	return (
		<Scene duration={d} zoom={0.015} fadeOut={30}>
			<AbsoluteFill>
				{circle(leftX, leftO, '拥有', true)}
				{circle(rightX, rightO, '感受', false)}
			</AbsoluteFill>
			<div style={{ position: 'absolute', top: 690, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
				<Reveal text="人不能同时拥有青春，" delay={200} size={62} stagger={4} />
				<Reveal text="和对青春的感受。" delay={250} size={62} stagger={4} />
			</div>
		</Scene>
	);
};

/* 八 · 如果此刻你正觉得日子漫长 */
export const S8: React.FC<{ d: number }> = ({ d }) => {
	const frame = useCurrentFrame();
	const firstDim = fadeBetween(frame, 150, 190, 1, 0.45);
	return (
		<Scene duration={d} fadeOut={26}>
			<div style={{ opacity: firstDim, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
				<Reveal text="所以，如果此刻的你，" delay={15} size={50} />
				<Reveal text="正觉得日子漫长——" delay={65} size={50} />
			</div>
			<div style={{ height: 40 }} />
			<Reveal text="那么，你大概正在青春里。" delay={165} size={78} stagger={5} weight={500} />
		</Scene>
	);
};

/* 九 · 尾声 */
export const S9: React.FC<{ d: number }> = ({ d }) => (
	<Scene duration={d} fadeIn={20} fadeOut={45} zoom={0.02}>
		<Reveal text="多年以后，你会想念今天。" delay={10} size={44} opacity={0.85} stagger={3} />
	</Scene>
);
