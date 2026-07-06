import { Route, Routes, Navigate } from 'react-router-dom'
import AdminNavbar   from './AdminNavbar'
import AdminDashBoard from './AdminDashBoard'
import AddBus        from './AddBus'
import EditBus       from './EditBus'
import ViewBus       from './ViewBus'
import BookBus       from './BookBus'
import Passengers    from './Passengers'
import Users         from './Users'
import Protect       from './Protect'
import Payment       from './Payment'
import Settings      from './Settings'

export default function AdminHomePage() {
  const admin = JSON.parse(localStorage.getItem('Admin') || '{}')
  const user  = JSON.parse(localStorage.getItem('User') || '{}')
  const role  = user.id ? 'user' : admin.role || ''

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <AdminNavbar />
      <Routes>
        <Route path='/'                  element={
          role === 'admin' ? <Navigate to="/adminhomepage/viewbus" replace /> :
                             <AdminDashBoard />
        } />
        <Route path='/viewbus'           element={<Protect Child={ViewBus} role="admin" />} />
        <Route path='/addbus'            element={<Protect Child={AddBus} role="admin" />} />
        <Route path='/editbus/:id'       element={<Protect Child={EditBus} role="admin" />} />
        <Route path='/bookbus/:id'       element={<BookBus />} />
        <Route path='/passengers/:id'    element={<Protect Child={Passengers} role="admin" />} />
        <Route path='/users'             element={<Protect Child={Users} role="admin" />} />
        <Route path='/settings'          element={<Protect Child={Settings} role="admin" />} />
        <Route path='/payment/:busId/:seats/:coach' element={<Payment />} />
      </Routes>
    </div>
  )
}


