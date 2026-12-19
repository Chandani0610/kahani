
// controllers/storyController.js

const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
const env = require("../../config/env");
const Story = require("../models/storyModel");
const ClassModel = require("../../mobile/models/ClassModel");
const { checkClassAccess } = require("../../middleware/authMiddleware");
const { logActivity } = require("../../utils/activityLogger");
const { emitContentUpdate } = require("../../utils/contentEvents");

// ============================================================
// IMAGE HELPERS
// ============================================================

/**
 * Detect actual image MIME type from binary header.
 *
 * Supported:
 * - AVIF
 * - JPEG / JPG
 * - PNG
 * - GIF
 * - WEBP
 */
const getImageMimeType = (buffer) => {

    if (
        !Buffer.isBuffer(buffer) ||
        buffer.length < 4
    ) {
        return null;
    }


    // ========================================================
    // AVIF
    // ....ftypavif / ftypavis / ftypmif1
    // ========================================================

    if (buffer.length >= 12) {
        const ftyp = buffer.toString("ascii", 4, 8);
        const brand = buffer.toString("ascii", 8, 12);
        if (ftyp === "ftyp" && (brand === "avif" || brand === "avis" || brand === "mif1")) {
            return "image/avif";
        }
    }


    // ========================================================
    // JPEG
    // FF D8 FF
    // ========================================================

    if (
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return "image/jpeg";
    }


    // ========================================================
    // PNG
    // 89 50 4E 47
    // ========================================================

    if (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
    ) {
        return "image/png";
    }


    // ========================================================
    // GIF
    // ========================================================

    if (buffer.length >= 6) {

        const gifHeader =
            buffer.toString(
                "ascii",
                0,
                6
            );

        if (
            gifHeader === "GIF87a" ||
            gifHeader === "GIF89a"
        ) {
            return "image/gif";
        }
    }


    // ========================================================
    // WEBP
    // RIFF....WEBP
    // ========================================================

    if (buffer.length >= 12) {

        const riffHeader =
            buffer.toString(
                "ascii",
                0,
                4
            );

        const webpHeader =
            buffer.toString(
                "ascii",
                8,
                12
            );

        if (
            riffHeader === "RIFF" &&
            webpHeader === "WEBP"
        ) {
            return "image/webp";
        }
    }


    return null;
};


// ============================================================
// BLOB → BASE64 DATA URL
// ============================================================
//
// Used only when a complete story response needs
// the image inside JSON.
//
// IMPORTANT:
// Home recent stories DO NOT use this anymore.
//
// ============================================================

const blobToDataUrl = (image) => {

    if (!image) {
        return null;
    }


    try {

        // ====================================================
        // MYSQL BLOB → BUFFER
        // ====================================================

        if (Buffer.isBuffer(image)) {

            const mimeType =
                getImageMimeType(image);

            if (!mimeType) {

                console.warn(
                    "⚠️ Unknown image BLOB format"
                );

                return null;
            }


            return (
                `data:${mimeType};base64,` +
                image.toString("base64")
            );
        }


        // ====================================================
        // UINT8ARRAY
        // ====================================================

        if (image instanceof Uint8Array) {

            const buffer =
                Buffer.from(image);

            const mimeType =
                getImageMimeType(buffer);

            if (!mimeType) {

                console.warn(
                    "⚠️ Unknown Uint8Array image format"
                );

                return null;
            }


            return (
                `data:${mimeType};base64,` +
                buffer.toString("base64")
            );
        }


        // ====================================================
        // JSON BUFFER
        // ====================================================

        if (
            image &&
            image.type === "Buffer" &&
            Array.isArray(image.data)
        ) {

            const buffer =
                Buffer.from(image.data);

            const mimeType =
                getImageMimeType(buffer);

            if (!mimeType) {

                console.warn(
                    "⚠️ Unknown JSON Buffer image format"
                );

                return null;
            }


            return (
                `data:${mimeType};base64,` +
                buffer.toString("base64")
            );
        }


        return null;

    } catch (error) {

        console.error(
            "❌ BLOB → Base64 conversion error:",
            error
        );

        return null;
    }
};


// ============================================================
// ADD IMAGE TO SINGLE STORY
// ============================================================

