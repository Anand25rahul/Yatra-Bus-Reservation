import { Navigate } from 'react-router-dom'

export default function Protect({ Child, role }) {
  const admin = JSON.parse(localStorage.getItem('Admin') || '{}')
  const user  = JSON.parse(localStorage.getItem('User') || '{}')
  
  const isLoggedIn = !!admin.id || !!user.id
  if (!isLoggedIn) return <Navigate to="/login" replace />

  if (role === 'admin' && !admin.id) {
    // Redirect normal passengers trying to access admin routes back to search dashboard
    return <Navigate to="/adminhomepage" replace />
  }

  return <Child />
}

