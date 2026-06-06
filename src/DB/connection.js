import mongoose from "mongoose";
import { CONNECT_DB } from "../config/env.config.js";

export function connectDB() {
  mongoose
    .connect(CONNECT_DB)
    .then(() => {
      console.log("DB connected successfully");
    })
    .catch(() => {
      console.log("fail to connect to DB");
    });
}
