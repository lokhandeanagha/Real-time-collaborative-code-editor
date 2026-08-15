import React, { useEffect, useRef } from 'react';
import Codemirror from 'codemirror';

import 'codemirror/lib/codemirror.css';
import 'codemirror/theme/dracula.css';

import 'codemirror/mode/javascript/javascript';
import 'codemirror/mode/python/python';
import 'codemirror/mode/clike/clike';
import 'codemirror/mode/php/php';

import 'codemirror/addon/edit/closetag';
import 'codemirror/addon/edit/closebrackets';

import ACTIONS from '../Actions';

const Editor = ({ socketRef, roomId, language, username, onCodeChange }) => {
    const editorRef = useRef(null);

    // Initialize CodeMirror
    useEffect(() => {
        const textarea = document.getElementById('realtimeEditor');

        if (!textarea) return;

        const editor = Codemirror.fromTextArea(textarea, {
            mode: { name: 'javascript', json: true },
            theme: 'dracula',
            autoCloseTags: true,
            autoCloseBrackets: true,
            lineNumbers: true,
        });

        editorRef.current = editor;

        const handleCursorActivity = () => {
            if (!socketRef.current) return;

            const cursor = editor.getCursor();

            socketRef.current.emit(ACTIONS.CURSOR_CHANGE, {
                roomId,
                username,
                line: cursor.line + 1,
                ch: cursor.ch,
            });
        };

        const handleChange = (instance, changes) => {
            const { origin } = changes;
            const code = instance.getValue();

            onCodeChange(code);

            if (origin !== 'setValue' && socketRef.current) {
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
                    if (socketRef.current) {
                        socketRef.current.emit(ACTIONS.STOP_TYPING, {
                            roomId,
                        });
                    }
                }, 2000);
            }
        };

        editor.on('cursorActivity', handleCursorActivity);
        editor.on('change', handleChange);

        return () => {
            editor.off('cursorActivity', handleCursorActivity);
            editor.off('change', handleChange);

            clearTimeout(window.typingTimeout);

            editor.toTextArea();
            editorRef.current = null;
        };
    }, [roomId, username, onCodeChange, socketRef]);

    // Change language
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

    // Receive code changes from other users
    useEffect(() => {
        const socket = socketRef.current;

        if (!socket) return;

        const handleCodeChange = ({ code }) => {
            if (code !== null && editorRef.current) {
                editorRef.current.setValue(code);
            }
        };

        socket.on(ACTIONS.CODE_CHANGE, handleCodeChange);

        return () => {
            socket.off(ACTIONS.CODE_CHANGE, handleCodeChange);
        };
    }, [socketRef]);

    return <textarea id="realtimeEditor"></textarea>;
};

export default Editor;

