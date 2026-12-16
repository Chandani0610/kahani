// src/pages/Admin/mobile/AdminLessonProgress.jsx
import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import lessonProgressService from '../../../services/mobile/lessonProgressService';
import {
  AcademicCapIcon,
  CheckCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  XMarkIcon,
  EyeIcon,
  CreditCardIcon,
  UserGroupIcon,
  CheckBadgeIcon,
  BookOpenIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';

const GRADE_TABS = [
  { key: 'all', label: 'All Grades', emoji: '🎓' },
  { key: 'nursery', label: 'Nursery', emoji: '🐣' },
  { key: 'lkg', label: 'LKG', emoji: '🌱' },
  { key: 'ukg', label: 'UKG', emoji: '🌟' },
  { key: 'class1', label: 'Class 1', emoji: '📘' },
  { key: 'class2', label: 'Class 2', emoji: '📗' },
  { key: 'class3', label: 'Class 3', emoji: '📙' },
  { key: 'class4', label: 'Class 4', emoji: '📕' },
  { key: 'class5', label: 'Class 5', emoji: '🏆' },
];

const CLASS_CONFIGS = [
  { key: 'nursery', shortCode: 'Nu', label: 'Nursery', gradient_start: '#FF6B6B', gradient_end: '#FFA07A' },
  { key: 'lkg', shortCode: 'LK', label: 'LKG', gradient_start: '#4ECDC4', gradient_end: '#44A08D' },
  { key: 'ukg', shortCode: 'UK', label: 'UKG', gradient_start: '#45B7D1', gradient_end: '#2E86AB' },
  { key: 'class1', shortCode: 'Cl', label: 'Class 1', gradient_start: '#F06292', gradient_end: '#E91E63' },
  { key: 'class2', shortCode: 'Cl', label: 'Class 2', gradient_start: '#BA68C8', gradient_end: '#9C27B0' },
  { key: 'class3', shortCode: 'Cl', label: 'Class 3', gradient_start: '#4DB6AC', gradient_end: '#009688' },
  { key: 'class4', shortCode: 'Cl', label: 'Class 4', gradient_start: '#FFD54F', gradient_end: '#FFA000' },
  { key: 'class5', shortCode: 'Cl', label: 'Class 5', gradient_start: '#5C6BC0', gradient_end: '#3949AB' },
];

export default function AdminLessonProgress() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialUserId = searchParams.get('user_id');

  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [subStatusFilter, setSubStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Detail Modal State
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalGrade, setModalGrade] = useState('nursery');
  const [togglingLesson, setTogglingLesson] = useState(false);

  useEffect(() => {
    fetchProgressData();
  }, [subStatusFilter, selectedGrade]);

  // Open modal if user_id query param is present
  useEffect(() => {
    if (initialUserId) {
      handleOpenStudentDetail(initialUserId);
    }
  }, [initialUserId]);

  const fetchProgressData = async () => {
    setLoading(true);
    try {
      const filters = {
        subscription_only: 'true',
      };
      if (subStatusFilter !== 'all') filters.status = subStatusFilter;
      if (selectedGrade !== 'all') filters.class_level = selectedGrade;
      if (search.trim()) filters.search = search.trim();

      const res = await lessonProgressService.getUsersProgress(filters);
      if (res.success) {
        setUsers(res.data || []);
        if (res.analytics) setAnalytics(res.analytics);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch lesson progress data' });
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProgressData();
  };

  const handleOpenStudentDetail = async (userId) => {
    setModalLoading(true);
    setSelectedStudentDetail(null);
    try {
      const res = await lessonProgressService.getUserDetailedProgress(userId);
      if (res.success && res.data) {
        setSelectedStudentDetail(res.data);
        const userClass = (res.data.subscribed_class_key || res.data.user?.class_level || 'nursery').toLowerCase();
        setModalGrade(userClass);
      } else {
        setMessage({ type: 'error', text: 'Could not load student detailed progress' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch detailed student lessons' });
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleLesson = async (userId, classKey, subjectKey, lessonTitle, currentStatus) => {
    setTogglingLesson(true);
    const newStatus = !currentStatus;
    try {
      await lessonProgressService.toggleLesson({
        user_id: userId,
        class_key: classKey,
        subject_key: subjectKey,
        lesson_title: lessonTitle,
        mark_complete: newStatus,
      });

      // Refresh detail modal
      await handleOpenStudentDetail(userId);
      // Silently refresh list
      fetchProgressData();
      setMessage({
        type: 'success',
        text: `Lesson "${lessonTitle}" marked as ${newStatus ? 'completed' : 'incomplete'}`,
      });
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to update lesson status' });
    } finally {
      setTogglingLesson(false);
    }
  };

  const activeGradeClassStats = useMemo(() => {
    if (!analytics || !analytics.class_stats) return null;
    return analytics.class_stats;
  }, [analytics]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl text-white shadow-sm">
              <AcademicCapIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Curriculum Lesson Progress & Completion
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
              Nursery — Class 5
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track and verify complete lesson completions across all 8 grades for subscribed students. Inspect individual subjects, topics, and mark status.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => navigate('/admin/subscription-users')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 transition-all"
          >
            <CreditCardIcon className="w-4 h-4 text-amber-600" />
            <span>Manage Subscriptions</span>
          </button>
          <button
            onClick={fetchProgressData}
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

      {/* Top High-level KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Subscribed Learners</span>
            <UserGroupIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-slate-800 mt-1">
            {analytics?.total_subscribers || users.length || 0}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Active mobile subscribers</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-[11px] font-bold uppercase text-slate-400">Total Lesson Completions</span>
            <CheckCircleIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {analytics?.total_lesson_completions || 0}
          </p>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1">Across subscribed students</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-purple-500">
            <span className="text-[11px] font-bold uppercase text-slate-400">Subscribed Completion Rate</span>
            <CheckBadgeIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-purple-600 mt-1">
            {analytics?.overall_completion_rate || 0}%
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-purple-600 h-full rounded-full transition-all"
              style={{ width: `${analytics?.overall_completion_rate || 0}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between text-amber-500">
            <span className="text-[11px] font-bold uppercase text-slate-400">Curriculum Grades</span>
            <BookOpenIcon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1">
            8 Grades
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Nursery to Class 5</p>
        </div>
      </div>

      {/* Box Type Selector Grid: Subscription Users + Nu, LK, UK, Cl 1..5 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span>Grade Mastery & Subscription Boxes</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Click any grade box to inspect lesson completion or Subscription Users to view paid students
            </p>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            Active: {selectedGrade === 'all' ? 'All Grades' : selectedGrade.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3">
          {/* Box 1: Subscription Users (Link to Subscription Users Page) */}
          <div
            onClick={() => navigate('/admin/subscription-users')}
            className="relative cursor-pointer p-3 rounded-2xl border border-amber-300/80 bg-gradient-to-b from-amber-50/60 to-white hover:border-amber-400 hover:shadow-md transition-all duration-200 text-center group"
            title="Go to Subscription Users Management"
          >
            <div
              className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs mb-2 group-hover:scale-105 transition-transform"
              style={{
                background: 'linear-gradient(135deg, #F59E0B, #EA580C)',
              }}
            >
              Su
            </div>
            <p className="font-bold text-xs text-amber-900 truncate">Subscription</p>
            <p className="text-[10px] text-amber-600 uppercase mt-0.5 font-bold">Users</p>
            <span className="absolute -top-1.5 -right-1.5 text-[8px] font-black uppercase bg-amber-500 text-white px-1.5 py-0.2 rounded-full shadow-xs">
              Paid
            </span>
          </div>

          {/* Box 2: All Grades Overview */}
          <div
            onClick={() => setSelectedGrade('all')}
            className={`relative cursor-pointer p-3 rounded-2xl border transition-all duration-200 text-center ${
              selectedGrade === 'all'
                ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md bg-white'
                : 'border-slate-200/80 bg-white hover:border-slate-300'
            }`}
          >
            <div
              className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs mb-2"
              style={{
                background: 'linear-gradient(135deg, #10B981, #059669)',
              }}
            >
              All
            </div>
            <p className="font-bold text-xs text-slate-800 truncate">All Grades</p>
            <p className="text-[10px] text-slate-400 uppercase mt-0.5 font-bold">
              {analytics?.overall_completion_rate || 0}% Done
            </p>

            {selectedGrade === 'all' && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
            )}
          </div>

          {/* Boxes 3-10: Nursery, LKG, UKG, Class 1 to Class 5 */}
          {CLASS_CONFIGS.map((cls) => {
            const isSelected = selectedGrade === cls.key;
            const stats = activeGradeClassStats?.[cls.key];
            const rate = stats ? stats.completion_rate : 0;

            return (
              <div
                key={cls.key}
                onClick={() => setSelectedGrade(isSelected ? 'all' : cls.key)}
                className={`relative cursor-pointer p-3 rounded-2xl border transition-all duration-200 text-center ${
                  isSelected
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md bg-white'
                    : 'border-slate-200/80 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs mb-2 transition-transform hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${cls.gradient_start}, ${cls.gradient_end})`,
                  }}
                >
                  {cls.shortCode}
                </div>
                <p className="font-bold text-xs text-slate-800 truncate">{cls.label}</p>
                <p className="text-[10px] text-slate-400 uppercase mt-0.5 font-semibold">
                  {rate}% Done
                </p>

                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
                )}
              </div>
            );
          })}
        </div>

        {/* Toolbar Filter / Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 w-full focus-within:bg-white focus-within:border-emerald-500">
              <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="text"
                placeholder="Search student name, phone, email..."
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

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Subscription:</span>
            <select
              value={subStatusFilter}
              onChange={(e) => setSubStatusFilter(e.target.value)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-slate-700"
            >
              <option value="all">All Subscription Users</option>
              <option value="active">Active Plan Subscribers</option>
              <option value="trial">Trial Users</option>
              <option value="expired">Expired Plan Users</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Student Progress Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading curriculum progress...</div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center">
            <AcademicCapIcon className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">No subscribed student progress found</p>
            <p className="text-xs text-slate-400 mt-1">Try resetting search or filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Subscribed Student</th>
                  <th className="py-3 px-4">Enrolled Class</th>
                  <th className="py-3 px-4">Plan & Status</th>
                  <th className="py-3 px-4">Subscribed Class Progress</th>
                  <th className="py-3 px-4">Last Activity</th>
                  <th className="py-3 px-4 text-right">Report Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const userClassKey = (u.user_class_level || 'nursery').toLowerCase();

                  const targetCount =
                    u.subscribed_completed !== undefined
                      ? u.subscribed_completed
                      : selectedGrade === 'all'
                      ? u[`${userClassKey}_completed`] || 0
                      : u[`${selectedGrade}_completed`] || 0;

                  const targetTotal =
                    u.subscribed_total !== undefined
                      ? u.subscribed_total
                      : selectedGrade === 'all'
                      ? u.curriculum_totals?.[userClassKey] || 10
                      : u.curriculum_totals?.[selectedGrade] || 10;

                  const targetRate =
                    u.subscribed_rate !== undefined
                      ? u.subscribed_rate
                      : Math.min(100, Math.round((targetCount / (targetTotal || 1)) * 100));

                  return (
                    <tr key={u.user_id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Student Info */}
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                            {u.user_avatar || u.user_name?.charAt(0)?.toUpperCase() || 'S'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{u.user_name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {u.user_phone || u.user_email || 'No phone'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Class */}
                      <td className="py-3.5 px-4">
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100">
                          {u.user_class_level || 'nursery'}
                        </span>
                      </td>

                      {/* Subscription Plan & Status */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800">{u.plan_name || 'Free'}</span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase ${
                              u.subscription_status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {u.subscription_status || 'active'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">⭐ {u.stars_earned || 0} stars</p>
                      </td>

                      {/* Subscribed Class Progress */}
                      <td className="py-3.5 px-4">
                        <div className="w-48">
                          <div className="flex justify-between items-center text-[10px] font-bold mb-1">
                            <span className="text-slate-700">
                              {targetCount} / {targetTotal} lessons finished
                            </span>
                            <span className={`font-black ${targetRate === 100 ? 'text-emerald-600' : 'text-purple-600'}`}>
                              {targetRate}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                targetRate === 100
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                  : 'bg-gradient-to-r from-purple-500 to-indigo-600'
                              }`}
                              style={{ width: `${targetRate}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Last Activity */}
                      <td className="py-3.5 px-4 text-[11px] text-slate-400">
                        {u.last_completed_at
                          ? new Date(u.last_completed_at).toLocaleDateString()
                          : 'Recent'}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenStudentDetail(u.user_id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                        >
                          <EyeIcon className="w-3.5 h-3.5" />
                          <span>Inspect Report Card</span>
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

      {/* Comprehensive Student Detail Progress Modal */}
      {(selectedStudentDetail || modalLoading) && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-base shadow-sm">
                  {selectedStudentDetail?.user?.avatar ||
                    selectedStudentDetail?.user?.name?.charAt(0) ||
                    'S'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-slate-800">
                      {selectedStudentDetail?.user?.name || 'Student Progress Card'}
                    </h2>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                      Subscribed: {selectedStudentDetail?.subscribed_class_label || selectedStudentDetail?.user?.class_level || 'Nursery'}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {selectedStudentDetail?.user?.plan_name || 'Subscribed Plan'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Subscribed Curriculum Progress:{' '}
                    <strong className="text-slate-800">
                      {selectedStudentDetail?.subscribed_class_completed ?? selectedStudentDetail?.total_completed_lessons ?? 0} /{' '}
                      {selectedStudentDetail?.subscribed_class_total ?? selectedStudentDetail?.total_curriculum_lessons ?? 10} Lessons
                    </strong>{' '}
                    ({selectedStudentDetail?.subscribed_class_percentage ?? selectedStudentDetail?.overall_percentage ?? 0}%)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
                  title="Print Report Card"
                >
                  <PrinterIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setSelectedStudentDetail(null)}
                  className="p-2 hover:bg-slate-200 text-slate-500 rounded-xl transition-colors"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            {modalLoading ? (
              <div className="py-20 text-center text-xs text-slate-400">Loading student curriculum...</div>
            ) : selectedStudentDetail ? (
              <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
                {/* Subscribed Class Dedicated Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 bg-gradient-to-r from-purple-50 via-indigo-50/40 to-emerald-50/40 rounded-xl border border-purple-100">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">
                      {GRADE_TABS.find((t) => t.key === modalGrade)?.emoji || '📗'}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">
                          Subscribed Curriculum: {selectedStudentDetail?.subscribed_class_label || modalGrade.toUpperCase()}
                        </h4>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Active Plan Access
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Showing report card and lessons strictly for this student's subscribed grade.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-2xs self-start sm:self-auto">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Class Mastery:</span>
                    <span className="text-xs font-black text-emerald-600">
                      {selectedStudentDetail?.subscribed_class_percentage ?? selectedStudentDetail?.overall_percentage ?? 0}%
                    </span>
                  </div>
                </div>

                {/* Subscribed Grade Content */}
                {(() => {
                  const currentClass = selectedStudentDetail.subscribed_class || selectedStudentDetail.classes?.[modalGrade] || Object.values(selectedStudentDetail.classes || {})[0];
                  if (!currentClass) {
                    return (
                      <div className="py-8 text-center text-xs text-slate-400">
                        No subjects found for this grade level.
                      </div>
                    );
                  }

                  const subjectsList = Object.values(currentClass.subjects || {});

                  return (
                    <div className="space-y-4">
                      {/* Grade Banner */}
                      <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-slate-50 to-emerald-50/40 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">
                            {GRADE_TABS.find((t) => t.key === modalGrade)?.emoji || '📚'}
                          </span>
                          <div>
                            <h4 className="text-sm font-bold text-slate-800">
                              {currentClass.label} Learning Progress
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              {currentClass.completed_lessons} of {currentClass.total_lessons} lessons finished
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-lg font-black text-emerald-600">
                            {currentClass.completion_percentage}%
                          </span>
                          <span className="text-[10px] text-slate-400 block">Mastery Score</span>
                        </div>
                      </div>

                      {/* Subject Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {subjectsList.map((subj) => (
                          <div
                            key={subj.subject_key}
                            className="bg-white border border-slate-200/70 rounded-xl p-4 shadow-2xs space-y-3"
                          >
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-slate-800 uppercase tracking-tight">
                                  {subj.subject_name}
                                </span>
                              </div>
                              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                {subj.completed_lessons} / {subj.total_lessons} completed
                              </span>
                            </div>

                            {/* Topics List with Toggle */}
                            <div className="space-y-2">
                              {subj.topics.map((topic) => (
                                <div
                                  key={topic.title}
                                  className={`p-2.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                                    topic.is_completed
                                      ? 'bg-emerald-50/60 border border-emerald-200/60'
                                      : 'bg-slate-50 border border-slate-100'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    {topic.is_completed ? (
                                      <CheckCircleIcon className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                    ) : (
                                      <ClockIcon className="w-4 h-4 text-slate-300 flex-shrink-0" />
                                    )}
                                    <div>
                                      <p
                                        className={`font-semibold ${
                                          topic.is_completed
                                            ? 'text-emerald-950 font-bold'
                                            : 'text-slate-600'
                                        }`}
                                      >
                                        {topic.title}
                                      </p>
                                      {topic.completed_at && (
                                        <p className="text-[9px] text-slate-400">
                                          Completed: {new Date(topic.completed_at).toLocaleDateString()}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  {/* Toggle Button */}
                                  <button
                                    disabled={togglingLesson}
                                    onClick={() =>
                                      handleToggleLesson(
                                        selectedStudentDetail.user.id,
                                        modalGrade,
                                        subj.subject_key,
                                        topic.title,
                                        topic.is_completed
                                      )
                                    }
                                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all disabled:opacity-50 ${
                                      topic.is_completed
                                        ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
                                        : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs'
                                    }`}
                                  >
                                    {topic.is_completed ? 'Mark Incomplete' : 'Mark Done ✓'}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : null}

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className="text-[11px] text-slate-400">
                Changes made here reflect in real-time on the mobile learning application.
              </span>
              <button
                onClick={() => setSelectedStudentDetail(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-colors"
              >
                Close Report Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
