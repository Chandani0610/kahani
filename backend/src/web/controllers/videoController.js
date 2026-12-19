const Video = require("../models/videoModel");
const ClassModel = require("../../mobile/models/ClassModel");
const youtubeSyncService = require("../services/youtubeSyncService");
const { checkClassAccess } = require("../../middleware/authMiddleware");
const { logActivity } = require("../../utils/activityLogger");
const { emitContentUpdate } = require("../../utils/contentEvents");

const extractYouTubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/) || url.match(/^([a-zA-Z0-9_-]{11})$/);
    return match ? match[1] : null;
};

// Get all videos with class-based authorization filtering
exports.getVideos = async (req, res, next) => {
    try {
        const classId = req.query.class_id ? Number(req.query.class_id) : null;
        const classKeyParam = req.query.class || req.query.class_key || null;
        const videoType = req.query.video_type ? String(req.query.video_type).toUpperCase() : null;
        const category = req.query.category ? String(req.query.category).trim() : null;
        const search = req.query.search ? String(req.query.search).trim().toLowerCase() : null;
        const page = req.query.page ? Math.max(1, parseInt(req.query.page, 10)) : null;
        const limit = req.query.limit ? Math.max(1, Math.min(100, parseInt(req.query.limit, 10))) : null;
        const paginated = req.query.paginated === "true";

        // Section 48: If requesting a specific class, verify authorization
        if (classId) {
            const hasAccess = await checkClassAccess(req.user?.id, classId, req.userRole);
            if (!hasAccess) {
                return res.status(403).json({
                    success: false,
                    code: "FORBIDDEN",
                    message: `Access denied. You do not have an active subscription for Class ID ${classId}.`
                });
            }
        }

        let resolvedClassId = classId;
        if (!resolvedClassId && classKeyParam) {
            try {
                const normalizedKey = String(classKeyParam).trim().toLowerCase().replace(/\s+/g, "");
                const cls = await ClassModel.getClassByKey(normalizedKey);
                if (cls && cls.id) {
                    resolvedClassId = Number(cls.id);
                }
            } catch (_) {}
        }

        Video.getAll(async (err, results) => {
            if (err) return next(err);
            let list = results || [];

            if (resolvedClassId) {
                list = list.filter(v => Number(v.class_id) === Number(resolvedClassId));
            }
            if (videoType === "SHORT" || videoType === "LONG") {
                list = list.filter(v => (v.video_type || "LONG") === videoType);
            }
            if (category && category.toLowerCase() !== "all") {
                list = list.filter(v => String(v.category || "").toLowerCase() === category.toLowerCase());
            }
            if (search) {
                list = list.filter(v =>
                    String(v.title || "").toLowerCase().includes(search) ||
                    String(v.description || "").toLowerCase().includes(search)
                );
            }

            const mapped = list.map(v => {
                const yId = v.youtube_video_id || extractYouTubeId(v.youtube_url);
                const thumb = (v.thumbnail && String(v.thumbnail).trim())
                    ? v.thumbnail
                    : (yId ? `https://img.youtube.com/vi/${yId}/hqdefault.jpg` : "");
                const vType = v.video_type || (String(v.youtube_url || "").includes("/shorts/") ? "SHORT" : "LONG");
                return {
                    ...v,
                    youtube_video_id: yId || v.youtube_video_id || null,
                    video_type: vType,
                    thumbnail: thumb,
                    thumbnail_url: thumb,
                };
            });

            if (paginated || (page && limit)) {
                const total = mapped.length;
                const p = page || 1;
                const l = limit || 12;
                const start = (p - 1) * l;
                const sliced = mapped.slice(start, start + l);
                if (paginated) {
                    return res.json({
                        success: true,
                        data: sliced,
                        pagination: {
                            total,
                            page: p,
                            limit: l,
                            totalPages: Math.max(1, Math.ceil(total / l)),
                        },
                    });
                }
                return res.json(sliced);
            }

            res.json(mapped);
        });
    } catch (error) {
        next(error);
    }
};

