const express = require("express");
const { createServer } = require("node:http");
const cors = require("cors");
const { availableParallelism } = require("node:os");
const cluster = require("node:cluster");
const { setupPrimary } = require("@socket.io/cluster-adapter");
const { socketServer, socketConnections } = require("./config/socket");

require("dotenv").config();

const enableCluster = process.env.ENABLE_CLUSTER !== "false";

if (cluster.isPrimary && enableCluster) {
  const numCPUs = availableParallelism();
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork({
      PORT: 5000 + i,
    });
  }

  return setupPrimary();
}

const app = express();
const server = createServer(app);
const io = socketServer(server);

app.use(cors({ origin: process.env.ALLOWED_URL }));

require("./config/passport");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

const usersRoute = require("./routes/UsersRoute");
app.use("/users", usersRoute);

const postsRoute = require("./routes/PostsRoute");
app.use("/posts", postsRoute);

const commentsRoute = require("./routes/CommentsRoute");
app.use("/comments", commentsRoute);

const likesRoute = require("./routes/LikesRoute");
app.use("/likes", likesRoute);

const chatsRoute = require("./routes/ChatsRoute");
app.use(
  "/chats",
  (req, res, next) => {
    req.io = io;
    next();
  },
  chatsRoute
);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({ message: err.message });
});

socketConnections();

const port = process.env.PORT;
server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});