const addImageToStory = (story) => {

    if (!story) {
        return story;
    }

    const storyId = story.id || story._id;
    let imageUrl = null;
    let hasImage = Boolean(
        story.has_image === 1 ||
        story.has_image === true ||
        story.has_image === "1"
    );

    if (typeof story.image_url === "string" && story.image_url.trim()) {
        hasImage = true;
        imageUrl = story.image_url.trim();
    } else if (typeof story.image === "string" && story.image.trim()) {
        hasImage = true;
        imageUrl = story.image.trim();
    } else if (hasImage || story.image) {
        hasImage = true;
        if (storyId) {
            imageUrl = `/api/stories/${storyId}/image`;
        }
    }

    const cleanStory = { ...story };
    // Never serialize raw binary BLOB Buffer in JSON
    delete cleanStory.image;

    const CATEGORY_MAP = {
        1: "Animals",
        2: "Adventure",
        3: "Moral Story",
        4: "Science",
        5: "Educational",
        6: "Bedtime",
        7: "Fairy Tales",
        8: "Panchatantra",
        15: "Moral Story",
        16: "Fantasy",
        17: "Friendship",
        18: "Bedtime Story",
        19: "Animal Tales",
    };

    const category =
        story.category ||
        CATEGORY_MAP[story.category_id] ||
        CATEGORY_MAP[String(story.category_id)] ||
        "Storytelling";

    return {
        ...cleanStory,
        category,
        image: imageUrl,
        image_url: imageUrl,
        has_image: hasImage,
        image_metadata: {
            exists: hasImage,
            mime_type: story.image_mime_type || null,
            format: story.image_format || null,
            size: story.image_size || 0,
        },
        banner_image: story.banner_image || null,
        banner_image_url: story.banner_image || null,
    };
};


// ============================================================
// ADD IMAGE TO STORIES ARRAY
// ============================================================

const addImageToStories = (stories) => {

    if (!Array.isArray(stories)) {
        return stories;
    }


    return stories.map(
        (story) =>
            addImageToStory(story)
    );
};


// ============================================================
// GET ALL STORIES
// ============================================================
//
// Existing behavior maintained.
//
// NOTE:
// This endpoint still returns Base64 images.
//
// Later we can optimize All Stories separately.
// ============================================================

