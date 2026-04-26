import { useState, useEffect, useCallback } from 'react'
import api from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import styles from './Sidebar.module.css'

export default function Sidebar({ onSelectUser, selectedUser, conversations, setConversations }) {
  const { user, logout } = useAuth()
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    api.get('/messages/conversations/list')
      .then(res => setConversations(res.data.conversations))
      .catch(console.error)
  }, [])

  useEffect(() => {
    if (search.trim().length < 2) {
      setSearchResults([])
      return
    }
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await api.get(`/users/search?q=${search.trim()}`)
        setSearchResults(res.data.users)
      } catch (_) {}
      finally { setSearching(false) }
    }, 400)
    return () => clearTimeout(t)
  }, [search])

  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??'

  const formatTime = (date) => {
    if (!date) return ''
    const d = new Date(date)
    const now = new Date()
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  const displayList = search.trim().length >= 2 ? searchResults : conversations.map(c => c.user)

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="avatar" style={{ width: 36, height: 36, fontSize: 14 }}>
            {getInitials(user?.username)}
          </div>
          <span style={{ fontWeight: 600, fontSize: 15 }}>{user?.username}</span>
        </div>
        <button className={styles.logoutBtn} onClick={logout} title="Logout">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>

      <div className={styles.searchWrap}>
        <input
          className="input"
          style={{ paddingLeft: 36 }}
          placeholder="Search users..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      </div>

      {search.trim().length >= 2 && (
        <div className={styles.sectionLabel}>Search results</div>
      )}
      {search.trim().length === 0 && conversations.length > 0 && (
        <div className={styles.sectionLabel}>Messages</div>
      )}

      <div className={styles.list}>
        {searching && <p className={styles.hint}>Searching...</p>}

        {!searching && search.trim().length >= 2 && searchResults.length === 0 && (
          <p className={styles.hint}>No users found</p>
        )}

        {(search.trim().length >= 2 ? searchResults : conversations).map((item) => {
          const u = item.user || item
          const conv = item.user ? item : null
          const isSelected = selectedUser?._id === u._id

          return (
            <button
              key={u._id}
              className={`${styles.convItem} ${isSelected ? styles.active : ''}`}
              onClick={() => { onSelectUser(u); setSearch(''); setSearchResults([]) }}
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div className="avatar" style={{ width: 44, height: 44, fontSize: 16 }}>
                  {getInitials(u.username)}
                </div>
                {u.isOnline && (
                  <div className="online-dot" style={{ position: 'absolute', bottom: 1, right: 1 }} />
                )}
              </div>
              <div className={styles.convInfo}>
                <div className={styles.convTop}>
                  <span className={styles.convName}>{u.username}</span>
                  {conv && <span className={styles.convTime}>{formatTime(conv.lastMessage?.createdAt)}</span>}
                </div>
                {conv && (
                  <div className={styles.convBottom}>
                    <span className={styles.convLast}>
                      {conv.lastMessage?.content?.slice(0, 35) || ''}
                      {conv.lastMessage?.content?.length > 35 ? '...' : ''}
                    </span>
                    {conv.unreadCount > 0 && (
                      <span className={styles.unreadBadge}>{conv.unreadCount}</span>
                    )}
                  </div>
                )}
              </div>
            </button>
          )
        })}

        {search.trim().length === 0 && conversations.length === 0 && (
          <div className={styles.emptyState}>
            <p>No conversations yet</p>
            <p style={{ marginTop: 6, fontSize: 12 }}>Search for a user above to start chatting</p>
          </div>
        )}
      </div>
    </aside>
  )
}
