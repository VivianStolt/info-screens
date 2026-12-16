import { useEffect, useState } from 'react';
import Logo from '../assets/logo.png';
import { FullscreenButton } from '../components/FullscreenButton.jsx';
import { List } from '../components/List.jsx';
import { Table } from '../components/Table.jsx';
import { Text } from '../components/Text.jsx';
import { formatTime, formatTimeMs } from '../config/utils';
import { establishConnection, socket } from '../socket.js';
import './LeaderBoard.css';

export const LeaderBoard = () => {
	const [state, setState] = useState(null);
	useEffect(() => {
		establishConnection('/leader-board');

		const getState = (state) => {
			setState(state);
		};

		socket.on('state:change', getState);
		socket.emit('state:get');

		return () => {
			socket.off('state:change', getState);
		};
	}, []);

	const drivers = state?.currentSession?.drivers ?? [];
	const countDown = formatTime(state?.timeLeft);

	const getFastestLap = (driver) => {
		const lapTimes = (driver.laps ?? []).filter(Number.isFinite);
		return lapTimes.length ? Math.min(...lapTimes) : null;
	};

	const sortedDrivers = [...drivers].sort((a, b) => {
		const aFastest = getFastestLap(a);
		const bFastest = getFastestLap(b);

		if (aFastest === null) return 1;
		if (bFastest === null) return -1;
		return aFastest - bFastest;
	});

	const columns = [
		{
			key: 'pos',
			title: 'Pos',
			className: 'race-table__pos',
			render: (driver) => sortedDrivers.indexOf(driver) + 1,
		},
		{
			key: 'car',
			title: 'Car',
			headerClassName: 'race-table__car',
			className: 'race-table__car',
			render: (driver) => (
				<Text Tag="span" className="car-number">
					{driver.car}
				</Text>
			),
		},
		{
			key: 'name',
			title: 'Driver name',
			className: 'race-table__name',
			render: (driver) => <Text Tag="span">{driver.name}</Text>,
		},
		{
			key: 'fastestLap',
			title: 'Fastest lap',
			className: 'race-table__fastest-lap',
			render: (driver) => {
				const fastest = formatTimeMs(getFastestLap(driver));
				return driver.laps.length > 0 ? `${fastest}` : '-:--.---';
			},
		},
		{
			key: 'lap',
			title: 'Lap',
			className: 'race-table__lap',
			render: (driver) => {
				return driver.laps.length;
			},
		},
	];

	const classes = `flag--squircle flag--${state?.raceMode}`;

	return (
		<div className="leader-board theme-dark">
			<aside className="leader-board__sidebar">
				<div>
					<header>
						<div className="leader-board__mascot">
							<img src={Logo} alt="" />
						</div>
						<Text Tag="h2" variant="label">
							{!state?.currentSession || state?.raceMode !== 'safe'
								? 'PREVIOUS RACE'
								: 'NOW RACING'}
						</Text>
						<Text Tag="h2" variant="title">
							{!state?.currentSession || state?.raceMode !== 'safe'
								? ''
								: `Session ${state?.currentSession.id}`}
						</Text>
						<div className={classes}>
							<span className="visually-hidden" aria-live="polite">
								{state?.raceMode}
							</span>
						</div>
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
			</aside>

			<main className="leader-board__main">
				{drivers.length > 0 ? (
					<Text Tag="div" className="leader-board__tables">
						<Table
							variant="screen"
							columns={columns}
							rows={sortedDrivers}
							getRowKey={(driver) => driver.car}
						/>
					</Text>
				) : (
					<Text Tag="p" variant="display" className="leader-board__empty">
						No upcoming races
					</Text>
				)}
				<FullscreenButton />
			</main>
		</div>
	);
};
