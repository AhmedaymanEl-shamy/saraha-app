import e from "express";
import {
  BadRequestException,
  SYS_MESSAGE,
  verfiyToken,
} from "../common/index.js";
import { userRepostiory } from "../DB/index.js";
import { tokenRepository } from "../DB/models/token/token.repository.js";
import { OAuth2Client } from "google-auth-library";
import { redisClient } from "../DB/redis.connection.js";

export const isAuthenticated = async (req, res, next) => {
  const { authorization } = req.headers;

  
  const payload = verfiyToken(authorization, "dadadajhdaj2313hdahdadd0dasdj3");

  const user = await userRepostiory.getOne({ _id: payload.sub });

  if (!user) throw new NotFoundException(SYS_MESSAGE.user.notFound);

  if (new Date(user.credentialsUpdatedAt).getTime() > payload.iat * 1000)
    throw new BadRequestException("token invalid");

  const exisToken = await redisClient.get(`bl_${payload.jti}`)
  if (exisToken) throw new BadRequestException("revoked token");

  req.user = user;
  req.payload = payload;
  next();
};

 