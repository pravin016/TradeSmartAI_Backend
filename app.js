import "express-async-errors";
import express from "express";
import dotenv from "dotenv";
// Force nodemon to restart and reload updated files
import { createServer } from "http";
import { Server } from "socket.io";
import swaggerUI from "swagger-ui-express";
import YAML from "yamljs";
import cors from "cors";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/connect.js";

import authRouter from "./routes/auth.js";
import stockRouter from "./routes/stocks.js";

import socketHandshake from "./middleware/socketHandshake.js";

import notFoundMiddleware from "./middleware/not-found.js";
import errorHandlerMiddleware from "./middleware/error-handler.js";

import Stock from "./models/Stock.js";

import {
  scheduleDayReset,
  update10minCandle,
  generateRandomDataEvery5Second
} from "./services/cronJob.js";

dotenv.config();

// start cron jobs
scheduleDayReset();
generateRandomDataEvery5Second();
update10minCandle();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(express.json());
app.use(cors());

const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin:
      process.env.WEBSERVER_URI ||
      "http://localhost:3001",

    methods: ["GET", "POST"],

    allowedHeaders: [
      "access_token"
    ],

    credentials: true,
  },
});

io.use(socketHandshake);

// socket events
io.on("connection", (socket) => {
  console.log(
    "New client connected:",
    socket.id
  );

  socket.on(
    "subscribeToStocks",
    async (stockSymbol) => {

      console.log(
        `Client ${socket.id} subscribed to ${stockSymbol}`
      );

      const sendUpdates =
        async () => {

        try {

          const stock =
            await Stock.findOne({
              symbol:
                stockSymbol,
            });

          if (!stock) {
            console.log(
              `Stock ${stockSymbol} not found`
            );
            return;
          }

          socket.emit(
            stockSymbol,
            stock
          );

        } catch (error) {
          console.log(
            "Stock update error:",
            error.message
          );
        }
      };

      await sendUpdates();

      const intervalId =
        setInterval(
          sendUpdates,
          5000
        );

      socket.on(
        "disconnect",
        () => {
          clearInterval(
            intervalId
          );

          console.log(
            "Client disconnected"
          );
        }
      );
    }
  );
});



app.get("/", (req, res) => {
  res.send(
    '<h1>Trading API</h1><a href="/api-docs">Documentation</a>'
  );
});

// Swagger
const swaggerDocument = YAML.load(
  join(
    __dirname,
    "./docs/swagger.yaml"
  )
);

app.use(
  "/api-docs",
  swaggerUI.serve,
  swaggerUI.setup(
    swaggerDocument
  )
);

// routes
app.use("/auth", authRouter);
app.use("/stocks", stockRouter);

// middleware
app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

const PORT =
  process.env.PORT || 5000;

const SOCKET_PORT =
  process.env.SOCKET_PORT ||
  4000;

const start = async () => {
  try {
    await connectDB(
      process.env.MONGO_URL
    );

    app.listen(PORT, () => {
      console.log(
        `API running on ${PORT}`
      );
    });

    httpServer.listen(
      SOCKET_PORT,
      () => {
        console.log(
          `Socket running on ${SOCKET_PORT}`
        );
      }
    );

  } catch (error) {
    console.log(error);
  }
};

start();