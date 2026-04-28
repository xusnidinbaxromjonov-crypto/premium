import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  LayoutList, 
  ClipboardCheck, 
  Calendar,
  Search,
  LogIn,
  LogOut,
  User,
  Settings,
  Bell,
  ShieldCheck,
  Activity,
  Zap,
  Loader2
} from 'lucide-react';
import { supabase } from './supabaseClient';
import Auth from './components/Auth';
import './App.css';

const Navbar = ({ activeView, setView, onLogout, user }) => {
  return (
    <nav className="navbar">
      <div className="nav-content">
        <div className="nav-logo">
          <ClipboardCheck size={24} color="#6366f1" />
          <span>Nova Todo</span>
        </div>
        
        <div className="nav-links">
          <button 
            className={`nav-item ${activeView === 'tasks' ? 'active' : ''}`}
            onClick={() => setView('tasks')}
          >
            <LayoutList size={18} />
            <span>Tasks</span>
          </button>
          <button 
            className={`nav-item ${activeView === 'profile' ? 'active' : ''}`}
            onClick={() => setView('profile')}
          >
            <User size={18} />
            <span>Profile</span>
          </button>
        </div>

        <div className="nav-profile">
          <div className="avatar-sm">{user?.email?.charAt(0).toUpperCase() || 'U'}</div>
          <button className="logout-btn" onClick={onLogout} style={{ padding: '6px 10px' }}>
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </nav>
  );
};

