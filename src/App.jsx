import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import { Products, Product, Compare, Saved } from './pages/Shop.jsx'
import { Cart, Checkout, Order, Orders } from './pages/Buy.jsx'
import { About, Article, Articles, Bundles, Contact, Examples, Faq, NotFound, Offers, Payment, Privacy, Terms, ToolsPage } from './pages/Info.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="compare" element={<Compare />} />
        <Route path="saved" element={<Saved />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="orders" element={<Orders />} />
        <Route path="order/:id" element={<Order />} />
        <Route path="bundles" element={<Bundles />} />
        <Route path="offers" element={<Offers />} />
        <Route path="tools" element={<ToolsPage />} />
        <Route path="articles" element={<Articles />} />
        <Route path="articles/:slug" element={<Article />} />
        <Route path="examples" element={<Examples />} />
        <Route path="payment" element={<Payment />} />
        <Route path="faq" element={<Faq />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
