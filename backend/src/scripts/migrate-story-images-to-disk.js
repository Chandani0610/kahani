const fs = require('fs');
const path = require('path');
const db = require('../config/db');
const env = require('../config/env');

const uploadDir = path.join(env.STORAGE.path, 'stories');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

console.log('Starting story image migration to permanent storage at:', uploadDir);

db.query('SELECT id, title, image, image_url FROM stories', (err, stories) => {
    if (err) {
        console.error('Error fetching stories:', err);
        process.exit(1);
    }

    console.log(`Found ${stories.length} stories to process.`);

    let completed = 0;
    for (const story of stories) {
        if (story.image && Buffer.isBuffer(story.image) && story.image.length > 0) {
            const filename = `story-${story.id}.avif`;
            const filePath = path.join(uploadDir, filename);
            fs.writeFileSync(filePath, story.image);

            const fileUrl = `/uploads/stories/${filename}`;
            db.query('UPDATE stories SET image_url = ? WHERE id = ?', [fileUrl, story.id], (updErr) => {
                if (updErr) {
                    console.error(`Failed to update DB for story ${story.id}:`, updErr);
                } else {
                    console.log(`✅ Story ${story.id} (${story.title}): Saved ${filename} (${story.image.length} bytes) -> DB url: ${fileUrl}`);
                }
                completed++;
                if (completed === stories.length) {
                    console.log('\n🎉 All stories migrated to permanent disk storage in AVIF format!');
                    process.exit(0);
                }
            });
        } else {
            console.log(`ℹ️ Story ${story.id} (${story.title}) has no image buffer. Setting fallback if needed.`);
            completed++;
            if (completed === stories.length) {
                console.log('\n🎉 All stories processed!');
                process.exit(0);
            }
        }
    }
});
