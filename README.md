# Beachside Racetrack

## Prerequisites

- Node 26.x

## Usage

#### Install dependencies

`npm install`

This installs both the server and the frontend in one go (npm workspaces).

#### Set access keys

**Key names needed**

| Key                | Interface                              |
| ------------------ | -------------------------------------- |
| `RECEPTIONIST_KEY` | Front Desk (`/front-desk`)             |
| `SAFETY_KEY`       | Race Control (`/race-control`)         |
| `OBSERVER_KEY`     | Lap-line Tracker (`/lap-line-tracker`) |

If you are missing the access keys the server will not start and it will print out the instructions.

**Set the keys before starting the server in the terminal:**

```
export RECEPTIONIST_KEY=<your-key>
export OBSERVER_KEY=<your-key>
export SAFETY_KEY=<your-key>
```

`npm start` and `npm run dev` both read a `.env` file in the project root, so you can put the keys there instead.

**Set the keys before starting the server in `.env` file:**

```
RECEPTIONIST_KEY=<your-key>
OBSERVER_KEY=<your-key>
SAFETY_KEY=<your-key>
```

`.env` is listed in `.gitignore`, so it won't be committed.

#### Development

During development, run two servers in separate terminals:

1. Backend (Express, port 3000), in the project root:
   `npm run dev`
2. Frontend (Vite, port 5173), also in the project root:
   `npm run dev -w frontend`

Open `http://localhost:5173`. Requests to `/api` are forwarded to Express.

#### Adding packages

| Where    | Command                             |
| -------- | ----------------------------------- |
| Server   | `npm install <package>`             |
| Frontend | `npm install <package> -w frontend` |

After `git pull`, run `npm install` in the project root.

#### Start server

| Command       | Race duration |
| ------------- | ------------- |
| `npm start`   | 10 min        |
| `npm run dev` | 1 min         |

`npm start`

This first builds the frontend (`frontend/dist`), then starts the server.
Open `http://localhost:3000`.

#### Routes

Open the app at `http://localhost:3000` (or `http://localhost:5173` in development).

| Interface        | URL                 | Who uses it       | Access key         |
| ---------------- | ------------------- | ----------------- | ------------------ |
| Front Desk       | `/front-desk`       | Receptionist      | `RECEPTIONIST_KEY` |
| Race Control     | `/race-control`     | Safety Official   | `SAFETY_KEY`       |
| Lap-line Tracker | `/lap-line-tracker` | Lap-line Observer | `OBSERVER_KEY`     |
| Leader Board     | `/leader-board`     | Guests            | (public)           |
| Next Race        | `/next-race`        | Race drivers      | (public)           |
| Race Countdown   | `/race-countdown`   | Race drivers      | (public)           |
| Race Flags       | `/race-flags`       | Race drivers      | (public)           |

The home page (`/`) has a station selection and an access key field for the three employee interfaces.

#### Setting up different networks with ngrok

1. Start the server with `npm start`.
2. In a different terminal, run `ngrok http 3000`.
3. Open the URL provided by ngrok on your other devices.

Use port 3000, not 5173: `npm start` serves the built frontend itself, so the Vite dev server is not needed.

**Security:** the ngrok URL is open to the whole internet. The public screens are visible to anyone who has the link. The employee interfaces are protected only by the access keys.

## User guide

A race day goes in this order: the Receptionist adds the sessions on Front Desk, the Safety Official runs the race through Race Control, the Lap-line Observer records laps on Lap-line Tracker and the public screens show everything to guests and drivers through Race Countdown -, Race Flags -, Leader Board - and Next Race screens.

### Home page and login

<img src="images/Home-Screen-Employee.png" alt="Home page with the employee switch on: station selection and access key field" width="100%">

1. Open `/`. Choose **Employee** for the staff interfaces or **Public** for the guest screens.
2. Employees can choose their station and type their access key.
3. If the key is wrong, the server waits a moment before answering. Then an error is shown and they can try again.

<img src="images/Home-Screen-Public.png" alt="Home page with the public switch on: links to the four public screens" width="100%">

### Front Desk (Receptionist)

<img src="images/Front-Desk.png" alt="Front Desk with a list of sessions and the drivers of the selected session" width="100%">

