
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

let rooms = {};

io.on("connection", socket => {
  socket.on("login", name => {
    socket.name = name;
    socket.emit("login_ok");
  });

  socket.on("create_room", room => {
    rooms[room] = rooms[room] || [];
    rooms[room].push({ id: socket.id, x: 200, y: 200, hp: 100, type: "ARES" });
    socket.join(room);
    socket.room = room;
    io.to(room).emit("sync", rooms[room]);
  });

  socket.on("join_room", room => {
    rooms[room].push({ id: socket.id, x: 400, y: 200, hp: 100, type: "LYRA" });
    socket.join(room);
    socket.room = room;
    io.to(room).emit("sync", rooms[room]);
  });

  socket.on("move", data => {
    let p = rooms[socket.room].find(p => p.id === socket.id);
    if (!p) return;
    p.x = data.x;
    p.y = data.y;
    socket.to(socket.room).emit("move", p);
  });

  socket.on("disconnect", () => {
    if (!socket.room) return;
    rooms[socket.room] = rooms[socket.room].filter(p => p.id !== socket.id);
  });
});

server.listen(3000, () => console.log("Server running on 3000"));
