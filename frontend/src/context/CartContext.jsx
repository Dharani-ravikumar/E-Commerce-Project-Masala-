
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() =>
    JSON.parse(localStorage.getItem('nattu-cart') || '[]')
  )

  useEffect(() => {
    localStorage.setItem('nattu-cart', JSON.stringify(items))
  }, [items])

  // Add product with selected quantity
  const addToCart = (product, quantity = 1) => {
    const stock = Number(product.stock_quantity ?? 0)

    const found = items.find(item => item.id === product.id)
    const currentQuantity = found ? found.quantity : 0

    if (stock <= 0) {
      return {
        success: false,
        message: 'This product is out of stock.'
      }
    }

    if (currentQuantity + quantity > stock) {
      return {
        success: false,
        message: `Only ${stock - currentQuantity} more items can be added.`
      }
    }

    setItems(current =>
      found
        ? current.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [...current, { ...product, quantity }]
    )

    return {
      success: true,
      message: `${product.name} added to your cart successfully!`
    }
  }

  // Change quantity inside cart
  const changeQuantity = (id, quantity) => {
    const item = items.find(item => item.id === id)

    if (!item) return

    if (quantity < 1) {
      setItems(current =>
        current.filter(item => item.id !== id)
      )
      return
    }

    const stock = Number(item.stock_quantity ?? 0)

    if (quantity > stock) {
      return {
        success: false,
        message: `Only ${stock} items are available in stock.`
      }
    }

    setItems(current =>
      current.map(item =>
        item.id === id
          ? { ...item, quantity }
          : item
      )
    )

    return {
      success: true,
      message: 'Quantity updated successfully.'
    }
  }

  const removeItem = (id) => {
    setItems(current =>
      current.filter(item => item.id !== id)
    )
  }

  const clearCart = () => setItems([])

  const total = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + Number(item.price) * item.quantity,
        0
      ),
    [items]
  )

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        changeQuantity,
        removeItem,
        clearCart,
        total,
        count
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
