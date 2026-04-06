import { supabase } from '../supabaseClient'

export default function TaskList({ tasks, onTaskUpdated }) {
  const toggleComplete = async (task) => {
    await supabase
      .from('tasks')
      .update({ completed: !task.completed })
      .eq('id', task.id)
    onTaskUpdated()
  }

  const deleteTask = async (id) => {
    await supabase.from('tasks').delete().eq('id', id)
    onTaskUpdated()
  }

  const priorityColor = { 高: '#ff4444', 中: '#ffaa00', 低: '#44aa44' }

  if (tasks.length === 0) {
    return <p style={{ textAlign: 'center', color: '#888' }}>タスクがありません。追加してみましょう！</p>
  }

  return (
    <div>
      {tasks.map((task) => (
        <div
          key={task.id}
          style={{
            padding: '12px',
            marginBottom: '10px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            opacity: task.completed ? 0.5 : 1,
            borderLeft: `4px solid ${priorityColor[task.priority]}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleComplete(task)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
            <div style={{ flex: 1 }}>
              <p style={{
                margin: 0,
                fontSize: '16px',
                textDecoration: task.completed ? 'line-through' : 'none',
                fontWeight: 'bold'
              }}>
                {task.title}
              </p>
              {task.description && (
                <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#666' }}>
                  {task.description}
                </p>
              )}
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px', fontSize: '13px', color: '#888' }}>
                {task.due_date && <span>📅 {task.due_date}</span>}
                <span>優先度: {task.priority}</span>
              </div>
            </div>
            <button
              onClick={() => deleteTask(task.id)}
              style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}
            >
              🗑️
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
