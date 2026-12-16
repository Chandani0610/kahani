const db = require("../../config/db");

const queryAsync = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, results) => {
            if (err) return reject(err);
            resolve(results);
        });
    });
};

const extractYouTubeId = (url) => {
    if (!url || typeof url !== "string") return null;
    const match =
        url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/) ||
        url.match(/^([a-zA-Z0-9_-]{11})$/);
    return match ? match[1] : null;
};

const Video = {
    // --- Existing callback-based methods ---
    getAll: (callback) => {
        const query = `
            SELECT * FROM videos
            WHERE status = 'active'
              AND is_visible = 1
              AND is_embeddable = 1
              AND youtube_privacy_status = 'public'
              AND sync_status IN ('SYNCED', 'MANUAL')
            ORDER BY COALESCE(published_at, created_at) DESC, id DESC
        `;
        db.query(query, callback);
    },

    getById: (id, callback) => {
        const query = "SELECT * FROM videos WHERE id = ?";
        db.query(query, [id], callback);
    },

    getByCategory: (category, callback) => {
        const query = `
            SELECT * FROM videos
            WHERE category = ?
              AND status = 'active'
              AND is_visible = 1
              AND is_embeddable = 1
              AND youtube_privacy_status = 'public'
              AND sync_status IN ('SYNCED', 'MANUAL')
            ORDER BY COALESCE(published_at, created_at) DESC, id DESC
        `;
        db.query(query, [category], callback);
    },

    create: (videoData, callback) => {
        const {
            title,
            description,
            youtube_url,
            thumbnail,
            category,
            duration,
            class_id,
            video_type,
            is_visible,
        } = videoData;

        const yId = extractYouTubeId(youtube_url);
        const inferredType =
            video_type === "SHORT" || video_type === "LONG"
                ? video_type
                : String(youtube_url || "").includes("/shorts/")
                ? "SHORT"
                : "LONG";

        const query = `
            INSERT INTO videos (
                title, description, youtube_url, youtube_video_id, thumbnail,
                category, duration, class_id, video_source, video_type,
                video_type_override, sync_status, is_visible, is_embeddable,
                youtube_privacy_status, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'MANUAL', ?, ?, 'MANUAL', ?, 1, 'public', 'active')
        `;
        db.query(
            query,
            [
                title,
                description || "",
                youtube_url,
                yId || null,
                thumbnail || null,
                category || null,
                duration || "",
                class_id || null,
                inferredType,
                video_type === "SHORT" || video_type === "LONG" ? video_type : "AUTO",
                is_visible !== undefined ? (is_visible ? 1 : 0) : 1,
            ],
            callback
        );
    },

    update: (id, videoData, callback) => {
        const {
            title,
            description,
            youtube_url,
            thumbnail,
            category,
            duration,
            class_id,
            video_type,
            is_visible,
            status,
        } = videoData;

        const yId = extractYouTubeId(youtube_url);
        const inferredType =
            video_type === "SHORT" || video_type === "LONG"
                ? video_type
                : String(youtube_url || "").includes("/shorts/")
                ? "SHORT"
                : undefined;

        const query = `
            UPDATE videos
            SET title = ?,
                description = ?,
                youtube_url = ?,
                youtube_video_id = COALESCE(?, youtube_video_id),
                thumbnail = ?,
                category = ?,
                duration = ?,
                class_id = ?,
                video_type = COALESCE(?, video_type),
                is_visible = COALESCE(?, is_visible),
                status = COALESCE(?, status)
            WHERE id = ?
        `;
        db.query(
            query,
            [
                title,
                description,
                youtube_url,
                yId || null,
                thumbnail,
                category,
                duration,
                class_id !== undefined ? class_id : null,
                inferredType || null,
                is_visible !== undefined ? (is_visible ? 1 : 0) : null,
                status || null,
                id,
            ],
            callback
        );
    },

    delete: (id, callback) => {
        const query = "DELETE FROM videos WHERE id = ?";
        db.query(query, [id], callback);
    },

    // --- Admin & Extended Async Methods ---
    async findAll() {
        const sql = "SELECT * FROM videos ORDER BY COALESCE(published_at, created_at) DESC, id DESC";
        return await queryAsync(sql);
    },

    async getAdminAll({ video_type, video_source, sync_status, category, class_id, search } = {}) {
        const conditions = [];
        const params = [];

        if (video_type && (video_type === "SHORT" || video_type === "LONG")) {
            conditions.push("video_type = ?");
            params.push(video_type);
        }
        if (video_source && (video_source === "MANUAL" || video_source === "YOUTUBE")) {
            conditions.push("video_source = ?");
            params.push(video_source);
        }
        if (sync_status) {
            conditions.push("sync_status = ?");
            params.push(sync_status);
        }
        if (category && category !== "all") {
            conditions.push("category = ?");
            params.push(category);
        }
        if (class_id) {
            conditions.push("class_id = ?");
            params.push(Number(class_id));
        }
        if (search && String(search).trim()) {
            const term = `%${String(search).trim()}%`;
            conditions.push("(title LIKE ? OR description LIKE ? OR youtube_video_id LIKE ?)");
            params.push(term, term, term);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
        const sql = `SELECT * FROM videos ${whereClause} ORDER BY COALESCE(published_at, created_at) DESC, id DESC`;
        return await queryAsync(sql, params);
    },

    async updateAdminControls(id, { is_visible, category, class_id, video_type_override, status }) {
        const updates = [];
        const params = [];

        if (is_visible !== undefined) {
            updates.push("is_visible = ?");
            params.push(is_visible ? 1 : 0);
        }
        if (category !== undefined) {
            updates.push("category = ?");
            params.push(category || null);
        }
        if (class_id !== undefined) {
            updates.push("class_id = ?");
            params.push(class_id ? Number(class_id) : null);
        }
        if (video_type_override && ["AUTO", "SHORT", "LONG"].includes(video_type_override)) {
            updates.push("video_type_override = ?");
            params.push(video_type_override);
            if (video_type_override === "SHORT" || video_type_override === "LONG") {
                updates.push("video_type = ?");
                params.push(video_type_override);
            }
        }
        if (status && ["active", "inactive"].includes(status)) {
            updates.push("status = ?");
            params.push(status);
        }

        if (updates.length === 0) return null;
        params.push(id);
        await queryAsync(`UPDATE videos SET ${updates.join(", ")} WHERE id = ?`, params);
        const rows = await queryAsync("SELECT * FROM videos WHERE id = ?", [id]);
        return rows[0] || null;
    },
};

module.exports = Video;
