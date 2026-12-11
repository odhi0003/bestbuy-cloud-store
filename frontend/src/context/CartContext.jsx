import React, { createContext, useContext, useState } from 'react'

const Ctx = createContext()

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  function add(product) {
    setItems(prev => {
      const found = prev.find(i => i.id === product.id)
      if (found) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...product, qty: 1 }]
    })
  }

  function remove(id) { setItems(prev => prev.filter(i => i.id !== id)) }
  function clear()    { setItems([]) }

  const total   = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0)

  return <Ctx.Provider value={{ items, add, remove, clear, total, subtotal }}>{children}</Ctx.Provider>
}

export const useCart = () => useContext(Ctx)
