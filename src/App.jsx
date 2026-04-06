import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'

export default function App() {
  const [session, setSession] = useState(null)
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('全て')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
  }, [])

  useEffect(() => {
    if (session) fetchTasks()
  }, [session])

  const fetchTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setTasks(data)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === '全て') return true
    if (filter === '未完了') return !task.completed
    if (filter === '完了') return task.completed
    return task.priority === filter
  })

  if (!session) return <Auth />

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0 }}>タスク管理</h1>
        <button onClick={handleLogout} style={{ padding: '8px 16px', cursor: 'pointer' }}>
          ログアウト
        </button>
      </div>

      <TaskForm user={session.user} onTaskAdded={fetchTasks} />

      <div style={{ display: 'flex', gap: '8px', marginBottom: '15px', flexWrap: 'wrap' }}>
        {['全て', '未完了', '完了', '高', '中', '低'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 12px',
              cursor: 'pointer',
              backgroundColor: filter === f ? '#333' : '#eee',
              color: filter === f ? 'white' : 'black',
              border: 'none',
              borderRadius: '20px',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <TaskList tasks={filteredTasks} onTaskUpdated={fetchTasks} />
    </div>
  )
}
