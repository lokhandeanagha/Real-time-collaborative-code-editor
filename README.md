
Real-Time Code Editor

A real-time collaborative code editor that allows multiple users to join the same room and edit code together. Changes are synchronized instantly between connected users using Socket.IO.

🚀 Features
👥 Real-Time Collaboration — Multiple users can work on the same code simultaneously.
🔗 Room-Based Editing — Create or join a room using a unique Room ID.
⚡ Live Code Synchronization — Code changes are synchronized between users in real time.
🟢 Active Editor Indicator — Shows which user is currently editing.
⌨️ Typing Indicator — Displays when another user is typing.
📍 Cursor/Line Indicator — Shows the current line of other users.
💻 Multiple Programming Languages
JavaScript
Python
C++
Java
C#
PHP
⬇️ Download Code — Download the current code with the appropriate file extension.
🔄 Language Synchronization — Changing the programming language is reflected for other users in the room.
👋 Join/Leave Notifications — Users are notified when someone joins or leaves a room.
🛠️ Tech Stack
Frontend
React.js
CodeMirror
React Router
React Hot Toast
CSS
Backend
Node.js
Express.js
Socket.IO
Development Tools
Create React App
Git & GitHub
📂 Project Structure
realtime-code-editor/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Client.js
│   │   └── Editor.js
│   │
│   ├── pages/
│   │   ├── Home.js
│   │   └── EditorPage.js
│   │
│   ├── Actions.js
│   ├── socket.js
│   └── App.js
│
├── server.js
├── package.json
├── package-lock.json
└── README.md
⚙️ Installation

Clone the repository:

git clone https://github.com/lokhandeanagha/Real-time-code-editor.git

Move into the project directory:

cd Real-time-code-editor

Install dependencies:

npm install
▶️ Run the Project
Development

Start the React development server:

npm start

If your project uses a separate backend development command, start the Node.js server according to the scripts defined in package.json.

The application currently runs locally on:

http://localhost:5000
🔄 How It Works
A user opens the application.
The user creates or joins a coding room.
A Socket.IO connection is established with the server.
Users inside the same room are connected through the same Socket.IO room.
When a user changes the code, the change is emitted through Socket.IO.
Other users receive the change and update their CodeMirror editor.
Cursor activity, typing status, active editor status, and language changes are also synchronized.
📡 Real-Time Events

The application uses Socket.IO events for collaboration, including:

JOIN
JOINED
DISCONNECTED
CODE_CHANGE
SYNC_CODE
CURSOR_CHANGE
TYPING
STOP_TYPING
ACTIVE_EDITOR
LANGUAGE_CHANGE

👩‍💻 Author

Anagha Lokhande

GitHub: https://github.com/lokhandeanagha