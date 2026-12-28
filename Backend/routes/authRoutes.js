const express = require("express");

const { getUserProfile } = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.get("/profile", protect, getUserProfile);

router.post("/upload-image", (req, res) => {
    if (process.env.ENABLE_PROFILE_UPLOADS === 'false') {
        return res.status(403).json({ message: "Profile uploads are disabled" });
    }

    upload.single("image")(req, res, (error) => {
        if (error) {
            return res.status(400).json({ message: error.message || "Image upload failed" });
        }

        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
        return res.status(200).json({ imageurl: imageUrl, imageUrl });
    });
});

module.exports = router;
