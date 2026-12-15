import { useEffect, useState } from 'react';
import { Text } from '../components/Text.jsx';
import { Tile } from '../components/Tile.jsx';
import { socket } from '../socket.js';
import './LapLineTracker.css';

export const LapLineTracker = () => {
	const [state, setState] = useState(null);

	useEffect(() => {
		const getState = (state) => {
			setState(state);
		};

		socket.on('state:change', getState);
		socket.emit('state:get');

		return () => {
			socket.off('state:change', getState);
		};
	}, []);

	const onAddLap = (driverId) => {
		socket.emit('lap-line-tracker:addLap', driverId, (response) => {
			setError(response.error);
		});
	};

	const lapButtons = Array.from({ length: 8 }, (_, index) => {
		const carNumber = index + 1;
		const driver = state?.currentSession?.drivers?.find(
			(driver) => driver.car === carNumber,
		);

		return (
			<Tile
				key={carNumber}
				role="radio"
				onClick={() => onAddLap(driver.car)}
				disabled={state?.currentSession?.raceMode === 'finish' || !driver}
				align="center"
				className={`lap-line-tracker__lap-button`}
			>
				<Text Tag="span" variant="caption">
					{carNumber}
				</Text>
			</Tile>
		);
	});

	return (
		<div
			className="race-control__modes tile-grid tile-grid--2"
			role="radiogroup"
			aria-label="Lap buttons"
		>
			{lapButtons}
		</div>
	);
};
