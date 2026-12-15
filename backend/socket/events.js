import { ACCESS_KEYS, WRONG_KEY_DELAY_MS } from '../config/constants.js';
import * as frontdesk from '../controllers/frontdesk.js';
import * as laplinetracker from '../controllers/laplinetracker.js';
import * as racecontrol from '../controllers/racecontrol.js';
import * as stateManager from '../state.js';
import { authenticate } from './auth.js';

function initConnections(io) {
	io.use(async (socket, next) => {
		if (authenticate(socket)) {
			return next();
		}

		await new Promise((resolve) => setTimeout(resolve, WRONG_KEY_DELAY_MS));
		return next(new Error('unauthorized'));
	});

	io.on('connection', (socket) => {
		socket.join('public');
		onRequest(socket, 'state:get', () => {
			io.to('public').emit('state:change', stateManager.getState());
		});

		socket.on('setupConnection', (station) => {
			setupConnection(io, socket);
		});

		console.log(`[SERVER]: Client connected: ${socket.id}`);
	});
}

function setupConnection(io, socket) {
	const station = socket?.handshake.auth?.station;
	console.log(`[SERVER]: ${socket.id} is trying to connect to ${station}...`);

	if (typeof station !== 'string') return;

	if (Object.hasOwn(ACCESS_KEYS, station)) {
		socket.join('private');
	}

	switch (station) {
		case '/front-desk':
			registerFrontDesk(io, socket);
			break;
		case '/race-control':
			registerRaceControl(io, socket);
			break;
		case '/lap-line-tracker':
			registerLapLineTracker(io, socket);
			break;
	}

	console.log(`[SERVER]: ${socket.id} connected to ${station}`);
}

function onRequest(socket, event, handler) {
	socket.on(event, async (...args) => {
		const lastArg = args[args.length - 1];
		const ack = typeof lastArg === 'function' ? args.pop() : undefined;

		try {
			const result = await handler(...args);
			ack?.({ ok: true, ...(result ?? {}) });
		} catch (err) {
			console.error(`[socket ${socket.id}] ${event} failed`, err);
			ack?.({ ok: false, error: err.message });
		}
	});
}

function registerFrontDesk(io, socket) {
	onRequest(socket, 'front-desk:addSession', () => {
		frontdesk.addSession();

		io.to('public').emit('state:change', stateManager.getState());
	});

	onRequest(socket, 'front-desk:removeSession', (idx) => {
		frontdesk.removeSession(idx);

		io.to('public').emit('state:change', stateManager.getState());
	});

	onRequest(socket, 'front-desk:addDriver', (sessionId, name) => {
		frontdesk.addDriver(sessionId, name);

		io.to('public').emit('state:change', stateManager.getState());
	});

	onRequest(socket, 'front-desk:removeDriver', (sessionId, driverId) => {
		frontdesk.removeDriver(sessionId, driverId);

		io.to('public').emit('state:change', stateManager.getState());
	});

	onRequest(socket, 'front-desk:editDriver', (sessionId, driverId, newName) => {
		frontdesk.editDriver(sessionId, driverId, newName);

		io.to('public').emit('state:change', stateManager.getState());
	});
}

function registerLapLineTracker(io, socket) {
	onRequest(socket, 'lap-line-tracker:addLap', (driverId) => {
		laplinetracker.addLap(driverId);

		io.to('public').emit('state:change', stateManager.getState());
	});
}

function registerRaceControl(io, socket) {
	onRequest(socket, 'race-control:start', () => {
		racecontrol.startRace(() =>
			io.to('public').emit('state:change', stateManager.getState()),
		);

		io.to('public').emit('state:change', stateManager.getState());
	});
	onRequest(socket, 'race-control:setMode', (mode) => {
		racecontrol.setMode(mode);

		io.to('public').emit('state:change', stateManager.getState());
	});
	onRequest(socket, 'race-control:endSession', () => {
		racecontrol.endSession();

		io.to('public').emit('state:change', stateManager.getState());
	});
}

export { initConnections };