const normalizeClassToken = (val) =>
    String(val || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

const ALL_CLASSES_TOKENS = new Set([
    "all",
    "all classes",
    "all class",
    "all ages",
    "all age",
    "shared",
]);

const matchesStoryClass = (story, requestedClass, requestedClassId = null) => {
    if (!requestedClass && !requestedClassId) return true;

    const target = normalizeClassToken(requestedClass);

    // 1. Check explicit class_id if both exist
    if (requestedClassId && story.class_id !== null && story.class_id !== undefined) {
        if (Number(story.class_id) === Number(requestedClassId)) {
            return true;
        }
    }

    // 2. Check age_group / class assignment tokens (supports single or comma-separated multi-class)
    const rawAssignment = String(story.age_group || "").trim();
    if (rawAssignment) {
        const tokens = rawAssignment
            .split(/[,|/]/)
            .map(normalizeClassToken)
            .filter(Boolean);

        if (tokens.some((t) => ALL_CLASSES_TOKENS.has(t))) {
            return true;
        }
        if (target && tokens.some((t) => t === target)) {
            return true;
        }
    }

    return false;
};

const inferClassIdFromAgeGroup = (ageGroupVal) => {
    const token = normalizeClassToken(ageGroupVal);
    if (token === "nursery") return 1;
    if (token === "lkg") return 2;
    if (token === "ukg") return 3;
    if (token === "class1" || token === "class 1") return 4;
    if (token === "class2" || token === "class 2") return 5;
    if (token === "class3" || token === "class 3") return 6;
    if (token === "class4" || token === "class 4") return 7;
    if (token === "class5" || token === "class 5") return 8;
    return null;
};

exports.getStories = async (req, res, next) => {
    try {
        const classIdParam = req.query.class_id ? Number(req.query.class_id) : null;
        const classNameParam = req.query.class || req.query.class_key || null;
        const languageParam = req.query.language ? String(req.query.language).trim().toLowerCase() : null;
        const pageParam = req.query.page ? Math.max(1, parseInt(req.query.page, 10)) : null;
        const limitParam = req.query.limit ? Math.max(1, Math.min(200, parseInt(req.query.limit, 10))) : null;

        // Section 48: If requesting a specific class_id, verify authorization
        if (classIdParam) {
            const hasAccess = await checkClassAccess(req.user?.id, classIdParam, req.userRole);
            if (!hasAccess) {
                return res.status(403).json({
                    success: false,
                    code: "FORBIDDEN",
                    message: `Access denied. You do not have an active subscription for Class ID ${classIdParam}.`
                });
            }
        }

        let resolvedClassId = classIdParam;
        if (!resolvedClassId && classNameParam) {
            try {
                const cls = await ClassModel.getClassByKey(normalizeClassToken(classNameParam));
                if (cls && cls.id) {
                    resolvedClassId = Number(cls.id);
                }
            } catch (_) {}
        }

        Story.getAll(async (err, results) => {
            if (err) {
                return next(err);
            }

            let filteredResults = results || [];

            // Hide unpublished/inactive stories from non-admin clients (Website & Mobile App)
            const isAdminViewer = req.userRole === "admin" || req.userRole === "superadmin";
            if (!isAdminViewer) {
                filteredResults = filteredResults.filter((s) => {
                    const st = String(s.status || "published").toLowerCase();
                    const isHiddenStatus = st === "inactive" || st === "hidden" || st === "draft" || st === "archived";
                    const isInactiveFlag = s.is_active === 0 || s.is_active === false;
                    return !isHiddenStatus && !isInactiveFlag;
                });
            }

            // Class-wise filtering (Nursery / LKG / UKG / explicit shared "All Classes")
            if (classNameParam || classIdParam) {
                filteredResults = filteredResults.filter((s) =>
                    matchesStoryClass(s, classNameParam, resolvedClassId)
                );
            }

            // Language filtering (if requested)
            if (languageParam && languageParam !== "all") {
                filteredResults = filteredResults.filter(
                    (s) => String(s.language || "english").trim().toLowerCase() === languageParam
                );
            }

            // Deduplicate by story ID
            const seenIds = new Set();
            filteredResults = filteredResults.filter((s) => {
                if (s.id === undefined || s.id === null) return true;
                if (seenIds.has(s.id)) return false;
                seenIds.add(s.id);
                return true;
            });

            // Optional pagination
            if (pageParam && limitParam) {
                const start = (pageParam - 1) * limitParam;
                filteredResults = filteredResults.slice(start, start + limitParam);
            }

            const stories = addImageToStories(filteredResults);
            return res.json(stories);
        });
    } catch (error) {
        next(error);
    }
};


// ============================================================
// GET RECENT STORIES - FAST HOME VERSION
// ============================================================
//
// GET /api/stories/recent?limit=4
//
// IMPORTANT:
//
// The optimized Story.getRecent() does NOT select
// the image column.
//
// Therefore:
// NO BLOB
// NO Base64
// NO large image data
//
// is sent in this response.
//
// ============================================================

exports.getRecentStories = (
    req,
    res,
    next
) => {

    try {

        const requestedLimit =
            parseInt(
                req.query.limit,
                10
            );


        const limit =
            Math.max(
                1,
                Math.min(
                    requestedLimit || 4,
                    20
                )
            );


        console.log(
            "===================================="
        );

        console.log(
            "⚡ GET RECENT STORIES - FAST"
        );

        console.log(
            "===================================="
        );

        console.log(
            "Requested limit:",
            requestedLimit
        );

        console.log(
            "Safe limit:",
            limit
        );


        // ====================================================
        // FETCH STORY DETAILS ONLY
        // ====================================================

        Story.getRecent(
            limit,
            (err, results) => {

                if (err) {

                    console.error(
                        "❌ Error fetching recent stories:",
                        err
                    );

                    return next(err);
                }


                const stories =
                    Array.isArray(results)
                        ? results
                        : [];


                console.log(
                    "✅ Recent stories loaded:",
                    stories.length
                );

                console.log(
                    "🚀 Image BLOB skipped from Home response"
                );


                // =================================================
                // SEND SMALL JSON RESPONSE
                // =================================================

                return res.json(
                    stories
                );
            }
        );

    } catch (error) {

        console.error(
            "❌ Get Recent Stories Error:",
            error
        );

        return next(error);
    }
};


// ============================================================
// GET STORY IMAGE
// ============================================================
//
// GET /api/stories/:id/image
//
// This endpoint returns ONLY the image.
//
// Browser can request the image independently.
//
// Example:
// <img src="http://localhost:5000/api/stories/12/image" />
//
// ============================================================

exports.getStoryImage = (
    req,
    res,
    next
) => {

    const { id } =
        req.params;


    if (!id) {

        return res.status(400).json({

            success: false,

            error:
                "Story ID is required"
        });
    }


    Story.getImage(
        id,
        async (err, results) => {

            if (err) {

                console.error(
                    "❌ Error fetching story image:",
                    err
                );

                return next(err);
            }


            const fallbackAvifPath = path.join(
                __dirname,
                "../../../../frontend/public/images/Stories/Adventuretales.avif"
            );

            const requestedFormat = String(req.query.format || "").trim().toLowerCase();
            const sendBufferWithFormat = async (sourcePathOrBuffer) => {
                if (requestedFormat === "webp" || requestedFormat === "jpeg" || requestedFormat === "jpg" || requestedFormat === "png") {
                    try {
                        const targetFmt = requestedFormat === "jpg" ? "jpeg" : requestedFormat;
                        const converted = await sharp(sourcePathOrBuffer)
                            .toFormat(targetFmt, { quality: 85 })
                            .toBuffer();
                        res.setHeader("Content-Type", `image/${targetFmt}`);
                        res.setHeader("Content-Length", converted.length);
                        res.setHeader("Cache-Control", "public, max-age=604800, immutable");
                        return res.send(converted);
                    } catch (convErr) {
                        console.warn("⚠️ Image format conversion failed, serving original:", convErr.message);
                    }
                }

                if (Buffer.isBuffer(sourcePathOrBuffer)) {
                    res.setHeader("Content-Type", "image/avif");
                    res.setHeader("Content-Length", sourcePathOrBuffer.length);
                    res.setHeader("Cache-Control", "public, max-age=604800, immutable");
                    return res.send(sourcePathOrBuffer);
                }

                res.setHeader("Content-Type", "image/avif");
                res.setHeader("Cache-Control", "public, max-age=604800, immutable");
                return fs.createReadStream(sourcePathOrBuffer).pipe(res);
            };

            if (
                !results ||
                results.length === 0 ||
                (!results[0].image && !results[0].image_url)
            ) {
                if (fs.existsSync(fallbackAvifPath)) {
                    const fallbackBuffer = fs.readFileSync(fallbackAvifPath);
                    return await sendBufferWithFormat(fallbackBuffer);
                }

                return res.status(404).json({
                    success: false,
                    error: "Story image not found"
                });
            }

            // Check if permanent file on disk exists via image or image_url
            const imagePath = results[0].image || results[0].image_url;
            if (imagePath && typeof imagePath === "string") {
                const relativePath = imagePath.replace(/^\/?uploads\/?/, "");
                const diskPath = path.join(env.STORAGE.path, relativePath);
                if (fs.existsSync(diskPath)) {
                    return await sendBufferWithFormat(diskPath);
                }
            }

            if (fs.existsSync(fallbackAvifPath)) {
                const fallbackBuffer = fs.readFileSync(fallbackAvifPath);
                return await sendBufferWithFormat(fallbackBuffer);
            }

            return res.status(404).json({
                success: false,
                error: "Story image not found"
            });


            // =================================================
            // CONVERT TO BUFFER
            // =================================================

            let imageBuffer = image;


            if (
                !Buffer.isBuffer(
                    imageBuffer
                )
            ) {

                if (
                    imageBuffer instanceof
                    Uint8Array
                ) {

                    imageBuffer =
                        Buffer.from(
                            imageBuffer
                        );

                } else if (
                    imageBuffer &&
                    imageBuffer.type === "Buffer" &&
                    Array.isArray(
                        imageBuffer.data
                    )
                ) {

                    imageBuffer =
                        Buffer.from(
                            imageBuffer.data
                        );

                } else {

                    return res.status(500).json({

                        success: false,

                        error:
                            "Invalid image data"
                    });
                }
            }


            // =================================================
            // DETECT & ENSURE AVIF
            // =================================================

            let mimeType =
                getImageMimeType(
                    imageBuffer
                );

            if (mimeType !== "image/avif") {
                try {
                    imageBuffer = await sharp(imageBuffer)
                        .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
                        .avif({ quality: 80 })
                        .toBuffer();
                    mimeType = "image/avif";
                } catch (convErr) {
                    console.warn("AVIF conversion warning, serving original:", convErr.message);
                }
            }


            if (!mimeType) {

                return res.status(415).json({

                    success: false,

                    error:
                        "Unsupported image format"
                });
            }


            // =================================================
            // CACHE IMAGE
            // =================================================

            res.setHeader(
                "Content-Type",
                mimeType
            );

            res.setHeader(
                "Content-Length",
                imageBuffer.length
            );

            res.setHeader(
                "Cache-Control",
                "public, max-age=604800, immutable"
            );


            // =================================================
            // SEND RAW IMAGE
            // =================================================

            return res.send(
                imageBuffer
            );
        }
    );
};


// ============================================================
// GET SINGLE STORY
// ============================================================
//
// Existing behavior maintained.
//
// This endpoint can still return the complete story
// including Base64 image because StoryModal may need it.
//
// ============================================================

exports.getStoryById = (
    req,
    res,
    next
) => {

    const { id } =
        req.params;


    Story.getById(
        id,
        async (err, results) => {

            if (err) {
                return next(err);
            }


            if (
                !results ||
                results.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    error:
                        "Story not found"
                });
            }

            const rawStory = results[0];

            // Section 23: Verify class authorization
            if (rawStory.class_id) {
                const hasAccess = await checkClassAccess(req.user?.id, rawStory.class_id, req.userRole);
                if (!hasAccess) {
                    return res.status(403).json({
                        success: false,
                        code: "FORBIDDEN",
                        message: "Access denied. You do not have an active subscription for this class story."
                    });
                }
            }

            // Audit Log: STORY_VIEW
            if (req.user?.id) {
                logActivity({
                    userId: req.user.id,
                    action: 'STORY_VIEW',
                    details: { storyId: rawStory.id, title: rawStory.title, classId: rawStory.class_id },
                    req
                });
            }

            const story =
                addImageToStory(
                    rawStory
                );


            return res.json(
                story
            );
        }
    );
};


