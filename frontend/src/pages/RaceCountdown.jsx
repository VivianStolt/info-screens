import { useEffect, useState } from 'react';
import { FullscreenButton } from '../components/FullscreenButton.jsx';
import { Text } from '../components/Text.jsx';
import { formatTime } from '../config/utils.js';
import { establishConnection, socket } from '../socket';
import './RaceCountdown.css';

export const RaceCountdown = () => {
	const [state, setState] = useState(null);
	useEffect(() => {
		establishConnection('/race-countdown');

		const getState = (state) => {
			setState(state);
		};

		socket.on('state:change', getState);
		socket.emit('state:get');

		return () => {
			socket.off('state:change', getState);
		};
	}, []);
	const countDown = formatTime(state?.timeLeft);
	return (
		<main className="race-countdown">
			<Text Tag="h1" className="race-countdown__time">
				<span className="visually-hidden">Time left </span>
				{countDown}
			</Text>
			<FullscreenButton />
		</main>
	);
};
