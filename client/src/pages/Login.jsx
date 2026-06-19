import { Lock, Mail, User2Icon } from 'lucide-react'
import React from 'react'
import api from '../configs/api'
import { useDispatch } from 'react-redux'
import { login } from '../app/features/authSlice'
import toast from 'react-hot-toast'

const Login = () => {

const dispatch = useDispatch()
  const query = new URLSearchParams(window.location.search)
  const urlState = query.get('state')
  const [state, setState] = React.useState(urlState || "login")

    const [formData, setFormData] = React.useState({
        name: '',
        email: '',
        password: ''
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const { data } = await api.post(`/api/users/${state}`, formData)
            dispatch(login(data))
            localStorage.setItem('token', data.token)
            toast.success(data.message)
        } catch (error) {
            toast(error?.response?.data?.message || error.message)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }
  return (
    <div className='flex items-center justify-center min-h-screen bg-slate-100'>
      <form onSubmit={handleSubmit} className="sm:w-[380px] w-full text-center border border-slate-200 rounded-3xl px-8 py-10 bg-white shadow-lg">
                <h1 className="text-slate-950 text-3xl mt-2 font-semibold">{state === "login" ? "Login" : "Sign up"}</h1>
                <p className="text-slate-500 text-sm mt-2">Please {state} to continue</p>
                {state !== "login" && (
                    <div className="flex items-center mt-6 w-full bg-white border border-slate-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2 shadow-sm">
                        <User2Icon size={16} color='#94a3b8'/>
                        <input type="text" name="name" placeholder="Name" className="border-none outline-none ring-0 w-full" value={formData.name} onChange={handleChange} required />
                    </div>
                )}
                <div className="flex items-center w-full mt-4 bg-white border border-slate-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2 shadow-sm">
                    <Mail size={13} color="#94a3b8" />
                    <input type="email" name="email" placeholder="Email id" className="border-none outline-none ring-0 w-full border-white" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="flex items-center mt-4 w-full bg-white border border-slate-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2 shadow-sm">
                    <Lock size={13} color="#94a3b8"/>
                    <input type="password" name="password" placeholder="Password" className="border-none outline-none ring-0 w-full" value={formData.password} onChange={handleChange} required />
                </div>
                <div className="mt-4 text-left text-sky-600">
                    <button className="text-sm" type="reset">Forget password?</button>
                </div>
                <button type="submit" className="mt-4 w-full h-12 rounded-full text-white bg-sky-600 hover:bg-sky-700 transition-opacity shadow-sm">
                    {state === "login" ? "Login" : "Sign up"}
                </button>
                <p onClick={() => setState(prev => prev === "login" ? "register" : "login")} className="text-slate-500 text-sm mt-4 mb-6">{state === "login" ? "Don't have an account?" : "Already have an account?"} <a href="#" className="text-sky-600 hover:underline">click here</a></p>
            </form>
    </div>
  )
}

export default Login
