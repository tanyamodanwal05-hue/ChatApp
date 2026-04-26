// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
// import { AuthProvider } from './context/AuthContext'
// import { SocketProvider } from './context/SocketContext'
// import ProtectedRoute from './components/Layout/ProtectedRoute'
// import Login from './components/Auth/Login'
// import Register from './components/Auth/Register'
// import ChatPage from './components/Chat/ChatPage'

// export default function App() {
//   return (
//     <BrowserRouter>
//       <AuthProvider>
//         <SocketProvider>
//           <Routes>
//             <Route path="/login" element={<Login />} />
//             <Route path="/register" element={<Register />} />
//             <Route
//               path="/"
//               element={
//                 <ProtectedRoute>
//                   <ChatPage />
//                 </ProtectedRoute>
//               }
//             />
//             <Route path="*" element={<Navigate to="/" replace />} />
//           </Routes>
//         </SocketProvider>
//       </AuthProvider>
//     </BrowserRouter>
//   )
// }
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import ProtectedRoute from './components/Layout/ProtectedRoute'
import Login from './components/Auth/Login'
import Register from './components/Auth/Register'
import ChatPage from './components/Chat/ChatPage'

// ===============================
// 🔐 AUTH WRAPPER
// ===============================
function AppRoutes() {
  const { user, loading } = useAuth()

  // ⏳ prevent flicker
  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h3>Loading...</h3>
      </div>
    )
  }

  return (
    <Routes>
      {/* PUBLIC */}
      <Route
        path="/login"
        element={!user ? <Login /> : <Navigate to="/" replace />}
      />
      <Route
        path="/register"
        element={!user ? <Register /> : <Navigate to="/" replace />}
      />

      {/* PROTECTED */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

// ===============================
// 🚀 MAIN APP
// ===============================
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppRoutes />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}