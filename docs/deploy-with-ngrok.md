## Deploying using ngrok

1. Start the server with `npm start`.
2. Start an ngrok instance simultaneously with `ngrok http 3000`.
3. Open the URL provided by ngrok on any network open to the internet.

Use port 3000, not 5173: `npm start` serves the built frontend itself, so the Vite dev server is not needed.

**Security:** the ngrok URL is open to the whole internet. The public screens are visible to anyone who has the link. The employee interfaces are protected only by the access keys.
