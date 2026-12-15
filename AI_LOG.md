## AI log

### Planning

- **Who:** Vivian {

#### 1. Requirements

- **Asked:** Format my notes into requirements.
- **Kept:** the basic structure.
- **Changed or rejected:** added small details I saw necessary or rephrased

#### 2. Flowchart sample

- **Asked:** a sample Mermaid flowchart of the race day flow.
- **Kept:** the basic structure.
- **Changed or rejected:** added more decision questions and changed the colours myself.

#### 3. User personas

- **Asked:** I gave names, age and some small details, I asked it to format the whole base for user personas.
- **Kept:** the basic structure.
- **Changed or rejected:** used it for inspiration, but basically recreated all the scenarios, just needed a skeleton

}

### Coding

- **Who:** Vivian {

#### 4. Server start and login (teaching)

- **Asked:** Do not touch or code anything for me. Teach how to use access keys and do the login process, can suggest and explain why am I doing what I'm doing, but do not show the answer.
- **Kept:**
  - Helped to check single key in terminal and add env to start -script
  - I had a lot of repetition, so suggested to use filter()
  - Taught me the meaning of NODE_ENV -> it's a common practise in Node world to tell if in development- or production environment
  - Explained that Vite cooks React's JSX into plain JavaScript, since browsers don't understand JSX directly.
  - Explained how to use `useState()`. If you want a change to show up on the screen, a regular variable isn't enough. You **need** `useState()`, because updating state makes React re-render the component. For example, in `const [count, setCount] = useState(0);` &rarr; `count` is the current value, `setCount` is the function that updates it, and `useState(0)` sets the initial value to 0 and returns both of them as an array.
- **Changed or rejected:**
  - Added the key checks in the code and print
  - Tried to add my own radiobuttons and some handleSubmit logic. Why: I wanted the `accessKey` input to know what is selected.

- **Asked:** (Continuing the same conversation) Review of LoginForm + radio buttons.
- **Kept:** Radio buttons inside the form, read with FormData.
- **Changed:** separated handleSubmit from the component.

- **Asked:** how Express receives a POST.
- **Kept:**
  - express.json() middleware, POST /api/login logs req.body.
  - Basically express().use() uses it to all requests. `express()` &rarr; function returns app object which is also a function that can use methods like .get(), .use(), .listen(). So called factory function (like we did math object in the javascript sprint). `express.json()` &rarr; reads the requests body in JSON.

- **Asked:** how to add a 500 ms delay.
- **Kept:** setTimeout around the 401 response.

- **Asked:** Teach, how does the React frontend (Vite, port 5173) reach the Express server (port 3000) in development?
- **Kept:**
  - Vite proxy: requests starting with `/api` are forwarded to `http://localhost:3000` (`frontend/vite.config.js`).
  - Why: the browser blocks requests to another port by default (CORS), and with the proxy the frontend always calls `/api/login`, which also works in production when Express serves everything from one port.

- **Asked:** to teach, how to set the login requirement
- **Kept:**
  - Followed the tutorial as it was given
  - Learned to use parent -> children elements
  - Learned to use callback -> function as a prop
  - Learned to use useNavigate

- **Asked:** to teach, how to build node app
- **Kept:**
  - Learned about `import.meta.dirname` -> reads the whole path from my computer to the projects file where I called it in
  - Learned about `express.static` serves html, css etc. as a static files (so with react build, vite translates the files first to dist folder and that's why we point it there)
  - In the end we created SPA-fallback (Single Page App) which catches all the paths which "do not exist", and then React's js handles it like /front-desk, /race-control etc...
  - "workspaces": ["frontend"], one root lockfile, build script with -w frontend, prestart runs build before npm start.

- Asked: teach how to create a component in React and how a card click selects a session.
- Kept:
  - state lives in FrontDesk, callback prop to SessionCard (same pattern as onLoggedInStation); store the id, not a copy of the object; use a button for keyboard access.

- **Asked:** Asked help with css writing
- **Kept:** FrontDesk.css, SessionView.css, SessionHeader.css, Tile.css. Button.css and index.css were my own and then felt I am not learning much new things anymore.

#### Race flow, start race

- **Asked:** Onboard me to the sockets, what to consider and guide me as `race-control:start` being the example from where I can continue.
- **Kept:**
  - state fields `raceStatus` and `currentSession`
  - example event `race-control:start`
  - the server only accepts `race-control:start` from a socket logged in to `/race-control`.
- **Asked:** The looks of `Table` and `List`
- **Kept:** `variant` props (`screen`, `drivers`), `Table.css`, `List.css`, `NextRace.css` and the `--row-stripe` token.
- **Asked:** Teach how to update the countdown.
- **Kept:**
  - The use of setInterval and how to update the state inside it everytime with a callback function that comes from the events.js

}

- **Who:** Joonatan {

#### 5. Socket connections & error middleware

- **Asked:** should connections be structured better, also how does error middleware work
- **Kept:** suggested structure for connection handlers, onRequest() middleware function

- **Asked:** about try catch block in socket event handler
- **Kept:** nothing
- **Rejected:** gave stricter syntax that is unnecessary and some random tips that were out of scope

#### 6. Frontend

- **Asked:** about how React works and how to use existing components in new front features
- **Kept:** a plethora of new concepts for the frontal cortex
- **Rejected:** bad ideas

  }

### AI addition: Race Announcer

- **Who:** Vivian {

#### Race Announcer (`announcer/`)

The AI addition is exempt from the Module 2 AI limits. Claude wrote the code, I made the decisions and tested it.

- **Asked:** ideas for a small, useful AI addition.
- **Kept:** idea A, a spoken race announcer for drivers who do not watch the screens.
- **Rejected:** a Safety Official incident report and natural-language driver input for Front Desk.

- **Asked:** a plan before coding, and a branch `feat/ai-announcer`.
- **Kept:** a separate program in its own folder, connected as a public screen, so the base project stays unchanged; Danger always spoken immediately with a fixed phrase, never waiting for the AI; English announcements.

- **Asked:** write the announcer.
- **Kept:**
  - announces only when `raceStatus` or `raceMode` changes, not every second
  - a queue, so announcements never overlap; Danger interrupts the queue
  - fixed phrases as a fallback when the AI is not available
  - the text goes to the speech program through stdin, so a driver name can never run as a command
- **Rejected:** the Claude API. It needs paid credits (minimum $5), so we switched to Ollama, a free AI model that runs on my own computer (`llama3.2:3b`). Bonus: driver names never leave the computer.

- **Asked:** support for Linux and Windows, because school uses Ubuntu and I have Windows at home.
- **Kept:** `espeak-ng` on Linux and PowerShell speech on Windows, chosen by `process.platform`.

}
