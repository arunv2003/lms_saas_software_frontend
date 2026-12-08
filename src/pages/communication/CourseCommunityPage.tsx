import React, { useEffect, useState, useRef } from 'react';
import {
  MessageSquare,
  Users,
  Send,
  HelpCircle,
  ThumbsUp,
  Plus,
  Paperclip,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { useAppSelector } from '../../store/index.js';
import { io, Socket } from 'socket.io-client';

interface ForumPost {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  upvotes: string[];
  replies: Array<{
    _id: string;
    authorId: { _id: string; firstName: string; lastName: string; avatarUrl?: string; role: string };
    content: string;
    createdAt: string;
  }>;
  authorId: { _id: string; firstName: string; lastName: string; avatarUrl?: string; role: string };
  createdAt: string;
}

interface ChatMessage {
  _id: string;
  senderId?: any;
  sender?: { _id: string; name: string; role?: string };
  message: string;
  createdAt: string;
}

export const CourseCommunityPage: React.FC<{ courseId?: string }> = ({ courseId }) => {
  const { user } = useAppSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState<'FORUM' | 'CHANNEL' | 'DIRECT'>('FORUM');

  // Courses list
  const [courses, setCourses] = useState<Array<{ _id: string; title: string }>>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courseId || '');

  // Forum state
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [replyText, setReplyText] = useState<{ [postId: string]: string }>({});
  const [openReplyBox, setOpenReplyBox] = useState<string | null>(null);

  // Chat Channel state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load available courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const endpoint = user?.role === 'STUDENT' ? '/student/courses' : '/teacher/courses';
        const res = await api.get(endpoint);
        const list = res.data?.data?.courses || res.data?.data || [];
        setCourses(list);
        if (list.length > 0 && !selectedCourseId) {
          setSelectedCourseId(list[0]._id);
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
      }
    };
    fetchCourses();
  }, [user]);

  // Connect Socket.IO
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect_error', (err) => {
      if (err?.message && err.message.includes('Authentication error')) {
        socket.disconnect();
      }
    });

    socket.on('receive_course_message', (msg: any) => {
      setChatMessages((prev) => [...prev, msg]);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });

    socket.on('forum_reply_added', ({ postId, reply }: any) => {
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, replies: [...p.replies, reply] } : p))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Join Room & fetch history when selectedCourseId changes
  useEffect(() => {
    if (!selectedCourseId) return;

    if (activeTab === 'FORUM') {
      fetchForumPosts(selectedCourseId);
    } else if (activeTab === 'CHANNEL') {
      fetchChatHistory(selectedCourseId);
      socketRef.current?.emit('join_course_room', { courseId: selectedCourseId });
    }
  }, [selectedCourseId, activeTab]);

  const fetchForumPosts = async (cId: string) => {
    try {
      setLoadingPosts(true);
      const res = await api.get(`/communication/courses/${cId}/forums`);
      setPosts(res.data.data || []);
    } catch (err) {
      console.error('Failed to load forum posts:', err);
    } finally {
      setLoadingPosts(false);
    }
  };

  const fetchChatHistory = async (cId: string) => {
    try {
      const res = await api.get('/communication/chat/messages', { params: { courseId: cId, limit: 50 } });
      setChatMessages(res.data.data || []);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim() || !selectedCourseId) return;

    try {
      const res = await api.post(`/communication/courses/${selectedCourseId}/forums`, {
        title: newTitle.trim(),
        content: newContent.trim(),
      });
      setPosts([res.data.data, ...posts]);
      setNewTitle('');
      setNewContent('');
    } catch (err) {
      console.error('Failed to post topic:', err);
    }
  };

  const handleReply = async (postId: string) => {
    const content = replyText[postId];
    if (!content?.trim() || !selectedCourseId) return;

    try {
      const res = await api.post(
        `/communication/courses/${selectedCourseId}/forums/${postId}/reply`,
        { content: content.trim() }
      );
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data.data : p)));
      setReplyText({ ...replyText, [postId]: '' });
      setOpenReplyBox(null);
    } catch (err) {
      console.error('Failed to reply:', err);
    }
  };

  const handleUpvote = async (postId: string) => {
    try {
      const res = await api.post(`/communication/forums/${postId}/upvote`);
      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== postId) return p;
          const currentUserId = user?.id || '';
          const hasUpvoted = p.upvotes.includes(currentUserId);
          return {
            ...p,
            upvotes: hasUpvoted
              ? p.upvotes.filter((id) => id !== currentUserId)
              : [...p.upvotes, currentUserId],
          };
        })
      );
    } catch (err) {
      console.error('Failed to upvote:', err);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !selectedCourseId) return;

    socketRef.current?.emit('send_course_message', {
      courseId: selectedCourseId,
      message: inputMessage.trim(),
    });
    setInputMessage('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Course Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 font-heading">Course Community & Discussions</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Collaborate with peers, ask questions, and chat live in course discussion rooms.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-600">Select Course:</label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('FORUM')}
          className={`pb-3 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'FORUM'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Discussion Forum & Q&A</span>
        </button>
        <button
          onClick={() => setActiveTab('CHANNEL')}
          className={`pb-3 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'CHANNEL'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Live Course Chat Room</span>
        </button>
      </div>

      {/* TAB 1: DISCUSSION FORUM */}
      {activeTab === 'FORUM' && (
        <div className="space-y-6">
          {/* Post Question Form */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              <span>Ask a Question or Start a Discussion</span>
            </h3>

            <form onSubmit={handleCreatePost} className="space-y-3">
              <input
                type="text"
                placeholder="Topic Title (e.g. How does Redis adapter handle reconnects?)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                required
              />
              <textarea
                placeholder="Describe your question or discussion context..."
                rows={3}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  Post Topic
                </button>
              </div>
            </form>
          </div>

          {/* Posts List */}
          {loadingPosts ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading discussions...</div>
          ) : posts.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 text-xs text-slate-400">
              No discussions in this course yet. Be the first to start a conversation!
            </div>
          ) : (
            posts.map((post) => (
              <div key={post._id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{post.title}</h3>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                      <span>Posted by {post.authorId?.firstName} {post.authorId?.lastName}</span>
                      <span>•</span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleUpvote(post._id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 transition cursor-pointer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{post.upvotes.length}</span>
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap">{post.content}</p>

                {/* Replies Accordion */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      Replies ({post.replies?.length || 0})
                    </span>
                    <button
                      onClick={() => setOpenReplyBox(openReplyBox === post._id ? null : post._id)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                    >
                      {openReplyBox === post._id ? 'Cancel' : 'Reply'}
                    </button>
                  </div>

                  {openReplyBox === post._id && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write your reply..."
                        value={replyText[post._id] || ''}
                        onChange={(e) => setReplyText({ ...replyText, [post._id]: e.target.value })}
                        className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        onClick={() => handleReply(post._id)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  )}

                  {post.replies?.map((rep) => (
                    <div key={rep._id} className="bg-slate-50/70 p-3.5 rounded-2xl text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">
                          {rep.authorId?.firstName} {rep.authorId?.lastName}
                          {rep.authorId?.role === 'TEACHER' && (
                            <span className="ml-1.5 px-1.5 py-0.5 text-[9px] bg-emerald-100 text-emerald-800 rounded-md font-black">
                              Instructor
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-600">{rep.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: LIVE COURSE CHAT ROOM */}
      {activeTab === 'CHANNEL' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col h-[550px] overflow-hidden">
          {/* Channel Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              <h3 className="font-bold text-slate-900 text-sm">Real-time Course Room</h3>
            </div>
            <span className="text-xs text-slate-400">Socket.IO Active</span>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {chatMessages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No chat messages yet in this room. Say hello!
              </div>
            ) : (
              chatMessages.map((msg, index) => {
                const sender = msg.sender || msg.senderId;
                const isMe = sender?._id === user?.id;
                return (
                  <div key={msg._id || index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-slate-400 font-medium mb-1">
                      {isMe ? 'You' : `${sender?.name || sender?.firstName || 'User'}`} •{' '}
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm ${
                        isMe
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-slate-100 text-slate-800 rounded-bl-none'
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 flex gap-2 bg-white">
            <input
              type="text"
              placeholder="Type message to course members..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default CourseCommunityPage;
