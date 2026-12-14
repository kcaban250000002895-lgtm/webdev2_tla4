import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const EMPTY_FORM = {
  company_name: '',
  contact_email: '',
  city: '',
};

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [validationErrors, setValidationErrors] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    async function loadSuppliers() {
      try {
        const response = await axiosClient.get('/suppliers');
        setSuppliers(response.data);
      } catch (error) {
        setLoadError(
          error.response?.data?.message ||
            'Unable to load suppliers from Laravel API.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadSuppliers();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function startEditing(supplier) {
    setEditingId(supplier.id);
    setFormData({
      company_name: supplier.company_name,
      contact_email: supplier.contact_email,
      city: supplier.city,
    });
    setValidationErrors(null);
    setMessage('');
    setMessageType('');
  }

  function cancelEditing() {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setValidationErrors(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setValidationErrors(null);
    setMessage('');
    setMessageType('');

    try {
      if (editingId) {
        const response = await axiosClient.put(
          `/suppliers/${editingId}`,
          formData
        );

        // .map() keeps every supplier except the edited one, which is replaced.
        setSuppliers((prev) =>
          prev.map((item) =>
            item.id === response.data.id ? response.data : item
          )
        );
        setMessage(`200 OK — Updated "${response.data.company_name}".`);
        setEditingId(null);
      } else {
        const response = await axiosClient.post('/suppliers', formData);

        setSuppliers((prev) => [response.data, ...prev]);
        setMessage(`201 Created — Added "${response.data.company_name}".`);
      }

      setMessageType('success');
      setFormData(EMPTY_FORM);
    } catch (error) {
      if (error.response?.status === 422) {
        setValidationErrors(error.response.data?.errors || {});
        setMessage('422 Unprocessable Entity');
        setMessageType('error');
      } else {
        setMessage(
          error.response?.data?.message ||
            'Unable to save supplier. Confirm the Laravel API is running.'
        );
        setMessageType('error');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(supplier) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${supplier.company_name}"?`
    );

    if (!confirmed) return;

    setDeletingId(supplier.id);
    setMessage('');
    setMessageType('');

    try {
      const response = await axiosClient.delete(`/suppliers/${supplier.id}`);

      // .filter() removes only the deleted supplier from the current state.
      setSuppliers((prev) =>
        prev.filter((item) => item.id !== supplier.id)
      );
      setMessage(
        `200 OK — ${response.data?.message || 'Supplier deleted successfully.'}`
      );
      setMessageType('success');
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to delete supplier.'
      );
      setMessageType('error');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="workspace-grid">
      <section className="card form-card">
        <div className="card-heading">
          <span className="eyebrow">SUPPLIERS DIRECTORY</span>
          <h2 className="section-title">
            {editingId ? 'Edit Supplier' : 'Add Supplier'}
          </h2>
          <p className="muted-text">
            Sends <code>{editingId ? 'PUT' : 'POST'} /api/suppliers</code>.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="product-form">
          <div className="form-group">
            <label htmlFor="company_name">Company Name</label>
            <input
              id="company_name"
              name="company_name"
              type="text"
              value={formData.company_name}
              onChange={handleChange}
              placeholder="e.g. UIC Office Supply"
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact_email">Contact Email</label>
            <input
              id="contact_email"
              name="contact_email"
              type="email"
              value={formData.contact_email}
              onChange={handleChange}
              placeholder="e.g. sales@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="city">City</label>
            <input
              id="city"
              name="city"
              type="text"
              value={formData.city}
              onChange={handleChange}
              placeholder="e.g. Cebu City"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting
              ? 'Saving...'
              : editingId
                ? 'Update Supplier'
                : 'Save Supplier to MySQL'}
          </button>

          {editingId && (
            <button
              type="button"
              className="btn btn-outline btn-full"
              onClick={cancelEditing}
              disabled={submitting}
            >
              Cancel Edit
            </button>
          )}
        </form>

        {message && (
          <div
            className={`alert ${
              messageType === 'error' ? 'alert-error' : 'alert-success'
            }`}
            role={messageType === 'error' ? 'alert' : 'status'}
          >
            <div className="alert-title">
              {messageType === 'error' && validationErrors && (
                <span className="status-badge badge-422">422</span>
              )}
              <strong>{message}</strong>
            </div>

            {validationErrors &&
              Object.keys(validationErrors).length > 0 && (
                <ul className="error-list">
                  {Object.entries(validationErrors).map(
                    ([field, messages]) => (
                      <li key={field}>
                        <code>{field}</code>: {messages.join(' ')}
                      </li>
                    )
                  )}
                </ul>
              )}
          </div>
        )}
      </section>

      <section className="card table-card">
        <div className="table-header">
          <div>
            <span className="eyebrow">LIVE MYSQL ROWS (GET /api/suppliers)</span>
            <h2 className="section-title">
              Suppliers Directory{' '}
              <span className="count-pill">{suppliers.length} rows</span>
            </h2>
          </div>
        </div>

        {loadError && (
          <div className="alert alert-error" role="alert">
            <strong>API Connection Error:</strong> {loadError}
          </div>
        )}

        {loading ? (
          <div className="table-state">
            Fetching suppliers from Laravel API (:8000)...
          </div>
        ) : suppliers.length === 0 ? (
          <div className="table-state">
            No suppliers found. Run{' '}
            <code>php artisan migrate:fresh --seed</code> in{' '}
            <code>/backend</code>.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Company Name</th>
                  <th>Contact Email</th>
                  <th>City</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td className="id-cell">#{supplier.id}</td>
                    <td className="name-cell">{supplier.company_name}</td>
                    <td>{supplier.contact_email}</td>
                    <td>{supplier.city}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => startEditing(supplier)}
                        disabled={editingId !== null || deletingId !== null}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(supplier)}
                        disabled={deletingId === supplier.id || editingId !== null}
                      >
                        {deletingId === supplier.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
