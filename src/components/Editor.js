import React, { useEffect, useRef } from 'react';
import Codemirror from 'codemirror';
import 'codemirror/lib/codemirror.css';
import 'codemirror/theme/dracula.css';
import 'codemirror/mode/javascript/javascript';
import 'codemirror/addon/edit/closetag';
import 'codemirror/addon/edit/closebrackets';
import ACTIONS from '../Actions';
import 'codemirror/mode/javascript/javascript';
import 'codemirror/mode/python/python';
import 'codemirror/mode/clike/clike';
import 'codemirror/mode/php/php';

const Editor = ({ socketRef, roomId, language, username, onCodeChange }) => {
    const editorRef = useRef(null);
    useEffect(() => {
        async function init() {
            editorRef.current = Codemirror.fromTextArea(
                document.getElementById('realtimeEditor'),
                {
                    mode: { name: 'javascript', json: true },
                    theme: 'dracula',
                    autoCloseTags: true,
                    autoCloseBrackets: true,
                    lineNumbers: true,
                }
            );

            editorRef.current.on('cursorActivity', () => {
                const cursor = editorRef.current.getCursor();

                socketRef.current.emit(ACTIONS.CURSOR_CHANGE, {
                    roomId,
                    username,
                    line: cursor.line + 1,
                    ch: cursor.ch,
                });
            });

            editorRef.current.on('change', (instance, changes) => {
                const { origin } = changes;
                const code = instance.getValue();
                onCodeChange(code);
                if (origin !== 'setValue') {
                    socketRef.current.emit(ACTIONS.CODE_CHANGE, {
                        roomId,
                        code,
                    });

                     socketRef.current.emit(ACTIONS.ACTIVE_EDITOR, {
                        roomId,
                        username,
                    });

                    socketRef.current.emit(ACTIONS.TYPING, {
                        roomId,
                        username,
                    });
                    clearTimeout(window.typingTimeout);

                    window.typingTimeout = setTimeout(() => {
                        socketRef.current.emit(ACTIONS.STOP_TYPING, {
                            roomId,
                        });
                    }, 2000);
                }
            });
        }
        init();
    }, []);


    useEffect(() => {
        if (!editorRef.current) return;

        const modeMap = {
            javascript: 'javascript',
            python: 'python',
            cpp: 'text/x-c++src',
            java: 'text/x-java',
            csharp: 'text/x-csharp',
            php: 'php',
        };

        editorRef.current.setOption(
            'mode',
            modeMap[language] || 'javascript'
        );
    }, [language]);

    useEffect(() => {
        if (socketRef.current) {
            socketRef.current.on(ACTIONS.CODE_CHANGE, ({ code }) => {
                if (code !== null) {
                    editorRef.current.setValue(code);
                }
            });
        }

        return () => {
            socketRef.current.off(ACTIONS.CODE_CHANGE);
        };
    }, [socketRef.current]);

    return <textarea id="realtimeEditor"></textarea>;
};

export default Editor;

