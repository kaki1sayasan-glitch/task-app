import { useState, useRef } from 'react'
import { supabase } from '../supabaseClient'

export default function TaskForm({ user, onTaskAdded }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('中')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('お使いのブラウザは音声入力に対応していません')
      return
    }
    const recognition = new SpeechRecognition()
    recognitionRef.current = recognition
    recognition.lang = 'ja-JP'
    recognition.start()
    setListening(true)
    recognition.onresult = (e) => {
  setTitle(e.results[0][0].transcript)
  setListening(false)
  recognition.onresult = null
  recognition.abort()
  recognitionRef.current = null
}

    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

        // 音声認識を強制停止（onresultを先にクリアして上書き防止）
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null
      recognitionRef.current.abort()
      recognitionRef.current = null
    }

    setListening(false)
    setLoading(true)

    const { error } = await supabase.from('tasks').insert([{
      user_id: user.id,
      title,
      description,
      due_date: dueDate || null,
      priority,
    }])
    if (!error) {
      setTitle('')
      setDescription('')
      setDueDate('')
      setPriority('中')
      onTaskAdded()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h3>タスクを追加</h3>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
        <input
          type="text"
          placeholder="タスク名"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ flex: 1, padding: '8px', fontSize: '16px' }}
          required
        />
        <button
          type="button"
          onClick={startVoiceInput}
          style={{ padding: '8px 12px', fontSize: '20px', cursor: 'pointer' }}
        >
          {listening ? '🔴' : '🎤'}
        </button>
      </div>
      <textarea
        placeholder="詳細（任意）"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        style={{ width: '100%', padding: '8px', fontSize: '16px', marginBottom: '10px' }}
        rows={2}
      />
      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          style={{ padding: '8px', fontSize: '16px' }}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          style={{ padding: '8px', fontSize: '16px' }}
        >
          <option value="高">🔴 高</option>
          <option value="中">🟡 中</option>
          <option value="低">🟢 低</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={loading}
        style={{ width: '100%', padding: '10px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px' }}
      >
        {loading ? '追加中...' : '追加する'}
      </button>
    </form>
  )
}
