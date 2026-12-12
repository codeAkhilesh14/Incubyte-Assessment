import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { useAppSelector } from './redux/store'
import Layout from './components/Layout'
import Login from './pages/Login'
import SignUp from './pages/SignUp'

// code-split the logged-in pages so the auth screens load fast
const Home = lazy(() => import('./pages/Home'))
const MyBookings = lazy(() => import('./pages/MyBookings'))

const App = () => {
  const { userData } = useAppSelector((state) => state.user)

  return (
    <>
      <ToastContainer position='bottom-right' autoClose={3000} theme='colored' hideProgressBar />
      <Suspense>
        <Routes>
          <Route path='/login' element={!userData ? <Login /> : <Navigate to='/' />} />
          <Route path='/signup' element={!userData ? <SignUp /> : <Navigate to='/' />} />
          <Route element={userData ? <Layout /> : <Navigate to='/login' />}>
            <Route path='/' element={<Home />} />
            <Route path='/bookings' element={<MyBookings />} />
          </Route>
          <Route path='*' element={<Navigate to='/' />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default App
