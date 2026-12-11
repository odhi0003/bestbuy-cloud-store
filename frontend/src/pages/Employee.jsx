
import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function Employee() {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('pending')
  const [message, setMessage] = useState('')

  async function load() {
    try {
      setMessage('')
      const response = await axios.get('/api/employees/employee/orders', {
        params: { status: filter }
      })
      setOrders(response.data)
    } catch {
      setMessage('Could not load orders.')
    }
  }

  useEffect(() => {
    load()
  }, [filter])

  async function advance(id, status) {
    try {
      await axios.patch(
        `/api/employees/employee/orders/${id}/status`,
        { status }
      )
      await load()
    } catch {
      setMessage('Could not update order status.')
    }
  }

  return (
    <div className="page">
      <h1>Employee Dashboard</h1>

      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem' }}>
        {['pending', 'accepted', 'fulfilled'].map(status => (
          <button
            key={status}
            className={`btn ${filter === status ? 'blue' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}

        <button className="btn" onClick={load}>
          Refresh
        </button>
      </div>

      {message && <p className="muted">{message}</p>}

      {orders.map(order => (
        <div className="card" key={order.id} style={{ marginBottom: '.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <strong>Order #{order.id}</strong>
            <span className={`badge-${order.status}`}>
              {order.status}
            </span>
          </div>

          <p>
            {order.customer_name} ({order.customer_email})
          </p>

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

          {order.status === 'pending' && (
            <button
              className="btn green"
              onClick={() => advance(order.id, 'accepted')}
            >
              Accept Order
            </button>
          )}

          {order.status === 'accepted' && (
            <button
              className="btn blue"
              onClick={() => advance(order.id, 'fulfilled')}
            >
              Fulfil Order
            </button>
          )}
        </div>
      ))}

      {!orders.length && !message && (
        <p className="muted">No {filter} orders.</p>
      )}
    </div>
  )
}
