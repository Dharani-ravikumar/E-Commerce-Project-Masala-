import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin } from '../services/api'
export default function AdminLogin() {
  const [username,setUsername] = useState('')
  const [password,setPassword] = useState('')
  const [error,setError] = useState('')
  const navigate = useNavigate()
  async function submit(e) { e.preventDefault(); setError(''); try { const data=await adminLogin({username,password}); localStorage.setItem('nattu-admin-token',data.access_token); navigate('/admin/dashboard') } catch(err) { setError(err.message) } }
  return <section className="container-shell max-w-md py-20"><div className="bg-cream rounded-2xl p-8"><p className="eyebrow">Store management</p><h1 className="font-serif text-3xl text-cocoa mt-2 mb-6">Admin login</h1><form onSubmit={submit} className="grid gap-4"><label className="form-label">Username<input className="field mt-2" value={username} onChange={e=>setUsername(e.target.value)} required/></label><label className="form-label">Password<input type="password" className="field mt-2" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error && <p className="text-xs text-red-700">{error}</p>}<button className="btn-primary justify-center">Sign in</button></form></div></section>
}