// ============================================================
// GET STORIES BY CATEGORY
// ============================================================

exports.getStoriesByCategory = (
    req,
    res,
    next
) => {

    const { categoryId } =
        req.params;


    Story.getByCategory(
        categoryId,
        (err, results) => {

            if (err) {
                return next(err);
            }


            const stories =
                addImageToStories(
                    results || []
                );


            return res.json(
                stories
            );
        }
    );
};


// ============================================================
// GET STORIES BY AGE GROUP
// ============================================================

exports.getStoriesByAgeGroup = (
    req,
    res,
    next
) => {

    const { ageGroup } =
        req.params;


    Story.getByAgeGroup(
        ageGroup,
        (err, results) => {

            if (err) {
                return next(err);
            }


            const stories =
                addImageToStories(
                    results || []
                );


            return res.json(
                stories
            );
        }
    );
};


// ============================================================
// SEARCH STORIES
// ============================================================

exports.searchStories = (
    req,
    res,
    next
) => {

    const { q } =
        req.query;


    if (
        !q ||
        !q.trim()
    ) {

        return res.status(400).json({

            success: false,

            error:
                "Search term is required"
        });
    }


    Story.search(
        q.trim(),
        (err, results) => {

            if (err) {
                return next(err);
            }


            const stories =
                addImageToStories(
                    results || []
                );


            return res.json(
                stories
            );
        }
    );
};


