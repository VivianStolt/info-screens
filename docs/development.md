## Development guide

During development, run two servers in separate terminals:

1. Backend (Express, port 3000), in the project root:
   `npm run dev`
2. Frontend (Vite, port 5173), also in the project root:
   `npm run dev -w frontend`

Open [http://localhost:5173](http://localhost:5173) in your browser. Requests to `/api` are forwarded to Express.

> [!NOTE]
> During development, the race timer is reduced to 1 minute instead of 10 minutes.

### Adding packages

| Where    | Command                             |
| -------- | ----------------------------------- |
| Server   | `npm install <package>`             |
| Frontend | `npm install <package> -w frontend` |

After `git pull`, run `npm install` in the project root.
