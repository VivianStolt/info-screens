import { ACCESS_KEYS } from '../config/constants.js';

export function authenticate(socket) {
	const auth = socket.handshake.auth ?? {};
	const station = auth.station ?? '';

	if (!Object.hasOwn(ACCESS_KEYS, station)) {
		return true;
	}

	const envKeyName = ACCESS_KEYS[station];

	if (!envKeyName || typeof auth.accessKey !== 'string') {
		return false;
	}

	const expectedKey = process.env[envKeyName];
	if (!expectedKey || auth.accessKey !== expectedKey) {
		return false;
	}

	return true;
}