// ============================================================
// CREATE STORY
// ============================================================
//
// POST /api/stories
//
// Content-Type:
// multipart/form-data
//
// Image:
// formData.append("image", file)
//
// Flow:
//
// File
//   ↓
// Multer memoryStorage
//   ↓
// req.file.buffer
//   ↓
// MySQL LONGBLOB
//
// ============================================================

exports.createStory = (
    req,
    res,
    next
) => {

    try {

        console.log(
            "===================================="
        );

        console.log(
            "CREATE STORY"
        );

        console.log(
            "===================================="
        );

        console.log(
            "Request body:",
            req.body
        );

        console.log(
            "Content-Type:",
            req.headers["content-type"]
        );


        console.log(
            "Uploaded file:",
            req.file
                ? {
                    fieldname:
                        req.file.fieldname,

                    originalname:
                        req.file.originalname,

                    mimetype:
                        req.file.mimetype,

                    size:
                        req.file.size,

                    hasBuffer:
                        !!req.file.buffer
                }
                : null
        );


        // ====================================================
        // REQUEST DATA
        // ====================================================

        const {
            category_id,
            author_id,
            title,
            slug,
            age_group,
            read_time,
            language,
            description,
            story,
            status,
            banner_image
        } = req.body;


        // ====================================================
        // VALIDATE TITLE
        // ====================================================

        if (
            !title ||
            typeof title !== "string" ||
            !title.trim()
        ) {

            return res.status(400).json({

                success: false,

                error:
                    "Title is required"
            });
        }


        // ====================================================
        // VALIDATE STORY
        // ====================================================

        if (
            !story ||
            typeof story !== "string" ||
            !story.trim()
        ) {

            return res.status(400).json({

                success: false,

                error:
                    "Story is required"
            });
        }


        // ====================================================
        // IMAGE
        // ====================================================

        let image = null;
        let imageUrl = null;


        if (req.file) {

            if (!req.file.buffer) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Uploaded image data is not available"
                });
            }


            const detectedMime =
                getImageMimeType(
                    req.file.buffer
                );


            if (!detectedMime) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Invalid or unsupported image binary"
                });
            }


            imageUrl =
                req.file.storedUrl || null;

            if (!imageUrl) {
                const uploadStoriesDir = path.join(env.STORAGE.path, "stories");
                if (!fs.existsSync(uploadStoriesDir)) {
                    fs.mkdirSync(uploadStoriesDir, { recursive: true });
                }
                const filename = `story-${Date.now()}-${Math.round(Math.random() * 1e9)}.avif`;
                fs.writeFileSync(path.join(uploadStoriesDir, filename), req.file.buffer);
                imageUrl = `/uploads/stories/${filename}`;
            }

            image = imageUrl;


            console.log(
                "===================================="
            );

            console.log(
                "✅ STORY IMAGE READY FOR MYSQL & PERMANENT STORAGE"
            );

            console.log(
                "===================================="
            );


            console.log({

                filename:
                    req.file.originalname,

                uploadedMime:
                    req.file.mimetype,

                detectedMime:
                    detectedMime,

                size:
                    image.length,

                storage:
                    "Permanent Disk File + DB image_url",

                imageUrl:
                    imageUrl
            });
        }


        // ====================================================
        // BANNER IMAGE
        // ====================================================

        let bannerImage = null;


        if (
            typeof banner_image === "string" &&
            banner_image.trim()
        ) {

            const cleanBannerImage =
                banner_image.trim();


            if (
                cleanBannerImage.startsWith(
                    "http://"
                ) ||
                cleanBannerImage.startsWith(
                    "https://"
                ) ||
                cleanBannerImage.startsWith(
                    "/uploads/"
                )
            ) {

                bannerImage =
                    cleanBannerImage;
            }
        }


        // ====================================================
        // STORY DATA
        // ====================================================

        const storyData = {

            category_id:
                category_id || null,

            author_id:
                author_id || null,

            title:
                title.trim(),

            slug:
                slug || null,

            image:
                image,

            image_url:
                imageUrl,

            banner_image:
                bannerImage,

            age_group:
                age_group || null,

            read_time:
                read_time || null,

            language:
                language || null,

            description:
                description || null,

            story:
                story.trim(),

            content:
                req.body.content ? req.body.content.trim() : story.trim(),

            moral:
                req.body.moral ? req.body.moral.trim() : null,

            emoji:
                req.body.emoji ? req.body.emoji.trim() : "📖",

            color:
                req.body.color ? req.body.color.trim() : "#FF6B35",

            class_id:
                req.body.class_id ? Number(req.body.class_id) : inferClassIdFromAgeGroup(age_group),

            status:
                status || "published"
        };


        console.log(
            "Story data prepared:"
        );


        console.log({

            ...storyData,

            image:
                Buffer.isBuffer(
                    storyData.image
                )
                    ? `[LONGBLOB ${storyData.image.length} bytes]`
                    : null
        });


        // ====================================================
        // SAVE TO MYSQL
        // ====================================================

        Story.create(
            storyData,
            (err, result) => {

                if (err) {

                    console.error(
                        "❌ Database Create Story Error:",
                        err
                    );

                    return next(err);
                }


                console.log(
                    "✅ Story inserted into MySQL"
                );
                emitContentUpdate("stories", { action: "created", id: result.insertId });

                console.log(
                    "Story ID:",
                    result.insertId
                );


                // =================================================
                // FETCH CREATED STORY
                // =================================================

                Story.getById(
                    result.insertId,
                    (fetchErr, results) => {

                        if (fetchErr) {

                            console.error(
                                "⚠️ Story created but fetch failed:",
                                fetchErr
                            );


                            return res.status(201).json({

                                success: true,

                                message:
                                    "Story created successfully",

                                id:
                                    result.insertId,

                                image:
                                    `/api/stories/${result.insertId}/image`,

                                image_url:
                                    `/api/stories/${result.insertId}/image`
                            });
                        }


                        if (
                            !results ||
                            results.length === 0
                        ) {

                            return res.status(201).json({

                                success: true,

                                message:
                                    "Story created successfully",

                                id:
                                    result.insertId,

                                image:
                                    `/api/stories/${result.insertId}/image`,

                                image_url:
                                    `/api/stories/${result.insertId}/image`
                            });
                        }


                        const createdStory =
                            addImageToStory(
                                results[0]
                            );


                        return res.status(201).json({

                            success: true,

                            message:
                                "Story created successfully",

                            story:
                                createdStory
                        });
                    }
                );
            }
        );

    } catch (error) {

        console.error(
            "❌ Create Story Error:",
            error
        );

        return next(error);
    }
};


