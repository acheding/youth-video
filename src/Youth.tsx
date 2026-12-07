import React from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from 'remotion';
import { BackLayers, FrontLayers } from './Atmosphere';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9 } from './scenes';

// [起始帧, 时长]（30fps），相邻场景有少量重叠做交叉淡化
const TIMELINE: [React.FC<{ d: number }>, number, number][] = [
	[S1, 0, 225],
	[S2, 210, 225],
	[S3, 420, 195],
	[S4, 600, 225],
	[S5, 810, 285],
	[S6, 1080, 225],
	[S7, 1290, 345],
	[S8, 1620, 315],
	[S9, 1920, 120],
];

export const TOTAL_FRAMES = 2040;

export const Youth: React.FC = () => (
	<AbsoluteFill style={{ background: '#000' }}>
		<BackLayers />
		{TIMELINE.map(([Comp, from, d], i) => (
			<Sequence key={i} from={from} durationInFrames={d} layout="absolute-fill">
				<Comp d={d} />
			</Sequence>
		))}
		<FrontLayers />
		<Html5Audio src={staticFile('ambient.wav')} />
	</AbsoluteFill>
);
