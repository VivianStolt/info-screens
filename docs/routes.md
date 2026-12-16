## Routes

Open the app at [http://localhost:3000](http://localhost:3000)  
or [http://localhost:5173](http://localhost:5173) during development.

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
