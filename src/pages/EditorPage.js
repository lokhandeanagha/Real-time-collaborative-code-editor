import React, {
    useState,
    useRef,
    useEffect,
    useCallback
} from 'react';

import toast from 'react-hot-toast';
import ACTIONS from '../Actions';
import Client from '../components/Client';
import Editor from '../components/Editor';
import { initSocket } from '../socket';

import {
    useLocation,
    useNavigate,
    Navigate,
    useParams,
} from 'react-router-dom';

const EditorPage = () => {
    const socketRef = useRef(null);
    const codeRef = useRef(null);
    const location = useLocation();
    const { roomId } = useParams();
    const reactNavigator = useNavigate();
    const [typingUser, setTypingUser] = useState('');
    const [clients, setClients] = useState([]);
    const [language, setLanguage] = useState('javascript');
    const [activeUser, setActiveUser] = useState('');
    const [userPositions, setUserPositions] = useState({});
     
    
     

   

    useEffect(() => {
        const init = async () => {
            socketRef.current = await initSocket();
            socketRef.current.on('connect_error', (err) => handleErrors(err));
            socketRef.current.on('connect_failed', (err) => handleErrors(err));

            function handleErrors(e) {
                console.log('socket error', e);
                toast.error('Socket connection failed, try again later.');
                reactNavigator('/');
            }

            socketRef.current.emit(ACTIONS.JOIN, {
                roomId,
                username: location.state?.username,
            });

            // Listening for joined event
            socketRef.current.on(
                ACTIONS.JOINED,
                ({ clients, username, socketId }) => {
                    if (username !== location.state?.username) {
                        toast.success(`${username} joined the room.`);
                        console.log(`${username} joined`);
                    }
                    setClients(clients);
                    socketRef.current.emit(ACTIONS.SYNC_CODE, {
                        code: codeRef.current,
                        socketId,
                    });
                }
            );
            socketRef.current.on(ACTIONS.TYPING, ({ username }) => {
                    setTypingUser(username);
            });

            socketRef.current.on(ACTIONS.STOP_TYPING, () => {
                    setTypingUser('');
            });

            socketRef.current.on(ACTIONS.LANGUAGE_CHANGE, ({ language }) => {
                console.log('Received language:', language);
                setLanguage(language);
            });
            socketRef.current.on(
                ACTIONS.CURSOR_CHANGE,
                ({ username, line }) => {
                    setUserPositions((prev) => ({
                        ...prev,
                        [username]: line,
                    }));
                }
            );
            socketRef.current.on(
                ACTIONS.ACTIVE_EDITOR,
                ({ username }) => {
                    setActiveUser(username);
                    clearTimeout(window.activeEditorTimeout);

                    window.activeEditorTimeout = setTimeout(() => {
                            setActiveUser('');
                    }, 3000);
                }
            );

            // Listening for disconnected
            socketRef.current.on(
                ACTIONS.DISCONNECTED,
                ({ socketId, username }) => {
                    toast.success(`${username} left the room.`);
                    setClients((prev) => {
                        return prev.filter(
                            (client) => client.socketId !== socketId
                        );
                    });
                }
            );

            
        };
        init();
        return () => {
            socketRef.current?.off(ACTIONS.JOINED);
            socketRef.current?.off(ACTIONS.DISCONNECTED);
            socketRef.current?.off(ACTIONS.TYPING);
            socketRef.current?.off(ACTIONS.STOP_TYPING);
            socketRef.current?.off(ACTIONS.LANGUAGE_CHANGE);
            socketRef.current?.disconnect();
        };
    }, [roomId, location.state?.username, reactNavigator]);


   

    

    async function copyRoomId() {
    try {
        await navigator.clipboard.writeText(roomId);
        toast.success('Room ID has been copied to your clipboard');
    } catch (err) {
        toast.error('Could not copy the Room ID');
        console.error(err);
    }

    
}



    

function downloadCode() {
    const currentCode = codeRef.current || "";

    let extension = "txt";

    switch (language) {
        case "javascript":
            extension = "js";
            break;
        case "python":
            extension = "py";
            break;
        case "cpp":
            extension = "cpp";
            break;
        case "java":
            extension = "java";
            break;
        case "csharp":
            extension = "cs";
            break;
        case "php":
            extension = "php";
            break;
        default:
            extension = "txt";
    }

    const blob = new Blob([currentCode], {
        type: "text/plain",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${roomId}.${extension}`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    toast.success("Code downloaded successfully!");
}



function leaveRoom() {
    reactNavigator('/');
}
const handleCodeChange = useCallback((code) => {
    codeRef.current = code;
}, []);

    

    if (!location.state) {
        return <Navigate to="/" />;
    }

    return (
        <div className="mainWrap">
            <div className="aside">
                <div className="asideInner">
                    <div className="logo">
                        <img
                            className="logoImage"
                            src="/code-sync.png"
                            alt="logo"
                        />
                    </div>
                    <h3>Connected</h3>
                    <div className="clientsList">
                            {clients.map((client) => (
                                <div key={client.socketId}>
                                    <Client username={client.username} />

                                    <div className="statusContainer">

                                    {activeUser === client.username && (
                                        <div className="editing-indicator">
                                            🟢 Editing...
                                        </div>
                                    )}

                                    {userPositions[client.username] && (
                                        <div className="line-indicator">
                                            📍 Line {userPositions[client.username]}
                                        </div>
                                    )}


                                    {/* {typingUser === client.username && (
                                        <div className="typing-text">
                                            is typing...
                                        </div>
                                    )} */}
                                     </div>


                                </div>
                            ))}
                    </div>
                </div>

                <select
                    className="languageSelect"
                    value={language}
                    onChange={(e) => {
                        const selectedLanguage = e.target.value;

                        console.log('Sending language:', selectedLanguage);

                        setLanguage(selectedLanguage);

                        socketRef.current.emit(
                            ACTIONS.LANGUAGE_CHANGE,
                            {
                                roomId,
                                language: selectedLanguage,
                            }
                        );
                    }}
                >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="cpp">C++</option>
                    <option value="java">Java</option>
                    <option value="csharp">C#</option>
                    <option value="php">PHP</option>
                </select>
                <button className="btn copyBtn" onClick={copyRoomId}>
                    Copy ROOM ID
                </button>

                <button className="btn copyBtn" onClick={downloadCode} style={{ marginTop: "10px" }}>
                    Download Code
                </button>

                {/* <button
                    className="btn copyBtn"
                    onClick={runCode}
                    disabled={isRunning}
                    style={{ marginTop: "10px" }}
                >
                    {isRunning ? "Running..." : "▶ Run Code"}
                </button> */}

                <button className="btn leaveBtn" onClick={leaveRoom}>
                    Leave
                </button>
            </div>
            <div className="editorWrap">
                
               

    {typingUser && (
        <div
            style={{
                color: '#4caf50',
                padding: '5px 10px',
                fontSize: '14px',
            }}
        >
            {typingUser} is typing...
        </div>
    )}

    <Editor
    socketRef={socketRef}
    roomId={roomId}
    language={language}
    username={location.state?.username}
    onCodeChange={(code) => {
        codeRef.current = code;
    }}
/>

    
    

    
     
</div>
        </div>
    );
};

export default EditorPage;
