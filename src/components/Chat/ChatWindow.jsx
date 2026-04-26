
// import { useState, useEffect, useRef } from 'react'
// import api from '../../utils/api'
// import { useAuth } from '../../context/AuthContext'
// import { useSocket } from '../../context/SocketContext'
// import styles from './ChatWindow.module.css'

// export default function ChatWindow({ selectedUser }) {
//   const { user } = useAuth()
//   const { socket } = useSocket()

//   const [messages, setMessages] = useState([])
//   const [input, setInput] = useState('')
//   const [loading, setLoading] = useState(false)
//   const [typing, setTyping] = useState(false)

//   const bottomRef = useRef(null)
//   const typingTimeoutRef = useRef(null)

//   // =========================
//   // 📥 LOAD MESSAGES
//   // =========================
//   useEffect(() => {
//     if (!selectedUser) return

//     setMessages([])
//     setLoading(true)

//     api.get(`/messages/${selectedUser._id}`)
//       .then(res => {
//         setMessages(res.data.messages)
//         socket?.emit('message:read', { senderId: selectedUser._id })
//       })
//       .catch(console.error)
//       .finally(() => setLoading(false))

//   }, [selectedUser?._id])

//   // =========================
//   // 📜 AUTO SCROLL (SMART)
//   // =========================
//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }, [messages, typing])

//   // =========================
//   // 📡 SOCKET EVENTS
//   // =========================
//   useEffect(() => {
//     if (!socket || !selectedUser) return

//     const handleReceive = (msg) => {
//       if (
//         (msg.sender._id === selectedUser._id && msg.receiver._id === user._id) ||
//         (msg.sender._id === user._id && msg.receiver._id === selectedUser._id)
//       ) {
//         setMessages(prev => [...prev, msg])
//         socket.emit('message:read', { senderId: selectedUser._id })
//       }
//     }

//     const handleSent = (msg) => {
//       setMessages(prev => {
//         const exists = prev.find(m => m._id === msg._id)
//         return exists ? prev : [...prev, msg]
//       })
//     }

//     // ✅ delivered tick
//     const handleDelivered = ({ messageId }) => {
//       setMessages(prev =>
//         prev.map(m =>
//           m._id === messageId ? { ...m, delivered: true } : m
//         )
//       )
//     }

//     // ✅ read tick (blue)
//     const handleRead = () => {
//       setMessages(prev =>
//         prev.map(m =>
//           m.sender._id === user._id ? { ...m, read: true } : m
//         )
//       )
//     }

//     const handleTypingStart = ({ userId }) => {
//       if (userId === selectedUser._id) setTyping(true)
//     }

//     const handleTypingStop = ({ userId }) => {
//       if (userId === selectedUser._id) setTyping(false)
//     }

//     socket.on('message:receive', handleReceive)
//     socket.on('message:sent', handleSent)
//     socket.on('message:delivered', handleDelivered)
//     socket.on('message:read_ack', handleRead)
//     socket.on('typing:start', handleTypingStart)
//     socket.on('typing:stop', handleTypingStop)

//     return () => {
//       socket.off('message:receive', handleReceive)
//       socket.off('message:sent', handleSent)
//       socket.off('message:delivered', handleDelivered)
//       socket.off('message:read_ack', handleRead)
//       socket.off('typing:start', handleTypingStart)
//       socket.off('typing:stop', handleTypingStop)
//     }

//   }, [socket, selectedUser?._id])

//   // =========================
//   // ⌨️ TYPING
//   // =========================
//   const handleInputChange = (e) => {
//     setInput(e.target.value)

//     socket?.emit('typing:start', { receiverId: selectedUser._id })

//     clearTimeout(typingTimeoutRef.current)

//     typingTimeoutRef.current = setTimeout(() => {
//       socket?.emit('typing:stop', { receiverId: selectedUser._id })
//     }, 1200)
//   }

//   // =========================
//   // 📤 SEND
//   // =========================
//   const sendMessage = () => {
//     if (!input.trim()) return

