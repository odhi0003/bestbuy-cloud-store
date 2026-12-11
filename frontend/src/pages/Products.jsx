import React from 'react'
import { useCart } from '../context/CartContext.jsx'

const PRODUCTS = [
  { id:1,  name:'Sony WH-1000XM5 Headphones', price:349.99, icon:'🎧' },
  { id:2,  name:'Samsung 65" 4K QLED TV',     price:1299.99, icon:'📺' },
  { id:3,  name:'Apple MacBook Air M2',        price:1099.99, icon:'💻' },
  { id:4,  name:'iPad Pro 12.9"',              price:1099.00, icon:'📱' },
  { id:5,  name:'Canon EOS R50 Camera',        price:679.99, icon:'📷' },
  { id:6,  name:'Xbox Series X',              price:599.99, icon:'🎮' },
  { id:7,  name:'Bose SoundLink Speaker',      price:399.00, icon:'🔊' },
  { id:8,  name:'LG 27" 4K Monitor',           price:449.99, icon:'🖥️' },
  { id:9,  name:'Apple Watch Series 9',        price:429.00, icon:'⌚' },
  { id:10, name:'Logitech MX Master 3S',       price:99.99, icon:'🖱️' },
]

export default function Products() {
  const { add } = useCart()
  return (
    <div className="page">
      <h1>Electronics Store</h1>
      <div className="grid">
        {PRODUCTS.map(p => (
          <div className="card" key={p.id}>
            <div style={{ fontSize:'2.5rem', textAlign:'center', margin:'.5rem 0' }}>{p.icon}</div>
            <strong>{p.name}</strong>
            <p style={{ color:'#0046be', fontWeight:700, margin:'.5rem 0' }}>${p.price}</p>
            <button className="btn blue" onClick={() => add(p)}>Add to Cart</button>
          </div>
        ))}
      </div>
    </div>
  )
}
