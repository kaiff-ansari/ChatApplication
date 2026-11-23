import { useEffect, useRef, useState } from 'react';
import './App.css';

interface Message {
  id: string;
  text: string;
  timestamp: string;
}

function getWebSocketUrl(): string {
  const envUrl = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_WS_URL;
  if (!envUrl) {
    return "ws://localhost:8080";
  }
  // Normalize http:// -> ws:// and https:// -> wss:// if needed
  return envUrl
    .trim()
    .replace(/^http:\/\//i, "ws://")
    .replace(/^https:\/\//i, "wss://");
}

const WS_URL = getWebSocketUrl();

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [room, setRoom] = useState("red");
  const [roomInput, setRoomInput] = useState("red");
  const [connectionStatus, setConnectionStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");
  const [isChangingRoom, setIsChangingRoom] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  
  useEffect(() => {
    let isMounted = true;
    let reconnectTimeout: ReturnEvent | null = null;
    type ReturnEvent = ReturnType<typeof setTimeout>;

    function connect() {
      if (!isMounted) return;
      setConnectionStatus("connecting");

      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMounted) {
            ws.close();
            return;
          }
          setConnectionStatus("connected");
          
          ws.send(
            JSON.stringify({
              type: "join",
              payload: {
                roomId: room,
              },
            })
          );
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          const rawData = typeof event.data === "string" ? event.data : String(event.data);
          
          setMessages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              text: rawData,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
        };

        ws.onerror = () => {
          if (isMounted) setConnectionStatus("disconnected");
        };

        ws.onclose = () => {
          if (!isMounted) return;
          setConnectionStatus("disconnected");
          // Attempt automatic reconnect after 3 seconds
          reconnectTimeout = setTimeout(() => {
            if (isMounted) {
              connect();
            }
          }, 3000);
        };
      } catch {
        if (isMounted) {
          setConnectionStatus("disconnected");
          reconnectTimeout = setTimeout(() => {
            if (isMounted) connect();
          }, 3000);
        }
      }
    }

    connect();

    return () => {
      isMounted = false;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [room]);

  const handleSendMessage = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      alert("Cannot send message: Not connected to chat server.");
      return;
    }

    wsRef.current.send(
      JSON.stringify({
        type: "chat",
        payload: {
          message: trimmed,
        },
      })
    );

    setInputText("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSwitchRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const targetRoom = roomInput.trim();
    if (!targetRoom || targetRoom === room) {
      setIsChangingRoom(false);
      return;
    }
    setMessages([]);
    setRoom(targetRoom);
    setIsChangingRoom(false);
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-purple-600 selection:text-white">
      {/* Top Navbar */}
      <header className="h-16 px-6 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <div>
            <h1 className="font-bold text-base tracking-wide flex items-center gap-2">
              ChatApp
              
            </h1>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-zinc-400">Current Room:</span>
              <button
                onClick={() => setIsChangingRoom(true)}
                className="font-medium text-purple-400 hover:text-purple-300 underline underline-offset-2 flex items-center gap-1 transition-colors"
                title="Click to switch room"
              >
                <span>#{room}</span>
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

       
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800/80 border border-zinc-700/60 text-xs">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                connectionStatus === "connected"
                  ? "bg-emerald-500 animate-pulse"
                  : connectionStatus === "connecting"
                  ? "bg-amber-500 animate-ping"
                  : "bg-rose-500"
              }`}
            />
            <span className="capitalize font-medium text-zinc-300">
              {connectionStatus === "connected"
                ? "Connected"
                : connectionStatus === "connecting"
                ? "Connecting..."
                : "Disconnected"}
            </span>
          </div>
        </div>
      </header>

   
      {isChangingRoom && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-lg font-semibold mb-2">Switch Chat Room</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Enter a room identifier to connect with users in that room.
            </p>
            <form onSubmit={handleSwitchRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Room Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500 text-sm">#</span>
                  <input
                    type="text"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value)}
                    placeholder="e.g. red, general, gaming"
                    className="w-full pl-8 pr-4 py-2.5 bg-zinc-950 border border-zinc-700 rounded-xl text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    autoFocus
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsChangingRoom(false)}
                  className="px-4 py-2 text-xs font-medium rounded-xl hover:bg-zinc-800 text-zinc-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition"
                >
                  Join Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {connectionStatus === "disconnected" && (
        <div className="bg-rose-950/80 border-b border-rose-900 text-rose-300 px-4 py-2 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-rose-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Disconnected from backend server (<code>{WS_URL}</code>). Reconnecting automatically...</span>
          </div>
          <button
            onClick={() => setRoom((r) => r)}
            className="underline hover:text-white transition font-medium"
          >
            Retry now
          </button>
        </div>
      )}

      {/* Main Messages Feed */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-zinc-500">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 text-zinc-600">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <h2 className="text-base font-semibold text-zinc-300 mb-1">No messages in #{room} yet</h2>
            <p className="text-xs text-zinc-500 max-w-sm">
              Be the first to say something! Type your message in the box below and press Enter.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex flex-col items-start max-w-2xl">
              <div className="flex items-center gap-2 mb-1 px-1">
                <span className="text-xs font-semibold text-purple-400">User</span>
                <span className="text-[10px] text-zinc-500">{msg.timestamp}</span>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700/80 transition-colors text-zinc-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-md shadow-black/20 break-words leading-relaxed text-sm">
                {msg.text}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Bottom Message Input Box */}
      <footer className="p-4 bg-zinc-900/90 border-t border-zinc-800 backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={connectionStatus !== "connected"}
              placeholder={
                connectionStatus === "connected"
                  ? `Message in #${room}... (Press Enter to send)`
                  : "Connecting to chat server..."
              }
              className="w-full pl-4 pr-10 py-3.5 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            />
          </div>

          <button
            onClick={handleSendMessage}
            disabled={connectionStatus !== "connected" || !inputText.trim()}
            className="px-5 py-3.5 bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed text-white font-medium text-sm rounded-2xl shadow-lg shadow-purple-600/20 transition-all flex items-center gap-2 shrink-0 active:scale-95"
            title="Send message"
          >
            <span>Send</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
