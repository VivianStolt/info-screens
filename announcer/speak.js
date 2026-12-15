import { spawn } from 'node:child_process';

// ANNOUNCER_MUTE=1 prints announcements instead of speaking (for testing).
const MUTE = process.env.ANNOUNCER_MUTE === '1';
// Optional voice name. Each operating system has its own voices.
const VOICE = process.env.ANNOUNCER_VOICE;

// Windows: PowerShell's built-in speech (System.Speech), no install needed.
// The text comes from stdin and the voice from an environment variable, so
// neither is ever part of the script itself. Without ANNOUNCER_VOICE the first
// English voice is chosen, because the default voice follows the Windows
// language (on a Finnish Windows it would be Finnish).
const WINDOWS_SCRIPT = [
	"$ErrorActionPreference = 'Stop'",
	'[Console]::InputEncoding = [Text.Encoding]::UTF8',
	'Add-Type -AssemblyName System.Speech',
	'$s = New-Object System.Speech.Synthesis.SpeechSynthesizer',
	'if ($env:ANNOUNCER_VOICE) { $s.SelectVoice($env:ANNOUNCER_VOICE) }',
	"else { $en = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'en-*' } | Select-Object -First 1; if ($en) { $s.SelectVoice($en.VoiceInfo.Name) } }",
	'$s.Speak([Console]::In.ReadToEnd())',
].join('; ');

/**
 * The speech command for this operating system (`process.platform`).
 * Every command reads the text from stdin.
 */
function speechCommand() {
	switch (process.platform) {
		case 'darwin': // macOS
			return {
				command: 'say',
				args: ['-v', VOICE ?? 'Samantha', '-f', '-'],
				hint: '`say` is part of macOS.',
			};
		case 'linux':
			return {
				command: 'espeak-ng',
				args: ['-v', VOICE ?? 'en-us', '--stdin'],
				hint: 'Install it with: sudo apt install espeak-ng',
			};
		case 'win32': // Windows (also 64-bit)
			return {
				command: 'powershell.exe',
				args: ['-NoProfile', '-NonInteractive', '-Command', WINDOWS_SCRIPT],
				hint: 'PowerShell is part of Windows.',
			};
		default:
			return null;
	}
}

let queue = Promise.resolve();
let current = null;
let round = 0;

/**
 * Speaks one text with the operating system's own speech command.
 *
 * Security: the text is written to the command through stdin, not passed as a
 * command-line argument and never through a shell. Driver names are typed by
 * people and the AI text is generated, so neither must ever be run as a
 * command or read as an option (e.g. a name starting with "-o").
 */
function sayNow(text) {
	const speech = speechCommand();
	if (MUTE || !speech) {
		return Promise.resolve();
	}

	return new Promise((resolve) => {
		const child = spawn(speech.command, speech.args, {
			env: { ...process.env, ANNOUNCER_VOICE: VOICE ?? '' },
		});
		current = child;

		let errorText = '';
		child.stderr.on('data', (chunk) => {
			errorText += chunk;
		});

		child.on('error', (err) => {
			console.error(
				`[announcer] Could not speak with ${speech.command}: ${err.message}. ${speech.hint}`,
			);
			resolve();
		});

		child.on('close', (code, signal) => {
			// Killed by an urgent announcement: not an error.
			if (code !== 0 && !signal && errorText) {
				console.error(
					`[announcer] ${speech.command} failed: ${errorText.trim()}`,
				);
			}
			// A killed process may close after the next one started.
			if (current === child) {
				current = null;
			}
			resolve();
		});

		child.stdin.on('error', () => {}); // process killed before reading
		child.stdin.end(text);
	});
}

/**
 * Adds an announcement to the queue. `textPromise` may still be waiting for
 * the AI: the queue keeps the order of events, so announcements never
 * overlap or come out of order.
 *
 * @param {Promise<{ text: string, source: string }>} textPromise
 */
export function announce(textPromise) {
	const myRound = round;
	queue = queue.then(async () => {
		const { text, source } = await textPromise;
		if (myRound !== round) {
			return; // skipped by an urgent announcement
		}
		console.log(`[announcer] (${source}) ${text}`);
		await sayNow(text);
	});
}

/**
 * Urgent announcement (Danger): stops what is being said, drops everything
 * still waiting in the queue and speaks immediately.
 */
export function announceNow(text) {
	round++;
	current?.kill();
	queue = Promise.resolve();
	announce(Promise.resolve({ text, source: 'urgent' }));
}

if (!speechCommand()) {
	console.error(
		`[announcer] No speech support for ${process.platform}: announcements are only printed.`,
	);
}
