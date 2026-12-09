import { WebSocketServer, WebSocket } from "ws";

const PORT = Number(process.env.PORT) || 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`WebSocket server running on port ${PORT}`);

interface User {

    socket: WebSocket;
    room: string;
}

let allSockets: User[] = [];

wss.on("connection", (socket) => {


    socket.on("error", (err) => {
        console.error("Socket error:", err);
    });

    socket.on("message", (message) => {
        let parsedMessage: { type?: string; payload?: { roomId?: string; message?: string } };
        try {
            parsedMessage = JSON.parse(message as unknown as string);
        } catch {
            console.warn("Invalid JSON message received");
            return;
        }

        if (parsedMessage.type === "join" && parsedMessage.payload?.roomId){
            
            allSockets.push({
                socket,
                room: parsedMessage.payload.roomId
            })
        }

        if (parsedMessage.type === "chat" && parsedMessage.payload?.message !== undefined){
            
            const currentUserRoom = allSockets.find((x) => x.socket == socket)?.room

            for (let i = 0; i < allSockets.length; i++){

                if (allSockets[i]?.room == currentUserRoom){
                    allSockets[i]?.socket.send(parsedMessage.payload.message);
                }
            }
        }


    });

    socket.on("close", () => {

        console.log("User disconnected");

        allSockets = allSockets.filter(
            (x) => x.socket !== socket
        );
    });

});


