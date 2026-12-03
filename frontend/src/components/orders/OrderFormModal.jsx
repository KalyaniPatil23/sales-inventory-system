
import { useEffect, useMemo, useState } from "react";
import {
  X,
  Plus,
  Trash2,
  ShoppingCart,
  User,
  Package,
  AlertCircle,
} from "lucide-react";

import { getCustomers } from "../../services/api/customerService";
import { getProducts } from "../../services/api/productService";
import { getInventory } from "../../services/api/inventoryService";

const MAX_INTEGER = 2147483647;

const initialErrors = {
  customer: "",
  product: "",
  quantity: "",
  items: "",
};

function getApiError(error, fallback) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return typeof detail === "string" ? detail : fallback;
}

function validateQuantity(value, availableStock) {
  const normalized = String(value).trim();

  if (!normalized) {
    return "Quantity is required.";
  }

  if (!/^\d+$/.test(normalized)) {
    return "Quantity must be a whole number.";
  }

  const number = Number(normalized);

  if (!Number.isSafeInteger(number)) {
    return "Enter a valid quantity.";
  }

  if (number <= 0) {
    return "Quantity must be greater than zero.";
  }

  if (number > MAX_INTEGER) {
    return "Quantity exceeds the allowed limit.";
  }

  if (number > availableStock) {
    return `Only ${availableStock} units are available.`;
  }

  return "";
}

const inputClass = (hasError) =>
  `w-full rounded-xl border px-3 py-3 text-sm outline-none transition focus:ring-2 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"
  }`;

