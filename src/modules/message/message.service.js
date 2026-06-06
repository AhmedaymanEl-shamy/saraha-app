import { BadRequestException, SYS_MESSAGE } from "../../common/index.js";
import { messageRepository } from "../../DB/models/message/message.repository.js";

export const sendMessage = async (
  content,
  files,
  receiverId,
  senderId = undefined,
) => {
  let paths = [];
  if (files) {
    console.log(files);
    paths = files.map((file) => {
      return file.path;
    });
  }
  return await messageRepository.create({
    content,
    receiver: receiverId,
    attachments: paths,
    sender: senderId,
  });
};

export const getSpecificMessage = async (messageId, userId) => {
  const message = await messageRepository.getOne(
    { _id: messageId, $or: [{ receiver: userId }, { sender: userId }] },
    {},
    {
      populate: [
        { path: "receiver", select: "userName email" },
        { path: "sender", select: "userName email" },
      ],
    },
  );

  if (!message) throw new BadRequestException(SYS_MESSAGE.message.notFound);

  return message;
};
export const getAllMessages = async (userId) => {
  const messages = await messageRepository.getAll(
    { $or: [{ receiver: userId }, { sender: userId }] },
    {},
    {
      limit:5,
      populate: [
        { path: "receiver", select: "userName email" },
        { path: "sender", select: "userName email" },
      ],
    },
  );

  if (messages.length == 0) throw new BadRequestException(SYS_MESSAGE.message.notFound);

  return messages;
};
