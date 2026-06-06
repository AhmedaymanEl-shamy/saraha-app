import { Router } from "express";
import { decyption } from "../../common/utils/encryption.utils.js";
import { isAuthenticated } from "../../middlewares/authintcaion.middleware.js";
import { fileUpload } from "../../common/utils/multer.utils.js";
import { fileValidation } from "../../middlewares/file-validation.middleware.js";
import { uploadIntoDB } from "./user.service.js";

const router = Router();

router.get("/", isAuthenticated, async (req, res, next) => {
  const { user } = req;
  if (user.phoneNumber) user.phoneNumber = decyption(user.phoneNumber);
  return res.status(200).json({ message: "done", success: true, user });
});

router.patch(
  "/upload-profile-pic",
  isAuthenticated,
  fileUpload().single("pp"),
  fileValidation,
  async (req, res, next) => {
    console.log({userData:req.user},{fileData:req.file.path});
    
    const updatedUser = await uploadIntoDB(req.user, req.file);
    return res.json({
      message: "uploaded",
      success: true,
      data: { updatedUser },
    });
  },
);

export default router;
