export default function DestinationForm({
  form,
  setForm,
  provinces,
  categories,
  onSubmit,
  onCancel,
  editing,
  saving,
}) {
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <form className="destination-form" onSubmit={onSubmit}>

      <div className="form-grid">

        <div className="form-group">
          <label>Title (Khmer)</label>
          <input
            name="title_km"
            value={form.title_km}
            onChange={handleChange}
            placeholder="ឈ្មោះតំបន់ទេសចរណ៍"
            required
          />
        </div>

        <div className="form-group">
          <label>Title (English)</label>
          <input
            name="title_en"
            value={form.title_en}
            onChange={handleChange}
            placeholder="Destination name"
            required
          />
        </div>

        <div className="form-group">
          <label>Province</label>
          <select
            name="province_id"
            value={form.province_id}
            onChange={handleChange}
            required
          >
            <option value="">Select Province</option>

            {provinces.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name_en}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Category</label>
          <select
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>

            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name_en}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group full-width">
          <label>Description (Khmer)</label>
          <textarea
            name="description_km"
            value={form.description_km}
            onChange={handleChange}
            rows="3"
          />
        </div>

        <div className="form-group full-width">
          <label>Description (English)</label>
          <textarea
            name="description_en"
            value={form.description_en}
            onChange={handleChange}
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Address</label>
          <input
            name="address"
            value={form.address}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Image URL</label>
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="form-group">
          <label>Latitude</label>
          <input
            type="number"
            step="any"
            name="latitude"
            value={form.latitude}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Longitude</label>
          <input
            type="number"
            step="any"
            name="longitude"
            value={form.longitude}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>

      </div>

      <div className="form-actions">

        <button
          type="button"
          className="btn-cancel"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="btn-primary"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : editing
              ? "Update Destination"
              : "Save Destination"}
        </button>

      </div>

    </form>
  );
}