export default function OrderFormModal({
  open,
  onClose,
  onSubmit,
  saving = false,
}) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState(initialErrors);
  const [itemErrors, setItemErrors] = useState({});

  // --------------------------------
  // Reset form
  // --------------------------------
  const resetForm = () => {
    setCustomerId("");
    setSelectedProductId("");
    setQuantity("1");
    setItems([]);
    setError("");
    setFieldErrors({ ...initialErrors });
    setItemErrors({});
  };

  // --------------------------------
  // Load customers, products, inventory
  // --------------------------------
  useEffect(() => {
    if (!open) return;

    let isMounted = true;

    const loadFormData = async () => {
      try {
        setLoading(true);
        setError("");

        resetForm();

        const [customerData, productData, inventoryData] =
          await Promise.all([
            getCustomers({ skip: 0, limit: 100 }),
            getProducts({
              is_active: true,
              skip: 0,
              limit: 100,
            }),
            getInventory({ skip: 0, limit: 100 }),
          ]);

        if (isMounted) {
          setCustomers(
            customerData.items || customerData || []
          );

          setProducts(
            productData.items || productData || []
          );

          setInventory(inventoryData.items || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            getApiError(
              err,
              "Unable to load customers, products or inventory."
            )
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadFormData();

    return () => {
      isMounted = false;
    };
  }, [open]);

  // --------------------------------
  // Available stock
  // --------------------------------
  const getStock = (productId) => {
    const record = inventory.find(
      (item) => item.product_id === Number(productId)
    );

    return Number(record?.available_quantity ?? 0);
  };

  // --------------------------------
  // Products with available inventory
  // --------------------------------
  const availableProducts = products.filter((product) => {
    const stock = getStock(product.id);

    return (
      product.is_active &&
      stock > 0 &&
      !items.some(
        (item) => item.product_id === product.id
      )
    );
  });

  const selectedProduct = products.find(
    (product) => product.id === Number(selectedProductId)
  );

  const selectedStock = selectedProduct
    ? getStock(selectedProduct.id)
    : 0;

  // --------------------------------
  // Calculate order total
  // --------------------------------
  const orderTotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          Number(item.price) *
            (Number(item.quantity) || 0),
        0
      ),
    [items]
  );

  // --------------------------------
  // Customer selection
  // --------------------------------
  const handleCustomerChange = (event) => {
    setCustomerId(event.target.value);

    setFieldErrors((current) => ({
      ...current,
      customer: "",
    }));

    setError("");
  };

  // --------------------------------
  // Product selection
  // --------------------------------
  const handleProductChange = (event) => {
    setSelectedProductId(event.target.value);
    setQuantity("1");

    setFieldErrors((current) => ({
      ...current,
      product: "",
      quantity: "",
    }));

    setError("");
  };

  // --------------------------------
  // Add product
  // --------------------------------
  const addProduct = () => {
    setError("");

    if (!selectedProduct) {
      setFieldErrors((current) => ({
        ...current,
        product: "Please select a product.",
      }));

      return;
    }

    const quantityError = validateQuantity(
      quantity,
      selectedStock
    );

    if (quantityError) {
      setFieldErrors((current) => ({
        ...current,
        quantity: quantityError,
      }));

      return;
    }

    // Prevent duplicate products
    const alreadyAdded = items.some(
      (item) => item.product_id === selectedProduct.id
    );

    if (alreadyAdded) {
      setFieldErrors((current) => ({
        ...current,
        product: "This product has already been added.",
      }));

      return;
    }

    setItems((current) => [
      ...current,
      {
        product_id: selectedProduct.id,
        name: selectedProduct.name,
        sku: selectedProduct.sku,
        price: Number(selectedProduct.price),
        quantity: Number(quantity),
        available_stock: selectedStock,
      },
    ]);

    setSelectedProductId("");
    setQuantity("1");

    setFieldErrors((current) => ({
      ...current,
      product: "",
      quantity: "",
      items: "",
    }));
  };

  // --------------------------------
  // Update item quantity
  // --------------------------------
  const updateQuantity = (productId, newQuantity) => {
    const stock = getStock(productId);

    setItems((current) =>
      current.map((item) =>
        item.product_id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );

    const quantityError = validateQuantity(
      newQuantity,
      stock
    );

    setItemErrors((current) => ({
      ...current,
      [productId]: quantityError,
    }));
  };

  // --------------------------------
  // Remove product
  // --------------------------------
  const removeProduct = (productId) => {
    setItems((current) =>
      current.filter(
        (item) => item.product_id !== productId
      )
    );

    setItemErrors((current) => {
      const updated = { ...current };
      delete updated[productId];
      return updated;
    });

    setError("");

    setFieldErrors((current) => ({
      ...current,
      items: "",
    }));
  };

  // --------------------------------
  // Validate complete order
  // --------------------------------
  const validateOrder = () => {
    const errors = {
      ...initialErrors,
    };

    if (!customerId) {
      errors.customer = "Please select a customer.";
    } else {
      const parsedCustomerId = Number(customerId);

      if (
        !Number.isSafeInteger(parsedCustomerId) ||
        parsedCustomerId <= 0 ||
        parsedCustomerId > MAX_INTEGER
      ) {
        errors.customer = "Please select a valid customer.";
      }
    }

    if (items.length === 0) {
      errors.items = "Please add at least one product.";
    }

    const updatedItemErrors = {};

    items.forEach((item) => {
      updatedItemErrors[item.product_id] = validateQuantity(
        item.quantity,
        getStock(item.product_id)
      );
    });

    setFieldErrors(errors);
    setItemErrors(updatedItemErrors);

    return (
      !errors.customer &&
      !errors.items &&
      Object.values(updatedItemErrors).every(
        (message) => !message
      )
    );
  };

  // --------------------------------
  // Submit order
  // --------------------------------
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || loading) return;

    setError("");

    if (!validateOrder()) return;

    const orderData = {
      customer_id: Number(customerId),

      items: items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      })),
    };

    try {
      await onSubmit(orderData);
    } catch (err) {
      setError(
        getApiError(err, "Unable to create sales order.")
      );
    }
  };

  // --------------------------------
  // Currency formatting
  // --------------------------------
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Create Sales Order
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select a customer and add products to the order.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 p-6"
        >

          {/* GENERAL ERROR */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-slate-500">
              Loading customers, products and inventory...
            </div>
          ) : (
            <>
              {/* CUSTOMER SELECTION */}
              <section>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <User size={17} className="text-violet-600" />
                  Select Customer *
                </label>

                <select
                  required
                  value={customerId}
                  onChange={handleCustomerChange}
                  disabled={saving}
                  aria-invalid={Boolean(fieldErrors.customer)}
                  className={inputClass(fieldErrors.customer)}
                >
                  <option value="">
                    Choose a customer
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name}
                      {customer.email
                        ? ` - ${customer.email}`
                        : ""}
                    </option>
                  ))}
                </select>

                {fieldErrors.customer && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {fieldErrors.customer}
                  </p>
                )}

                {customers.length === 0 && (
                  <p className="mt-2 text-xs text-orange-600">
                    No customers available. Add a customer first.
                  </p>
                )}
              </section>

              {/* ADD PRODUCTS */}
              <section className="rounded-2xl bg-violet-50/60 p-5">
                <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
                  <Package size={19} className="text-violet-600" />
                  Add Products
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                  {/* PRODUCT */}
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Product *
                    </label>

                    <select
                      value={selectedProductId}
                      onChange={handleProductChange}
                      disabled={saving}
                      aria-invalid={Boolean(fieldErrors.product)}
                      className={inputClass(fieldErrors.product)}
                    >
                      <option value="">
                        Select product
                      </option>

                      {availableProducts.map((product) => (
                        <option
                          key={product.id}
                          value={product.id}
                        >
                          {product.name} ({product.sku}) -{" "}
                          {formatCurrency(Number(product.price))}
                        </option>
                      ))}
                    </select>

                    {fieldErrors.product && (
                      <p className="mt-1.5 text-xs font-medium text-red-600">
                        {fieldErrors.product}
                      </p>
                    )}

                    {selectedProduct && (
                      <p className="mt-2 text-xs text-emerald-600">
                        Available stock: {selectedStock} units
                      </p>
                    )}

                    {availableProducts.length === 0 && (
                      <p className="mt-2 text-xs text-orange-600">
                        No additional products with available stock.
                      </p>
                    )}
                  </div>

                  {/* QUANTITY */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Quantity *
                    </label>

                    <input
                      type="number"
                      min="1"
                      max={selectedStock || undefined}
                      step="1"
                      value={quantity}
                      onChange={(event) => {
                        setQuantity(event.target.value);

                        setFieldErrors((current) => ({
                          ...current,
                          quantity: validateQuantity(
                            event.target.value,
                            selectedStock
                          ),
                        }));
                      }}
                      disabled={saving}
                      aria-invalid={Boolean(fieldErrors.quantity)}
                      className={inputClass(fieldErrors.quantity)}
                    />

                    {fieldErrors.quantity && (
                      <p className="mt-1.5 text-xs font-medium text-red-600">
                        {fieldErrors.quantity}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addProduct}
                  disabled={saving || loading}
                  className="mt-4 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={17} />
                  Add Product
                </button>
              </section>

              {/* ORDER ITEMS */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                  <ShoppingCart size={19} className="text-violet-600" />
                  Order Items ({items.length})
                </h3>

                {fieldErrors.items && (
                  <p className="mb-3 text-xs font-medium text-red-600">
                    {fieldErrors.items}
                  </p>
                )}

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[600px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Quantity</th>
                        <th className="px-4 py-3">Subtotal</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">

                      {items.length === 0 ? (
                        <tr>
                          <td
                            colSpan="5"
                            className="py-8 text-center text-slate-400"
                          >
                            No products added yet.
                          </td>
                        </tr>
                      ) : (
                        items.map((item) => (
                          <tr key={item.product_id}>

                            <td className="px-4 py-4">
                              <p className="font-semibold text-slate-800">
                                {item.name}
                              </p>

                              <p className="text-xs text-slate-400">
                                {item.sku}
                              </p>
                            </td>

                            <td className="px-4 py-4 text-slate-600">
                              {formatCurrency(item.price)}
                            </td>

                            <td className="px-4 py-4">
                              <div>
                                <input
                                  type="number"
                                  min="1"
                                  max={item.available_stock}
                                  step="1"
                                  value={item.quantity}
                                  onChange={(event) =>
                                    updateQuantity(
                                      item.product_id,
                                      event.target.value
                                    )
                                  }
                                  disabled={saving}
                                  aria-invalid={Boolean(
                                    itemErrors[item.product_id]
                                  )}
                                  className={`w-24 rounded-lg border px-2 py-2 outline-none focus:ring-2 ${
                                    itemErrors[item.product_id]
                                      ? "border-red-400 focus:ring-red-100"
                                      : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"
                                  }`}
                                />

                                {itemErrors[item.product_id] && (
                                  <p className="mt-1 max-w-32 text-xs text-red-600">
                                    {itemErrors[item.product_id]}
                                  </p>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-4 font-semibold text-slate-800">
                              {formatCurrency(
                                item.price *
                                  (Number(item.quantity) || 0)
                              )}
                            </td>

                            <td className="px-4 py-4">
                              <button
                                type="button"
                                onClick={() =>
                                  removeProduct(item.product_id)
                                }
                                disabled={saving}
                                className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                                title="Remove product"
                              >
                                <Trash2 size={17} />
                              </button>
                            </td>

                          </tr>
                        ))
                      )}

                    </tbody>
                  </table>
                </div>
              </section>

              {/* ORDER TOTAL */}
              <section className="flex justify-end">
                <div className="w-full max-w-sm rounded-2xl bg-violet-50 p-5">
                  <p className="text-sm text-violet-700">
                    Order Total
                  </p>

                  <h3 className="mt-2 text-3xl font-bold text-violet-900">
                    {formatCurrency(orderTotal)}
                  </h3>

                  <p className="mt-2 text-xs text-violet-600">
                    Final prices, stock availability and approval status
                    are validated by the backend.
                  </p>
                </div>
              </section>
            </>
          )}

          {/* FOOTER */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || saving}
              className="rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating Order..." : "Create Order"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}