// ============================================================
// UPDATE STORY
// ============================================================

exports.updateStory = (
    req,
    res,
    next
) => {

    const { id } =
        req.params;


    console.log(
        "===================================="
    );

    console.log(
        "UPDATE STORY"
    );

    console.log(
        "===================================="
    );

    console.log(
        "Story ID:",
        id
    );


    console.log(
        "Request body:",
        req.body
    );


    console.log(
        "Uploaded file:",
        req.file
            ? {
                originalname:
                    req.file.originalname,

                mimetype:
                    req.file.mimetype,

                size:
                    req.file.size,

                hasBuffer:
                    !!req.file.buffer
            }
            : null
    );


    // ========================================================
    // CHECK STORY EXISTS
    // ========================================================

    Story.getById(
        id,
        (err, results) => {

            if (err) {
                return next(err);
            }


            if (
                !results ||
                results.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    error:
                        "Story not found"
                });
            }


            console.log(
                "✅ Existing story found:",
                id
            );


            // ====================================================
            // VALIDATE TITLE
            // ====================================================

            if (
                req.body.title !== undefined &&
                (
                    typeof req.body.title !== "string" ||
                    !req.body.title.trim()
                )
            ) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Title cannot be empty"
                });
            }


            // ====================================================
            // VALIDATE STORY
            // ====================================================

            if (
                req.body.story !== undefined &&
                (
                    typeof req.body.story !== "string" ||
                    !req.body.story.trim()
                )
            ) {

                return res.status(400).json({

                    success: false,

                    error:
                        "Story cannot be empty"
                });
            }


            // ====================================================
            // COPY REQUEST DATA
            // ====================================================

            const updateData = {
                ...req.body
            };


            delete updateData.image;

            delete updateData.image_url;

            delete updateData.imageFile;

            delete updateData.id;


            // ====================================================
            // REMOVE IMAGE CONTROL
            // ====================================================

            const removeImage =
                String(
                    req.body.remove_image
                ).toLowerCase() === "true";


            // ====================================================
            // CASE 1: NEW IMAGE
            // ====================================================

            if (req.file) {

                if (!req.file.buffer) {

                    return res.status(400).json({

                        success: false,

                        error:
                            "Uploaded image data is not available"
                    });
                }


                const detectedMime =
                    getImageMimeType(
                        req.file.buffer
                    );


                if (!detectedMime) {

                    return res.status(400).json({

                        success: false,

                        error:
                            "Invalid or unsupported image binary"
                    });
                }


                let imageUrl =
                    req.file.storedUrl || null;

                if (!imageUrl) {
                    const uploadStoriesDir = path.join(env.STORAGE.path, "stories");
                    if (!fs.existsSync(uploadStoriesDir)) {
                        fs.mkdirSync(uploadStoriesDir, { recursive: true });
                    }
                    const filename = `story-${Date.now()}-${Math.round(Math.random() * 1e9)}.avif`;
                    fs.writeFileSync(path.join(uploadStoriesDir, filename), req.file.buffer);
                    imageUrl = `/uploads/stories/${filename}`;
                }

                updateData.image =
                    imageUrl;

                updateData.image_url =
                    imageUrl;


                console.log(
                    "===================================="
                );

                console.log(
                    "✅ NEW IMAGE WILL REPLACE OLD IMAGE"
                );

                console.log(
                    "===================================="
                );


                console.log({

                    filename:
                        req.file.originalname,

                    mime:
                        detectedMime,

                    size:
                        req.file.buffer.length,

                    imageUrl:
                        imageUrl
                });
            }


            // ====================================================
            // CASE 2: REMOVE IMAGE
            // ====================================================

            else if (removeImage) {

                updateData.image =
                    null;

                updateData.image_url =
                    null;


                console.log(
                    "🗑️ IMAGE REMOVAL REQUESTED"
                );
            }


            // ====================================================
            // CASE 3: NO IMAGE CHANGE
            // ====================================================

            else {

                delete updateData.image;

                delete updateData.image_url;


                console.log(
                    "🟢 NO IMAGE CHANGE"
                );
            }


            delete updateData.remove_image;


            // ====================================================
            // BANNER IMAGE
            // ====================================================

            if (
                req.body.banner_image !== undefined
            ) {

                updateData.banner_image =
                    req.body.banner_image || null;
            }


            // Synchronize story and content fields
            if (updateData.story) {
                updateData.content = updateData.story;
            } else if (updateData.content) {
                updateData.story = updateData.content;
            }

            if (req.body.moral !== undefined) {
                updateData.moral = req.body.moral ? String(req.body.moral).trim() : null;
            }
            if (req.body.emoji !== undefined) {
                updateData.emoji = req.body.emoji ? String(req.body.emoji).trim() : "📖";
            }
            if (req.body.color !== undefined) {
                updateData.color = req.body.color ? String(req.body.color).trim() : "#FF6B35";
            }
            if (req.body.class_id !== undefined) {
                updateData.class_id = req.body.class_id ? Number(req.body.class_id) : null;
            } else if (req.body.age_group !== undefined) {
                updateData.class_id = inferClassIdFromAgeGroup(req.body.age_group);
            }

            // ====================================================
            // UPDATE MYSQL
            // ====================================================

            Story.update(
                id,
                updateData,
                (err, result) => {

                    if (err) {

                        console.error(
                            "❌ Database Update Story Error:",
                            err
                        );

                        return next(err);
                    }


                    if (
                        !result ||
                        result.affectedRows === 0
                    ) {

                        return res.status(404).json({

                            success: false,

                            error:
                                "Story not found"
                        });
                    }


                    console.log(
                        "✅ Story updated successfully in MySQL"
                    );


                    // =================================================
                    // FETCH UPDATED STORY
                    // =================================================

                    Story.getById(
                        id,
                        (fetchErr, results) => {

                            if (fetchErr) {

                                console.error(
                                    "⚠️ Updated story saved but fetch failed:",
                                    fetchErr
                                );


                                return res.json({

                                    success: true,

                                    message:
                                        "Story updated successfully",

                                    id:
                                        id
                                });
                            }


                            if (
                                !results ||
                                results.length === 0
                            ) {

                                return res.json({

                                    success: true,

                                    message:
                                        "Story updated successfully",

                                    id:
                                        id
                                });
                            }


                            const updatedStory =
                                addImageToStory(
                                    results[0]
                                );

                            emitContentUpdate("stories", { action: "updated", id });

                            return res.json({

                                success: true,

                                message:
                                    "Story updated successfully",

                                story:
                                    updatedStory
                            });
                        }
                    );
                }
            );
        }
    );
};


