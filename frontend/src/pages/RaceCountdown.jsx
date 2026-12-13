import { useEffect, useState } from 'react';
import { FullscreenButton } from '../components/FullscreenButton.jsx';
import { Text } from '../components/Text.jsx';
import { formatTime } from '../config/utils.js';
import { establishConnection, socket } from '../socket';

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
		<>
			<Text Tag="h1">{countDown}</Text>
			<FullscreenButton />
		</>
	);
};
