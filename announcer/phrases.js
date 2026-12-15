import { listNames } from './events.js';

const MODE_PHRASES = {
	safe: 'The track is clear. Safe mode, racing is on!',
	hazard: 'Hazard on track! Slow down and drive with caution.',
	danger: 'Danger! Stop your car now. All drivers stop now.',
	finish:
		'Chequered flag! The race is finished. Complete your lap and return to the pit lane.',
};

/**
 * Fixed announcement for an event. Used when AI is not wanted (Danger),
 * not available (no credentials, no internet) or fails.
 */
export function fixedPhrase(event) {
	if (event.type === 'start') {
		return `${event.session?.name ?? 'The race'} has started. Good luck, drivers!`;
	}

	if (event.type === 'end') {
		if (!event.next) {
			return 'The session has ended. There are no more races in the queue.';
		}
		const names = listNames(event.next.drivers);
		return names
			? `${event.next.name} drivers, ${names}, please proceed to the paddock.`
			: `${event.next.name}, please proceed to the paddock.`;
	}

	return MODE_PHRASES[event.mode] ?? `Race mode is now ${event.mode}.`;
}
