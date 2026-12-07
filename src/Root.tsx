import { Composition } from 'remotion';
import { Youth, TOTAL_FRAMES } from './Youth';

export const RemotionRoot: React.FC = () => (
	<Composition
		id="Youth"
		component={Youth}
		durationInFrames={TOTAL_FRAMES}
		fps={30}
		width={1920}
		height={1080}
	/>
);
