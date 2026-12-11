import React, { useState } from 'react'
import axios from 'axios'
import { useCart } from '../context/CartContext.jsx'

export default function Cart() {
  const { items, remove, clear, subtotal } = useCart()
  const [name, setName]   = useState('')
  const [email, setEmail] = useState('')
  const [msg, setMsg]     = useState('')

  async function placeOrder() {
    if (!name || !email) return setMsg('Please fill in name and email.')
    if (!items.length)   return setMsg('Cart is empty.')
    try {
      await axios.post('/api/orders/orders', {
        customer_name: name, customer_email: email,
        items: items.map(i => ({ product_id: i.id, product_name: i.name, qty: i.qty, price: i.price }))
      })
      clear(); setMsg('✅ Order placed! Check "My Orders".')
    } catch { setMsg('❌ Could not place order. Is the backend running?') }
  }

  if (!items.length && !msg) return <div className="page"><p>Cart is empty. <a href="/products">Shop now</a></p></div>

  return (
    <div className="page">
      <h1>Cart</h1>
      {msg && <p style={{ marginBottom:'1rem', color: msg.startsWith('✅') ? 'green' : 'red' }}>{msg}</p>}
      {items.map(i => (
        <div className="card" key={i.id} style={{ display:'flex', justifyContent:'space-between', marginBottom:'.5rem' }}>
          <span>{i.icon} {i.name} × {i.qty}</span>
          <span>${(i.price * i.qty).toFixed(2)} <button className="btn red" style={{marginLeft:'.5rem'}} onClick={() => remove(i.id)}>✕</button></span>
        </div>
      ))}
      <div className="card" style={{ marginTop:'1rem' }}>
        <h2>Total: ${subtotal.toFixed(2)}</h2>
        <label>Name <input value={name} onChange={e => setName(e.target.value)} /></label>
        <label style={{marginTop:'.5rem',display:'block'}}>Email <input value={email} onChange={e => setEmail(e.target.value)} /></label>
        <button className="btn yellow" style={{ marginTop:'1rem', width:'100%' }} onClick={placeOrder}>Place Order</button>
      </div>
    </div>
  )
}
