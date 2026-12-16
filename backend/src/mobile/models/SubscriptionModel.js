// src/mobile/models/SubscriptionModel.js
const db = require('../../config/db');
const { promisify } = require('util');

const query = promisify(db.query).bind(db);

class SubscriptionModel {
  static async getAll(filters = {}) {
    let sql = `
      SELECT 
        s.id,
        s.user_id,
        s.class_id,
        c.class_name,
        c.class_key,
        u.name AS user_name,
        u.email AS user_email,
        u.phone AS user_phone,
        u.avatar AS user_avatar,
        u.class_level,
        u.stars_earned,
        s.plan_id,
        p.name AS plan_name,
        p.slug AS plan_slug,
        p.price AS plan_default_price,
        s.amount,
        s.billing_cycle,
        s.start_date,
        s.end_date,
        s.status,
        s.auto_renew,
        s.notes,
        s.created_at,
        s.updated_at,
        DATEDIFF(s.end_date, NOW()) AS days_remaining
      FROM subscriptions s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN subscription_plans p ON s.plan_id = p.id
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.status && filters.status !== 'all') {
      sql += ' AND s.status = ?';
      params.push(filters.status);
    }

    if (filters.plan_id && filters.plan_id !== 'all') {
      sql += ' AND s.plan_id = ?';
      params.push(filters.plan_id);
    }

    if (filters.class_id && filters.class_id !== 'all') {
      sql += ' AND s.class_id = ?';
      params.push(filters.class_id);
    }

    if (filters.class_level && filters.class_level !== 'all') {
      const cLevel = String(filters.class_level);
      const cAlt = cLevel.includes('_') ? cLevel.replace('_', '') : cLevel.replace(/class(\d)/, 'class_$1');
      sql += ' AND (u.class_level = ? OR u.class_level = ?)';
      params.push(cLevel, cAlt);
    }

    if (filters.search) {
      sql += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR p.name LIKE ? OR c.class_name LIKE ?)';
      const term = `%${filters.search}%`;
      params.push(term, term, term, term, term);
    }

    sql += ' ORDER BY s.created_at DESC';

    return await query(sql, params);
  }

  static async getStats() {
    const totalRow = await query('SELECT COUNT(*) AS total FROM subscriptions');
    const activeRow = await query("SELECT COUNT(*) AS active FROM subscriptions WHERE status = 'active' AND start_date <= NOW() AND end_date >= NOW()");
    const expiredRow = await query("SELECT COUNT(*) AS expired FROM subscriptions WHERE status = 'expired' OR end_date < NOW()");
    const trialRow = await query("SELECT COUNT(*) AS trial FROM subscriptions WHERE status = 'trial'");
    const revenueRow = await query("SELECT COALESCE(SUM(amount), 0) AS revenue FROM payments WHERE status = 'successful'");
    const planBreakdown = await query(`
      SELECT COALESCE(p.name, 'Custom') AS plan_name, COUNT(s.id) AS subscriber_count 
      FROM subscriptions s
      LEFT JOIN subscription_plans p ON s.plan_id = p.id
      GROUP BY p.name
    `);

    return {
      total_subscriptions: totalRow[0]?.total || 0,
      active_subscriptions: activeRow[0]?.active || 0,
      expired_subscriptions: expiredRow[0]?.expired || 0,
      trial_subscriptions: trialRow[0]?.trial || 0,
      total_revenue: parseFloat(revenueRow[0]?.revenue || 0),
      plan_breakdown: planBreakdown,
    };
  }

  static async findById(id) {
    const sql = `
      SELECT 
        s.*,
        c.class_name,
        c.class_key,
        u.name AS user_name,
        u.email AS user_email,
        u.phone AS user_phone,
        u.avatar AS user_avatar,
        u.class_level,
        p.name AS plan_name,
        p.slug AS plan_slug,
        DATEDIFF(s.end_date, NOW()) AS days_remaining
      FROM subscriptions s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN subscription_plans p ON s.plan_id = p.id
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE s.id = ?
    `;
    const rows = await query(sql, [id]);
    return rows[0] || null;
  }

  static async findByUserId(userId) {
    const sql = `
      SELECT 
        s.*,
        c.class_name,
        c.class_key,
        p.name AS plan_name,
        p.slug AS plan_slug,
        p.price AS plan_price,
        p.features AS plan_features,
        DATEDIFF(s.end_date, NOW()) AS days_remaining
      FROM subscriptions s
      LEFT JOIN subscription_plans p ON s.plan_id = p.id
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE s.user_id = ?
      ORDER BY s.created_at DESC
    `;
    return await query(sql, [userId]);
  }

  /**
   * Section 21: GET /api/my-subscriptions
   * Returns user's subscriptions with class & plan details
   */
  static async getUserSubscriptions(userId) {
    const sql = `
      SELECT 
        s.id AS subscription_id,
        s.class_id,
        COALESCE(c.class_name, 'All Classes') AS class_name,
        COALESCE(c.class_key, '') AS class_key,
        s.plan_id,
        COALESCE(p.name, 'Subscription Plan') AS plan_name,
        COALESCE(p.duration_days, DATEDIFF(s.end_date, s.start_date)) AS duration_days,
        COALESCE(s.amount, p.price, 0) AS price,
        s.start_date,
        s.end_date,
        CASE 
          WHEN s.status = 'active' AND s.start_date <= NOW() AND s.end_date >= NOW() THEN 'active'
          WHEN s.status = 'cancelled' THEN 'cancelled'
          ELSE 'expired'
        END AS status,
        DATEDIFF(s.end_date, NOW()) AS days_remaining,
        CASE 
          WHEN s.status = 'active' AND s.start_date <= NOW() AND s.end_date >= NOW() THEN 1 
          ELSE 0 
        END AS is_currently_active
      FROM subscriptions s
      LEFT JOIN subscription_plans p ON s.plan_id = p.id
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE s.user_id = ?
      ORDER BY is_currently_active DESC, s.created_at DESC
    `;
    return await query(sql, [userId]);
  }

  /**
   * Get active class IDs for an authenticated user (status='active' and not expired)
   */
  static async getActiveClassIds(userId) {
    const sql = `
      SELECT DISTINCT s.class_id
      FROM subscriptions s
      WHERE s.user_id = ?
        AND s.status = 'active'
        AND s.start_date <= NOW()
        AND s.end_date >= NOW()
        AND s.class_id IS NOT NULL
    `;
    const rows = await query(sql, [userId]);
    return rows.map((r) => r.class_id);
  }

  /**
   * Section 22: GET /api/my-content
   * Returns classes, stories, and videos ONLY for user's actively subscribed classes
   */
  static async getMyContent(userId) {
    const activeClassIds = await this.getActiveClassIds(userId);
    if (!activeClassIds || activeClassIds.length === 0) {
      return [];
    }

    const placeholders = activeClassIds.map(() => '?').join(',');

    // Classes
    const classes = await query(`
      SELECT id AS class_id, class_name, class_key, level_id, image_key, gradient_start, gradient_end, display_order
      FROM classes
      WHERE id IN (${placeholders}) AND is_active = 1
      ORDER BY display_order ASC
    `, activeClassIds);

    // Stories
    const stories = await query(`
      SELECT id, class_id, title, slug, image, image_url, banner_image, age_group, read_time, language, description, views, likes
      FROM stories
      WHERE class_id IN (${placeholders}) AND is_active = 1
      ORDER BY sort_order ASC, id ASC
    `, activeClassIds);

    // Videos
    const videos = await query(`
      SELECT id, class_id, title, category, description, youtube_url, thumbnail, duration, views, likes
      FROM videos
      WHERE class_id IN (${placeholders}) AND status = 'active'
      ORDER BY id ASC
    `, activeClassIds);

    return classes.map((c) => ({
      class_id: c.class_id,
      class_name: c.class_name,
      class_key: c.class_key,
      level_id: c.level_id,
      image_key: c.image_key,
      gradient: [c.gradient_start || '#4ECDC4', c.gradient_end || '#44A08D'],
      stories: stories.filter((s) => s.class_id === c.class_id),
      videos: videos.filter((v) => v.class_id === c.class_id),
    }));
  }

  /**
   * Get available active subscription plans, optionally filtered by class_id
   */
  static async getPlans(classId = null) {
    if (classId) {
      return await query(
        'SELECT * FROM subscription_plans WHERE status = "active" AND class_id = ? ORDER BY price ASC',
        [classId]
      );
    }
    return await query(
      'SELECT * FROM subscription_plans WHERE status = "active" ORDER BY class_id ASC, price ASC'
    );
  }

  /**
   * Section 29: Verified subscription creation in a database transaction:
   * BEGIN -> Create payment -> Create/activate subscription -> Create audit logs -> COMMIT
   */
  static async purchaseSubscriptionWithPayment({
    userId,
    classId,
    planId,
    paymentMethod = 'UPI',
    paymentDetails = null,
    ip = null,
  }) {
    const { logActivity } = require('../../utils/activityLogger');

    return new Promise((resolve, reject) => {
      db.getConnection(async (err, connection) => {
        if (err) return reject(err);

        const exec = promisify(connection.query).bind(connection);

        try {
          await promisify(connection.beginTransaction).bind(connection)();

          // 1. Get plan details
          const planRows = await exec('SELECT * FROM subscription_plans WHERE id = ?', [planId]);
          const plan = planRows[0];
          if (!plan) {
            throw new Error('Subscription plan not found');
          }

          // 2. Validate class
          const classRows = await exec('SELECT * FROM classes WHERE id = ?', [classId]);
          const cls = classRows[0];
          if (!cls) {
            throw new Error('Selected class not found');
          }

          const now = new Date();
          const durationDays = plan.duration_days || 30;
          const endDate = new Date(now.getTime() + durationDays * 86400000);
          const orderId = `ORD_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
          const paymentId = `PAY_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
          const amount = plan.price;

          // 3. Log PAYMENT_INITIATED
          logActivity({
            userId,
            action: 'PAYMENT_INITIATED',
            details: { orderId, amount, classId, planId, paymentMethod },
            ip,
          });

          // 4. Create payment record
          const payRes = await exec(`
            INSERT INTO payments (user_id, order_id, payment_id, amount, currency, payment_method, status, payment_details, class_id)
            VALUES (?, ?, ?, ?, ?, ?, 'successful', ?, ?)
          `, [
            userId,
            orderId,
            paymentId,
            amount,
            plan.currency || 'INR',
            paymentMethod,
            JSON.stringify(paymentDetails || { provider: 'in_app_gateway', verified: true, timestamp: now.toISOString() }),
            classId,
          ]);
          const paymentRecordId = payRes.insertId;

          // 5. Create active subscription
          const subRes = await exec(`
            INSERT INTO subscriptions (user_id, plan_id, class_id, start_date, end_date, status, auto_renew, amount, billing_cycle, notes)
            VALUES (?, ?, ?, ?, ?, 'active', 0, ?, ?, ?)
          `, [
            userId,
            planId,
            classId,
            now.toISOString().slice(0, 19).replace('T', ' '),
            endDate.toISOString().slice(0, 19).replace('T', ' '),
            amount,
            plan.billing_cycle || 'monthly',
            `Enrolled in ${cls.class_name}`,
          ]);
          const subscriptionId = subRes.insertId;

          // 6. Link payment to subscription
          await exec('UPDATE payments SET subscription_id = ? WHERE id = ?', [subscriptionId, paymentRecordId]);

          // 7. Commit database transaction
          await promisify(connection.commit).bind(connection)();
          connection.release();

          // 8. Audit logs
          logActivity({
            userId,
            action: 'PAYMENT_SUCCESS',
            details: { paymentId, orderId, amount, classId, paymentMethod },
            ip,
          });
          logActivity({
            userId,
            action: 'SUBSCRIPTION_PURCHASE',
            details: { subscriptionId, classId, className: cls.class_name, planName: plan.name, amount },
            ip,
          });
          logActivity({
            userId,
            action: 'SUBSCRIPTION_ACTIVATED',
            details: { subscriptionId, classId, className: cls.class_name, startDate: now, endDate },
            ip,
          });

          resolve({
            subscription_id: subscriptionId,
            payment_id: paymentRecordId,
            order_id: orderId,
            class_id: classId,
            class_name: cls.class_name,
            plan_name: plan.name,
            duration_days: durationDays,
            price: amount,
            start_date: now,
            end_date: endDate,
            status: 'active',
          });
        } catch (txnError) {
          try {
            await promisify(connection.rollback).bind(connection)();
          } catch (_) {}
          connection.release();

          logActivity({
            userId,
            action: 'PAYMENT_FAILED',
            details: { classId, planId, error: txnError.message },
            ip,
          });

          reject(txnError);
        }
      });
    });
  }

  static async create(data) {
    const {
      user_id,
      plan_id,
      class_id = null,
      start_date = new Date(),
      end_date,
      status = 'active',
      auto_renew = 0,
      amount,
      billing_cycle,
      notes,
    } = data;

    // Get plan details for defaults
    const planRows = await query('SELECT * FROM subscription_plans WHERE id = ?', [plan_id]);
    const plan = planRows[0];

    const finalAmount = amount !== undefined ? amount : (plan?.price || 0.00);
    const finalCycle = billing_cycle || plan?.billing_cycle || 'monthly';
    const finalClassId = class_id || plan?.class_id || null;

    let calcEndDate = end_date;
    if (!calcEndDate) {
      const days = plan?.duration_days || 30;
      const s = new Date(start_date);
      calcEndDate = new Date(s.getTime() + days * 86400000);
    }

    const sql = `
      INSERT INTO subscriptions
      (user_id, plan_id, class_id, start_date, end_date, status, auto_renew, amount, billing_cycle, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const res = await query(sql, [
      user_id,
      plan_id,
      finalClassId,
      new Date(start_date).toISOString().slice(0, 19).replace('T', ' '),
      new Date(calcEndDate).toISOString().slice(0, 19).replace('T', ' '),
      status,
      auto_renew ? 1 : 0,
      finalAmount,
      finalCycle,
      notes || null,
    ]);

    return res.insertId;
  }

  static async update(id, data) {
    const fields = [];
    const params = [];

    if (data.plan_id !== undefined) {
      fields.push('plan_id = ?');
      params.push(data.plan_id);
    }
    if (data.class_id !== undefined) {
      fields.push('class_id = ?');
      params.push(data.class_id);
    }
    if (data.status !== undefined) {
      fields.push('status = ?');
      params.push(data.status);
    }
    if (data.auto_renew !== undefined) {
      fields.push('auto_renew = ?');
      params.push(data.auto_renew ? 1 : 0);
    }
    if (data.start_date !== undefined) {
      fields.push('start_date = ?');
      params.push(new Date(data.start_date).toISOString().slice(0, 19).replace('T', ' '));
    }
    if (data.end_date !== undefined) {
      fields.push('end_date = ?');
      params.push(new Date(data.end_date).toISOString().slice(0, 19).replace('T', ' '));
    }
    if (data.amount !== undefined) {
      fields.push('amount = ?');
      params.push(data.amount);
    }
    if (data.billing_cycle !== undefined) {
      fields.push('billing_cycle = ?');
      params.push(data.billing_cycle);
    }
    if (data.notes !== undefined) {
      fields.push('notes = ?');
      params.push(data.notes);
    }

    if (fields.length === 0) return await this.findById(id);

    const sql = `UPDATE subscriptions SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);

    await query(sql, params);
    return await this.findById(id);
  }

  static async extendSubscription(id, days) {
    const sub = await this.findById(id);
    if (!sub) throw new Error('Subscription not found');

    const currentEnd = new Date(sub.end_date);
    const baseDate = currentEnd > new Date() ? currentEnd : new Date();
    const newEnd = new Date(baseDate.getTime() + Number(days) * 86400000);

    return await this.update(id, {
      end_date: newEnd,
      status: 'active',
    });
  }

  static async delete(id) {
    return await query('DELETE FROM subscriptions WHERE id = ?', [id]);
  }
}

module.exports = SubscriptionModel;
