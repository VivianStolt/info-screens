import { useEffect, useState } from 'react';
import { List } from '../components/List.jsx';
import { Text } from '../components/Text.jsx';
import { Tile } from '../components/Tile.jsx';
import { formatTime, formatTimeMs } from '../config/utils';
import { socket } from '../socket';
import './LapLineTracker.css';

export const LapLineTracker = () => {
	const [state, setState] = useState(null);
	const [_error, setError] = useState(null);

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

	const countDown = formatTime(state?.timeLeft);
	const latestLaps = state?.currentSession?.latestLaps ?? [];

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
				disabled={!driver || ['danger', 'finish'].includes(state?.raceMode)}
				align="center"
				className={`lap-line-tracker__lap-button`}
			>
				<Text Tag="span" variant="heading">
					{carNumber}
				</Text>
			</Tile>
		);
	});

	return (
		<main className="lap-line-tracker">
			<aside>
				<div>
					<header>
						<Text Tag="h2" variant="label">
							{!state?.currentSession || state?.raceMode !== 'safe'
								? 'NO ONGOING RACE'
								: 'RACE IN PROGRESS'}
						</Text>
						<Text Tag="p" variant="caption">
							<span className="visually-hidden">Time left </span>
							Tap a car to cross the lap line
						</Text>
					</header>
				</div>

				<section
					aria-label="Race timer"
					className="lap-line-tracker__recent-laps"
				>
					<Text Tag="h2" variant="label">
						REMAINING
					</Text>

					<Text Tag="p" variant="title" className="lap-line-tracker__time">
						<span className="visually-hidden">Time left </span>
						{countDown}
					</Text>
				</section>

				<section aria-label="Recent laps">
					<Text Tag="h2" variant="label">
						Recent Laps
					</Text>
					<div className="lap-line-tracker__laps-list">
						<List
							variant="laps"
							list={[...latestLaps].reverse()}
							getKey={(lap, index) => `${lap.car}-${lap.time}-${index}`}
							renderItem={(lap) => (
								<div className="lap-line-tracker__lap-row">
									<div className="lap-line-tracker__lap-details">
										<Text Tag="span" className="car-number">
											{lap.car}
										</Text>
										<Text Tag="span" variant="label">
											{lap.time === 0.0 ? 'START' : `Lap ${lap.amount}`}
										</Text>
									</div>

									<Text
										Tag="span"
										className="lap-line-tracker__lap-time"
										variant="label"
									>
										{lap.time === 0.0 ? '' : `${formatTimeMs(lap.time)}`}
									</Text>
								</div>
							)}
						/>
					</div>
				</section>
			</aside>

			<div
				className="lap-line-tracker__buttons"
				role="radiogroup"
				aria-label="Lap buttons"
			>
				{lapButtons}
			</div>
		</main>
	);
};