const ProfileView = ({ user, todos = [] }) => {
  const completed = Array.isArray(todos) ? todos.filter(t => t?.completed).length : 0;
  const pending = Array.isArray(todos) ? todos.length - completed : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="glass-card profile-view"
    >
      <div className="profile-header">
        <div className="avatar-lg">{user?.email?.charAt(0).toUpperCase() || 'U'}</div>
        <div className="profile-info">
          <h2>{user?.email}</h2>
          <p>Member since {new Date(user?.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>

      <div className="profile-stats-grid">
        <div className="stat-card">
          <span className="stat-value">{todos.length}</span>
          <span className="stat-label">Total Tasks</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{completed}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{pending}</span>
          <span className="stat-label">Pending</span>
        </div>
      </div>

      <div className="settings-section">
        <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem' }}>Settings</h3>
        <div className="settings-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Bell size={18} color="#94a3b8" />
            <span>Notifications</span>
          </div>
          <input type="checkbox" defaultChecked />
        </div>
        <div className="settings-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldCheck size={18} color="#94a3b8" />
            <span>Privacy Mode</span>
          </div>
          <input type="checkbox" />
        </div>
        <div className="settings-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Activity size={18} color="#94a3b8" />
            <span>Show Statistics</span>
          </div>
          <input type="checkbox" defaultChecked />
        </div>
      </div>
    </motion.div>
  );
};

const App = () => {
  const [session, setSession] = useState(null);
  const [currentView, setCurrentView] = useState('tasks');
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all'); 
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch todos from Supabase
  useEffect(() => {
    if (session) {
      fetchTodos();
    } else {
      setTodos([]);
      setLoading(false);
    }
  }, [session]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTodos(data || []);
    } catch (err) {
      console.error('Error fetching todos:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentView('tasks');
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !session) return;

    const newTodo = {
      text: inputValue.trim(),
      completed: false,
      user_id: session.user.id
    };

    try {
      const { data, error } = await supabase
        .from('todos')
        .insert([newTodo])
        .select();

      if (error) throw error;
      if (data) {
        setTodos([data[0], ...todos]);
        setInputValue('');
      }
    } catch (err) {
      alert('Xatolik: ' + err.message + '\nIltimos, Supabase-da "todos" jadvali borligini tekshiring.');
    }
  };

  const toggleTodo = async (id, completed) => {
    try {
      const { error } = await supabase
        .from('todos')
        .update({ completed: !completed })
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.map(todo => 
        todo.id === id ? { ...todo, completed: !completed } : todo
      ));
    } catch (err) {
      console.error('Error toggling todo:', err.message);
    }
  };

  const deleteTodo = async (id) => {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      console.error('Error deleting todo:', err.message);
    }
  };

  const clearFinished = async () => {
    try {
      const completedIds = todos.filter(t => t.completed).map(t => t.id);
      if (completedIds.length === 0) return;

      const { error } = await supabase
        .from('todos')
        .delete()
        .in('id', completedIds);

      if (error) throw error;
      setTodos(todos.filter(t => !t.completed));
    } catch (err) {
      console.error('Error clearing finished:', err.message);
    }
  };

  const filteredTodos = todos.filter(todo => {
    const matchesFilter = 
      filter === 'all' ? true :
      filter === 'active' ? !todo.completed :
      todo.completed;
    
    const matchesSearch = todo.text.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const completedCount = Array.isArray(todos) ? todos.filter(t => t?.completed).length : 0;
  const progress = !Array.isArray(todos) || todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="content-wrapper">
      <Navbar 
        activeView={currentView} 
        setView={setCurrentView} 
        onLogout={handleLogout} 
        user={session.user} 
      />

      <div className="container">
        {currentView === 'tasks' ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card main-wrapper"
          >
            <header className="header">
              <div className="header-top">
                <div className="logo-section" style={{ width: '100%' }}>
                  <div className="icon-box">
                    <Activity size={28} color="#6366f1" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h1>Daily Quests</h1>
                        <div className="date-box">
                          <Zap size={14} fill="currentColor" />
                          <span>TODAY</span>
                        </div>
                      </div>
                      <div className="date-box">
                        <Calendar size={14} />
                        <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                    <p className="subtitle">You have {todos.length - completedCount} tasks to finish</p>
                  </div>
                </div>
              </div>

              <div className="stats-container">
                <div className="stats-labels">
                  <span>Task Completion</span>
                  <span>{progress}%</span>
                </div>
                <div className="progress-bar-bg">
                  <motion.div 
                    className="progress-bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>
            </header>

            <div className="controls">
              <form onSubmit={addTodo} className="input-group">
                <input 
                  type="text" 
                  placeholder="Create a new adventure..." 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
                <button type="submit" className="add-btn">
                  <Plus size={20} />
                  <span>Add</span>
                </button>
              </form>

              <div className="search-group">
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search your quests..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="filters">
              {['all', 'active', 'completed'].map((f) => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`filter-btn ${filter === f ? 'active' : ''}`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            <div className="todo-list">
              {loading ? (
                <div className="empty-state">
                  <Loader2 className="spinner" size={32} />
                  <p>Yuklanmoqda...</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filteredTodos.length > 0 ? (
                    filteredTodos.map((todo) => (
                      <motion.div
                        key={todo.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`todo-item ${todo.completed ? 'completed' : ''}`}
                      >
                        <button 
                          className="check-btn" 
                          onClick={() => toggleTodo(todo.id, todo.completed)}
                        >
                          {todo.completed ? (
                            <CheckCircle2 size={22} className="icon-success" />
                          ) : (
                            <Circle size={22} className="icon-muted" />
                          )}
                        </button>
                        
                        <span className="todo-text">{todo.text}</span>
                        
                        <button 
                          className="delete-btn"
                          onClick={() => deleteTodo(todo.id)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </motion.div>
                    ))
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="empty-state"
                    >
                      <LayoutList size={48} strokeWidth={1} />
                      <p>{searchQuery ? 'No matching quests' : 'All clear for now!'}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>

            <footer className="footer-stats">
              <span>{todos.length - completedCount} quests left</span>
              <button 
                className="clear-btn"
                onClick={clearFinished}
              >
                Clear Finished
              </button>
            </footer>
          </motion.div>
        ) : (
          <ProfileView user={session.user} todos={todos} />
        )}
      </div>
    </div>
  );
};

export default App;

