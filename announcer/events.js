/**
 * Compares two race states and returns the event worth announcing, or null.
 *
 * The server sends `state:change` every second while the timer runs, but then
 * only `timeLeft` changes. Comparing just `raceStatus` and `raceMode` makes
 * sure the announcer speaks once per real event, not once per second.
 *
 * Start and End change both fields in the same update, so `raceStatus` is
 * checked first and returns early: one event, one announcement.
 *
 * @param {object} previous State before the update
 * @param {object} state State after the update
 * @returns {{ type: 'start' | 'mode' | 'end', mode?: string, session?: object, next?: object | null } | null}
 */
export function detectEvent(previous, state) {
	if (previous.raceStatus !== state.raceStatus) {
		if (state.raceStatus === 'running') {
			return { type: 'start', session: state.currentSession };
		}
		if (state.raceStatus === 'ended') {
			return {
				type: 'end',
				session: state.currentSession,
				next: state.sessions[0] ?? null,
			};
		}
		return null;
	}

	if (previous.raceMode !== state.raceMode) {
		return {
			type: 'mode',
			mode: state.raceMode,
			session: state.currentSession,
		};
	}

	return null;
}

/** "Anna", "Anna and Bob", "Anna, Bob and Cecilia" */
export function listNames(drivers = []) {
	const names = drivers.map((driver) => driver.name);
	if (names.length <= 1) {
		return names.join('');
	}
	return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
