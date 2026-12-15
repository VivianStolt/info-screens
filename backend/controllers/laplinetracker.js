import * as stateManager from '../state.js';

export function addLap(driverId) {
	const state = stateManager.getState();

	const session = state?.currentSession;
	if (!session) {
		throw new Error(`Couldn't add lap, session does not exist (${session})`);
	}

	const driver = session.drivers?.find((driver) => driver.car === driverId);
	if (!driver) {
		throw new Error(
			`Couldn't add lap, driver ID ${driverId} does not exist in session ${session.id}`,
		);
	}

	stateManager.addLap(session, driver);
}
