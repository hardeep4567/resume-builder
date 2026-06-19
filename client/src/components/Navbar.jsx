import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../app/features/authSlice'

const Navbar = () => {

   const {user} = useSelector(state => state.auth)
   const dispatch = useDispatch()

    const navigate = useNavigate()

    const logoutUser = ()=>{
        navigate('/')
        dispatch(logout())
    }

  return (
    <header className='border-b border-white/10 bg-slate-950 shadow-sm'>
      <nav className='flex items-center justify-between max-w-7xl mx-auto px-4 py-3.5 text-slate-100 transition-all'>
        <Link to='/' aria-label="Resume builder home" className="inline-flex items-center">
            <img src="/logo.svg" alt="Resume" className="h-9 w-auto brightness-0 invert" />
        </Link>
        <div className='flex items-center gap-4 text-sm'>
            <p className='max-sm:hidden text-slate-200'>Hi, {user?.name}</p>
            <button onClick={logoutUser} className='bg-slate-900 hover:bg-slate-800 border border-slate-700 px-7 py-1.5 rounded-full active:scale-95 transition-all text-white'>Logout</button>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
