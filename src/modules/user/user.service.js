import { log } from "node:console";
import { NotFoundException, SYS_MESSAGE } from "../../common/index.js";
import { userRepostiory } from "../../DB/index.js";
import fs from "node:fs";
export const checkUser = async (filter) => {
  return await userRepostiory.getOne(filter);
};

export const createUser = async (userData) => {
  return await userRepostiory.create(userData);
};

export const getProfile = async (filter) => {
  return await userRepostiory.getOne(filter);
};

export const uploadIntoDB = async (user, file) => {
  const userExist = await userRepostiory.update(
    { _id: user.id },
    { profilePic: file.path },
  );
    
  if (!userExist) throw new NotFoundException(SYS_MESSAGE.user.notFound);
  if (fs.existsSync(user.profilePic)) {
    fs.unlinkSync(user.profilePic);
  }
  return userExist;
};