//     socket?.emit('message:send', {
//       receiverId: selectedUser._id,
//       content: input.trim(),
//     })

//     socket?.emit('typing:stop', { receiverId: selectedUser._id })

//     setInput('')
//   }

//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault()
//       sendMessage()
//     }
//   }

//   // =========================
//   // 🧠 HELPERS
//   // =========================
//   const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??'

//   const formatTime = (date) =>
//     new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

//   const lastSeenText = () => {
//     if (selectedUser.isOnline) return "Online"
//     if (!selectedUser.lastSeen) return "Offline"

//     const diff = Math.floor((Date.now() - new Date(selectedUser.lastSeen)) / 60000)

//     if (diff < 1) return "last seen just now"
//     if (diff < 60) return `last seen ${diff} min ago`
//     return `last seen ${Math.floor(diff / 60)} hr ago`
//   }

//   // =========================
//   // 🎨 UI
//   // =========================
//   if (!selectedUser) {
//     return <div className={styles.empty}>Select a chat</div>
//   }

//   return (
//     <div className={styles.window}>

//       {/* HEADER */}
//       <div className={styles.header}>
//         <div className="avatar">{getInitials(selectedUser.username)}</div>
//         <div>
//           <p>{selectedUser.username}</p>
//           <span>{typing ? "typing..." : lastSeenText()}</span>
//         </div>
//       </div>

//       {/* MESSAGES */}
//       <div className={styles.messages}>
//         {loading && <p>Loading...</p>}

//         {messages.map(msg => {
//           const isMe = msg.sender._id === user._id

//           return (
//             <div key={msg._id} className={isMe ? styles.mine : styles.theirs}>
//               <div className={styles.bubble}>
//                 <p>{msg.content}</p>

//                 <span className={styles.time}>
//                   {formatTime(msg.createdAt)}

//                   {isMe && (
//                     <span style={{ marginLeft: 5 }}>
//                       {msg.read ? "✔✔" : msg.delivered ? "✔✔" : "✔"}
//                     </span>
//                   )}
//                 </span>

//               </div>
//             </div>
//           )
//         })}

//         {typing && <p className={styles.typing}>typing...</p>}

//         <div ref={bottomRef} />
//       </div>

//       {/* INPUT */}
//       <div className={styles.inputRow}>
//         <textarea
//           value={input}
//           onChange={handleInputChange}
//           onKeyDown={handleKeyDown}
//           placeholder="Type a message..."
//         />

//         <button onClick={sendMessage}>➤</button>
//       </div>

//     </div>
//   )
// }
import { useState, useEffect, useRef } from 'react'
import api from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import styles from './ChatWindow.module.css'

