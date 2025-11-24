import { useEffect, useMemo, useState } from 'react'
import { useQueryState, parseAsInteger } from 'nuqs'
import './App.css'

type Product = {
  id: number
  title: string
  price: number
}

const PAGE_SIZE = 10
const PRODUCTS_ENDPOINT = 'https://dummyjson.com/products?select=title,price&limit=194'

function App() {
  const [keyword, setKeyword] = useQueryState('keyword', { defaultValue: '' })
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    async function loadProducts() {
      try {
        setLoading(true)
        const response = await fetch(PRODUCTS_ENDPOINT, { signal: controller.signal })
        if (!response.ok) {
          throw new Error('Failed to load products')
        }
        const data = await response.json()
        setProducts(data.products ?? [])
        setError(null)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [])

  const filteredProducts = useMemo(() => {
    const query = keyword.trim().toLowerCase()
    if (!query) {
      return products
    }
    return products.filter(product => product.title.toLowerCase().includes(query))
  }, [keyword, products])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const currentPage = Math.min(Math.max(page, 1), totalPages)

  useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage)
    }
  }, [page, currentPage, setPage])

  const paginatedProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const goToPage = (target: number) => {
    const next = Math.min(Math.max(target, 1), totalPages)
    setPage(next)
  }

  return (
    <div className="page">
      <div className="controls">
        <label>
          Keyword:{' '}
          <input
            value={keyword || ''}
            onChange={(event) => {
              setKeyword(event.target.value)
              goToPage(1)
            }}
            placeholder="Search by title..."
          />
        </label>
      </div>

      {loading && <p>Loading products…</p>}
      {error && <p className="error">Error: {error}</p>}

      {!loading && !error && (
        <div className="table-card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="empty">
                      No products match the current filter.
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map(product => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.title}</td>
                      <td className="price">${product.price.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
              Previous
            </button>
            <span>
              Page {currentPage} / {totalPages}
            </span>
            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
              Next
            </button>
          </div>
        </div>
      )}
      <p><a href='https://iwb.jp/'>iwb.jpにアクセスする</a></p>
    </div>
  )
}

export default App
