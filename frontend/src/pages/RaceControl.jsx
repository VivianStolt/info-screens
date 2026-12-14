import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/Button.jsx';
import { ConfirmationDialog } from '../components/ConfirmationDialog.jsx';
import { List } from '../components/List.jsx';
import { SessionHeader } from '../components/SessionHeader.jsx';
import { Status } from '../components/Status.jsx';
import { Text } from '../components/Text.jsx';
import { Tile } from '../components/Tile.jsx';
import { FLAGS } from '../config/constants.js';
import { formatTime, handleStatus } from '../config/utils';
import { socket } from '../socket';
import './RaceControl.css';
import { LogOutIcon } from '../icons/LogOutIcon';

const FLAG_COLORS = {
	safe: 'Green',
	hazard: 'Yellow',
	danger: 'Red',
	finish: 'Chequered',
};

export const RaceControl = ({ onLogOut }) => {
	const navigate = useNavigate();
	const handleLogOut = () => {
		onLogOut();
		navigate('/');
	};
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
		logout: {
			question: 'Are you sure you want to log out?',
			description: 'You will be taken back to the staff login.',
			onConfirm: handleLogOut,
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
				align="center"
				className={`mode--${mode}`}
			>
				<Text Tag="span" variant="heading">
					{mode}
				</Text>
				<Text Tag="span" variant="caption">
					{FLAG_COLORS[mode]}
				</Text>
				{mode === raceMode && <Status variant={mode} status="Active" />}
			</Tile>
		);
	});
	return (
		<main className="race-control card stack">
			{state?.raceStatus !== 'running' ? (
				<>
					{nextRace ? (
						<>
							<header className="race-control__header">
								<SessionHeader session={nextRace} />
								<div className="race-control__header-right">
									<Button
										variant="ghost"
										arialabel="Log out"
										onClick={() => setConfirm('logout')}
										icon={<LogOutIcon />}
									/>
									<div className="race-control__statuses">{statuses}</div>
								</div>
							</header>
							<Text Tag="h2" variant="label">
								Drivers to brief
							</Text>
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
						<Text Tag="p" variant="display" className="race-control__empty">
							No upcoming sessions
						</Text>
					)}
					<div className="race-control__footer stack stack--sm">
						<Button
							arialabel="Start race"
							fill
							onClick={() => setConfirm('startRace')}
						>
							Start race
						</Button>
						<Text Tag="p" variant="caption">
							Press after the drivers have been briefed
						</Text>
					</div>
				</>
			) : (
				<>
					<header className="race-control__header">
						<Text Tag="h2" variant="subtitle">
							{state?.currentSession?.name}
						</Text>
						<div className="race-control__statuses">
							{raceMode === 'finish' ? (
								<>
									<Status status="Race finished" />
									<Status status="Cars returning to pit lane" />
								</>
							) : (
								<Status status="Race in progress" />
							)}
						</div>
					</header>
					<section className={`race-control__mode mode--${raceMode}`}>
						<div>
							<Text Tag="h2" variant="label">
								Current mode
							</Text>
							<Text Tag="p" variant="title" className="race-control__mode-name">
								{raceMode}
							</Text>
						</div>
						<Text Tag="p" variant="title" className="race-control__time">
							<span className="visually-hidden">Time left </span>
							{countDown}
						</Text>
					</section>
					<Text Tag="h2" variant="label">
						Change race mode
					</Text>
					<div
						className="race-control__modes tile-grid tile-grid--2"
						role="radiogroup"
						aria-label="Race mode"
					>
						{statusButtons}
					</div>
					<div className="race-control__footer stack stack--sm">
						<Button
							arialabel="End session"
							fill
							disabled={raceMode !== 'finish'}
							onClick={() => setConfirm('endSession')}
						>
							End Session
						</Button>
						<Text Tag="p" variant="caption">
							Press when all cars are back in the pit lane
						</Text>
					</div>
				</>
			)}
			<Status variant="danger" role="alert" status={error} />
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