// Get single video with class authorization (Section 24 & 48)
exports.getVideoById = (req, res, next) => {
    const { id } = req.params;
    Video.getById(id, async (err, results) => {
        if (err) return next(err);
        if (!results || results.length === 0) {
            return res.status(404).json({ success: false, code: "NOT_FOUND", error: "Video not found" });
        }

        const video = results[0];

        // Section 24: If video belongs to a restricted class, verify subscription
        if (video.class_id) {
            const hasAccess = await checkClassAccess(req.user?.id, video.class_id, req.userRole);
            if (!hasAccess) {
                return res.status(403).json({
                    success: false,
                    code: "FORBIDDEN",
                    message: "Access denied. You do not have an active subscription for this class video."
                });
            }
        }

        // Audit Log: VIDEO_VIEW
        if (req.user?.id) {
            logActivity({
                userId: req.user.id,
                action: 'VIDEO_VIEW',
                details: { videoId: video.id, title: video.title, classId: video.class_id },
                req
            });
        }

        res.json(video);
    });
};

// Get videos by category
exports.getVideosByCategory = (req, res, next) => {
    const { category } = req.params;
    Video.getByCategory(category, (err, results) => {
        if (err) return next(err);
        res.json(results);
    });
};

// Create new video (Admin)
exports.createVideo = (req, res, next) => {
    const { title, youtube_url, class_id } = req.body;
    
    if (!title || !youtube_url) {
        return res.status(400).json({ 
            error: "Title and YouTube URL are required fields" 
        });
    }

    if (!youtube_url.includes('youtube.com') && !youtube_url.includes('youtu.be')) {
        return res.status(400).json({ 
            error: "Invalid YouTube URL. Please provide a valid YouTube link" 
        });
    }

    const videoData = { ...req.body };
    if (!videoData.thumbnail || !String(videoData.thumbnail).trim()) {
        const yId = extractYouTubeId(videoData.youtube_url);
        if (yId) {
            videoData.thumbnail = `https://img.youtube.com/vi/${yId}/hqdefault.jpg`;
        }
    }

    Video.create(videoData, (err, result) => {
        if (err) return next(err);

        // Audit Log: VIDEO_CREATE
        logActivity({
            userId: req.user?.id || null,
            action: 'VIDEO_CREATE',
            details: { videoId: result.insertId, title, class_id: class_id || null },
            req
        });

        emitContentUpdate("videos", { action: "created", id: result.insertId });

        res.status(201).json({
            message: "Video created successfully",
            id: result.insertId
        });
    });
};

// Update video (Admin)
exports.updateVideo = (req, res, next) => {
    const { id } = req.params;
    const { youtube_url, title, class_id } = req.body;

    if (youtube_url && !youtube_url.includes('youtube.com') && !youtube_url.includes('youtu.be')) {
        return res.status(400).json({ 
            error: "Invalid YouTube URL. Please provide a valid YouTube link" 
        });
    }

    Video.getById(id, (err, results) => {
        if (err) return next(err);
        if (results.length === 0) {
            return res.status(404).json({ error: "Video not found" });
        }

        const videoData = { ...req.body };
        if (!videoData.thumbnail || !String(videoData.thumbnail).trim()) {
            const yId = extractYouTubeId(videoData.youtube_url || results[0].youtube_url);
            if (yId) {
                videoData.thumbnail = `https://img.youtube.com/vi/${yId}/hqdefault.jpg`;
            }
        }

        Video.update(id, videoData, (err, result) => {
            if (err) return next(err);
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: "Video not found" });
            }

            // Audit Log: VIDEO_UPDATE
            logActivity({
                userId: req.user?.id || null,
                action: 'VIDEO_UPDATE',
                details: { videoId: id, title: title || results[0].title, class_id },
                req
            });

            emitContentUpdate("videos", { action: "updated", id });

            res.json({ message: "Video updated successfully" });
        });
    });
};

// Delete video (Admin)
exports.deleteVideo = (req, res, next) => {
    const { id } = req.params;

    Video.delete(id, (err, result) => {
        if (err) return next(err);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Video not found" });
        }

        // Audit Log: VIDEO_DELETE
        logActivity({
            userId: req.user?.id || null,
            action: 'VIDEO_DELETE',
            details: { videoId: id },
            req
        });

        emitContentUpdate("videos", { action: "deleted", id });

        res.json({ message: "Video deleted successfully" });
    });
};