1. Add a race session. Sessions have no start time: they wait in a queue in the order they were added.
2. Select a session and add drivers. A car is assigned automatically.
3. A session has at most 8 drivers, and the names must be unique within a session.
4. Edit or remove drivers, or remove a whole session.
5. A session leaves the list when its race starts.

### Race Control (Safety Official)

<img src="images/Race-Track-Start.png" alt="Race Control before the race: the next session's drivers and the Start race button" width="320">

1. Brief the drivers shown on the screen, then press **Start race** and confirm. The mode changes to Safe and the timer starts.

| Safe                                                                                                                        | Hazard                                                                             | Danger                                                                             | Finish                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| <img src="images/Race-Track-Safe.png" alt="Race Control during the race in Safe mode with the four mode buttons" width="100%"> | <img src="images/Race-Track-Hazard.png" alt="Race Control in Hazard mode" width="100%"> | <img src="images/Race-Track-Danger.png" alt="Race Control in Danger mode" width="100%"> | <img src="images/Race-Track-Finish.png" alt="Race Control in Finish mode with the End session button enabled" width="100%"> |

2. Change the mode with the mode buttons: **Safe**, **Hazard**, **Danger** or **Finish**. **Danger** changes immediately, without confirmation, because in an emergency every second counts.
3. **Finish** asks for confirmation and cannot be undone. When the timer reaches zero, the mode changes to Finish automatically.
4. When all cars are back in the pit lane, press **End session** and confirm. The mode changes to Danger and the next session is shown.

### Lap-line Tracker (Lap-line Observer)

| Landscape                                                                                                              | Portrait                                                                                    | Session Ended                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| <img src="Joonatan lisää screenshot tähän" alt="Lap-line Tracker in landscape: one large button per car" width="100%"> | <img src="Joonatan lisää screenshot tähän" alt="Lap-line Tracker in portrait" width="100%"> | <img src="Joonatan lisää screenshot tähän" alt="Lap-line Tracker after the session has ended: lap timing is closed" width="100%"> |

1. Press a car's button every time the car crosses the lap line.
2. The first press starts lap 1. Every press after that records a lap time and starts the next lap.
3. The buttons still work in Finish mode, because the cars cross the line on their way to the pit lane.
4. The tracker works in both landscape and portrait.
5. When the session has ended, the buttons are disabled and a message says that lap timing is closed.

### Public screens

The public screens need no login. Each one has a **Full Screen**. Press **Esc** to leave full screen.

#### Leader Board

<img src="Joonatan lisää screenshot tähän" alt="Leader Board during the race: drivers ordered by fastest lap, remaining time and current mode" width="100%">

Shows the drivers ordered by fastest lap, with car number, name, fastest lap and current lap. The remaining time and the current mode are always visible.

<img src="Joonatan lisää screenshot tähän" alt="Leader Board after the session: the results of the previous race" width="100%">

After the session ends, the results stay on the screen until the next race starts.

#### Next Race

<img src="images/Next-Race-Waiting.png" alt="Next Race showing the drivers and cars of the next session" width="100%">

Shows the drivers and their cars for the next session.

<img src="images/Next-Race-Proceed.png" alt="Next Race with the message telling the drivers to proceed to the paddock" width="100%">

When the Safety Official ends a session, the screen tells the next drivers to proceed to the paddock.

#### Race Countdown

<img src="images/Race-Countdown.png" alt="Race Countdown showing the remaining race time" width="100%">

Shows the remaining race time.

#### Race Flags

| Safe                                                                      | Hazard                                                                        | Danger                                                                  | Finish                                                                              |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| <img src="images/Race-Flag-Green.png" alt="Green flag: Safe" width="160"> | <img src="images/Race-Flag-Yellow.png" alt="Yellow flag: Hazard" width="160"> | <img src="images/Race-Flag-Red.png" alt="Red flag: Danger" width="160"> | <img src="images/Race-Flag-Checkered.png" alt="Chequered flag: Finish" width="160"> |

The whole screen shows the colour of the current mode. Nothing else is shown, so the flag can be seen from far away.

## AI addition: Race Announcer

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
