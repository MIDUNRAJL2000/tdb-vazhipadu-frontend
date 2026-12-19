import { Route, Routes } from 'react-router'
import AppHeader from './components/AppHeader'
import CheckoutPage from './pages/CheckoutPage'
import OfferingsPage from './pages/OfferingsPage'
import OrdersPage from './pages/OrdersPage'

function App() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<OfferingsPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
