import { NavLink } from 'react-router'
import { cartItemCount, useCartStore } from '../store/cartStore'

const navigationLinks = [
  { to: '/', label: 'Offerings' },
  { to: '/orders', label: 'Orders' },
]

function navigationLinkClassName({ isActive }: { isActive: boolean }): string {
  const baseClassName =
    'inline-flex min-h-11 items-center rounded px-3 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
  return isActive
    ? `${baseClassName} bg-white text-amber-900`
    : `${baseClassName} text-white hover:bg-amber-900`
}

function AppHeader() {
  const itemsInCart = useCartStore((cart) => cartItemCount(cart.lines))
  return (
    <header className="bg-amber-800 text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <p className="text-lg font-semibold">Vazhipadu booking</p>
        <nav aria-label="Main">
          <ul className="flex flex-wrap gap-2">
            {navigationLinks.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end className={navigationLinkClassName}>
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/checkout" end className={navigationLinkClassName}>
                Cart ({itemsInCart})
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default AppHeader
