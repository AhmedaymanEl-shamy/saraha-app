import express from "express";
import { connectDB } from "./DB/connection.js";
import { authRouter, messageRouter, userRouter } from "./modules/index.js";
import cors from "cors";
import { redisConnect } from "./DB/redis.connection.js";
import helmet from "helmet";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
const app = express();
const port = 3000;

connectDB();
redisConnect();
app.use(cors("http://localhost:4200"));
app.use("/uploads", express.static("uploads"));
app.use(helmet());

const limiter = rateLimit({
  windowMs: 1 * 60 * 60 * 1000,
  limit: 2,
  handler: (req, res, next) => {
    throw new Error("too many requests", { cause: 429 });
  },
  keyGenerator: (req, res, next) => {
    return `${ipKeyGenerator(req.ip)}:${req.path}`;
  },
});

app.use(limiter);
app.use(express.json());
app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/message", messageRouter);

app.use((error, req, res, next) => {
  return res.status(error.cause || 500).json({
    message: error.message,
    details: error.details?.length == 0 ? undefined : error.details,
    stack: error.stack,
    success: false,
  });
});

app.listen(port, () => console.log(`Example app listening on port ${port}!`));
