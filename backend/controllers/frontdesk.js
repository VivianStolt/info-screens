import { Driver, Session } from '../models/sessions.js';
import * as stateManager from '../state.js';

let lastSessionId = 0;

export function addSession() {
	lastSessionId++;

	const session = new Session(lastSessionId);
	stateManager.addSession(session);
}

export function removeSession(sessionId) {
	const session = stateManager.getSessionById(sessionId);
	if (!session) {
		throw new Error(
			`Couldn't remove session: session ${sessionId} does not exist`,
		);
	}

	stateManager.removeSession(session);
}

export function addDriver(sessionId, name) {
	const session = stateManager.getSessionById(sessionId);

	if (!name) {
		throw new Error(`Name not provided`);
	}

	if (!session) {
		throw new Error(
			`Couldn't add driver, session with ID ${sessionId} does not exist`,
		);
	}

	if (session.drivers.length >= 8) {
		throw new Error(`Session is full`);
	}

	name = name.trim();

	const nameErr = validateName(name, session);
	if (nameErr) {
		throw new Error(`Invalid name: "${name}": ${nameErr}`);
	}

	const carID = getNextFreeCar(session.drivers);

	const driver = new Driver(name, carID);
	stateManager.addDriver(session, driver);
}

export function removeDriver(sessionId, driverId) {
	if (driverId === null || driverId === undefined) {
		throw new Error('Driver ID not provided');
	}

	const session = stateManager.getSessionById(sessionId);
	const driver = stateManager.getDriverById(sessionId, driverId);

	if (!session) {
		throw new Error(
			`Couldn't remove driver, session ID ${sessionId} does not exist`,
		);
	} else if (!driver) {
		throw new Error(
			`Couldn't remove driver, driver ID ${driverId} does not exist in session ${sessionId}`,
		);
	}

	stateManager.removeDriver(session, driver);
}

export function editDriver(sessionId, driverId, newName) {
	if (driverId === null || driverId === undefined) {
		throw new Error('Driver ID not provided');
	}

	const session = stateManager.getSessionById(sessionId);
	const driver = stateManager.getDriverById(sessionId, driverId);

	if (!session) {
		throw new Error(
			`Couldn't edit driver, session ID ${sessionId} does not exist`,
		);
	} else if (!driver) {
		throw new Error(
			`Couldn't edit driver, driver ID ${driverId} does not exist in session ${sessionId}`,
		);
	}

	newName = newName.trim();

	const nameErr = validateName(newName, session, driver);
	if (nameErr) {
		throw new Error(`Invalid name: "${newName}": ${nameErr}`);
	}

	stateManager.editDriver(session, driver, newName);
}

function getNextFreeCar(drivers) {
	if (drivers.length === 0) {
		return 1;
	}

	const IDs = [];
	drivers.forEach((driver) => {
		IDs.push(driver.car);
	});

	IDs.sort();

	for (let i = 0; i < IDs.length; i++) {
		if (i + 1 !== IDs[i]) {
			return i + 1;
		}
	}

	return IDs.length + 1;
}

function validateName(name, session, editedDriver = null) {
	if (name.length === 0) {
		return 'Name cannot be empty';
	}

	if (
		session.drivers.find(
			(driver) =>
				driver !== editedDriver &&
				driver.name.toLowerCase() === name.toLowerCase(),
		)
	) {
		return 'Duplicate name';
	}

	return undefined;
}
