
import React, { useState } from 'react'
import axios from 'axios'

export default function Orders() {
  const [email, setEmail] = useState('')
  const [orders, setOrders] = useState([])
  const [msg, setMsg] = useState('')

  async function search() {
    setMsg('')
    setOrders([])

    if (!email.trim()) {
      setMsg('Please enter your email.')
      return
    }

    try {
      const response = await axios.get('/api/orders/orders', {
        params: { email }
      })

      setOrders(response.data)

      if (!response.data.length) {
        setMsg('No orders found.')
      }
    } catch {
      setMsg('Could not load orders.')
    }
  }

  return (
    <div className="page">
      <h1>My Orders</h1>

      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem' }}>
        <input
          style={{ flex: 1 }}
          placeholder="your@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <button className="btn blue" onClick={search}>
          Search
        </button>
      </div>

      {msg && <p className="muted">{msg}</p>}

      {orders.map(order => (
        <div className="card" key={order.id} style={{ marginBottom: '.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>Order #{order.id}</strong>
            <span className={`badge-${order.status}`}>
              {order.status}
            </span>
          </div>

          <table style={{ marginTop: '.5rem' }}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
            </thead>

            <tbody>
              {order.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.product_name}</td>
                  <td>{item.qty}</td>
                  <td>${Number(item.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p style={{ textAlign: 'right', fontWeight: 700 }}>
            Total: ${Number(order.total).toFixed(2)}
          </p>
        </div>
      ))}
    </div>
  )
}
