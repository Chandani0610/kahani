const express = require("express");
const router = express.Router();
const videoController = require("../controllers/videoController");
const { optionalAuth, authMiddleware, isAdmin } = require("../../middleware/authMiddleware");

// YouTube WebSub / PubSubHubbub webhook endpoints
router.get("/youtube/webhook", videoController.verifyYouTubeWebhook);
router.post(
  "/youtube/webhook",
  express.text({ type: ["application/atom+xml", "application/xml", "text/xml", "*/*"] }),
  videoController.receiveYouTubeWebhook
);

// Admin YouTube Auto-Sync & Management routes (protected)
router.get("/youtube/status", authMiddleware, isAdmin, videoController.getYouTubeStatus);
router.post("/youtube/connect", authMiddleware, isAdmin, videoController.connectYouTubeChannel);
router.post("/youtube/disconnect", authMiddleware, isAdmin, videoController.disconnectYouTubeChannel);
router.patch("/youtube/settings", authMiddleware, isAdmin, videoController.updateYouTubeSettings);
router.post("/youtube/sync", authMiddleware, isAdmin, videoController.syncYouTubeNow);

router.get("/admin/all", authMiddleware, isAdmin, videoController.getAdminVideos);
router.patch("/admin/:id/controls", authMiddleware, isAdmin, videoController.updateAdminControls);

// Public/student routes with optional/verified auth
router.get("/", optionalAuth, videoController.getVideos);
router.get("/category/:category", optionalAuth, videoController.getVideosByCategory);
router.get("/:id", optionalAuth, videoController.getVideoById);

// Admin modification routes (preserved manual upload/edit/delete)
router.post("/", authMiddleware, isAdmin, videoController.createVideo);
router.put("/:id", authMiddleware, isAdmin, videoController.updateVideo);
router.delete("/:id", authMiddleware, isAdmin, videoController.deleteVideo);

module.exports = router;
