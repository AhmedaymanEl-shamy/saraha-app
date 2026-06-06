import { Router } from "express";
import {
  getAllMessages,
  getSpecificMessage,
  sendMessage,
} from "./message.service.js";
import { SYS_MESSAGE } from "../../common/index.js";
import { fileUpload } from "../../common/utils/multer.utils.js";
import { isAuthenticated } from "../../middlewares/authintcaion.middleware.js";

const router = Router();

router.post(
  "/:recieverId/annonymous",
  fileUpload().array("attachments", 2),
  async (req, res, next) => {
    const { content } = req.body;
    const { recieverId } = req.params;
    const files = req.files;
    const createdMessage = await sendMessage(content, files, recieverId);

    return res.status(201).json({
      message: SYS_MESSAGE.message.created,
      success: true,
      data: { createdMessage },
    });
  },
);
router.post(
  "/:recieverId/public",
  isAuthenticated,
  fileUpload().array("attachments", 2),
  async (req, res, next) => {
    const { content } = req.body;
    const { recieverId } = req.params;
    const files = req.files;
    const createdMessage = await sendMessage(
      content,
      files,
      recieverId,
      req.user._id,
    );

    return res.status(201).json({
      message: SYS_MESSAGE.message.created,
      success: true,
      data: { createdMessage },
    });
  },
);

router.get("/:id", isAuthenticated, async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user._id;

  const specificMessage = await getSpecificMessage(id, userId);

  return res
    .status(200)
    .json({ message: "done", success: true, specificMessage });
});


router.get("/", isAuthenticated, async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user._id;

  const allMessages = await getAllMessages(userId);

  return res
    .status(200)
    .json({ message: "done", success: true, data: { allMessages } });
});
export default router;
