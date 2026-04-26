// import { useState, useEffect } from 'react'
// import { useSocket } from '../../context/SocketContext'
// import { useAuth } from '../../context/AuthContext'
// import Sidebar from './Sidebar'
// import ChatWindow from './ChatWindow'

// export default function ChatPage() {
//   const [selectedUser, setSelectedUser] = useState(null)
//   const [conversations, setConversations] = useState([])
//   const { socket } = useSocket()
//   const { user } = useAuth()

//   useEffect(() => {
//     if (!socket) return

//     const handleOnline = ({ userId, isOnline }) => {
//       setConversations(prev =>
//         prev.map(c => c.user._id === userId ? { ...c, user: { ...c.user, isOnline } } : c)
//       )
//       if (selectedUser?._id === userId) {
//         setSelectedUser(prev => ({ ...prev, isOnline }))
//       }
//     }

//     const handleOffline = ({ userId, lastSeen }) => {
//       setConversations(prev =>
//         prev.map(c => c.user._id === userId ? { ...c, user: { ...c.user, isOnline: false, lastSeen } } : c)
//       )
//       if (selectedUser?._id === userId) {
//         setSelectedUser(prev => ({ ...prev, isOnline: false, lastSeen }))
//       }
//     }

//     const handleNewMessage = (msg) => {
//       const otherId = msg.sender._id === user._id ? msg.receiver._id : msg.sender._id
//       const otherUser = msg.sender._id === user._id ? msg.receiver : msg.sender

//       setConversations(prev => {
//         const existing = prev.find(c => c.user._id === otherId)
//         if (existing) {
//           const updated = prev.filter(c => c.user._id !== otherId)
//           return [{ ...existing, lastMessage: msg, unreadCount: selectedUser?._id === otherId ? 0 : (existing.unreadCount || 0) + 1 }, ...updated]
//         }
//         return [{ user: otherUser, lastMessage: msg, unreadCount: selectedUser?._id === otherId ? 0 : 1 }, ...prev]
//       })
//     }

//     socket.on('user:online', handleOnline)
//     socket.on('user:offline', handleOffline)
//     socket.on('message:receive', handleNewMessage)
//     socket.on('message:sent', handleNewMessage)

//     return () => {
//       socket.off('user:online', handleOnline)
//       socket.off('user:offline', handleOffline)
//       socket.off('message:receive', handleNewMessage)
//       socket.off('message:sent', handleNewMessage)
//     }
//   }, [socket, selectedUser?._id, user?._id])

//   const handleSelectUser = (u) => {
//     setSelectedUser(u)
//     setConversations(prev =>
//       prev.map(c => c.user._id === u._id ? { ...c, unreadCount: 0 } : c)
//     )
//   }

//   return (
//     <div style={{ display: 'flex', height: '100vh', width: '100%' }}>
//       <Sidebar
//         onSelectUser={handleSelectUser}
//         selectedUser={selectedUser}
//         conversations={conversations}
//         setConversations={setConversations}
//       />
//       <ChatWindow
//         selectedUser={selectedUser}
//         onMessageSent={() => {}}
//       />
//     </div>
//   )
// }
// import { useState, useEffect } from 'react'
// import { useSocket } from '../../context/SocketContext'
// import { useAuth } from '../../context/AuthContext'
// import Sidebar from './Sidebar'
// import ChatWindow from './ChatWindow'

// export default function ChatPage() {
//   const [selectedUser, setSelectedUser] = useState(null)
//   const [conversations, setConversations] = useState([])
//   const { socket } = useSocket()
//   const { user } = useAuth()

//   useEffect(() => {
//     if (!socket) return

//     // ============================
//     // 🟢 ONLINE
//     // ============================
//     const handleOnline = ({ userId }) => {
//       setConversations(prev =>
//         prev.map(c =>
//           c.user._id === userId
//             ? { ...c, user: { ...c.user, isOnline: true } }
//             : c
//         )
//       )

//       if (selectedUser?._id === userId) {
//         setSelectedUser(prev => ({ ...prev, isOnline: true }))
//       }
//     }

//     // ============================
//     // 🔴 OFFLINE
//     // ============================
//     const handleOffline = ({ userId, lastSeen }) => {
//       setConversations(prev =>
//         prev.map(c =>
//           c.user._id === userId
//             ? { ...c, user: { ...c.user, isOnline: false, lastSeen } }
//             : c
//         )
//       )

