import { useState, useEffect, useCallback } from 'react';
import {
  TrashIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  EnvelopeIcon,
  UserIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  Squares2X2Icon,
  TableCellsIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';
import { contactService } from '../../../services/web/contactService';

const StatCard = ({ title, count, icon: Icon, iconBg, iconColor, filter, description, onClick, isActive, accentBorder }) => (
  <button 
    type="button"
    onClick={() => onClick(filter)}
    className={`w-full text-left bg-white rounded-2xl shadow-sm border p-5 cursor-pointer transition-all hover:shadow-md ${
      isActive 
        ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' 
        : 'border-slate-200/80 hover:border-slate-300'
    } ${accentBorder || ''}`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{title}</p>
        <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{count}</p>
        {description && (
          <p className="text-xs text-slate-400 mt-1">{description}</p>
        )}
      </div>
      <div className={`p-3 ${iconBg || 'bg-slate-100'} ${iconColor || 'text-slate-600'} rounded-2xl`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  </button>
);

const AdminContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contactToDelete, setContactToDelete] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [showContactDetail, setShowContactDetail] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replySubject, setReplySubject] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    replied: 0
  });

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 5000);
  };

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let data = [];
      
      try {
        switch(filterStatus) {
          case 'pending':
            data = await contactService.getPending();
            break;
          case 'replied':
            data = await contactService.getReplied();
            break;
          default:
            data = await contactService.getAll();
            break;
        }
        setContacts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching contacts:', err);
        // Check if it's a 500 error or connection error
        if (err.response?.status === 500 || err.code === 'ERR_NETWORK') {
          setError('Contact service is currently unavailable. Please try again later.');
          setContacts([]);
        } else {
          setError('Failed to load contacts. Please try again.');
          setContacts([]);
        }
        // Don't re-throw, just handle gracefully
      }
      
      // Fetch stats - don't let stats failure affect the main data
      try {
        const statsData = await contactService.getStats();
        setStats({
          total: statsData.total || 0,
          pending: statsData.pending || 0,
          replied: statsData.replied || 0
        });
      } catch (statsError) {
        console.error('Error fetching stats:', statsError);
        // Set default stats on error
        setStats({
          total: contacts.length || 0,
          pending: contacts.filter(c => !c.replied).length || 0,
          replied: contacts.filter(c => c.replied).length || 0
        });
      }
    } catch (error) {
      console.error('Error in fetchContacts:', error);
      setError('Failed to load contacts. Please try again.');
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, contacts.length]);

  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      if (!mounted) return;
      await fetchContacts();
    };
    loadData();
    return () => {
      mounted = false;
    };
  }, [filterStatus, fetchContacts]);

  const handleDelete = async (id) => {
    try {
      setDeleteLoading(true);
      await contactService.delete(id);
      await fetchContacts();
      setShowDeleteModal(false);
      setContactToDelete(null);
      showNotification('success', 'Contact deleted successfully');
    } catch (error) {
      console.error('Error deleting contact:', error);
      if (error.response?.status === 500) {
        showNotification('error', 'Failed to delete contact. Server error.');
      } else {
        showNotification('error', 'Failed to delete contact');
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleViewContact = (contact) => {
    setSelectedContact(contact);
    setReplySubject(`Re: ${contact.subject || 'Your Inquiry'}`);
    setReplyMessage(`Hello ${contact.name},\n\nThank you for reaching out to KahaniLand.\n\nBest regards,\nKahaniLand Team`);
    setShowReplyBox(false);
    setShowContactDetail(true);
  };

  const handleOpenReply = (contact) => {
    setSelectedContact(contact);
    setReplySubject(`Re: ${contact.subject || 'Your Inquiry'}`);
    setReplyMessage(`Hello ${contact.name},\n\nThank you for reaching out to KahaniLand.\n\nBest regards,\nKahaniLand Team`);
    setShowReplyBox(true);
    setShowContactDetail(true);
  };

  const handleSendReply = async () => {
    if (!replySubject.trim() || !replyMessage.trim()) {
      showNotification('error', 'Please enter both subject and message to reply');
      return;
    }

    try {
      setSendingReply(true);
      await contactService.sendReply(selectedContact.id, {
        subject: replySubject.trim(),
        message: replyMessage.trim()
      });
      showNotification('success', `Reply message sent successfully to ${selectedContact.email}!`);
      setShowReplyBox(false);
      setShowContactDetail(false);
      setContacts(prev => prev.map(c => c.id === selectedContact.id ? { ...c, replied: 1, status: 'read' } : c));
      setStats(prev => ({
        ...prev,
        pending: Math.max(0, prev.pending - 1),
        replied: prev.replied + 1
      }));
    } catch (err) {
      console.error('Failed to send reply:', err);
      showNotification('error', err.response?.data?.error || err.message || 'Failed to send reply.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleFilterClick = (filter) => {
    setFilterStatus(filter);
    setSearchTerm('');
    setError(null);
  };

  const handleRetry = () => {
    fetchContacts();
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Contact Messages</h1>
            <p className="text-gray-500 mt-1">Manage inquiries and messages from visitors</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-700 font-semibold">Loading messages...</p>
          <p className="text-gray-400 text-sm mt-1">Please wait while visitor inquiries are retrieved</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ExclamationCircleIcon className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Something went wrong</h3>
          <p className="text-gray-500 mb-6">{error}</p>
          <button
            onClick={handleRetry}
            className="px-6 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2 mx-auto"
          >
            <ArrowPathIcon className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notification Toast */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center space-x-3 max-w-md ${
          notification.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircleIcon className="w-6 h-6 text-green-600 flex-shrink-0" />
          ) : (
            <ExclamationCircleIcon className="w-6 h-6 text-red-600 flex-shrink-0" />
          )}
          <span className={notification.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {notification.message}
          </span>
          <button
            onClick={() => setNotification({ show: false, type: '', message: '' })}
            className="ml-auto text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Contact Messages</h1>
          <p className="text-slate-500 mt-1 text-sm">Review visitor feedback, partnership requests, and support queries</p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-200/60 p-1 rounded-xl border border-slate-200/80 self-start sm:self-auto">
          <button 
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'grid' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Squares2X2Icon className="w-4 h-4" />
            Grid
          </button>
          <button 
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'table' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TableCellsIcon className="w-4 h-4" />
            Table
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="All Inquiries"
          count={stats.total}
          icon={EnvelopeIcon}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          accentBorder="border-t-4 border-t-blue-500"
          filter="all"
          description="Total messages received"
          onClick={handleFilterClick}
          isActive={filterStatus === 'all'}
        />
        <StatCard
          title="Pending Attention"
          count={stats.pending}
          icon={ClockIcon}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          accentBorder="border-t-4 border-t-amber-500"
          filter="pending"
          description="Awaiting admin response"
          onClick={handleFilterClick}
          isActive={filterStatus === 'pending'}
        />
        <StatCard
          title="Replied & Resolved"
          count={stats.replied}
          icon={CheckCircleIcon}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          accentBorder="border-t-4 border-t-emerald-500"
          filter="replied"
          description="Completed inquiries"
          onClick={handleFilterClick}
          isActive={filterStatus === 'replied'}
        />
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="flex-1 relative w-full">
          <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search contacts by name, email, or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200/80 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-sm transition-all"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto text-xs font-medium text-slate-500">
          <span className="px-3 py-1.5 bg-slate-100 rounded-lg text-slate-600">
            {filteredContacts.length} {filteredContacts.length === 1 ? 'message' : 'messages'}
          </span>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        filteredContacts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-200/80">
            <EnvelopeIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-700 font-semibold text-base">No contact messages found</p>
            <p className="text-slate-400 text-xs mt-1">Try switching filter tabs or clearing your search term</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredContacts.map((contact) => (
              <div 
                key={contact.id} 
                className={`bg-white rounded-2xl shadow-sm border transition-all hover:shadow-md overflow-hidden flex flex-col justify-between group ${
                  contact.status === 'pending' || !contact.replied 
                    ? 'border-amber-200/80 hover:border-amber-300' 
                    : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0">
                        {contact.name?.charAt(0).toUpperCase() || 'V'}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 text-sm truncate">{contact.name}</h3>
                        <p className="text-xs text-slate-400 truncate">{contact.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => handleOpenReply(contact)}
                        className="p-1.5 bg-slate-100/70 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg text-slate-500 transition-colors"
                        title="Send Reply"
                      >
                        <PaperAirplaneIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewContact(contact)}
                        className="p-1.5 bg-slate-100/70 hover:bg-blue-50 hover:text-blue-600 rounded-lg text-slate-500 transition-colors"
                        title="View Details"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setContactToDelete(contact);
                          setShowDeleteModal(true);
                        }}
                        className="p-1.5 bg-slate-100/70 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-500 transition-colors"
                        title="Delete Contact"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Subject</span>
                      <span className="text-slate-800 font-medium truncate max-w-[170px]">
                        {contact.subject || 'No subject'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Status</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
                        contact.replied 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80' 
                          : 'bg-amber-50 text-amber-700 border-amber-200/80'
                      }`}>
                        {contact.replied ? '✓ Replied' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Received</span>
                      <span className="text-slate-600 font-medium">{new Date(contact.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    {contact.message && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-100">
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                          {contact.message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/70 border-b border-slate-200/80">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">S.No</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContacts.map((contact, index) => (
                  <tr key={contact.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4 text-xs font-semibold text-slate-400">{index + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-8 h-8 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-sm">
                          {contact.name?.charAt(0).toUpperCase() || 'V'}
                        </div>
                        <span className="text-sm font-semibold text-slate-900">{contact.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500 font-medium">{contact.email}</td>
                    <td className="px-5 py-4 text-xs text-slate-700 font-medium">{contact.subject || 'No subject'}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
                        contact.replied ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80' : 'bg-amber-50 text-amber-700 border-amber-200/80'
                      }`}>
                        {contact.replied ? '✓ Replied' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500 font-medium">
                      {new Date(contact.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5">
                      <button 
                        onClick={() => handleOpenReply(contact)}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Send Reply"
                      >
                        <PaperAirplaneIcon className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleViewContact(contact)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setContactToDelete(contact);
                          setShowDeleteModal(true);
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredContacts.length === 0 && (
            <div className="text-center py-16">
              <EnvelopeIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No contacts found matching your criteria</p>
            </div>
          )}
        </div>
      )}

      {/* View Contact Detail Modal */}
      {showContactDetail && selectedContact && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-800">Contact Details</h3>
              </div>
              <button
                onClick={() => setShowContactDetail(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <UserIcon className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-800">{selectedContact.name}</h4>
                  <p className="text-gray-500">{selectedContact.email}</p>
                </div>
              </div>

              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subject</span>
                  <span className="text-gray-700 font-medium">{selectedContact.subject || 'No subject'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    selectedContact.replied ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {selectedContact.replied ? '✓ Replied' : 'Pending'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Received</span>
                  <span className="text-gray-700">{new Date(selectedContact.created_at).toLocaleString()}</span>
                </div>
              </div>

              {selectedContact.message && (
                <div className="border-t pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedContact.message}</p>
                  </div>
                </div>
              )}
              {/* Reply Section */}
              {showReplyBox && (
                <div className="border-t pt-4 mt-2 space-y-3 bg-slate-50/90 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      <PaperAirplaneIcon className="w-4 h-4 text-emerald-600" />
                      Send Reply to {selectedContact.email}
                    </h5>
                    <button
                      type="button"
                      onClick={() => setShowReplyBox(false)}
                      className="text-xs text-slate-500 hover:text-slate-800 underline"
                    >
                      Cancel
                    </button>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
                    <input
                      type="text"
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      placeholder="Reply Subject"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
                    <textarea
                      rows={4}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                      placeholder="Type your reply message..."
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowReplyBox(false)}
                      disabled={sendingReply}
                      className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSendReply}
                      disabled={sendingReply}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                    >
                      {sendingReply ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <PaperAirplaneIcon className="w-3.5 h-3.5" />
                          <span>Send Reply</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2 pt-4 border-t mt-4">
              <button
                type="button"
                onClick={() => {
                  setShowContactDetail(false);
                  setShowReplyBox(false);
                  setContactToDelete(selectedContact);
                  setShowDeleteModal(true);
                }}
                className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <TrashIcon className="w-4 h-4" />
                Delete
              </button>
              <div className="flex items-center gap-2">
                {!showReplyBox && (
                  <button
                    type="button"
                    onClick={() => setShowReplyBox(true)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <PaperAirplaneIcon className="w-4 h-4" />
                    Reply / Send Message
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowContactDetail(false);
                    setShowReplyBox(false);
                  }}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-xs font-semibold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && contactToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-2">Delete Contact</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the contact from "{contactToDelete.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setContactToDelete(null);
                }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(contactToDelete.id)}
                disabled={deleteLoading}
                className={`px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors ${
                  deleteLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {deleteLoading ? (
                  <span className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Deleting...</span>
                  </span>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContacts;