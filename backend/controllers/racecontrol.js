import * as stateManager from '../state.js';

let timer = null;

export function startRace(onTick) {
	const currentState = stateManager.getState();
	if (currentState.raceStatus === 'running') {
		throw new Error(
			`The race ${currentState.currentSession.name} is in progress`,
		);
	}
	if (currentState.sessions.length === 0) {
		throw new Error(`There are currently no sessions in the queue.`);
	}
	stateManager.startRace();
	timer = setInterval(() => {
		stateManager.tick();
		if (currentState.timeLeft === 0) {
			stateManager.finishRace();
			clearInterval(timer);
		}
		onTick();
	}, 1000);
}

export function setMode(mode) {
	const currentState = stateManager.getState();
	if (currentState.raceStatus !== 'running') {
		throw new Error(`The current race hasn't started.`);
	}
	if (currentState.raceMode === 'finish') {
		throw new Error(`Race has already finished.`);
	}
	if (!['safe', 'hazard', 'danger', 'finish'].includes(mode)) {
		throw new Error(`Not a flag.`);
	}
	if (mode === 'finish') {
		clearInterval(timer);
	}
	stateManager.setMode(mode);
}

export function endSession() {
	const currentState = stateManager.getState();
	if (currentState.raceMode !== 'finish') {
		throw new Error(`Race not finished`);
	}
	stateManager.endSession();
}