// ============================================================
// DELETE STORY
// ============================================================

exports.deleteStory = (
    req,
    res,
    next
) => {

    const { id } =
        req.params;


    console.log(
        "===================================="
    );

    console.log(
        "DELETE STORY"
    );

    console.log(
        "Story ID:",
        id
    );

    console.log(
        "===================================="
    );


    // ========================================================
    // CHECK STORY EXISTS
    // ========================================================

    Story.getById(
        id,
        (err, results) => {

            if (err) {
                return next(err);
            }


            if (
                !results ||
                results.length === 0
            ) {

                return res.status(404).json({

                    success: false,

                    error:
                        "Story not found"
                });
            }


            // ====================================================
            // DELETE STORY
            // ====================================================

            Story.delete(
                id,
                (err, result) => {

                    if (err) {
                        return next(err);
                    }


                    if (
                        !result ||
                        result.affectedRows === 0
                    ) {

                        return res.status(404).json({

                            success: false,

                            error:
                                "Story not found"
                        });
                    }


                    console.log(
                        "✅ Story deleted from MySQL"
                    );
                    emitContentUpdate("stories", { action: "deleted", id });

                    const imgToDelete = results[0].image || results[0].image_url;
                    if (imgToDelete && typeof imgToDelete === "string") {
                        const relPath = imgToDelete.replace(/^\/?uploads\/?/, "");
                        const diskPath = path.join(env.STORAGE.path, relPath);
                        if (fs.existsSync(diskPath) && !diskPath.includes("default-") && !diskPath.includes("no-image")) {
                            fs.unlink(diskPath, () => {});
                            console.log("🧹 Deleted permanent story image from disk:", diskPath);
                        }
                    }

                    return res.json({

                        success: true,

                        message:
                            "Story deleted successfully"
                    });
                }
            );
        }
    );
};


