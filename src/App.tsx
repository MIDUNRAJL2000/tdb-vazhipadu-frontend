import { Route, Routes } from 'react-router'
import AppHeader from './components/AppHeader'
import SkipLink from './components/SkipLink'
import CheckoutPage from './pages/CheckoutPage'
import OfferingsPage from './pages/OfferingsPage'
import OrdersPage from './pages/OrdersPage'

const MAIN_CONTENT_ID = 'main'

function App() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <SkipLink targetId={MAIN_CONTENT_ID} label="Skip to main content" />
      <AppHeader />
      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl px-4 py-6 focus:outline-none"
      >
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
