const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class QuizModel {
  // Helper to parse answer and option robustly
  static parseAnswers(correct_option, correct_answer, options) {
    let ca = null;
    let co = null;

    if (correct_option !== undefined && correct_option !== null) {
      const parsedCo = Number(correct_option);
      if (!isNaN(parsedCo)) {
        co = parsedCo;
        ca = co - 1;
      } else if (typeof correct_option === 'string') {
        const letterIdx = ['a', 'b', 'c', 'd'].indexOf(correct_option.trim().toLowerCase());
        if (letterIdx !== -1) {
          co = letterIdx + 1;
          ca = letterIdx;
        }
      }
    }

    if (ca === null && correct_answer !== undefined && correct_answer !== null) {
      const parsedCa = Number(correct_answer);
      if (!isNaN(parsedCa)) {
        ca = parsedCa;
        co = ca + 1;
      } else if (typeof correct_answer === 'string') {
        const trimmed = correct_answer.trim();
        // Check if it matches an option text directly
        if (Array.isArray(options)) {
          const matchIdx = options.findIndex(opt => String(opt).trim().toLowerCase() === trimmed.toLowerCase());
          if (matchIdx !== -1) {
            ca = matchIdx;
            co = matchIdx + 1;
          }
        }
        // If not matched to text, check if it's 'A', 'B', 'C', 'D'
        if (ca === null) {
          const letterIdx = ['a', 'b', 'c', 'd'].indexOf(trimmed.toLowerCase());
          if (letterIdx !== -1) {
            ca = letterIdx;
            co = letterIdx + 1;
          }
        }
      }
    }

    return {
      correct_answer: (ca !== null && !isNaN(ca)) ? ca : null,
      correct_option: (co !== null && !isNaN(co)) ? co : null,
    };
  }

  // Helper to format a question row
  static formatQuestion(r) {
    if (!r) return null;
    let options = [];
    if (r.options) {
      options = typeof r.options === 'string' ? JSON.parse(r.options) : r.options;
    } else if (r.option_a !== undefined) {
      options = [r.option_a || '', r.option_b || '', r.option_c || '', r.option_d || ''];
    }

    const correct_answer = r.correct_answer !== undefined && r.correct_answer !== null
      ? Number(r.correct_answer)
      : (r.correct_option ? Number(r.correct_option) - 1 : 0);

    const correct_option = r.correct_option !== undefined && r.correct_option !== null
      ? Number(r.correct_option)
      : correct_answer + 1;

    return {
      ...r,
      options,
      option_a: r.option_a || options[0] || '',
      option_b: r.option_b || options[1] || '',
      option_c: r.option_c || options[2] || '',
      option_d: r.option_d || options[3] || '',
      correct_answer,
      correct_option,
      emoji: r.emoji || '❓',
      hint: r.hint || r.explanation || '',
      sort_order: r.sort_order || 0,
    };
  }

  // ==========================================
  // Quiz Questions
  // ==========================================
  static async getQuestions(classKey, subjectKey, level) {
    let sql = 'SELECT * FROM quiz_questions WHERE is_active = TRUE';
    const params = [];

    if (classKey) {
      sql += ' AND class_key = ?';
      params.push(classKey);
    }
    if (subjectKey) {
      sql += ' AND subject_key = ?';
      params.push(subjectKey);
    }
    if (level) {
      sql += ' AND level = ?';
      params.push(level);
    }

    sql += ' ORDER BY sort_order ASC, id ASC';

    const rows = await query(sql, params);
    return rows.map(r => this.formatQuestion(r));
  }

  static async getAllQuestions(filters = {}) {
    let sql = 'SELECT * FROM quiz_questions WHERE 1=1';
    const params = [];

    if (filters.class_key) {
      sql += ' AND class_key = ?';
      params.push(filters.class_key);
    }
    if (filters.subject_key) {
      sql += ' AND subject_key = ?';
      params.push(filters.subject_key);
    }

    sql += ' ORDER BY class_key ASC, subject_key ASC, sort_order ASC, id ASC';

    const rows = await query(sql, params);
    return rows.map(r => this.formatQuestion(r));
  }

  static async getQuestionById(id) {
    const rows = await query('SELECT * FROM quiz_questions WHERE id = ?', [id]);
    if (!rows[0]) return null;
    return this.formatQuestion(rows[0]);
  }

  static async createQuestion(data) {
    let {
      class_key = 'nursery',
      subject_key = 'quiz',
      level = '1',
      question,
      options,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer,
      correct_option,
      explanation = '',
      hint = '',
      emoji = '❓',
      sort_order = 0,
      is_active = true,
    } = data;

    // Harmonize options
    if (Array.isArray(options)) {
      option_a = option_a || options[0] || '';
      option_b = option_b || options[1] || '';
      option_c = option_c || options[2] || '';
      option_d = option_d || options[3] || '';
    } else if (option_a !== undefined) {
      options = [option_a || '', option_b || '', option_c || '', option_d || ''];
    } else {
      options = ['', '', '', ''];
    }

    // Harmonize correct option / answer
    const parsed = QuizModel.parseAnswers(correct_option, correct_answer, options);
    correct_answer = parsed.correct_answer ?? 0;
    correct_option = parsed.correct_option ?? 1;

    hint = hint || explanation || '';
    explanation = explanation || hint || '';

    const sql = `
      INSERT INTO quiz_questions
      (class_key, subject_key, level, question, option_a, option_b, option_c, option_d, correct_option, emoji, hint, sort_order, options, correct_answer, explanation, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      class_key,
      subject_key,
      level,
      question,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
      emoji,
      hint,
      Number(sort_order) || 0,
      JSON.stringify(options),
      correct_answer,
      explanation,
      is_active ? 1 : 0,
    ]);

    return result.insertId;
  }

  static async updateQuestion(id, data) {
    let {
      class_key,
      subject_key,
      level,
      question,
      options,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer,
      correct_option,
      explanation,
      hint,
      emoji,
      sort_order,
      is_active,
    } = data;

    if (Array.isArray(options)) {
      option_a = option_a ?? options[0];
      option_b = option_b ?? options[1];
      option_c = option_c ?? options[2];
      option_d = option_d ?? options[3];
    } else if (option_a !== undefined || option_b !== undefined || option_c !== undefined || option_d !== undefined) {
      options = [option_a || '', option_b || '', option_c || '', option_d || ''];
    }

    if (correct_option !== undefined || correct_answer !== undefined) {
      const parsed = QuizModel.parseAnswers(correct_option, correct_answer, options);
      correct_answer = parsed.correct_answer;
      correct_option = parsed.correct_option;
    }

    if (hint !== undefined && explanation === undefined) explanation = hint;
    if (explanation !== undefined && hint === undefined) hint = explanation;

    const sql = `
      UPDATE quiz_questions
      SET class_key = COALESCE(?, class_key),
          subject_key = COALESCE(?, subject_key),
          level = COALESCE(?, level),
          question = COALESCE(?, question),
          option_a = COALESCE(?, option_a),
          option_b = COALESCE(?, option_b),
          option_c = COALESCE(?, option_c),
          option_d = COALESCE(?, option_d),
          correct_option = COALESCE(?, correct_option),
          emoji = COALESCE(?, emoji),
          hint = COALESCE(?, hint),
          sort_order = COALESCE(?, sort_order),
          options = COALESCE(?, options),
          correct_answer = COALESCE(?, correct_answer),
          explanation = COALESCE(?, explanation),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `;

    await query(sql, [
      class_key ?? null,
      subject_key ?? null,
      level ?? null,
      question ?? null,
      option_a ?? null,
      option_b ?? null,
      option_c ?? null,
      option_d ?? null,
      correct_option ?? null,
      emoji ?? null,
      hint ?? null,
      sort_order ?? null,
      options ? JSON.stringify(options) : null,
      correct_answer !== undefined ? correct_answer : null,
      explanation ?? null,
      is_active !== undefined ? (is_active ? 1 : 0) : null,
      id,
    ]);

    return await this.getQuestionById(id);
  }

  static async deleteQuestion(id) {
    const result = await query('DELETE FROM quiz_questions WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // Quiz Progress
  // ==========================================
  static async saveProgress(progressData) {
    const {
      app_user_id,
      class_key,
      subject_key,
      score,
      total_questions,
    } = progressData;

    const percentage = total_questions > 0 ? ((score / total_questions) * 100).toFixed(2) : 0;

    const sql = `
      INSERT INTO quiz_progress
      (app_user_id, class_key, subject_key, score, total_questions, percentage)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await query(sql, [
      app_user_id,
      class_key,
      subject_key,
      score,
      total_questions,
      percentage,
    ]);

    // Update stars on unified user
    await query(`
      UPDATE users
      SET stars_earned = COALESCE(stars_earned, 0) + ?
      WHERE id = ?
    `, [score, app_user_id]);

    return result.insertId;
  }

  static async getUserProgress(appUserId) {
    const sql = `
      SELECT * FROM quiz_progress
      WHERE app_user_id = ?
      ORDER BY completed_at DESC
    `;
    return await query(sql, [appUserId]);
  }

  static async getProgressSummary() {
    const sql = `
      SELECT 
        qp.class_key,
        qp.subject_key,
        COUNT(qp.id) as total_attempts,
        ROUND(AVG(qp.percentage), 1) as avg_percentage,
        MAX(qp.score) as highest_score
      FROM quiz_progress qp
      GROUP BY qp.class_key, qp.subject_key
      ORDER BY total_attempts DESC
    `;
    return await query(sql);
  }
}

module.exports = QuizModel;