export default function ChatWindow({ selectedUser }) {
  const { user } = useAuth()
  const { socket } = useSocket()

  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [typing, setTyping] = useState(false)

  const bottomRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  // =========================
  // 📥 LOAD MESSAGES
  // =========================
  useEffect(() => {
    if (!selectedUser) return

    setMessages([])
    setLoading(true)

    api.get(`/messages/${selectedUser._id}`)
      .then(res => {
        setMessages(res.data.messages)
        socket?.emit('message:read', { senderId: selectedUser._id })
      })
      .catch(console.error)
      .finally(() => setLoading(false))

  }, [selectedUser?._id])

  // =========================
  // 📜 AUTO SCROLL
  // =========================
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  // =========================
  // 📡 SOCKET EVENTS
  // =========================
  useEffect(() => {
    if (!socket || !selectedUser) return

    const handleReceive = (msg) => {
      if (
        (msg.sender._id === selectedUser._id && msg.receiver._id === user._id) ||
        (msg.sender._id === user._id && msg.receiver._id === selectedUser._id)
      ) {
        setMessages(prev => [...prev, msg])
        socket.emit('message:read', { senderId: selectedUser._id })
      }
    }

    const handleSent = (msg) => {
      setMessages(prev => {
        const exists = prev.find(m => m._id === msg._id)
        return exists ? prev : [...prev, msg]
      })
    }

    const handleRead = () => {
      setMessages(prev =>
        prev.map(m =>
          m.sender._id === user._id ? { ...m, read: true } : m
        )
      )
    }

    const handleTypingStart = ({ userId }) => {
      if (userId === selectedUser._id) setTyping(true)
    }

    const handleTypingStop = ({ userId }) => {
      if (userId === selectedUser._id) setTyping(false)
    }

    socket.on('message:receive', handleReceive)
    socket.on('message:sent', handleSent)
    socket.on('message:read_ack', handleRead)
    socket.on('typing:start', handleTypingStart)
    socket.on('typing:stop', handleTypingStop)

    return () => {
      socket.off('message:receive', handleReceive)
      socket.off('message:sent', handleSent)
      socket.off('message:read_ack', handleRead)
      socket.off('typing:start', handleTypingStart)
      socket.off('typing:stop', handleTypingStop)
    }

  }, [socket, selectedUser?._id])

  // =========================
  // ⌨️ TYPING
  // =========================
  const handleInputChange = (e) => {
    setInput(e.target.value)

    socket?.emit('typing:start', { receiverId: selectedUser._id })

    clearTimeout(typingTimeoutRef.current)

    typingTimeoutRef.current = setTimeout(() => {
      socket?.emit('typing:stop', { receiverId: selectedUser._id })
    }, 1200)
  }

  // =========================
  // 📤 SEND
  // =========================
  const sendMessage = () => {
    if (!input.trim()) return

    socket?.emit('message:send', {
      receiverId: selectedUser._id,
      content: input.trim(),
    })

    socket?.emit('typing:stop', { receiverId: selectedUser._id })

    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // =========================
  // 🧠 HELPERS
  // =========================
  const getInitials = (name) => name?.slice(0, 2).toUpperCase() || '??'

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const lastSeenText = () => {
    if (selectedUser.isOnline) return "Online"
    if (!selectedUser.lastSeen) return "Offline"

    const diff = Math.floor((Date.now() - new Date(selectedUser.lastSeen)) / 60000)

    if (diff < 1) return "last seen just now"
    if (diff < 60) return `last seen ${diff} min ago`
    return `last seen ${Math.floor(diff / 60)} hr ago`
  }

  // =========================
  // 🎨 UI
  // =========================
  if (!selectedUser) {
    return <div className={styles.empty}>Select a chat</div>
  }

  return (
    <div className={styles.window}>

      {/* HEADER */}
      <div className={styles.header}>
        <div className={styles.avatar}>
          {getInitials(selectedUser.username)}
        </div>

        <div>
          <p>{selectedUser.username}</p>
          <span>{typing ? "typing..." : lastSeenText()}</span>
        </div>
      </div>

      {/* MESSAGES */}
      <div className={styles.messages}>
        {loading && <p>Loading...</p>}

        {messages.map((msg, i) => {
          const isMe = msg.sender._id === user._id

          return (
            <div key={msg._id} className={`${styles.msgRow} ${isMe ? styles.mine : styles.theirs}`}>
              <div className={styles.bubble}>
                <p>{msg.content}</p>

                <div className={styles.meta}>
                  <span>{formatTime(msg.createdAt)}</span>

                  {isMe && (
                    <span className={styles.ticks}>
                      {msg.read ? "✔✔" : "✔"}
                    </span>
                  )}
                </div>

              </div>
            </div>
          )
        })}

        {typing && (
          <div className={`${styles.msgRow} ${styles.theirs}`}>
            <div className={`${styles.bubble} ${styles.typingBubble}`}>
              <span>.</span><span>.</span><span>.</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* INPUT */}
      <div className={styles.inputRow}>
        <textarea
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message"
          className={styles.textarea}
        />

        <button onClick={sendMessage} className={styles.sendBtn}>
          ➤
        </button>
      </div>

    </div>
  )
}