//       if (selectedUser?._id === userId) {
//         setSelectedUser(prev => ({ ...prev, isOnline: false, lastSeen }))
//       }
//     }

//     // ============================
//     // 💬 NEW MESSAGE
//     // ============================
//     const handleNewMessage = (msg) => {
//       const isMe = msg.sender._id === user._id
//       const otherId = isMe ? msg.receiver._id : msg.sender._id
//       const otherUser = isMe ? msg.receiver : msg.sender

//       setConversations(prev => {
//         const existing = prev.find(c => c.user._id === otherId)

//         let updatedList

//         if (existing) {
//           const updated = prev.filter(c => c.user._id !== otherId)

//           updatedList = [{
//             ...existing,
//             lastMessage: msg,
//             lastTime: msg.createdAt,
//             unreadCount: selectedUser?._id === otherId
//               ? 0
//               : (existing.unreadCount || 0) + (isMe ? 0 : 1)
//           }, ...updated]

//         } else {
//           updatedList = [{
//             user: otherUser,
//             lastMessage: msg,
//             lastTime: msg.createdAt,
//             unreadCount: selectedUser?._id === otherId ? 0 : 1
//           }, ...prev]
//         }

//         // 🔥 SORT BY LATEST
//         return updatedList.sort(
//           (a, b) => new Date(b.lastTime) - new Date(a.lastTime)
//         )
//       })
//     }

//     // ============================
//     // 👀 READ RECEIPT
//     // ============================
//     const handleRead = ({ by }) => {
//       setConversations(prev =>
//         prev.map(c =>
//           c.user._id === by
//             ? {
//                 ...c,
//                 lastMessage: {
//                   ...c.lastMessage,
//                   read: true
//                 }
//               }
//             : c
//         )
//       )
//     }

//     // ============================
//     // ⌨️ TYPING
//     // ============================
//     const handleTypingStart = ({ userId }) => {
//       setConversations(prev =>
//         prev.map(c =>
//           c.user._id === userId
//             ? { ...c, typing: true }
//             : c
//         )
//       )
//     }

//     const handleTypingStop = ({ userId }) => {
//       setConversations(prev =>
//         prev.map(c =>
//           c.user._id === userId
//             ? { ...c, typing: false }
//             : c
//         )
//       )
//     }

//     // EVENTS
//     socket.on('user:online', handleOnline)
//     socket.on('user:offline', handleOffline)
//     socket.on('message:receive', handleNewMessage)
//     socket.on('message:sent', handleNewMessage)
//     socket.on('message:read_ack', handleRead)
//     socket.on('typing:start', handleTypingStart)
//     socket.on('typing:stop', handleTypingStop)

//     return () => {
//       socket.off('user:online', handleOnline)
//       socket.off('user:offline', handleOffline)
//       socket.off('message:receive', handleNewMessage)
//       socket.off('message:sent', handleNewMessage)
//       socket.off('message:read_ack', handleRead)
//       socket.off('typing:start', handleTypingStart)
//       socket.off('typing:stop', handleTypingStop)
//     }
//   }, [socket, selectedUser?._id, user?._id])

//   // ============================
//   // 🧠 SELECT CHAT
//   // ============================
//   const handleSelectUser = (u) => {
//     setSelectedUser(u)

//     setConversations(prev =>
//       prev.map(c =>
//         c.user._id === u._id
//           ? { ...c, unreadCount: 0 }
//           : c
//       )
//     )

//     // 🔥 mark as read
//     socket.emit("message:read", { senderId: u._id })
//   }

//   return (
//     <div style={{ display: 'flex', height: '100vh', width: '100%' }}>
//       <Sidebar
//         onSelectUser={handleSelectUser}
//         selectedUser={selectedUser}
//         conversations={conversations}
//         setConversations={setConversations}
//       />

//       <ChatWindow
//         selectedUser={selectedUser}
//       />
//     </div>
//   )
// }
import { useState, useEffect } from 'react'
import { useSocket } from '../../context/SocketContext'
import { useAuth } from '../../context/AuthContext'
import Sidebar from './Sidebar'
import ChatWindow from './ChatWindow'

