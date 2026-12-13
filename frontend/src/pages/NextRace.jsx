import { useEffect, useState } from 'react';
import { Table } from '../components/Table.jsx';
import { Text } from '../components/Text.jsx';
import { establishConnection, socket } from '../socket';
import './NextRace.css';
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
	return (
		<Text Tag="main" className="next-race theme-dark">
			{nextRace ? (
				<>
					<Text Tag="h3">{nextRace.name}</Text>
					{state?.raceStatus === 'ended' && (
						<Text Tag="p" role="status">
							Proceed to the paddock
						</Text>
					)}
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
				</>
			) : (
				<Text Tag="p">No upcoming sessions</Text>
			)}
			<FullscreenButton />
		</Text>
	);
};
