import { useEffect, useState } from 'react';
import { Button } from '../components/Button.jsx';
import { ConfirmationDialog } from '../components/ConfirmationDialog.jsx';
import { List } from '../components/List.jsx';
import { Status } from '../components/Status.jsx';
import { Text } from '../components/Text.jsx';
import { Tile } from '../components/Tile.jsx';
import { FLAGS } from '../config/constants.js';
import { formatTime, handleStatus } from '../config/utils';
import { socket } from '../socket';

export const RaceControl = () => {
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
	const sessions = state?.sessions ?? [];
	const nextRace = sessions[0];
	const [error, setError] = useState(null);
	const handleStartSession = () => {
		socket.emit('race-control:start', (response) => {
			setError(response.error);
		});
		setConfirm(null);
	};
	const [confirm, setConfirm] = useState(null);
	const statuses = handleStatus(sessions, nextRace?.id, state).map((status) => (
		<Status key={status.id} status={status.status} />
	));
	const countDown = formatTime(state?.timeLeft);
	const raceMode = state?.raceMode;
	const handleRaceMode = (mode) => {
		socket.emit('race-control:setMode', mode, (response) => {
			setError(response.error);
		});
		setConfirm(null);
	};
	const handleEndSession = () => {
		socket.emit('race-control:endSession', (response) => {
			setError(response.error);
		});
		setConfirm(null);
	};
	const confirmations = {
		startRace: {
			question: 'Want to start the race?',
			description: 'This action cannot be undone. Please confirm to continue.',
			onConfirm: handleStartSession,
		},
		finish: {
			question: 'Sure you want to finish the race?',
			description: 'This action cannot be undone. Please confirm to continue.',
			onConfirm: () => handleRaceMode('finish'),
		},
		endSession: {
			question: 'Want to end the race?',
			description: 'This action cannot be undone. Please confirm to continue.',
			onConfirm: handleEndSession,
		},
	};
	const currentConfirm = confirmations[confirm];
	const statusButtons = FLAGS.map((mode) => {
		const onFlag =
			mode === 'finish'
				? () => setConfirm('finish')
				: () => handleRaceMode(mode);
		return (
			<Tile
				key={mode}
				role="radio"
				selected={mode === raceMode}
				onClick={onFlag}
				disabled={raceMode === 'finish'}
			>
				{mode}
			</Tile>
		);
	});
	return (
		<main className="race-control">
			<Text Tag="h1">{countDown}</Text>
			<Status variant={raceMode} status={raceMode}></Status>
			{state?.raceStatus !== 'running' ? (
				<>
					{nextRace ? (
						<>
							<Text Tag="h3">{nextRace.name}</Text>
							{statuses}
							<List
								variant="drivers"
								list={nextRace.drivers}
								getKey={(driver) => driver.car}
								renderItem={(d) => (
									<>
										<Text Tag="span" className="car-number">
											{d.car}
										</Text>
										<Text Tag="span">{d.name}</Text>
									</>
								)}
							/>
						</>
					) : (
						<Text Tag="p">No upcoming sessions</Text>
					)}
					<Button
						arialabel="Start race"
						onClick={() => setConfirm('startRace')}
					>
						Start race
					</Button>
				</>
			) : (
				<>
					<div role="radiogroup" aria-label="Race mode">
						{statusButtons}
					</div>
					<Button
						arialabel="End session"
						disabled={raceMode !== 'finish'}
						onClick={() => setConfirm('endSession')}
					>
						End Session
					</Button>
				</>
			)}
			<Status variant="danger" role="alert" hide status={error} />
			<ConfirmationDialog
				confirm={confirm}
				question={currentConfirm?.question}
				description={currentConfirm?.description}
				onConfirm={currentConfirm?.onConfirm}
				onCancel={() => setConfirm(null)}
			/>
		</main>
	);
};
