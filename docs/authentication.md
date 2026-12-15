# Socket Authentication Flow

The initial HTTP handshake lets the client access a certain page and create a socket.

The frontend sets `socket.auth` to include the selected `station` and `accessKey` before connecting. During the Socket.IO handshake, `io.use` calls `authenticate(socket)`.

- If the station **is public** (not listed in `ACCESS_KEYS`), authentication succeeds without checking a key.
- If it **is private**, the server looks up the expected key using the environment-variable name in `ACCESS_KEYS`. 
- If the check fails, the server waits for `WRONG_KEY_DELAY_MS` and rejects the connection with `unauthorized`.

After a successful connection, the frontend emits `setupConnection` and sets up the event handlers specific to that station.
