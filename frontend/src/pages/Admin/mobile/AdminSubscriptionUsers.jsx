// src/pages/Admin/mobile/AdminSubscriptionUsers.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import subscriptionService from '../../../services/mobile/subscriptionService';
import appUserService from '../../../services/mobile/appUserService';
import {
  CreditCardIcon,
  MagnifyingGlassIcon,
  SparklesIcon,
  CheckCircleIcon,
  TrashIcon,
  PencilIcon,
  PlusIcon,
  XMarkIcon,
  ArrowPathIcon,
  ClockIcon,
  UserGroupIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

const CLASS_CONFIGS = [
  { key: 'nursery', label: 'Nursery', shortCode: 'Nu', start: '#FF6B6B', end: '#FFA07A', order: 1 },
  { key: 'lkg', label: 'LKG', shortCode: 'LK', start: '#4ECDC4', end: '#44A08D', order: 2 },
  { key: 'ukg', label: 'UKG', shortCode: 'UK', start: '#45B7D1', end: '#2E86AB', order: 3 },
  { key: 'class1', altKey: 'class_1', label: 'Class 1', shortCode: 'Cl', start: '#F06292', end: '#E91E63', order: 4 },
  { key: 'class2', altKey: 'class_2', label: 'Class 2', shortCode: 'Cl', start: '#BA68C8', end: '#9C27B0', order: 5 },
  { key: 'class3', altKey: 'class_3', label: 'Class 3', shortCode: 'Cl', start: '#4DB6AC', end: '#009688', order: 6 },
  { key: 'class4', altKey: 'class_4', label: 'Class 4', shortCode: 'Cl', start: '#FFD54F', end: '#FFA000', order: 7 },
  { key: 'class5', altKey: 'class_5', label: 'Class 5', shortCode: 'Cl', start: '#5C6BC0', end: '#3949AB', order: 8 },
];

const EMPTY_SUB_FORM = {
  user_id: '',
  plan_id: 2,
  amount: 199,
  billing_cycle: 'monthly',
  start_date: new Date().toISOString().slice(0, 10),
  duration_days: 30,
  status: 'active',
  auto_renew: 0,
  notes: '',
};

export default function AdminSubscriptionUsers() {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [stats, setStats] = useState({
    total_subscriptions: 0,
    active_subscriptions: 0,
    expired_subscriptions: 0,
    trial_subscriptions: 0,
    total_revenue: 0,
    plan_breakdown: [],
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingSub, setEditingSub] = useState(null);
  const [formData, setFormData] = useState(EMPTY_SUB_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchSubscriptions();
    fetchPlans();
    fetchAvailableUsers();
  }, [statusFilter, planFilter, classFilter]);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (planFilter !== 'all') filters.plan_id = planFilter;
      if (classFilter !== 'all') filters.class_level = classFilter;
      if (search.trim()) filters.search = search.trim();

      const res = await subscriptionService.getSubscriptions(filters);
      if (res.success) {
        setSubscriptions(res.data || []);
        if (res.stats) setStats(res.stats);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch subscription users' });
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await subscriptionService.getPlans();
      if (res.success) setPlans(res.data || []);
    } catch (err) {
      console.error('Failed to load plans:', err);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const res = await appUserService.getAppUsers({});
      if (res.success) setAvailableUsers(res.data || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchSubscriptions();
  };

  const handleOpenAddModal = () => {
    setEditingSub(null);
    setFormData({
      ...EMPTY_SUB_FORM,
      user_id: availableUsers.length > 0 ? availableUsers[0].id : '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (sub) => {
    setEditingSub(sub);
    setFormData({
      user_id: sub.user_id,
      plan_id: sub.plan_id,
      amount: sub.amount,
      billing_cycle: sub.billing_cycle,
      start_date: sub.start_date ? sub.start_date.slice(0, 10) : new Date().toISOString().slice(0, 10),
      duration_days: sub.days_remaining > 0 ? sub.days_remaining : 30,
      status: sub.status,
      auto_renew: sub.auto_renew ? 1 : 0,
      notes: sub.notes || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name === 'plan_id') {
      const selectedPlan = plans.find((p) => String(p.id) === String(value));
      setFormData((prev) => ({
        ...prev,
        plan_id: value,
        amount: selectedPlan ? selectedPlan.price : prev.amount,
        billing_cycle: selectedPlan ? selectedPlan.billing_cycle : prev.billing_cycle,
        duration_days: selectedPlan ? selectedPlan.duration_days : 30,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setFormError('');
  };

  const handleSubmitSubscription = async (e) => {
    e.preventDefault();
    if (!formData.user_id) {
      setFormError('Please select a student user');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      if (editingSub) {
        // Calculate new end date based on start_date and duration_days
        const start = new Date(formData.start_date);
        const endDate = new Date(start.getTime() + Number(formData.duration_days) * 86400000);

        await subscriptionService.updateSubscription(editingSub.id, {
          plan_id: Number(formData.plan_id),
          amount: Number(formData.amount),
          billing_cycle: formData.billing_cycle,
          start_date: formData.start_date,
          end_date: endDate.toISOString().slice(0, 19).replace('T', ' '),
          status: formData.status,
          auto_renew: Number(formData.auto_renew),
          notes: formData.notes,
        });
        setMessage({ type: 'success', text: 'Subscription updated successfully' });
      } else {
        const start = new Date(formData.start_date);
        const endDate = new Date(start.getTime() + Number(formData.duration_days) * 86400000);

        await subscriptionService.createSubscription({
          user_id: Number(formData.user_id),
          plan_id: Number(formData.plan_id),
          amount: Number(formData.amount),
          billing_cycle: formData.billing_cycle,
          start_date: formData.start_date,
          end_date: endDate.toISOString().slice(0, 19).replace('T', ' '),
          status: formData.status,
          auto_renew: Number(formData.auto_renew),
          notes: formData.notes,
        });
        setMessage({ type: 'success', text: 'Subscription assigned successfully' });
      }

      setShowModal(false);
      fetchSubscriptions();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save subscription');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExtend = async (subId, days = 30) => {
    try {
      await subscriptionService.extendSubscription(subId, days);
      setMessage({ type: 'success', text: `Subscription extended by ${days} days!` });
      fetchSubscriptions();
    } catch {
      setMessage({ type: 'error', text: 'Failed to extend subscription' });
    }
  };

  const handleDelete = async (subId) => {
    if (!window.confirm('Are you sure you want to cancel and remove this user subscription?')) return;
    try {
      await subscriptionService.deleteSubscription(subId);
      setMessage({ type: 'success', text: 'Subscription removed' });
      fetchSubscriptions();
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete subscription' });
    }
  };

  const handleViewProgress = (userId) => {
    navigate(`/admin/lesson-progress?user_id=${userId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-xl text-white shadow-sm">
              <CreditCardIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Subscription Users
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
              Mobile App Paid Plans
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            List and manage all subscribed mobile learners, active plans, billing periods, and direct link to their curriculum lesson progress.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => navigate('/admin/lesson-progress')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 transition-all"
          >
            <AcademicCapIcon className="w-4 h-4 text-emerald-600" />
            <span>View Lesson Progress</span>
          </button>
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Assign Subscription</span>
          </button>
          <button
            onClick={fetchSubscriptions}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all"
            title="Refresh"
          >
            <ArrowPathIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{message.text}</span>
          <button onClick={() => setMessage({ type: '', text: '' })} className="font-bold ml-4">
            ×
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Total Subscribed Users</span>
            <UserGroupIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-slate-800 mt-1">{stats.total_subscriptions || 0}</p>
          <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
            <span>Enrolled across Nursery - Class 5</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-[11px] font-bold uppercase text-slate-400">Active Subscriptions</span>
            <CheckCircleIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-1">{stats.active_subscriptions || 0}</p>
          <div className="flex items-center gap-1 mt-1 text-[10px] text-emerald-600 font-semibold">
            <span>Uninterrupted full access</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-[11px] font-bold uppercase text-slate-400">Expired / Renewal Due</span>
            <ClockIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-rose-600 mt-1">{stats.expired_subscriptions || 0}</p>
          <div className="flex items-center gap-1 mt-1 text-[10px] text-rose-500 font-semibold">
            <span>Ready for renewal action</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-amber-500">
            <span className="text-[11px] font-bold uppercase text-slate-400">Active Revenue</span>
            <SparklesIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1">₹{Number(stats.total_revenue || 0).toLocaleString()}</p>
          <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
            <span>From active monthly & yearly plans</span>
          </div>
        </div>
      </div>

      {/* Box Type Selector Grid: Subscription Users + Nu, LK, UK, Cl 1..5 + Lesson Progress */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span>Subscription & Curriculum Grade Boxes</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Filter subscribed students by Nursery, LKG, UKG, Class 1-5, or track lesson progress
            </p>
          </div>
          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            Active: {classFilter === 'all' ? 'All Subscriptions' : classFilter.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3">
          {/* Box 1: Subscription Users (All / Reset filter) */}
          <div
            onClick={() => setClassFilter('all')}
            className={`relative cursor-pointer p-3 rounded-2xl border transition-all duration-200 text-center ${
              classFilter === 'all'
                ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-md bg-white'
                : 'border-slate-200/80 bg-white hover:border-amber-300'
            }`}
            title="Show All Subscription Users"
          >
            <div
              className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs mb-2"
              style={{
                background: 'linear-gradient(135deg, #F59E0B, #EA580C)',
              }}
            >
              Su
            </div>
            <p className="font-bold text-xs text-amber-900 truncate">Subscription</p>
            <p className="text-[10px] text-amber-600 uppercase mt-0.5 font-bold">Users</p>
            {classFilter === 'all' && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full" />
            )}
            <span className="absolute -top-1.5 -right-1.5 text-[8px] font-black uppercase bg-amber-500 text-white px-1.5 py-0.2 rounded-full shadow-xs">
              Paid
            </span>
          </div>

          {/* Box 2: Lesson Progress (Link to /admin/lesson-progress) */}
          <div
            onClick={() => navigate('/admin/lesson-progress')}
            className="relative cursor-pointer p-3 rounded-2xl border border-purple-300/80 bg-gradient-to-b from-purple-50/60 to-white hover:border-purple-400 hover:shadow-md transition-all duration-200 text-center group"
            title="Open Lesson Progress & Completion Tracking"
          >
            <div
              className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs mb-2 group-hover:scale-105 transition-transform"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
              }}
            >
              Pr
            </div>
            <p className="font-bold text-xs text-purple-900 truncate">Progress</p>
            <p className="text-[10px] text-purple-600 uppercase mt-0.5 font-bold">Nursery-5</p>
            <span className="absolute -top-1.5 -right-1.5 text-[8px] font-black uppercase bg-purple-600 text-white px-1.5 py-0.2 rounded-full shadow-xs">
              Track
            </span>
          </div>

          {/* Boxes 3-10: Nursery, LKG, UKG, Class 1 to Class 5 */}
          {CLASS_CONFIGS.map((cls) => {
            const isSelected = classFilter === cls.key || classFilter === cls.altKey;

            return (
              <div
                key={cls.key}
                onClick={() => setClassFilter(isSelected ? 'all' : cls.key)}
                className={`relative cursor-pointer p-3 rounded-2xl border transition-all duration-200 text-center ${
                  isSelected
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md bg-white'
                    : 'border-slate-200/80 bg-white hover:border-slate-300'
                }`}
                title={`Filter subscriptions by ${cls.label}`}
              >
                <div
                  className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs mb-2"
                  style={{
                    background: `linear-gradient(135deg, ${cls.start}, ${cls.end})`,
                  }}
                >
                  {cls.shortCode}
                </div>
                <p className="font-bold text-xs text-slate-800 truncate">{cls.label}</p>
                <p className="text-[10px] text-slate-400 uppercase mt-0.5 font-bold">
                  {isSelected ? `${subscriptions.length} subs` : `Class ${cls.order}`}
                </p>

                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 w-full focus-within:bg-white focus-within:border-amber-500">
            <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search by student name, phone, email, plan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none text-xs w-full text-slate-700"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Plan Filter */}
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-slate-700"
          >
            <option value="all">All Plans</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-slate-700"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="trial">Trial</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Class Filter */}
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-slate-700"
          >
            <option value="all">All Classes</option>
            <option value="nursery">Nursery</option>
            <option value="lkg">LKG</option>
            <option value="ukg">UKG</option>
            <option value="class1">Class 1</option>
            <option value="class2">Class 2</option>
            <option value="class3">Class 3</option>
            <option value="class4">Class 4</option>
            <option value="class5">Class 5</option>
          </select>
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading subscription users...</div>
        ) : subscriptions.length === 0 ? (
          <div className="py-12 text-center">
            <CreditCardIcon className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">No subscription users found</p>
            <p className="text-xs text-slate-400 mt-1">Assign a plan to an existing mobile student to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Subscriber Student</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Plan & Billing</th>
                  <th className="py-3 px-4">Period & Expiry</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Curriculum Progress</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subscriptions.map((s) => {
                  const daysLeft = s.days_remaining;
                  const isExpiringSoon = daysLeft !== null && daysLeft <= 5 && daysLeft > 0;
                  const isExpired = daysLeft !== null && daysLeft <= 0;

                  return (
                    <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Subscriber Info */}
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 via-orange-400 to-rose-400 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                            {s.user_avatar || s.user_name?.charAt(0)?.toUpperCase() || 'S'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{s.user_name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{s.user_phone || s.user_email || 'No phone'}</p>
                          </div>
                        </div>
                      </td>

                      {/* Class */}
                      <td className="py-3.5 px-4">
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100">
                          {s.class_level || 'nursery'}
                        </span>
                      </td>

                      {/* Plan */}
                      <td className="py-3.5 px-4">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800">{s.plan_name}</span>
                            {s.auto_renew ? (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-600">Auto</span>
                            ) : null}
                          </div>
                          <p className="text-[10px] text-slate-400 font-medium">
                            ₹{Number(s.amount).toLocaleString()} / {s.billing_cycle}
                          </p>
                        </div>
                      </td>

                      {/* Period & Expiry */}
                      <td className="py-3.5 px-4">
                        <p className="text-[11px] font-semibold text-slate-700">
                          {new Date(s.end_date).toLocaleDateString()}
                        </p>
                        {isExpired ? (
                          <span className="text-[9px] font-bold text-rose-500">Expired {Math.abs(daysLeft)}d ago</span>
                        ) : isExpiringSoon ? (
                          <span className="text-[9px] font-bold text-amber-500">Expiring in {daysLeft}d</span>
                        ) : (
                          <span className="text-[9px] font-medium text-emerald-600">{daysLeft} days remaining</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            s.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : s.status === 'trial'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>

                      {/* Progress Quick Button */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleViewProgress(s.user_id)}
                          className="flex items-center gap-1 px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-[11px] font-bold border border-purple-200/60 transition-colors"
                          title="View all lesson completions across Nursery - Class 5"
                        >
                          <AcademicCapIcon className="w-3.5 h-3.5 text-purple-600" />
                          <span>View Progress</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => handleExtend(s.id, 30)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Extend +30 Days"
                        >
                          <ClockIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(s)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Edit Subscription"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                          title="Cancel Subscription"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign / Edit Subscription Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-500 rounded-lg text-white">
                  <CreditCardIcon className="w-5 h-5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-800">
                  {editingSub ? 'Edit Student Subscription' : 'Assign New Subscription'}
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitSubscription} className="space-y-4">
              {/* User Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student / App User *</label>
                {editingSub ? (
                  <div className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800">
                    {editingSub.user_name} ({editingSub.user_phone || editingSub.user_email})
                  </div>
                ) : (
                  <select
                    name="user_id"
                    value={formData.user_id}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 bg-white"
                  >
                    <option value="">-- Choose Student --</option>
                    {availableUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} — Class: {u.class_level?.toUpperCase()} ({u.phone || u.email || 'No contact'})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Plan Select */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Plan *</label>
                  <select
                    name="plan_id"
                    value={formData.plan_id}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 bg-white"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{p.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="trial">Trial</option>
                    <option value="expired">Expired</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Amount and Duration */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Billing Cycle</label>
                  <select
                    name="billing_cycle"
                    value={formData.billing_cycle}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 bg-white"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="half_yearly">Half Yearly</option>
                    <option value="yearly">Yearly</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    name="duration_days"
                    value={formData.duration_days}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Start Date & Auto Renew */}
              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="pt-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      name="auto_renew"
                      checked={Number(formData.auto_renew) === 1}
                      onChange={(e) => setFormData((prev) => ({ ...prev, auto_renew: e.target.checked ? 1 : 0 }))}
                      className="rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                    />
                    <span>Auto-renew subscription</span>
                  </label>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes</label>
                <input
                  type="text"
                  name="notes"
                  value={formData.notes}
                  onChange={handleFormChange}
                  placeholder="e.g. Paid via UPI, promotion discount, etc."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingSub ? 'Update Subscription' : 'Assign Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
