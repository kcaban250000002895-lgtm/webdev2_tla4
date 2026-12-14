import { useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function ProductTable({
  products,
  categories,
  loading,
  loadError,
  onProductUpdated,
  onProductDeleted,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [rowError, setRowError] = useState('');

  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter(
          (product) => product.category?.name === selectedCategory
        );

  function startEditing(product) {
    setEditingId(product.id);
    setRowError('');

    setFormData({
      category_id: product.category_id,
      name: product.name,
      price: product.price,
      stock: product.stock,
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setFormData({});
    setRowError('');
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSave(id) {
    setSaving(true);
    setRowError('');

    try {
      const res = await axiosClient.put(`/products/${id}`, {
        category_id: formData.category_id,
        name: formData.name,
        price: formData.price,
        stock: formData.stock,
      });

      onProductUpdated(res.data);
      setEditingId(null);
      setFormData({});
    } catch (error) {
      if (error.response?.status === 422) {
        const errors = error.response.data.errors;

        setRowError(
          Object.values(errors || {}).flat().join(' ')
        );
      } else {
        setRowError(
          error.response?.data?.message || 'Unable to update product.'
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(product.id);
    setRowError('');

    try {
      await axiosClient.delete(`/products/${product.id}`);
      onProductDeleted(product.id);
    } catch (error) {
      setRowError(
        error.response?.data?.message || 'Unable to delete product.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="card table-card">
      <div className="table-header">
        <div>
          <span className="eyebrow">
            LIVE MYSQL ROWS (GET /api/products)
          </span>

          <h2 className="section-title">
            Products Inventory{' '}
            <span className="count-pill">
              {filteredProducts.length} rows
            </span>
          </h2>
        </div>

        <div
          className="filter-bar"
          role="group"
          aria-label="Filter products by category"
        >
          <button
            type="button"
            className={`filter-pill ${
              selectedCategory === 'All' ? 'active' : ''
            }`}
            onClick={() => setSelectedCategory('All')}
          >
            All ({products.length})
          </button>

          {categories.map((cat) => {
            const count = products.filter(
              (p) => p.category?.name === cat.name
            ).length;

            return (
              <button
                key={cat.id}
                type="button"
                className={`filter-pill ${
                  selectedCategory === cat.name ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {loadError && (
        <div className="alert alert-error" role="alert">
          <strong>API Connection Error:</strong> {loadError}
        </div>
      )}

      {rowError && (
        <div className="alert alert-error" role="alert">
          {rowError}
        </div>
      )}

      {loading ? (
        <div className="table-state">
          Fetching live rows from Laravel API (:8000)...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="table-state">
          No products found. Run{' '}
          <code>php artisan migrate:fresh --seed</code> in{' '}
          <code>/backend</code> to populate staging products.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="products-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th className="num-col">Price (₱)</th>
                <th className="num-col">Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const isEditing = editingId === product.id;

                return (
                  <tr key={product.id}>
                    <td className="id-cell">#{product.id}</td>

                    <td className="name-cell">
                      {isEditing ? (
                        <input
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          aria-label="Product name"
                        />
                      ) : (
                        product.name
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <select
                          name="category_id"
                          value={formData.category_id}
                          onChange={handleChange}
                          aria-label="Product category"
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="category-tag">
                          {product.category?.name ||
                            `Cat #${product.category_id}`}
                        </span>
                      )}
                    </td>

                    <td className="num-col price-cell">
                      {isEditing ? (
                        <input
                          type="number"
                          name="price"
                          min="0"
                          step="0.01"
                          value={formData.price}
                          onChange={handleChange}
                          aria-label="Product price"
                        />
                      ) : (
                        `₱${Number(product.price).toLocaleString(
                          'en-PH',
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }
                        )}`
                      )}
                    </td>

                    <td className="num-col">
                      {isEditing ? (
                        <input
                          type="number"
                          name="stock"
                          min="0"
                          value={formData.stock}
                          onChange={handleChange}
                          aria-label="Product stock"
                        />
                      ) : (
                        <span
                          className={`stock-pill ${
                            Number(product.stock) <= 10
                              ? 'stock-low'
                              : 'stock-ok'
                          }`}
                        >
                          {product.stock}
                        </span>
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSave(product.id)}
                            disabled={saving}
                          >
                            {saving ? 'Saving...' : 'Save'}
                          </button>

                          <button
                            type="button"
                            onClick={cancelEditing}
                            disabled={saving}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditing(product)}
                            disabled={editingId !== null}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            disabled={
                              deletingId === product.id ||
                              editingId !== null
                            }
                          >
                            {deletingId === product.id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