// ============================================================
// CHARACTER HANDLERS
// ============================================================

exports.getStoryCharacters = (req, res) => {
    const { id } = req.params;
    Story.getCharacters(id, (err, chars) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.status(200).json({ success: true, count: chars.length, data: chars });
    });
};

exports.addStoryCharacter = (req, res) => {
    const { id } = req.params;
    const { character_name, character_emoji, sort_order } = req.body;
    if (!character_name) {
        return res.status(400).json({ success: false, error: 'character_name is required' });
    }
    Story.addCharacter(id, { character_name, character_emoji, sort_order }, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.status(201).json({
            success: true,
            message: 'Character added',
            data: { id: result.insertId, story_id: id, character_name, character_emoji, sort_order: Number(sort_order) || 0 }
        });
    });
};

exports.deleteStoryCharacter = (req, res) => {
    const { charId } = req.params;
    Story.deleteCharacter(charId, (err) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message });
        }
        res.status(200).json({ success: true, message: 'Character deleted' });
    });
};

// ============================================================
// EXPORT HELPERS
// ============================================================

module.exports.addImageToStory =
    addImageToStory;

module.exports.addImageToStories =
    addImageToStories;

module.exports.blobToDataUrl =
    blobToDataUrl;

module.exports.getImageMimeType =
    getImageMimeType;

