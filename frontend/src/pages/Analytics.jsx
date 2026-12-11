
import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function Analytics() {
  const [summary, setSummary] = useState(null)
  const [products, setProducts] = useState([])
  const [message, setMessage] = useState('Loading analytics...')

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const summaryResponse = await axios.get(
          '/api/analytics/analytics/summary'
        )

        const productsResponse = await axios.get(
          '/api/analytics/analytics/products'
        )

        setSummary(summaryResponse.data)
        setProducts(productsResponse.data)
        setMessage('')
      } catch {
        setMessage('Could not load analytics.')
      }
    }

    loadAnalytics()
  }, [])

  return (
    <div className="page">
      <h1>Sales Analytics</h1>

      {message && <p className="muted">{message}</p>}

      {summary && (
        <div className="grid" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <p className="muted">Total Orders</p>
            <h2>{summary.orders}</h2>
          </div>

          <div className="card">
            <p className="muted">Revenue</p>
            <h2>${Number(summary.revenue).toFixed(2)}</h2>
          </div>

          <div className="card">
            <p className="muted">Pending</p>
            <h2>{summary.pending}</h2>
          </div>

          <div className="card">
            <p className="muted">Fulfilled</p>
            <h2>{summary.fulfilled}</h2>
          </div>
        </div>
      )}

      {products.length > 0 && (
        <div className="card">
          <h2>Best-Selling Products</h2>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Units Sold</th>
                <th>Revenue</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product, index) => (
                <tr key={index}>
                  <td>{product.product_name}</td>
                  <td>{product.units}</td>
                  <td>${Number(product.revenue).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
