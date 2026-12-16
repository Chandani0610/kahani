import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import appUserService from '../../../services/mobile/appUserService';
import {
  DevicePhoneMobileIcon,
  MagnifyingGlassIcon,
  TrashIcon,
  PencilIcon,
  PlusIcon,
  XMarkIcon,
  ArrowPathIcon,
  UserGroupIcon,
  CreditCardIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

const EMPTY_STUDENT_FORM = {
  name: '',
  class_level: 'nursery',
  age: 4,
  parent_name: '',
  parent_phone: '',
  email: '',
  stars_earned: 0,
  status: 'active',
  password: '',
};

export default function AdminAppUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total_users: 0,
    active_users: 0,
    total_stars_earned: 0,
    active_classes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_STUDENT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [classFilter, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (classFilter !== 'all') filters.class_level = classFilter;
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (search.trim()) filters.search = search.trim();

      const res = await appUserService.getAppUsers(filters);
      if (res.success) {
        setUsers(res.data);
        if (res.stats) setStats(res.stats);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch mobile app users' });
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await appUserService.toggleStatus(id, nextStatus);
      setMessage({ type: 'success', text: `User status changed to ${nextStatus}` });
      fetchUsers();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to change status' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this app user?')) return;
    try {
      await appUserService.deleteAppUser(id);
      setMessage({ type: 'success', text: 'App user deleted' });
      fetchUsers();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to delete app user' });
    }
  };

  // Open Add Student Modal
  const handleAddStudent = () => {
    setEditingUser(null);
    setFormData(EMPTY_STUDENT_FORM);
    setFormError('');
    setShowModal(true);
  };

  // Open Edit Student Modal
  const handleEditStudent = (student) => {
    setEditingUser(student);
    setFormData({
      name: student.name || '',
      class_level: student.class_level || 'nursery',
      age: student.age || 4,
      parent_name: student.parent_name || '',
      parent_phone: student.phone || student.parent_phone || '',
      email: student.email || '',
      stars_earned: student.stars_earned || 0,
      status: student.status || 'active',
      password: '',
    });
    setFormError('');
    setShowModal(true);
  };

  // Handle Form Change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormError('');
  };

  // Submit Student (Add or Edit)
  const handleSubmitStudent = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Student name is required');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      if (editingUser) {
        await appUserService.updateAppUser(editingUser.id, {
          name: formData.name.trim(),
          class_level: formData.class_level,
          age: Number(formData.age) || 4,
          parent_name: formData.parent_name || null,
          parent_phone: formData.parent_phone || null,
          phone: formData.parent_phone || null,
          email: formData.email || null,
          stars_earned: Number(formData.stars_earned) || 0,
          status: formData.status,
        });
        setMessage({ type: 'success', text: 'Student profile updated successfully' });
      } else {
        await appUserService.createAppUser({
          name: formData.name.trim(),
          class_level: formData.class_level,
          age: Number(formData.age) || 4,
          parent_name: formData.parent_name || null,
          parent_phone: formData.parent_phone || null,
          phone: formData.parent_phone || null,
          email: formData.email || null,
          password: formData.password || '123456',
        });
        setMessage({ type: 'success', text: 'Student enrolled successfully' });
      }

      setShowModal(false);
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.message || (editingUser ? 'Failed to update student' : 'Failed to create student'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <DevicePhoneMobileIcon className="w-7 h-7 text-emerald-600" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Mobile App Users (Kids & Students)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Separated from Web Admins: Manage React Native student profiles, enrolled class level, parent contacts, and quiz stars.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => navigate('/admin/subscription-users')}
            className="flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-200 transition-all"
          >
            <CreditCardIcon className="w-4 h-4 text-amber-600" />
            <span>Subscribed Users</span>
          </button>
          <button
            onClick={() => navigate('/admin/lesson-progress')}
            className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl border border-purple-200 transition-all"
          >
            <AcademicCapIcon className="w-4 h-4 text-purple-600" />
            <span>Curriculum Progress</span>
          </button>
          <button
            onClick={handleAddStudent}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add Student</span>
          </button>
          <button
            onClick={fetchUsers}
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
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Students</p>
          <p className="text-2xl font-black text-slate-800 mt-1">{stats.total_users || 0}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Active Students</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{stats.active_users || 0}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Total Stars Earned</p>
          <p className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1">
            ⭐ {stats.total_stars_earned || 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Enrolled Classes</p>
          <p className="text-2xl font-black text-purple-600 mt-1">{stats.active_classes || 0}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 w-full focus-within:bg-white focus-within:border-emerald-500">
            <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search by student name, parent phone..."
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

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none font-semibold text-slate-700"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="banned">Banned</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading mobile app users...</div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center">
            <UserGroupIcon className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">No mobile app users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Parent Details</th>
                  <th className="py-3 px-4">Stars</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Registered</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                          {u.name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{u.name}</p>
                          <p className="text-[10px] text-slate-400 font-normal">Age: {u.age || '—'}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-md bg-purple-50 text-purple-700">
                        {u.class_level}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-700">{u.parent_name || '—'}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{u.phone || u.parent_phone || 'No phone'}</p>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-amber-500">
                      ⭐ {u.stars_earned || 0}
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(u.id, u.status)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase transition-all ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                        title="Click to toggle status"
                      >
                        {u.status}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-slate-400">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => navigate(`/admin/lesson-progress?user_id=${u.id}`)}
                        className="p-1.5 text-slate-400 hover:text-purple-600 rounded-lg hover:bg-slate-100 transition-colors"
                        title="View Lesson Progress"
                      >
                        <AcademicCapIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditStudent(u)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-slate-100 transition-colors"
                        title="Edit Student"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                        title="Delete User"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-800">
                {editingUser ? 'Edit Student Profile' : 'Enroll New Student'}
              </h2>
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

            <form onSubmit={handleSubmitStudent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                  placeholder="e.g. Aarav Kumar"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class Level *</label>
                  <select
                    name="class_level"
                    value={formData.class_level}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 bg-white"
                  >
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

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleFormChange}
                    min="2"
                    max="16"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Name</label>
                  <input
                    type="text"
                    name="parent_name"
                    value={formData.parent_name}
                    onChange={handleFormChange}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Phone</label>
                  <input
                    type="tel"
                    name="parent_phone"
                    value={formData.parent_phone}
                    onChange={handleFormChange}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Student / Parent Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="parent@example.com"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stars Earned</label>
                  <input
                    type="number"
                    name="stars_earned"
                    value={formData.stars_earned}
                    onChange={handleFormChange}
                    min="0"
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="banned">Banned</option>
                  </select>
                </div>

                {!editingUser && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Password (App Login)</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleFormChange}
                      placeholder="Default: 123456"
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingUser ? 'Update Student' : 'Enroll Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