// ========== ADMIN VIDEO & YOUTUBE AUTO-SYNC CONTROLLERS ==========

exports.getAdminVideos = async (req, res, next) => {
    try {
        const list = await Video.getAdminAll({
            video_type: req.query.video_type,
            video_source: req.query.video_source,
            sync_status: req.query.sync_status,
            category: req.query.category,
            class_id: req.query.class_id,
            search: req.query.search,
        });
        const mapped = list.map(v => {
            const yId = v.youtube_video_id || extractYouTubeId(v.youtube_url);
            const thumb = (v.thumbnail && String(v.thumbnail).trim())
                ? v.thumbnail
                : (yId ? `https://img.youtube.com/vi/${yId}/hqdefault.jpg` : "");
            return {
                ...v,
                youtube_video_id: yId || v.youtube_video_id || null,
                thumbnail: thumb,
                thumbnail_url: thumb,
            };
        });
        res.json({ success: true, data: mapped });
    } catch (error) {
        next(error);
    }
};

exports.updateAdminControls = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { is_visible, category, class_id, video_type_override, status } = req.body;
        const updated = await Video.updateAdminControls(id, {
            is_visible,
            category,
            class_id,
            video_type_override,
            status,
        });
        if (!updated) {
            return res.status(404).json({ success: false, error: "Video not found or no valid fields provided" });
        }
        logActivity({
            userId: req.user?.id || null,
            action: "VIDEO_ADMIN_CONTROLS_UPDATE",
            details: { videoId: id, is_visible, category, class_id, video_type_override },
            req,
        });
        emitContentUpdate("videos", { action: "controls_updated", id });
        res.json({ success: true, data: updated });
    } catch (error) {
        next(error);
    }
};

exports.getYouTubeStatus = async (req, res, next) => {
    try {
        const statusData = await youtubeSyncService.getStatus();
        res.json({ success: true, ...statusData });
    } catch (error) {
        next(error);
    }
};

exports.connectYouTubeChannel = async (req, res, next) => {
    try {
        const { channelInput, defaultCategory, defaultClassId, autoSyncEnabled, syncIntervalMinutes } = req.body;
        const result = await youtubeSyncService.connectChannel({
            channelInput,
            defaultCategory,
            defaultClassId,
            autoSyncEnabled,
            syncIntervalMinutes,
        });
        res.json({ success: true, message: "YouTube channel connected & synced.", ...result });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message || "Failed to connect YouTube channel." });
    }
};

exports.disconnectYouTubeChannel = async (req, res, next) => {
    try {
        const settings = await youtubeSyncService.disconnectChannel();
        res.json({ success: true, message: "YouTube channel disconnected.", settings });
    } catch (error) {
        next(error);
    }
};

exports.updateYouTubeSettings = async (req, res, next) => {
    try {
        const settings = await youtubeSyncService.updateSyncSettings(req.body);
        res.json({ success: true, settings });
    } catch (error) {
        next(error);
    }
};

exports.syncYouTubeNow = async (req, res, next) => {
    try {
        const result = await youtubeSyncService.syncChannelVideos("MANUAL");
        res.json({ success: true, message: "YouTube sync completed.", result });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message || "YouTube sync failed." });
    }
};

// YouTube PubSubHubbub / WebSub Verification (GET)
exports.verifyYouTubeWebhook = (req, res) => {
    const challenge = req.query["hub.challenge"];
    const mode = req.query["hub.mode"];
    if (challenge && (mode === "subscribe" || mode === "unsubscribe")) {
        return res.status(200).send(String(challenge));
    }
    return res.status(400).send("Invalid WebSub verification request");
};

// YouTube PubSubHubbub / WebSub Push Notification (POST)
exports.receiveYouTubeWebhook = async (req, res) => {
    try {
        const rawBody = typeof req.body === "string" ? req.body : JSON.stringify(req.body || "");
        const sig = req.headers["x-hub-signature"];
        if (!youtubeSyncService.verifyWebhookSignature(rawBody, sig)) {
            return res.status(403).send("Invalid signature");
        }
        await youtubeSyncService.handleWebhookNotification(rawBody);
        return res.status(204).end();
    } catch (error) {
        console.error("YouTube Webhook Error:", error.message);
        return res.status(204).end();
    }
};