export const handleStatus = (sessions, sessionID, state = null) => {
	const statuses = [];
	let key = 0;
	if (sessions[0]?.id === sessionID) {
		key++;
		statuses.push({ id: key, status: 'Next' });
		if (state?.raceStatus !== 'running' && state?.raceStatus !== undefined) {
			key++;
			statuses.push({ id: key, status: 'Not started' });
		}
	}
	return statuses;
};

export const formatTime = (ms) => {
	const min = Math.floor(ms / 60000);
	const s = Math.floor(ms / 1000) % 60;
	const padMin = String(min).padStart(2, '0');
	const padS = String(s).padStart(2, '0');
	return `${padMin}:${padS}`;
};

export const formatTimeMs = (ms) => {
	const min = Math.floor(ms / 60000);
	const s = Math.floor(ms / 1000) % 60;
	const padMin = String(min).padStart(2, '0');
	const padS = String(s).padStart(2, '0');
	const padMs = String(Math.trunc(ms % 1000))
		.padStart(3, '0')
		.slice(0, 3);
	return `${padMin}:${padS}.${padMs}`;
};
