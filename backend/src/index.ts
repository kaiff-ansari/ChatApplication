import { WebSocketServer, WebSocket } from "ws";

const PORT = Number(process.env.PORT) || 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`WebSocket server running on port `);

interface User {

    socket: WebSocket;
    room: string;
}

let allSockets: User[] = [];

wss.on("connection", (socket) => {


    socket.on("message", (message) => {


        const parsedMessage = JSON.parse(message as unknown as string);

        if (parsedMessage.type === "join"){
            
            allSockets.push({
                socket,
                room: parsedMessage.payload.roomId
            })
        }

        if (parsedMessage.type === "chat"){
            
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