export default function ChatPage() {
  const [selectedUser, setSelectedUser] = useState(null)
  const [conversations, setConversations] = useState([])
  const { socket } = useSocket()
  const { user } = useAuth()

  useEffect(() => {
    if (!socket) return

    // ============================
    // 🟢 ONLINE
    // ============================
    const handleOnline = ({ userId }) => {
      setConversations(prev =>
        prev.map(c =>
          c.user._id === userId
            ? { ...c, user: { ...c.user, isOnline: true } }
            : c
        )
      )

      if (selectedUser?._id === userId) {
        setSelectedUser(prev => ({ ...prev, isOnline: true }))
      }
    }

    // ============================
    // 🔴 OFFLINE
    // ============================
    const handleOffline = ({ userId, lastSeen }) => {
      setConversations(prev =>
        prev.map(c =>
          c.user._id === userId
            ? { ...c, user: { ...c.user, isOnline: false, lastSeen } }
            : c
        )
      )

      if (selectedUser?._id === userId) {
        setSelectedUser(prev => ({ ...prev, isOnline: false, lastSeen }))
      }
    }

    // ============================
    // 💬 NEW MESSAGE
    // ============================
    const handleNewMessage = (msg) => {
      const isMe = msg.sender._id === user._id
      const otherId = isMe ? msg.receiver._id : msg.sender._id
      const otherUser = isMe ? msg.receiver : msg.sender

      setConversations(prev => {
        const existing = prev.find(c => c.user._id === otherId)

        let updatedList

        if (existing) {
          const updated = prev.filter(c => c.user._id !== otherId)

          updatedList = [{
            ...existing,
            lastMessage: msg,
            lastTime: msg.createdAt,
            unreadCount: selectedUser?._id === otherId
              ? 0
              : (existing.unreadCount || 0) + (isMe ? 0 : 1)
          }, ...updated]

        } else {
          updatedList = [{
            user: otherUser,
            lastMessage: msg,
            lastTime: msg.createdAt,
            unreadCount: selectedUser?._id === otherId ? 0 : 1
          }, ...prev]
        }

        // 🔥 SORT BY LATEST
        return updatedList.sort(
          (a, b) => new Date(b.lastTime) - new Date(a.lastTime)
        )
      })
    }

    // ============================
    // 👀 READ RECEIPT
    // ============================
    const handleRead = ({ by }) => {
      setConversations(prev =>
        prev.map(c =>
          c.user._id === by
            ? {
                ...c,
                lastMessage: {
                  ...c.lastMessage,
                  read: true
                }
              }
            : c
        )
      )
    }

    // ============================
    // ⌨️ TYPING
    // ============================
    const handleTypingStart = ({ userId }) => {
      setConversations(prev =>
        prev.map(c =>
          c.user._id === userId
            ? { ...c, typing: true }
            : c
        )
      )
    }

    const handleTypingStop = ({ userId }) => {
      setConversations(prev =>
        prev.map(c =>
          c.user._id === userId
            ? { ...c, typing: false }
            : c
        )
      )
    }

    // EVENTS
    socket.on('user:online', handleOnline)
    socket.on('user:offline', handleOffline)
    socket.on('message:receive', handleNewMessage)
    socket.on('message:sent', handleNewMessage)
    socket.on('message:read_ack', handleRead)
    socket.on('typing:start', handleTypingStart)
    socket.on('typing:stop', handleTypingStop)

    return () => {
      socket.off('user:online', handleOnline)
      socket.off('user:offline', handleOffline)
      socket.off('message:receive', handleNewMessage)
      socket.off('message:sent', handleNewMessage)
      socket.off('message:read_ack', handleRead)
      socket.off('typing:start', handleTypingStart)
      socket.off('typing:stop', handleTypingStop)
    }
  }, [socket, selectedUser?._id, user?._id])

  // ============================
  // 🧠 SELECT CHAT
  // ============================
  const handleSelectUser = (u) => {
    setSelectedUser(u)

    setConversations(prev =>
      prev.map(c =>
        c.user._id === u._id
          ? { ...c, unreadCount: 0 }
          : c
      )
    )

    // 🔥 mark as read
    socket.emit("message:read", { senderId: u._id })
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%' }}>
      <Sidebar
        onSelectUser={handleSelectUser}
        selectedUser={selectedUser}
        conversations={conversations}
        setConversations={setConversations}
      />

      <ChatWindow
        selectedUser={selectedUser}
      />
    </div>
  )
}