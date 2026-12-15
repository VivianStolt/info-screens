import { useEffect, useState } from 'react';
import { establishConnection, socket } from '../socket.js';

export const LeaderBoard = () => {
	const [sessions, setSessions] = useState([]);
	useEffect(() => {
		establishConnection('/leader-board');
		const getSessions = (state) => {
			setSessions(state.sessions);
		};

		socket.on('state:change', getSessions);

		return () => {
			socket.off('state:change', getSessions);
		};
	}, []);

	const drivers = sessions[0]?.drivers?.slice(0, 8) ?? [];

	return (
		<div>
			<ul>
				{drivers.map((driver) => (
					<li key={`${driver.car}-${driver.name}`}>{driver.name}: ''</li>
				))}
			</ul>
		</div>
	);
};
