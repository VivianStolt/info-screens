import { useEffect, useState } from 'react';
import { establishConnection, socket } from '../socket';
import './RaceFlags.css';
import { FullscreenButton } from '../components/FullscreenButton';

export const RaceFlags = () => {
	const [state, setState] = useState(null);
	useEffect(() => {
		establishConnection('/race-flags');
		const getState = (state) => {
			setState(state);
		};
		socket.on('state:change', getState);
		socket.emit('state:get');

		return () => {
			socket.off('state:change', getState);
		};
	}, []);
	const classes = `flag flag--${state?.raceMode}`;
	return (
		<main className={classes}>
			<span className="visually-hidden" aria-live="polite">
				{state?.raceMode}
			</span>
			<FullscreenButton />
		</main>
	);
};
