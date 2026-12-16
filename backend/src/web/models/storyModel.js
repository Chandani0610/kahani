
const db = require("../../config/db");

// =========================================
// ASYNC QUERY HELPER
// =========================================

const queryAsync = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, results) => {
            if (err) {
                return reject(err);
            }

            resolve(results);
        });
    });
};


// =========================================
// STORY MODEL
// =========================================

// =========================================
// STORY LIGHTWEIGHT COLUMNS (image is VARCHAR URL path)
// =========================================

const STORY_LIGHTWEIGHT_COLUMNS = `
    s.id,
    s.category_id,
    sc.name AS category,
    s.author_id,
    s.title,
    s.slug,
    s.image,
    s.image AS image_url,
    s.banner_image,
    s.audio_url,
    s.age_group,
    s.read_time,
    s.language,
    s.description,
    s.story,
    s.views,
    s.likes,
    s.featured,
    s.status,
    s.created_at,
    s.updated_at,
    s.story_key,
    s.emoji,
    s.color,
    s.gradient_start,
    s.gradient_middle,
    s.gradient_end,
    s.content,
    s.moral,
    s.setting,
    s.sort_order,
    s.is_active,
    s.class_id,
    (s.image IS NOT NULL AND s.image != '') AS has_image
`;

const Story = {

    // =========================================
    // GET ALL STORIES
    // =========================================

    getAll: (callback) => {

        const query = `
            SELECT ${STORY_LIGHTWEIGHT_COLUMNS}
            FROM stories s
            LEFT JOIN categories sc ON s.category_id = sc.id
            ORDER BY s.sort_order ASC, s.id DESC
        `;

        db.query(query, (err, stories) => {
            if (err) return callback(err);
            if (!stories || stories.length === 0) return callback(null, []);

            db.query('SELECT * FROM story_characters ORDER BY sort_order ASC, id ASC', (charErr, chars) => {
                if (charErr) {
                    return callback(null, stories.map(s => ({ ...s, characters: [] })));
                }
                const charMap = {};
                for (const c of (chars || [])) {
                    if (!charMap[c.story_id]) charMap[c.story_id] = [];
                    charMap[c.story_id].push(c);
                }
                const enriched = stories.map(s => ({
                    ...s,
                    characters: charMap[s.id] || [],
                }));
                callback(null, enriched);
            });
        });
    },


    // =========================================
    // GET RECENT STORIES - FAST VERSION
    // =========================================
    //
    // IMPORTANT:
    //
    // Home page only needs story information initially.
    //
    // DO NOT fetch LONGBLOB image here.
    //
    // Image will be loaded separately using:
    //
    // GET /stories/:id/image
    //
    // This makes the initial Home API response
    // much smaller and faster.
    //
    // =========================================

    getRecent: (limit = 4, callback) => {

        const safeLimit = Math.max(
            1,
            Math.min(
                Number(limit) || 4,
                20
            )
        );

        const query = `
            SELECT
                s.id,
                s.category_id,
                sc.name AS category,
                s.author_id,
                s.title,
                s.slug,
                s.banner_image,
                s.age_group,
                s.read_time,
                s.language,
                s.description,
                s.story,
                s.status,
                (s.image IS NOT NULL) AS has_image
            FROM stories s
            LEFT JOIN categories sc ON s.category_id = sc.id
            ORDER BY s.id DESC
            LIMIT ?
        `;

        db.query(
            query,
            [safeLimit],
            callback
        );
    },


    // =========================================
    // GET ONLY STORY IMAGE
    // =========================================
    //
    // Used by:
    //
    // GET /stories/:id/image
    //
    // Only the image BLOB is fetched.
    //
    // =========================================

    getImage: (id, callback) => {

        const query = `
            SELECT image
            FROM stories
            WHERE id = ?
            LIMIT 1
        `;

        db.query(
            query,
            [id],
            callback
        );
    },


    // =========================================
    // GET STORY BY ID
    // =========================================
    //
    // Full story is still returned here because
    // StoryModal may need the complete content.
    //
    // =========================================

    getById: (id, callback) => {

        const query = `
            SELECT ${STORY_LIGHTWEIGHT_COLUMNS}
            FROM stories s
            LEFT JOIN categories sc ON s.category_id = sc.id
            WHERE s.id = ?
        `;

        db.query(query, [id], (err, rows) => {
            if (err) return callback(err);
            if (!rows || rows.length === 0) return callback(null, []);

            db.query('SELECT * FROM story_characters WHERE story_id = ? ORDER BY sort_order ASC, id ASC', [id], (charErr, chars) => {
                const story = {
                    ...rows[0],
                    characters: chars || [],
                };
                callback(null, [story]);
            });
        });
    },


    // =========================================
    // GET STORIES BY CATEGORY
    // =========================================

    getByCategory: (categoryId, callback) => {

        const query = `
            SELECT ${STORY_LIGHTWEIGHT_COLUMNS}
            FROM stories s
            LEFT JOIN categories sc ON s.category_id = sc.id
            WHERE s.category_id = ?
            ORDER BY s.id DESC
        `;

        db.query(
            query,
            [categoryId],
            callback
        );
    },


    // =========================================
    // GET STORIES BY AGE GROUP
    // =========================================

    getByAgeGroup: (ageGroup, callback) => {

        const query = `
            SELECT ${STORY_LIGHTWEIGHT_COLUMNS}
            FROM stories s
            LEFT JOIN categories sc ON s.category_id = sc.id
            WHERE s.age_group = ?
            ORDER BY s.id DESC
        `;

        db.query(
            query,
            [ageGroup],
            callback
        );
    },


    // =========================================
    // CREATE NEW STORY
    // =========================================

    create: (storyData, callback) => {

        const {
            category_id,
            author_id,
            title,
            slug,
            image,
            image_url,
            banner_image,
            age_group,
            read_time,
            language,
            description,
            story,
            status
        } = storyData;


        // -----------------------------------------
        // PREPARE IMAGE URL PATH
        // -----------------------------------------

        let imageValue = null;

        if (
            image !== undefined &&
            image !== null &&
            image !== ""
        ) {
            imageValue = typeof image === "string" ? image.trim() : String(image);
        } else if (image_url) {
            imageValue = String(image_url).trim();
        }


        // -----------------------------------------
        // NORMALIZE VALUES
        // -----------------------------------------

        const categoryValue =
            category_id === "" ||
            category_id === undefined ||
            category_id === null
                ? null
                : category_id;


        const authorValue =
            author_id === "" ||
            author_id === undefined ||
            author_id === null
                ? null
                : author_id;


        const slugValue =
            slug === "" ||
            slug === undefined ||
            slug === null
                ? null
                : slug;


        const bannerImageValue =
            banner_image === "" ||
            banner_image === undefined ||
            banner_image === null
                ? null
                : banner_image;


        const ageGroupValue =
            age_group === "" ||
            age_group === undefined ||
            age_group === null
                ? null
                : age_group;


        const readTimeValue =
            read_time === "" ||
            read_time === undefined ||
            read_time === null
                ? null
                : read_time;


        const languageValue =
            language === "" ||
            language === undefined ||
            language === null
                ? "English"
                : language;


        const descriptionValue =
            description === "" ||
            description === undefined ||
            description === null
                ? null
                : description;


        const allowedStatuses = ["published", "draft", "inactive", "hidden", "archived"];
        const normalizedStatus = String(status || "published").toLowerCase();
        const statusValue = allowedStatuses.includes(normalizedStatus)
            ? normalizedStatus
            : "published";

        const contentValue = storyData.content ? String(storyData.content).trim() : (story ? String(story).trim() : null);
        const moralValue = storyData.moral ? String(storyData.moral).trim() : null;
        const emojiValue = storyData.emoji || '📖';
        const colorValue = storyData.color || '#FF6B35';
        const classIdValue = storyData.class_id ? Number(storyData.class_id) : null;


        // -----------------------------------------
        // INSERT QUERY
        // -----------------------------------------

        const query = `
            INSERT INTO stories (
                category_id,
                author_id,
                title,
                slug,
                image,
                banner_image,
                age_group,
                read_time,
                language,
                description,
                story,
                content,
                moral,
                emoji,
                color,
                class_id,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;


        const values = [
            categoryValue,
            authorValue,
            title || null,
            slugValue,
            imageValue,
            bannerImageValue,
            ageGroupValue,
            readTimeValue,
            languageValue,
            descriptionValue,
            story || null,
            contentValue,
            moralValue,
            emojiValue,
            colorValue,
            classIdValue,
            statusValue
        ];


        console.log(
            "===================================="
        );

        console.log(
            "📖 CREATING STORY"
        );

        console.log(
            "===================================="
        );

        console.log({
            category_id: categoryValue,
            author_id: authorValue,
            title: title || null,
            slug: slugValue,

            image: imageValue,
            banner_image: bannerImageValue,
            age_group: ageGroupValue,
            read_time: readTimeValue,
            language: languageValue,
            status: statusValue
        });


        // -----------------------------------------
        // DATABASE INSERT
        // -----------------------------------------

        db.query(
            query,
            values,
            (err, result) => {

                if (err) {

                    console.error(
                        "❌ Story INSERT Error:",
                        err
                    );

                    return callback(err);
                }


                console.log(
                    "✅ Story inserted successfully"
                );

                console.log(
                    "Story ID:",
                    result.insertId
                );

                console.log(
                    "Image path:",
                    imageValue
                );


                callback(
                    null,
                    result
                );
            }
        );
    },


    // =========================================
    // UPDATE STORY
    // =========================================

    update: (id, storyData, callback) => {

        const allowedFields = [
            "category_id",
            "author_id",
            "title",
            "slug",
            "image",
            "image_url",
            "banner_image",
            "age_group",
            "read_time",
            "language",
            "description",
            "story",
            "status",
            "story_key",
            "emoji",
            "color",
            "gradient_start",
            "gradient_middle",
            "gradient_end",
            "content",
            "moral",
            "setting",
            "sort_order",
            "is_active",
            "class_id"
        ];


        const fields = [];

        const values = [];


        // -----------------------------------------
        // PROCESS FIELDS
        // -----------------------------------------

        allowedFields.forEach((field) => {

            if (
                !Object.prototype.hasOwnProperty.call(
                    storyData,
                    field
                )
            ) {
                return;
            }


            const value = storyData[field];


            // =====================================
            // IMAGE
            // =====================================

            if (field === "image") {
                if (value === null || value === "" || value === undefined) {
                    fields.push("image = ?");
                    values.push(null);
                    console.log(`🗑️ Removing image from story ${id}`);
                    return;
                }

                if (typeof value === "string") {
                    fields.push("image = ?");
                    values.push(value.trim());
                    console.log(`🖼️ Replacing image URL for story ${id}: ${value.trim()}`);
                    return;
                }

                fields.push("image = ?");
                values.push(String(value));
                return;
            }


            // =====================================
            // IMAGE URL (alias for image)
            // =====================================

            if (field === "image_url") {
                if (!Object.prototype.hasOwnProperty.call(storyData, "image")) {
                    fields.push("image = ?");
                    values.push(value === "" || value === undefined ? null : String(value).trim());
                }
                return;
            }


            // =====================================
            // CATEGORY ID
            // =====================================

            if (
                field === "category_id" &&
                (
                    value === "" ||
                    value === undefined ||
                    value === null
                )
            ) {

                fields.push(
                    "category_id = ?"
                );

                values.push(null);

                return;
            }


            // =====================================
            // AUTHOR ID
            // =====================================

            if (
                field === "author_id" &&
                (
                    value === "" ||
                    value === undefined ||
                    value === null
                )
            ) {

                fields.push(
                    "author_id = ?"
                );

                values.push(null);

                return;
            }


            // =====================================
            // SLUG
            // =====================================

            if (
                field === "slug" &&
                (
                    value === "" ||
                    value === undefined ||
                    value === null
                )
            ) {

                fields.push(
                    "slug = ?"
                );

                values.push(null);

                return;
            }


            // =====================================
            // BANNER IMAGE
            // =====================================

            if (
                field === "banner_image" &&
                (
                    value === "" ||
                    value === undefined ||
                    value === null
                )
            ) {

                fields.push(
                    "banner_image = ?"
                );

                values.push(null);

                return;
            }


            // =====================================
            // NORMAL FIELD
            // =====================================

            fields.push(
                `${field} = ?`
            );

            values.push(value);
        });


        // -----------------------------------------
        // NOTHING TO UPDATE
        // -----------------------------------------

        if (fields.length === 0) {

            console.log(
                `⚠️ No fields supplied for story ${id}`
            );

            return callback(
                null,
                {
                    affectedRows: 0,
                    warning:
                        "No fields provided for update"
                }
            );
        }


        // -----------------------------------------
        // UPDATE QUERY
        // -----------------------------------------

        const query = `
            UPDATE stories
            SET ${fields.join(", ")}
            WHERE id = ?
        `;


        values.push(id);


        // -----------------------------------------
        // SAFE LOGGING
        // -----------------------------------------

        console.log(
            "===================================="
        );

        console.log(
            "📝 STORY UPDATE"
        );

        console.log(
            "===================================="
        );

        console.log(query);


        console.log(
            values.map((value) => {

                if (
                    Buffer.isBuffer(value)
                ) {

                    return `[LONGBLOB ${value.length} bytes]`;
                }

                return value;
            })
        );


        // -----------------------------------------
        // DATABASE UPDATE
        // -----------------------------------------

        db.query(
            query,
            values,
            (err, result) => {

                if (err) {

                    console.error(
                        "❌ Story UPDATE Error:",
                        err
                    );

                    return callback(err);
                }


                console.log(
                    "✅ Story updated successfully"
                );


                callback(
                    null,
                    result
                );
            }
        );
    },


    // =========================================
    // DELETE STORY
    // =========================================

    delete: (id, callback) => {

        const query = `
            DELETE FROM stories
            WHERE id = ?
        `;


        db.query(
            query,
            [id],
            (err, result) => {

                if (err) {

                    console.error(
                        "❌ Story DELETE Error:",
                        err
                    );

                    return callback(err);
                }


                console.log(
                    "🗑️ Story deleted:",
                    id
                );

                console.log(
                    "🗑️ Its LONGBLOB image was deleted with the row."
                );


                callback(
                    null,
                    result
                );
            }
        );
    },


    // =========================================
    // SEARCH STORIES
    // =========================================

    search: (searchTerm, callback) => {

        const query = `
            SELECT ${STORY_LIGHTWEIGHT_COLUMNS}
            FROM stories s
            LEFT JOIN categories sc ON s.category_id = sc.id
            WHERE s.title LIKE ?
               OR s.description LIKE ?
               OR s.story LIKE ?
            ORDER BY s.id DESC
        `;


        const searchPattern =
            `%${searchTerm}%`;


        db.query(
            query,
            [
                searchPattern,
                searchPattern,
                searchPattern
            ],
            callback
        );
    },


    // =========================================
    // FIND ALL STORIES - ASYNC
    // =========================================

    async findAll() {

        const sql = `
            SELECT ${STORY_LIGHTWEIGHT_COLUMNS}
            FROM stories s
            LEFT JOIN categories sc ON s.category_id = sc.id
            ORDER BY s.sort_order ASC, s.id DESC
        `;


        return await queryAsync(sql);
    },

    getCharacters: (storyId, callback) => {
        db.query('SELECT * FROM story_characters WHERE story_id = ? ORDER BY sort_order ASC', [storyId], callback);
    },

    addCharacter: (storyId, characterData, callback) => {
        const { character_name, character_emoji, sort_order } = characterData;
        db.query(
            'INSERT INTO story_characters (story_id, character_name, character_emoji, sort_order) VALUES (?, ?, ?, ?)',
            [storyId, character_name, character_emoji || '🎭', Number(sort_order) || 0],
            callback
        );
    },

    deleteCharacter: (characterId, callback) => {
        db.query('DELETE FROM story_characters WHERE id = ?', [characterId], callback);
    }
};


// =========================================
// EXPORT
// =========================================

module.exports = Story;

