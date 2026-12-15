import { useEffect, useState } from 'react';
import { Table } from '../components/Table.jsx';
import { Text } from '../components/Text.jsx';
import { establishConnection, socket } from '../socket';
import './NextRace.css';
import LapLineCrocodile from '../assets/Croco-Lap-Line.png';
import CoroWaitingIcon from '../assets/Croco-waiting.png';
import { FullscreenButton } from '../components/FullscreenButton.jsx';

export const NextRace = () => {
	const [state, setState] = useState(null);
	useEffect(() => {
		establishConnection('/next-race');

		const getState = (state) => {
			setState(state);
		};

		socket.on('state:change', getState);
		socket.emit('state:get');

		return () => {
			socket.off('state:change', getState);
		};
	}, []);
	const nextRace = state?.sessions[0];
	const columns = [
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
			render: (driver) => driver.name,
		},
	];

	const notStarted = state?.raceStatus !== 'running';
	return (
		<Text Tag="main" className="next-race theme-dark">
			<Text Tag="h1" variant="subtitle">
				Drivers for the next race
			</Text>
			{nextRace ? (
				<>
					<Text Tag="div" className="next-race__tables">
						<Table
							variant="screen"
							columns={columns}
							rows={nextRace.drivers.slice(0, 4)}
							getRowKey={(driver) => driver.car}
						/>
						<Table
							variant="screen"
							columns={columns}
							rows={nextRace.drivers.slice(4)}
							getRowKey={(driver) => driver.car}
						/>
					</Text>
					<footer className="next-race__footer">
						<div>
							<Text Tag="p" variant="label">
								Next race
							</Text>
							<Text Tag="p" className="next-race__session">
								{nextRace.name}
							</Text>
						</div>
						<Text
							Tag="p"
							variant="display"
							role="status"
							className={`next-race__message ${notStarted ? 'next-race__message--paddock' : ''}`}
						>
							{notStarted ? 'Proceed to the paddock' : 'Prepare for your turn…'}
						</Text>
						<div className="next-race__mascot">
							{notStarted ? (
								<img src={LapLineCrocodile} alt="" />
							) : (
								<img src={CoroWaitingIcon} alt="" />
							)}
						</div>
					</footer>
				</>
			) : (
				<Text Tag="p" variant="display" className="next-race__empty">
					No upcoming races
				</Text>
			)}
			<FullscreenButton />
		</Text>
	);
};
