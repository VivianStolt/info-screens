## AI addition: Race Announcer

> [!IMPORTANT]  
> This is a fully AI-generated feature  
> It was made as a mandatory part of our studies

### What it is

A separate program (`announcer/`) that listens to the race and announces every change out loud: race start, mode changes, finish and the end of a session. A free AI model running on the same computer ([Ollama](https://ollama.com), model `llama3.2:3b`) writes each announcement, so it sounds like a real track announcer and uses the session and driver names. The computer's voice reads it aloud. No API key, no cost, and no data leaves the computer.

Example: *"Session 2 drivers, Cecilia and Dan, please proceed to the paddock!"*

### Who it is for and why it matters

**Race drivers waiting in the paddock area.** They chat, grab a drink and do not watch the screens all the time, and engine noise makes name calls easy to miss. The Next Race screen only helps people who look at it. A spoken announcement reaches everyone, so drivers do not miss their turn and races start on time.

It also helps on track: when the Safety Official switches to **Danger**, the announcer says *"Danger! Stop your car now."* immediately.

### How it works

- It connects to the server as a **public** screen, without an access key, like Race Flags. It can only listen, so it cannot change anything in the race.
- It announces only when the race status or the mode changes, not every second when the timer updates.
- **Danger never waits for the AI.** An AI answer takes a second or two, and in an emergency every second counts. Danger interrupts any other announcement and is spoken immediately with a fixed phrase.
- **It never goes silent.** If the AI is not available (Ollama not running, model not downloaded, an error), a fixed phrase is used instead.
- The base project does not need the announcer. `npm start` in the project root works exactly the same with or without it.

### How to run it

Requirements: Node 26, the base project server running, and a speech program for your operating system:

| Operating system | Speech program                  | Install                         |
| ---------------- | ------------------------------- | ------------------------------- |
| macOS            | `say`                           | Built in                        |
| Linux (Ubuntu)   | `espeak-ng`                     | `sudo apt install espeak-ng`    |
| Windows          | PowerShell speech (System.Speech) | Built in                      |

Without a speech program the announcements are only printed in the terminal.

1. Install Ollama and download the model, once (about 2 GB):
   macOS: `brew install ollama`. Linux and Windows: the installer from [ollama.com](https://ollama.com). Then
   `ollama pull llama3.2:3b`
   Keep Ollama running: open the Ollama app, or run `ollama serve` in a terminal.
2. Start the base project server (see [Start server](#start-server)).
3. In another terminal:

```
cd announcer
npm install
npm start
```

4. Use Race Control: every start, mode change and end of session is announced.

| Setting (environment variable) | Default                 | What it does                                       |
| ------------------------------ | ----------------------- | -------------------------------------------------- |
| `SERVER_URL`                   | `http://localhost:3000` | The race server to listen to                       |
| `ANNOUNCER_AI=0`               | AI on                   | Turns the AI off, only fixed phrases are used      |
| `ANNOUNCER_MUTE=1`             | Sound on                | Prints announcements instead of speaking (testing) |
| `OLLAMA_MODEL`                 | `llama3.2:3b`           | Another Ollama model, e.g. `llama3.2:1b` (faster)  |
| `ANNOUNCER_VOICE`              | see below               | The voice that reads the announcements             |

**Voices.** Each operating system has its own voices:

- **macOS:** default `Samantha`. List voices with `say -v '?'`. For a more natural voice, download a free *Premium* or *Enhanced* English voice in System Settings → Accessibility → Spoken Content → System Voice → Manage Voices, then use its exact name, e.g. `ANNOUNCER_VOICE='Zoe (Premium)' npm start`.
- **Linux:** default `en-us`. List voices with `espeak-ng --voices=en`.
- **Windows:** default is the first installed English voice. List voices in PowerShell with `Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices().VoiceInfo.Name`. Set the variable in PowerShell with `$env:ANNOUNCER_VOICE='Microsoft Zira Desktop'; npm start`.

Without Ollama the announcer still works with fixed phrases.
