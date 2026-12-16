// src/mobile/models/LessonProgressModel.js
const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

// Total reference curriculum topics across Nursery to Class 5
const CURRICULUM_DEFINITION = {
  nursery: {
    label: 'Nursery',
    subjects: {
      english: ['A to Z', 'Picture Words'],
      maths: ['Numbers 1–10', 'Shapes'],
      evs: ['My Body', 'Animals & Plants'],
      art: ['Colours', 'Finger Art'],
      alphabet: ['Alphabet A to Z'],
      shapes: ['Shapes Exploration'],
      rhymes: ['Rhymes & Lyrics'],
      animals: ['Animals Learning'],
      birds: ['Birds Learning'],
      vegetables: ['Vegetables & Facts'],
    }
  },
  lkg: {
    label: 'LKG',
    subjects: {
      english: ['Capital & Small Letters', 'Two-Letter Words'],
      phonics: ['Beginning Sounds', 'Rhyming Words'],
      maths: ['Numbers 1–50', 'More and Less'],
      evs: ['My Family', 'Healthy Habits'],
      art: ['Colour & Pattern'],
    }
  },
  ukg: {
    label: 'UKG',
    subjects: {
      english: ['CVC Words', 'Simple Sentences'],
      phonics: ['Vowel Sounds', 'Word Families'],
      maths: ['Numbers 1–100', 'Add & Take Away'],
      evs: ['Living & Non-living', 'Our Helpers'],
      reading: ['Read a Short Story'],
    }
  },
  class1: {
    label: 'Class 1',
    subjects: {
      english: ['Naming Words', 'Sentence Building'],
      maths: ['Place Value to 100', 'Addition & Subtraction'],
      evs: ['Plants Around Us', 'Food & Shelter'],
      hindi: ['स्वर और व्यंजन', 'सरल शब्द'],
      computer: ['Computer Parts'],
      art: ['Lines & Shapes'],
    }
  },
  class2: {
    label: 'Class 2',
    subjects: {
      english: ['Pronouns', 'Picture Composition'],
      maths: ['Place Value to 1000', 'Multiplication'],
      science: ['Plants & Animals', 'Our Body'],
      social: ['Neighbourhood'],
      hindi: ['मात्राएँ'],
      computer: ['Keyboard & Mouse'],
      art: ['Colour Mixing'],
    }
  },
  class3: {
    label: 'Class 3',
    subjects: {
      english: ['Parts of Speech', 'Reading Comprehension'],
      maths: ['Multiplication & Division', 'Fractions'],
      science: ['Plant Systems', 'Matter & Energy'],
      social: ['Maps & Directions', 'Local Government'],
      hindi: ['संज्ञा और क्रिया'],
      computer: ['Files & Folders'],
      art: ['Pattern & Symmetry'],
    }
  },
  class4: {
    label: 'Class 4',
    subjects: {
      english: ['Tenses', 'Creative Writing'],
      maths: ['Large Numbers', 'Factors & Multiples'],
      science: ['Adaptations', 'Force & Simple Machines'],
      social: ['India: Land & People', 'Government & Rights'],
      hindi: ['काल'],
      computer: ['Internet Safety'],
      art: ['Perspective'],
    }
  },
  class5: {
    label: 'Class 5',
    subjects: {
      english: ['Advanced Grammar', 'Summary & Inference'],
      maths: ['Fractions & Decimals', 'Geometry & Measurement'],
      science: ['Ecosystems', 'Energy Sources & Simple Circuits'],
      social: ['The Freedom Struggle', 'Constitution & Democracy'],
      hindi: ['वाक्य रचना'],
      computer: ['Scratch Coding Basics'],
      art: ['Still Life Drawing'],
    }
  }
};

// Calculate total lesson counts
const CLASS_TOTAL_LESSONS = {};
let OVERALL_TOTAL_LESSONS = 0;

for (const [cKey, cData] of Object.entries(CURRICULUM_DEFINITION)) {
  let count = 0;
  for (const topics of Object.values(cData.subjects)) {
    count += topics.length;
  }
  CLASS_TOTAL_LESSONS[cKey] = count;
  OVERALL_TOTAL_LESSONS += count;
}

class LessonProgressModel {
  static getCurriculumDefinition() {
    return CURRICULUM_DEFINITION;
  }

  static getClassTotalLessons() {
    return { ...CLASS_TOTAL_LESSONS, total: OVERALL_TOTAL_LESSONS };
  }

