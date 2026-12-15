# Connections

How the frontend and the server talk to each other.

## HTTP endpoints

### POST /api/login

Checks the access key for the selected station.

**Status:** in progress (only logs the request for now)

**Request body** (JSON):

| Field       | Type   | Required | Description                                                                       |
| ----------- | ------ | -------- | --------------------------------------------------------------------------------- |
| `station`   | string | yes      | Which station to log in to: `/front-desk`, `/race-control` or `/lap-line-tracker` |
| `accessKey` | string | yes      | The key typed by the employee                                                     |

Example:

```json
{
	"station": "/race-control",
	"accessKey": "test"
}
```

**Responses:**

| Status   | When           |
| -------- | -------------- |
| `200 OK` | Key is correct |

| `401 Unauthorized` | Key is wrong (answered after a 500 ms delay) |
| `400 Bad Request` | `station` or `accessKey` is missing |

**Used by:** `frontend/src/components/LoginForm.jsx`
**After a successful login:** the frontend calls `establishConnection()` (Socket.IO, see below).

## Sockets

### Opening sockets

The frontend creates a client socket when a station is opened by a client.  
(`frontend/src/socket.js -> export socket`)

After successful authentication, the client socket opens a connection to the server.  
(`frontend/src/socket.js -> establishConnection`)

Client sockets are then configured on the server to correspond to their own stations and join rooms (see below).  
(`backend/socket/events.js -> setupConnection`)

### Rooms

Socket.io uses rooms to communicate changes from the server to clients.

| Room      | Client type                                             |
| --------- | ------------------------------------------------------- |
| `Public`  | All clients                                             |
| `Private` | `/front-desk`<br>`/race-control`<br>`/lap-line-tracker` |

### Events

![alt text](img/sockets.svg)

## Race flow

### State

The server holds one state object (`backend/state.js`). Every change is sent to all clients with `state:change`.

```js
{
	raceMode: 'danger',    // 'safe' | 'hazard' | 'danger' | 'finish'
	timeLeft: 0,           // milliseconds left in the current race
	raceStatus: 'waiting', // 'waiting' | 'running' | 'ended'
	currentSession: null,  // the running or last ended session, or null
	sessions: [],          // queue of upcoming sessions, next one first
}
```

| Field            | Why it exists                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------- |
| `raceMode`       | The flag. Starts as `danger`, because nobody drives before the first race.                               |
| `timeLeft`       | Shown on Race Countdown, Race Control and Leader Board.                                                  |
| `raceStatus`     | `raceMode` alone is not enough: `danger` can mean an emergency during a race or the time after it.       |
| `currentSession` | A started session leaves the queue. It stays here after the race, so the Leader Board keeps the results. |
| `sessions`       | Only upcoming sessions. `sessions[0]` is always the next race.                                           |

`raceStatus` values:

| Value     | Meaning                                                     | Who uses it                                                        |
| --------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| `waiting` | No race has started since the server started                | Race Control shows "Start race"                                    |
| `running` | Race started, session not ended yet (also in `finish` mode) | Lap-line buttons work                                              |
| `ended`   | Safety Official ended the session                           | Next Race shows the paddock message, Lap-line buttons are disabled |

### Events: Race Control → server

All events use an acknowledgement: `{ ok: true }` or `{ ok: false, error: '...' }`.
The server accepts them only from a socket logged in to `/race-control`.

| Event                     | Arguments | Allowed when                                             | What it does                                                                                                    |
| ------------------------- | --------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `race-control:start`      | –         | `raceStatus` is not `running` and the queue is not empty | Moves `sessions[0]` to `currentSession`, sets `raceMode` to `safe`, `raceStatus` to `running`, starts the timer |
| `race-control:setMode`    | `mode`    | `raceStatus` is `running` and `raceMode` is not `finish` | Changes `raceMode` between `safe`, `hazard`, `danger`and `finish`. `finish`will stops the countdown timer       |
| `race-control:endSession` | –         | `raceMode` is `finish`                                   | Sets `raceMode` to `danger`, `raceStatus` to `ended`                                                            |

### Events: server → all clients

| Event          | When                                                             | Data            |
| -------------- | ---------------------------------------------------------------- | --------------- |
| `state:change` | After every change above, and once a second while the timer runs | The whole state |

When `timeLeft` reaches 0, the server sets `raceMode` to `finish` by itself.
