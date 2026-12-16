// src/pages/Admin/AdminQuiz.jsx
import { useState, useEffect } from 'react';
import quizService from '../../../services/mobile/quizService';
import classService from '../../../services/mobile/classService';
import {
  QuestionMarkCircleIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ChartBarIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

export default function AdminQuiz() {
  const [activeTab, setActiveTab] = useState('questions'); // 'questions' | 'progress'
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedSubject] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [progressSummary, setProgressSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [formData, setFormData] = useState({
    class_key: 'nursery',
    subject_key: 'quiz',
    level: '1',
    question: '',
    options: ['', '', '', ''],
    correct_answer: 0,
    explanation: '',
    emoji: '❓',
    hint: '',
    sort_order: 0,
    is_active: true,
  });

  useEffect(() => {
    fetchInitial();
  }, []);

  useEffect(() => {
    if (activeTab === 'questions') {
      fetchQuestions();
    } else {
      fetchProgress();
    }
  }, [activeTab, selectedClass, selectedSubject]);

  const fetchInitial = async () => {
    try {
      const clsRes = await classService.getAllClasses(false);
      if (clsRes.success) {
        setClasses(clsRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const cKey = selectedClass === 'all' ? '' : selectedClass;
      const sKey = selectedSubject === 'all' ? '' : selectedSubject;
      const res = await quizService.getQuestions(cKey, sKey, true);
      if (res.success) {
        setQuestions(res.data);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch quiz questions' });
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    setLoading(true);
    try {
      const res = await quizService.getProgressSummary();
      if (res.success) {
        setProgressSummary(res.data);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch progress summary' });
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (idx, val) => {
    const updated = [...formData.options];
    updated[idx] = val;
    setFormData({ ...formData, options: updated });
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (formData.options.some((opt) => !opt.trim())) {
      setMessage({ type: 'error', text: 'Please fill in all 4 options' });
      return;
    }

    try {
      if (editingQuestion) {
        await quizService.updateQuestion(editingQuestion.id, formData);
        setMessage({ type: 'success', text: 'Question updated successfully!' });
      } else {
        await quizService.createQuestion(formData);
        setMessage({ type: 'success', text: 'Question created successfully!' });
      }
      setShowModal(false);
      fetchQuestions();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error saving question' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await quizService.deleteQuestion(id);
      setMessage({ type: 'success', text: 'Question deleted successfully' });
      fetchQuestions();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to delete question' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <QuestionMarkCircleIcon className="w-7 h-7 text-emerald-600" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Quizzes & Student Progress
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create interactive multiple-choice questions for each class and track student test performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'questions' && (
            <button
              onClick={() => {
                setEditingQuestion(null);
                setFormData({
                  class_key: selectedClass !== 'all' ? selectedClass : 'nursery',
                  subject_key: 'quiz',
                  level: '1',
                  question: '',
                  options: ['', '', '', ''],
                  correct_answer: 0,
                  explanation: '',
                  is_active: true,
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all"
            >
              <PlusIcon className="w-4 h-4" /> Add Question
            </button>
          )}

          <button
            onClick={() => (activeTab === 'questions' ? fetchQuestions() : fetchProgress())}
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

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('questions')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'questions'
              ? 'bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Questions Repository ({questions.length})
        </button>
        <button
          onClick={() => setActiveTab('progress')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'progress'
              ? 'bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Student Progress & Analytics
        </button>
      </div>

      {/* Filter Toolbar (Questions Tab) */}
      {activeTab === 'questions' && (
        <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Filter by Class:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500 font-semibold"
            >
              <option value="all">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.class_key}>
                  {c.class_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Content: Questions Tab */}
      {activeTab === 'questions' && (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading questions...</div>
          ) : questions.length === 0 ? (
            <div className="py-12 text-center">
              <QuestionMarkCircleIcon className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No questions found</p>
              <p className="text-xs text-slate-400 mt-1">Add questions to make tests interactive in the app.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-5 hover:bg-slate-50/50 transition-colors space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">#{idx + 1}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 uppercase">
                          {q.class_key}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 uppercase">
                          {q.subject_key}
                        </span>
                        <span className="text-[10px] text-slate-400">Level {q.level || '1'}</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <span className="text-base">{q.emoji || '❓'}</span>
                        <span>{q.question}</span>
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingQuestion(q);
                          setFormData({
                            class_key: q.class_key,
                            subject_key: q.subject_key,
                            level: q.level || '1',
                            question: q.question,
                            options: Array.isArray(q.options) ? q.options : ['', '', '', ''],
                            correct_answer: q.correct_answer || 0,
                            explanation: q.explanation || '',
                            emoji: q.emoji || '❓',
                            hint: q.hint || q.explanation || '',
                            sort_order: q.sort_order || 0,
                            is_active: q.is_active === 1 || q.is_active === true,
                          });
                          setShowModal(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(q.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Options List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
                    {Array.isArray(q.options) &&
                      q.options.map((opt, oIdx) => {
                        const isCorrect = q.correct_answer === oIdx;
                        return (
                          <div
                            key={oIdx}
                            className={`p-2.5 rounded-xl text-xs flex items-center gap-2 border transition-all ${
                              isCorrect
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                                : 'bg-slate-50 border-slate-200/80 text-slate-600'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                                isCorrect ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="truncate">{opt}</span>
                            {isCorrect && (
                              <span className="ml-auto text-[10px] text-emerald-600 uppercase font-black">
                                ✓ Correct
                              </span>
                            )}
                          </div>
                        );
                      })}
                  </div>

                  {q.explanation && (
                    <p className="text-[11px] text-slate-500 italic bg-slate-50/80 p-2 rounded-lg border border-slate-100">
                      💡 <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content: Progress Tab */}
      {activeTab === 'progress' && (
        <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ChartBarIcon className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-800">Quiz Completion by Class & Subject</h2>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading analytics...</div>
          ) : progressSummary.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No quiz attempts recorded yet from the mobile app.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-400 border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Total Attempts</th>
                    <th className="py-3 px-4">Average Score</th>
                    <th className="py-3 px-4">Top Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {progressSummary.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-bold text-slate-800 uppercase">{item.class_key}</td>
                      <td className="py-3.5 px-4 capitalize font-semibold">{item.subject_key}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{item.total_attempts}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-emerald-600">{item.avg_percentage}%</span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">{item.highest_score} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal: Add/Edit Question */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-800">
              {editingQuestion ? 'Edit Quiz Question' : 'Create Quiz Question'}
            </h3>
            <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Class</label>
                  <select
                    value={formData.class_key}
                    onChange={(e) => setFormData({ ...formData, class_key: e.target.value })}
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.class_key}>
                        {c.class_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700">Subject Key</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. english, maths, quiz"
                    value={formData.subject_key}
                    onChange={(e) => setFormData({ ...formData, subject_key: e.target.value })}
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Question Text</label>
                <textarea
                  rows="2"
                  required
                  placeholder="Enter the quiz question here..."
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div className="space-y-2">
                <label className="font-semibold text-slate-700 flex items-center justify-between">
                  <span>Options (Select the correct radio button)</span>
                  <span className="text-[10px] text-emerald-600 font-bold">Green = Correct</span>
                </label>

                {formData.options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correct_answer"
                      checked={formData.correct_answer === idx}
                      onChange={() => setFormData({ ...formData, correct_answer: idx })}
                      className="w-4 h-4 text-emerald-600"
                    />
                    <span className="font-mono font-bold text-slate-400 w-4">
                      {String.fromCharCode(65 + idx)}:
                    </span>
                    <input
                      type="text"
                      required
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      className={`w-full p-2 rounded-xl border outline-none text-xs ${
                        formData.correct_answer === idx
                          ? 'border-emerald-400 bg-emerald-50/50'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Question Emoji</label>
                  <input
                    type="text"
                    placeholder="☀️, 🐱, 🍎, etc."
                    value={formData.emoji}
                    onChange={(e) => setFormData({ ...formData, emoji: e.target.value })}
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Sort Order</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Explanation / Hint (Optional)</label>
                <input
                  type="text"
                  placeholder="Why is this the correct answer?"
                  value={formData.explanation || formData.hint}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value, hint: e.target.value })}
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
