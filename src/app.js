require("dotenv").config();
const express = require("express");
const { connectDB } = require("./config/database");
const cookieParser = require("cookie-parser");
const authRouter = require('./routes/auth');
const profileRouter = require('./routes/profile');
const requestRouter = require('./routes/request');
const chatRouter = require('./routes/chat');

const { userRouter } = require('./routes/user');
const cors = require("cors");
const http = require("http");
const initializeSocket = require('./utils/socket')

require("./utils/cronjob");

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173", // your Vite frontend, exact origin, no trailing slash
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"]
  })
);
app.use(express.json());
app.use(cookieParser());

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);
app.use("/", chatRouter);


//socket connection
const server = http.createServer(app);
initializeSocket(server);

//Database connection

connectDB()
  .then(() => {
    console.log("DB connection established...");
    const PORT = process.env.PORT || 3000;
    server.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed:", err);
    process.exit(1); // don't start server if DB isn't up
  });