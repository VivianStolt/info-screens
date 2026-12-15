import { io } from 'socket.io-client';
import { writeAnnouncement } from './ai.js';
import { detectEvent } from './events.js';
import { fixedPhrase } from './phrases.js';
import { announce, announceNow } from './speak.js';

const SERVER_URL = process.env.SERVER_URL ?? 'http://localhost:3000';
// ANNOUNCER_AI=0 turns the AI off: only fixed phrases are used.
const USE_AI = process.env.ANNOUNCER_AI !== '0';

// A public station: no access key, so the announcer can only listen.
const socket = io(SERVER_URL, {
	path: '/socket.io',
	auth: { station: '/announcer' },
});

let previous = null;
let lastAiError = null;

async function textFor(event) {
	const fallback = fixedPhrase(event);
	if (!USE_AI) {
		return { text: fallback, source: 'fixed' };
	}
	try {
		const text = await writeAnnouncement(event);
		// The paddock call always uses the fixed phrase, so the next
		// drivers' names are never wrong.
		if (event.type === 'end' && event.next) {
			return { text: `${text} ${fallback}`, source: 'AI + fixed' };
		}
		return { text, source: 'AI' };
	} catch (err) {
		// Log each different error once, not on every announcement.
		if (err.message !== lastAiError) {
			lastAiError = err.message;
			console.error(
				`[announcer] AI not available, using fixed phrases: ${err.message}`,
			);
		}
		return { text: fallback, source: 'fixed' };
	}
}

socket.on('connect', () => {
	console.log(`[announcer] Connected to ${SERVER_URL}`);
	socket.emit('state:get');
});

socket.on('disconnect', () => {
	console.log('[announcer] Disconnected, trying to reconnect...');
});

socket.on('connect_error', (err) => {
	console.error(`[announcer] Cannot reach ${SERVER_URL}: ${err.message}`);
});

socket.on('state:change', (state) => {
	// The first state only tells where we are, nothing has just happened.
	if (previous === null) {
		previous = state;
		return;
	}

	const event = detectEvent(previous, state);
	previous = state;
	if (!event) {
		return;
	}

	// In an emergency every second counts: Danger never waits for the AI.
	if (event.type === 'mode' && event.mode === 'danger') {
		announceNow(fixedPhrase(event));
		return;
	}

	announce(textFor(event));
});

console.log(`[announcer] Starting (AI ${USE_AI ? 'on' : 'off'})`);
