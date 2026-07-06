import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LandingPage    from './components/LandingPage'
import Login          from './components/Login'
import Signup         from './components/Signup'
import ForgotPassword from './components/ForgotPassword'
import MyTickets      from './components/MyTickets'
import AdminHomePage  from './components/AdminHomePage'
import PageNotFound   from './components/PageNotFound'
import Protect        from './components/Protect'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path='/'                element={<Login />} />
        <Route path='/login'           element={<Login />} />
        <Route path='/adminlogin'      element={<Login />} />
        <Route path='/userlogin'       element={<Login />} />
        <Route path='/signup'          element={<Signup />} />
        <Route path='/adminsignup'     element={<Signup />} />
        <Route path='/usersignup'      element={<Signup />} />
        <Route path='/forgot-password' element={<ForgotPassword />} />





        {/* Protected — requires Admin session */}
        <Route path='/adminhomepage/*' element={<Protect Child={AdminHomePage} />} />

        {/* User tickets — accessible after login */}
        <Route path='/my-tickets'      element={<MyTickets />} />

        {/* 404 */}
        <Route path='/*'               element={<PageNotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
