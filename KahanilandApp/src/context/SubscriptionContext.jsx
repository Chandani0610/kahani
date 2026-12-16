// src/context/SubscriptionContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import subscriptionService from '../services/subscriptionService';
import { useAuth } from './AuthContext';

const SubscriptionContext = createContext(null);

export const SubscriptionProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [activeClassIds, setActiveClassIds] = useState([]);
  const [myContent, setMyContent] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch subscriptions and authorized content
  const refreshSubscriptions = useCallback(async () => {
    if (!isAuthenticated) {
      setSubscriptions([]);
      setActiveClassIds([]);
      setMyContent([]);
      return;
    }

    try {
      setLoading(true);
      const [subs, content] = await Promise.allSettled([
        subscriptionService.getMySubscriptions(),
        subscriptionService.getMyContent(),
      ]);

      const subsData = subs.status === 'fulfilled' && Array.isArray(subs.value) ? subs.value : [];
      setSubscriptions(subsData);

      // Extract active class IDs: status is active and not expired
      const activeIds = subsData
        .filter((s) => s.status === 'active' && (s.days_remaining === undefined || s.days_remaining >= 0))
        .map((s) => Number(s.class_id))
        .filter(Boolean);

      setActiveClassIds([...new Set(activeIds)]);

      const contentData = content.status === 'fulfilled' && Array.isArray(content.value) ? content.value : [];
      setMyContent(contentData);
    } catch (err) {
      console.warn('[SubscriptionContext] Error refreshing subscriptions:', err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Automatically refresh when authentication changes
  useEffect(() => {
    if (isAuthenticated) {
      refreshSubscriptions();
    } else {
      setSubscriptions([]);
      setActiveClassIds([]);
      setMyContent([]);
    }
  }, [isAuthenticated, refreshSubscriptions]);

  // Check if user has active subscription for a given class ID
  const hasActiveClass = useCallback((classId) => {
    if (!classId) return false;
    return activeClassIds.includes(Number(classId));
  }, [activeClassIds]);

  // Purchase a class plan
  const purchasePlan = useCallback(async ({ class_id, plan_id, payment_method, payment_details }) => {
    const res = await subscriptionService.purchaseSubscription({
      class_id,
      plan_id,
      payment_method,
      payment_details,
    });
    // Refresh subscriptions immediately
    await refreshSubscriptions();
    return res;
  }, [refreshSubscriptions]);

  // Activate a local dummy subscription for testing without real payment
  const activateDummySubscription = useCallback(({ class_id, class_name, plan = {} }) => {
    const now = new Date();
    const durationDays = Number(plan.duration_days) || 30;
    const endDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const numClassId = Number(class_id) || 1;

    const dummySub = {
      id: `dummy_${Date.now()}`,
      class_id: numClassId,
      class_name: class_name || `Class ${numClassId}`,
      plan_id: plan.id || 1,
      plan_name: plan.name || 'Demo Curriculum Pass',
      price: Number(plan.price) || 99,
      status: 'active',
      days_remaining: durationDays,
      start_date: now.toISOString(),
      end_date: endDate.toISOString(),
      is_dummy: true,
    };

    setSubscriptions((prev) => [
      dummySub,
      ...prev.filter((s) => Number(s.class_id) !== numClassId),
    ]);
    setActiveClassIds((prev) => [...new Set([...prev, numClassId])]);
    return dummySub;
  }, []);

  return (
    <SubscriptionContext.Provider
      value={{
        subscriptions,
        activeClassIds,
        myContent,
        loading,
        refreshSubscriptions,
        hasActiveClass,
        purchasePlan,
        activateDummySubscription,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};

export default SubscriptionContext;
