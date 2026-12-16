# Beachside Racetrack

An MVP for a web-based real-time racing system implemented using Node.js, Socket.io and React.

<img src="images/Front-Desk.png" width="30%" align="left"/>  
<img src="images/Home-Screen-Public.png" width="30%" align="left"/>  
<img src="images/Next-Race-Proceed.png" width="30%" align="top"/>


## Prerequisites

- [Node 26.x](https://nodejs.org/en)

## Quickstart

### Install dependencies

`npm install`

> [!NOTE]
> This installs both the server and the frontend in one go (npm workspaces).

### Set access keys

| Required Key       | Interface                              |
| ------------------ | -------------------------------------- |
| `RECEPTIONIST_KEY` | Front Desk (`/front-desk`)             |
| `SAFETY_KEY`       | Race Control (`/race-control`)         |
| `OBSERVER_KEY`     | Lap-line Tracker (`/lap-line-tracker`) |

**Using a .env file**

In your terminal:
```
cp .env.example .env
```

Set the keys inside the .env file using a text editor:
```
RECEPTIONIST_KEY=<your-key>
OBSERVER_KEY=<your-key>
SAFETY_KEY=<your-key>
```

### Start the server

`npm start`

This first builds the frontend (`frontend/dist`), then starts the server.  

> [!IMPORTANT]
> `npm run dev` will start the server with no frontend!  
> If you are a developer, see the development guide below.

#### Navigate to [http://localhost:3000](http://localhost:3000)

## Documentation

- [Development guide](docs/development.md)  
- [Routes](docs/routes.md)
- [Deploying with ngrok](docs/deploy-with-ngrok.md)
- [User guide](docs/user-guide.md)
- [AI addition](docs/ai-addition.md) (guide & explanation)

## Authors

- Vivian ([Github](https://github.com/VivianStolt))
- Joonatan ([Github](https://github.com/tossudev))

