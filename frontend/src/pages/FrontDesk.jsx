import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import logo from '../assets/logo.png';
import { Button } from '../components/Button.jsx';
import { ConfirmationDialog } from '../components/ConfirmationDialog.jsx';
import { List } from '../components/List.jsx';
import { SessionCard } from '../components/SessionCard.jsx';
import { SessionView } from '../components/SessionView.jsx';
import { Text } from '../components/Text.jsx';
import { Toast } from '../components/Toast.jsx';
import { PlusIcon } from '../icons/PlusIcon.jsx';
import { socket } from '../socket.js';
import './FrontDesk.css';
import { handleStatus } from '../config/utils';

export const FrontDesk = ({ onLogOut }) => {
	const navigate = useNavigate();
	const [confirm, setConfirm] = useState(null);

	const handleLogOut = () => {
		onLogOut();
		navigate('/');
	};
	const handleRemoveSession = () => {
		socket.emit('front-desk:removeSession', selectedSessionId);

		setSelectedSessionId(null);
		setConfirm(null);
		setToastMessage('Session deleted');
	};
	const confirmations = {
		delete: {
			question: 'Delete session?',
			description: 'This cannot be undone',
			onConfirm: handleRemoveSession,
		},
		logout: {
			question: 'Are you sure you want to log out?',
			description: 'You will be taken back to the staff login.',
			onConfirm: handleLogOut,
		},
	};
	const current = confirmations[confirm];
	const [sessions, setSessions] = useState([]);
	const [toastMessage, setToastMessage] = useState(null);
	useEffect(() => {
		const getSessions = (state) => {
			setSessions(state.sessions);
		};

		socket.on('state:change', getSessions);
		socket.emit('state:get');

		return () => {
			socket.off('state:change', getSessions);
		};
	}, []);

	const [selectedSessionId, setSelectedSessionId] = useState(sessions[0]?.id);
	const selectedSession = sessions.find(
		(session) => session.id === selectedSessionId,
	);
	const handleAddSession = () => {
		socket.emit('front-desk:addSession');
	};
	const closeToast = useCallback(() => {
		setToastMessage(null);
	}, []);
	const [inputError, setInputError] = useState(null);
	const handleAddDriver = (name) => {
		socket.emit('front-desk:addDriver', selectedSessionId, name, (response) => {
			setInputError(response.error);
		});
	};
	const handleRemoveDriver = (driverID) => {
		socket.emit('front-desk:removeDriver', selectedSessionId, driverID);
	};
	const handleEditDriver = (driverID, newName) => {
		socket.emit('front-desk:editDriver', selectedSessionId, driverID, newName);
	};
	return (
		<main className="front-desk">
			<header className="front-desk__top topbar">
				<img
					className="topbar__logo"
					src={logo}
					alt="Beachside Racetrack"
					width="192"
					height="79"
				/>
				<Button arialabel="Log out" onClick={() => setConfirm('logout')}>
					Log out
				</Button>
			</header>
			{selectedSession ? (
				<SessionView
					session={selectedSession}
					onConfirm={setConfirm}
					onAddDriver={handleAddDriver}
					onRemoveDriver={handleRemoveDriver}
					onEditDriver={handleEditDriver}
					inputError={inputError}
				/>
			) : (
				<Text Tag="section" className="front-desk__empty card stack stack--sm">
					<Text Tag="h2" variant="subtitle">
						Choose your view
					</Text>
					<Text Tag="p" variant="body">
						Select one of the sessions below to open up here
					</Text>
				</Text>
			)}
			<aside className="front-desk__sessions card stack">
				<div className="stack stack--sm">
					<Text Tag="h2" variant="subtitle">
						Sessions
					</Text>
					<Text Tag="p" variant="body" muted>
						Add a session, then select it to open it
					</Text>
				</div>
				<List
					className="session-tabs"
					role="tablist"
					list={sessions}
					getKey={(session) => session.id}
					renderItem={(s) => (
						<SessionCard
							session={s}
							status={(stat) => handleStatus(sessions, stat)}
							selected={s.id === selectedSessionId}
							onSelect={setSelectedSessionId}
						/>
					)}
				/>
				<Button
					arialabel="Add session"
					type="button"
					fill
					onClick={handleAddSession}
					icon={<PlusIcon />}
				>
					ADD SESSION
				</Button>
			</aside>
			<ConfirmationDialog
				confirm={confirm}
				question={current?.question}
				description={current?.description}
				onConfirm={current?.onConfirm}
				onCancel={() => setConfirm(null)}
			/>
			{toastMessage && <Toast onClose={closeToast}>{toastMessage}</Toast>}
		</main>
	);
};
