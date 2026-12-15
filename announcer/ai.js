import { listNames } from './events.js';

// Ollama runs a free AI model on this computer: no API key, no cost,
// and driver names never leave the machine.
const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434';
const MODEL = process.env.OLLAMA_MODEL ?? 'llama3.2:3b';
// The first answer is slow while the model loads into memory.
const TIMEOUT_MS = 15000;

const SYSTEM_PROMPT = `You make live announcements at a go-kart track during a race day.
The race day is already going on, so never greet or welcome anyone. Never use the words welcome, hello or ladies and gentlemen. Start directly with the news.
Write ONE short spoken announcement (at most 25 words) for the race event you are given.
It is read aloud by a text-to-speech voice, so write plain English: no emojis, no markdown, no quotation marks, no lists.
Be energetic and friendly, but keep safety instructions accurate and clear.
Use session and driver names exactly as given, and do not invent names, lap times or other facts.
Reply with the announcement only. After you have greeted the previous drivers keep a few seconds pause before announcing new drivers.

Examples of the style:
Hazard on track! Ease off the gas and watch out, drivers.
Chequered flag! Great racing, everyone, bring your karts back to the pit lane.
The race is on! Good luck out there, drivers, show us what you have got.`;

// What each mode must tell the drivers. Only the current mode is sent to the
// model: a small model mixes things up if it sees all of them at once.
const MODE_MESSAGES = {
	safe: 'The track is clear again. Racing is on, drivers can go full speed.',
	hazard:
		'There is a hazard on the track. Drivers must slow down and drive carefully. Do not say what the hazard is.',
	finish:
		'The race is over. Drivers must finish their current lap and drive back to the pit lane.',
};

/** Turns an event into the facts and the message for the model. */
function describe(event) {
	if (event.type === 'start') {
		const names = listNames(event.session?.drivers);
		return `Event: ${event.session?.name ?? 'The race'} has just started.
Drivers: ${names || 'not known'}.
Message to say: the race is on, wish the drivers good luck.`;
	}

	// The paddock call with the next drivers' names is added after this as a
	// fixed phrase (index.js): names must always be right, so the AI only
	// thanks the drivers who just finished.
	if (event.type === 'end') {
		return `Event: the session has ended.
Message to say: thank the drivers for the race. Do not mention any names and do not talk about the next session.`;
	}

	return `Event: the race mode is now ${event.mode.toUpperCase()}.
Message to say: ${MODE_MESSAGES[event.mode] ?? `The race mode is now ${event.mode}.`}`;
}

/**
 * Asks the local model for an announcement. Throws on any problem
 * (Ollama not running, model missing, timeout), so the caller can fall back
 * to a fixed phrase.
 */
export async function writeAnnouncement(event) {
	const response = await fetch(`${OLLAMA_URL}/api/chat`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			model: MODEL,
			stream: false,
			// Lower temperature = fewer invented details, still some variety.
			options: { num_predict: 80, temperature: 0.5 },
			messages: [
				{ role: 'system', content: SYSTEM_PROMPT },
				{ role: 'user', content: describe(event) },
			],
		}),
		signal: AbortSignal.timeout(TIMEOUT_MS),
	}).catch((err) => {
		throw new Error(
			`Ollama is not reachable at ${OLLAMA_URL} (${err.cause?.code ?? err.name}). Is the Ollama app running?`,
		);
	});

	if (!response.ok) {
		throw new Error(
			`Ollama answered ${response.status}: ${await response.text()}`,
		);
	}

	const data = await response.json();
	// Small models sometimes wrap the sentence in quotes: remove them.
	const text = (data.message?.content ?? '').trim().replace(/^["']|["']$/g, '');

	if (!text) {
		throw new Error('The model returned no text');
	}

	return text;
}
