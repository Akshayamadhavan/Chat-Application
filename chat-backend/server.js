const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});

app.use(cors());

let users = {};

io.on("connection", (socket) =>{
    console.log('User ID:, ${socket.id}');
    socket.on("join_room", ({room, username}) =>{
        users[socket.id] = username;
        socket.join(room);
        io.to(room).emit("user_joined", { username });
        console.log('User_Joined : ',username);
    });

    socket.on("send_message", ({room, username, message})=>{
        const timestamp = new Date().toLocaleTimeString();
        const messageData = { username, message, timestamp, status: "Sent" };

        io.to(room).emit("receive_message", messageData);
        console.log("Message: ", messageData)
    });

    socket.on("delete_message", ({room, messageIndex })=> {
        io.to(room).emit("remove_message",messageIndex);
    });
});

server.listen(5000, () =>{
    console.log("Server is running on port 5000");
});