  // Get all users with progress data, filtered by subscription status, class level, search
  static async getAllUsersProgress(filters = {}) {
    const {
      status = 'all', // subscription status: all, active, trial, expired
      class_level = 'all', // filter target: all, nursery, lkg, ukg, class1..class5
      subscription_only = 'true', // by default focus on subscription users
      search = '',
    } = filters;

    let sql = `
      SELECT 
        u.id AS user_id,
        u.name AS user_name,
        u.email AS user_email,
        u.phone AS user_phone,
        u.avatar AS user_avatar,
        u.class_level AS user_class_level,
        u.stars_earned,
        s.id AS subscription_id,
        s.status AS subscription_status,
        s.start_date,
        s.end_date,
        s.billing_cycle,
        s.amount,
        p.name AS plan_name,
        p.slug AS plan_slug,
        DATEDIFF(s.end_date, NOW()) AS days_remaining,
        COUNT(DISTINCT lp.id) AS total_completed_lessons,
        MAX(lp.completed_at) AS last_completed_at,
        SUM(CASE WHEN lp.class_key = 'nursery' THEN 1 ELSE 0 END) AS nursery_completed,
        SUM(CASE WHEN lp.class_key = 'lkg' THEN 1 ELSE 0 END) AS lkg_completed,
        SUM(CASE WHEN lp.class_key = 'ukg' THEN 1 ELSE 0 END) AS ukg_completed,
        SUM(CASE WHEN lp.class_key = 'class1' THEN 1 ELSE 0 END) AS class1_completed,
        SUM(CASE WHEN lp.class_key = 'class2' THEN 1 ELSE 0 END) AS class2_completed,
        SUM(CASE WHEN lp.class_key = 'class3' THEN 1 ELSE 0 END) AS class3_completed,
        SUM(CASE WHEN lp.class_key = 'class4' THEN 1 ELSE 0 END) AS class4_completed,
        SUM(CASE WHEN lp.class_key = 'class5' THEN 1 ELSE 0 END) AS class5_completed
      FROM users u
    `;

    if (subscription_only === 'true') {
      sql += ` JOIN subscriptions s ON u.id = s.user_id `;
    } else {
      sql += ` LEFT JOIN subscriptions s ON u.id = s.user_id `;
    }

    sql += `
      LEFT JOIN subscription_plans p ON s.plan_id = p.id
      LEFT JOIN lesson_progress lp ON u.id = lp.user_id AND lp.status = 'completed'
      WHERE u.role = 'user'
    `;
    const params = [];

    if (status !== 'all') {
      sql += ' AND s.status = ?';
      params.push(status);
    }

    if (class_level !== 'all') {
      sql += ' AND u.class_level = ?';
      params.push(class_level);
    }

    if (search.trim()) {
      sql += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    sql += `
      GROUP BY u.id, s.id, p.id
      ORDER BY total_completed_lessons DESC, u.created_at DESC
    `;

    const rows = await query(sql, params);

    // Calculate completion percentages for each class and overall
    return rows.map((row) => {
      const nurseryCount = Number(row.nursery_completed) || 0;
      const lkgCount = Number(row.lkg_completed) || 0;
      const ukgCount = Number(row.ukg_completed) || 0;
      const class1Count = Number(row.class1_completed) || 0;
      const class2Count = Number(row.class2_completed) || 0;
      const class3Count = Number(row.class3_completed) || 0;
      const class4Count = Number(row.class4_completed) || 0;
      const class5Count = Number(row.class5_completed) || 0;
      const totalCount = Number(row.total_completed_lessons) || 0;

      const userTargetClass = (row.user_class_level || 'nursery').toLowerCase();
      const targetClassTotal = CLASS_TOTAL_LESSONS[userTargetClass] || 10;
      const targetClassCompleted = Number(row[`${userTargetClass}_completed`]) || 0;
      const targetClassRate = Math.min(100, Math.round((targetClassCompleted / (targetClassTotal || 1)) * 100));

      return {
        ...row,
        nursery_completed: nurseryCount,
        lkg_completed: lkgCount,
        ukg_completed: ukgCount,
        class1_completed: class1Count,
        class2_completed: class2Count,
        class3_completed: class3Count,
        class4_completed: class4Count,
        class5_completed: class5Count,
        subscribed_class: userTargetClass,
        subscribed_completed: targetClassCompleted,
        subscribed_total: targetClassTotal,
        subscribed_rate: targetClassRate,
        total_completed_lessons: targetClassCompleted,
        class_completion_rates: {
          nursery: Math.min(100, Math.round((nurseryCount / (CLASS_TOTAL_LESSONS.nursery || 1)) * 100)),
          lkg: Math.min(100, Math.round((lkgCount / (CLASS_TOTAL_LESSONS.lkg || 1)) * 100)),
          ukg: Math.min(100, Math.round((ukgCount / (CLASS_TOTAL_LESSONS.ukg || 1)) * 100)),
          class1: Math.min(100, Math.round((class1Count / (CLASS_TOTAL_LESSONS.class1 || 1)) * 100)),
          class2: Math.min(100, Math.round((class2Count / (CLASS_TOTAL_LESSONS.class2 || 1)) * 100)),
          class3: Math.min(100, Math.round((class3Count / (CLASS_TOTAL_LESSONS.class3 || 1)) * 100)),
          class4: Math.min(100, Math.round((class4Count / (CLASS_TOTAL_LESSONS.class4 || 1)) * 100)),
          class5: Math.min(100, Math.round((class5Count / (CLASS_TOTAL_LESSONS.class5 || 1)) * 100)),
          overall: targetClassRate,
          current_class_rate: targetClassRate,
        },
        curriculum_totals: CLASS_TOTAL_LESSONS,
      };
    });
  }

  // Get detailed user progress breakdown across Nursery, LKG, UKG, Class 1-5
  static async getUserDetailedProgress(userId) {
    // 1. Fetch user & subscription info
    const userRows = await query(`
      SELECT 
        u.id, u.name, u.email, u.phone, u.avatar, u.class_level, u.stars_earned, u.created_at,
        s.id AS subscription_id, s.status AS subscription_status, s.start_date, s.end_date, s.amount, s.billing_cycle,
        p.name AS plan_name, p.slug AS plan_slug
      FROM users u
      LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status IN ('active', 'trial', 'expired')
      LEFT JOIN subscription_plans p ON s.plan_id = p.id
      WHERE u.id = ?
      ORDER BY s.created_at DESC
      LIMIT 1
    `, [userId]);

    if (userRows.length === 0) return null;
    const user = userRows[0];
    const userClassKey = (user.class_level || 'nursery').toLowerCase();

    // 2. Fetch all completed lessons for this user
    const completedRows = await query(`
      SELECT id, class_key, subject_key, lesson_title, score, status, completed_at
      FROM lesson_progress
      WHERE user_id = ?
    `, [userId]);

    const completedMap = {};
    for (const r of completedRows) {
      const key = `${r.class_key}_${r.subject_key}_${r.lesson_title.toLowerCase().trim()}`;
      completedMap[key] = r;
    }

    // 3. Construct hierarchical structure for Nursery through Class 5
    const classBreakdown = {};
    let totalCompleted = 0;

    for (const [cKey, cInfo] of Object.entries(CURRICULUM_DEFINITION)) {
      const subjectsObj = {};
      let classCompletedCount = 0;
      let classTotalCount = 0;

      for (const [sKey, topics] of Object.entries(cInfo.subjects)) {
        const topicList = topics.map((title) => {
          classTotalCount++;
          const lookupKey = `${cKey}_${sKey}_${title.toLowerCase().trim()}`;
          const record = completedMap[lookupKey];
          const isDone = !!(record && record.status === 'completed');
          if (isDone) {
            classCompletedCount++;
            totalCompleted++;
          }
          return {
            title,
            is_completed: isDone,
            score: record ? record.score : 0,
            completed_at: record ? record.completed_at : null,
            progress_id: record ? record.id : null,
          };
        });

        subjectsObj[sKey] = {
          subject_key: sKey,
          subject_name: sKey.charAt(0).toUpperCase() + sKey.slice(1),
          total_lessons: topics.length,
          completed_lessons: topicList.filter(t => t.is_completed).length,
          topics: topicList,
        };
      }

      classBreakdown[cKey] = {
        class_key: cKey,
        label: cInfo.label,
        total_lessons: classTotalCount,
        completed_lessons: classCompletedCount,
        completion_percentage: Math.min(100, Math.round((classCompletedCount / (classTotalCount || 1)) * 100)),
        subjects: subjectsObj,
      };
    }

    const subscribedData = classBreakdown[userClassKey] || classBreakdown.nursery || {
      class_key: userClassKey,
      label: userClassKey.toUpperCase(),
      total_lessons: CLASS_TOTAL_LESSONS[userClassKey] || 10,
      completed_lessons: 0,
      completion_percentage: 0,
      subjects: {},
    };

    return {
      user,
      subscribed_class_key: userClassKey,
      subscribed_class_label: CURRICULUM_DEFINITION[userClassKey]?.label || userClassKey.toUpperCase(),
      subscribed_class: subscribedData,
      subscribed_class_total: subscribedData.total_lessons,
      subscribed_class_completed: subscribedData.completed_lessons,
      subscribed_class_percentage: subscribedData.completion_percentage,
      total_completed_lessons: subscribedData.completed_lessons,
      total_curriculum_lessons: subscribedData.total_lessons,
      overall_percentage: subscribedData.completion_percentage,
      // Only include the student's subscribed class in classes, so consumers only see their subscribed report card
      classes: {
        [userClassKey]: subscribedData,
      },
      all_classes: classBreakdown,
      completed_records: completedRows,
    };
  }

  // Record / Upsert lesson progress
  static async recordProgress(data) {
    const {
      user_id,
      class_key,
      subject_key,
      lesson_title,
      lesson_id = null,
      status = 'completed',
      score = 100,
    } = data;

    const sql = `
      INSERT INTO lesson_progress (user_id, class_key, subject_key, lesson_id, lesson_title, status, score, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        status = VALUES(status),
        score = VALUES(score),
        completed_at = NOW()
    `;

    const res = await query(sql, [
      user_id,
      class_key,
      subject_key,
      lesson_id,
      lesson_title,
      status,
      score,
    ]);

    return res.insertId;
  }

  // Toggle lesson status
  static async toggleLesson(userId, classKey, subjectKey, lessonTitle, markComplete = true) {
    if (markComplete) {
      return await this.recordProgress({
        user_id: userId,
        class_key: classKey,
        subject_key: subjectKey,
        lesson_title: lessonTitle,
        status: 'completed',
        score: 100,
      });
    } else {
      await query(`
        DELETE FROM lesson_progress
        WHERE user_id = ? AND class_key = ? AND subject_key = ? AND lesson_title = ?
      `, [userId, classKey, subjectKey, lessonTitle]);
      return true;
    }
  }

  // Analytics summary for Admin Dashboard
  static async getProgressAnalytics() {
    const subscriberRow = await query(`
      SELECT COUNT(DISTINCT u.id) AS total_subscribers 
      FROM users u
      JOIN subscriptions s ON u.id = s.user_id
      WHERE s.status IN ('active', 'trial', 'expired')
    `);

    const completionsRow = await query(`
      SELECT COUNT(*) AS total_completions 
      FROM lesson_progress 
      WHERE status = 'completed'
    `);

    // Class subscribers count by class_level
    const classSubscriberRows = await query(`
      SELECT u.class_level, COUNT(DISTINCT u.id) AS subscribers
      FROM users u
      JOIN subscriptions s ON u.id = s.user_id
      WHERE s.status IN ('active', 'trial', 'expired')
      GROUP BY u.class_level
    `);
    const classSubscribers = {};
    for (const r of classSubscriberRows) {
      classSubscribers[(r.class_level || 'nursery').toLowerCase()] = Number(r.subscribers) || 0;
    }

    // Class breakdown
    const classRows = await query(`
      SELECT 
        class_key,
        COUNT(*) AS completed_count,
        COUNT(DISTINCT user_id) AS active_students
      FROM lesson_progress
      WHERE status = 'completed'
      GROUP BY class_key
    `);

    let totalPotentialAll = 0;
    let totalCompletedEnrolled = 0;

    const classStats = {};
    for (const [cKey, cInfo] of Object.entries(CURRICULUM_DEFINITION)) {
      const match = classRows.find(r => r.class_key === cKey);
      const enrolledSubscribers = classSubscribers[cKey] || 0;
      const totalLessonsPerClass = CLASS_TOTAL_LESSONS[cKey] || 10;
      const classPotential = enrolledSubscribers * totalLessonsPerClass;
      const completed = match ? match.completed_count : 0;

      totalPotentialAll += classPotential;
      totalCompletedEnrolled += Math.min(completed, classPotential > 0 ? classPotential : completed);

      classStats[cKey] = {
        label: cInfo.label,
        completed_lessons: completed,
        active_students: match ? match.active_students : 0,
        enrolled_subscribers: enrolledSubscribers,
        total_lessons_per_grade: totalLessonsPerClass,
        completion_rate: enrolledSubscribers > 0
          ? Math.min(100, Math.round((completed / (classPotential || 1)) * 100))
          : 0,
      };
    }

    const totalSubscribers = subscriberRow[0]?.total_subscribers || 0;
    const totalCompletions = completionsRow[0]?.total_completions || 0;
    const overallRate = totalPotentialAll > 0
      ? Math.min(100, Math.round((totalCompletedEnrolled / totalPotentialAll) * 100))
      : 0;

    return {
      total_subscribers: totalSubscribers,
      total_lesson_completions: totalCompletions,
      total_curriculum_lessons: totalPotentialAll || OVERALL_TOTAL_LESSONS,
      overall_completion_rate: overallRate,
      class_stats: classStats,
    };
  }
}

module.exports = LessonProgressModel;
