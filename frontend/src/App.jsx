import React from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import { CartProvider, useCart } from './context/CartContext.jsx'
import Products  from './pages/Products.jsx'
import Cart      from './pages/Cart.jsx'
import Orders    from './pages/Orders.jsx'
import Employee  from './pages/Employee.jsx'
import Analytics from './pages/Analytics.jsx'

function Nav() {
  const { total } = useCart()
  return (
    <nav>
      <span className="logo">BB Best Buy</span>
      <Link to="/products">Shop</Link>
      <Link to="/cart">🛒 Cart {total > 0 && `(${total})`}</Link>
      <Link to="/orders">My Orders</Link>
      <Link to="/employee">Employee</Link>
      <Link to="/analytics">Analytics</Link>
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Nav />
        <Routes>
          <Route path="/"          element={<Navigate to="/products" />} />
          <Route path="/products"  element={<Products />} />
          <Route path="/cart"      element={<Cart />} />
          <Route path="/orders"    element={<Orders />} />
          <Route path="/employee"  element={<Employee />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </CartProvider>
    </BrowserRouter>
  )
}
