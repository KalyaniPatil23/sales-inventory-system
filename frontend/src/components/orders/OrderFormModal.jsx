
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
  const [quantity, setQuantity] = useState(1);
  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    const loadFormData = async () => {
      try {
        setLoading(true);
        setError("");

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

        setCustomers(customerData.items || customerData || []);
        setProducts(productData.items || productData || []);
        setInventory(inventoryData.items || []);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load customers, products or inventory."
        );
      } finally {
        setLoading(false);
      }
    };

    loadFormData();
  }, [open]);

  const getStock = (productId) => {
    const record = inventory.find(
      (item) => item.product_id === Number(productId)
    );

    return record?.available_quantity ?? 0;
  };

  const availableProducts = products.filter((product) => {
    const stock = getStock(product.id);

    return (
      product.is_active &&
      stock > 0 &&
      !items.some((item) => item.product_id === product.id)
    );
  });

  const selectedProduct = products.find(
    (product) => product.id === Number(selectedProductId)
  );

  const selectedStock = selectedProduct
    ? getStock(selectedProduct.id)
    : 0;

  const orderTotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + Number(item.price) * item.quantity,
        0
      ),
    [items]
  );

  const addProduct = () => {
    if (!selectedProduct) {
      setError("Please select a product.");
      return;
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      setError("Enter a valid quantity.");
      return;
    }

    if (Number(quantity) > selectedStock) {
      setError(`Only ${selectedStock} units are available.`);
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
    setQuantity(1);
    setError("");
  };

  const updateQuantity = (productId, newQuantity) => {
    const value = Number(newQuantity);
    const stock = getStock(productId);

    if (!Number.isInteger(value) || value < 1) return;

    if (value > stock) {
      setError(`Only ${stock} units are available.`);
      return;
    }

    setItems((current) =>
      current.map((item) =>
        item.product_id === productId
          ? { ...item, quantity: value }
          : item
      )
    );

    setError("");
  };

  const removeProduct = (productId) => {
    setItems((current) =>
      current.filter((item) => item.product_id !== productId)
    );

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (items.length === 0) {
      setError("Please add at least one product.");
      return;
    }

    const orderData = {
      customer_id: Number(customerId),
      items: items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
    };

    await onSubmit(orderData);
  };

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

        {/* Header */}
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
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-slate-500">
              Loading customers, products and inventory...
            </div>
          ) : (
            <>
              {/* Customer Selection */}
              <section>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <User size={17} className="text-indigo-600" />
                  Select Customer *
                </label>

                <select
                  required
                  value={customerId}
                  onChange={(event) =>
                    setCustomerId(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">Choose a customer</option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.email}
                    </option>
                  ))}
                </select>
              </section>

              {/* Add Products */}
              <section className="rounded-2xl bg-slate-50 p-5">
                <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
                  <Package size={19} className="text-indigo-600" />
                  Add Products
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-xs font-semibold text-slate-500">
                      Product
                    </label>

                    <select
                      value={selectedProductId}
                      onChange={(event) =>
                        setSelectedProductId(event.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="">Select product</option>

                      {availableProducts.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} ({product.sku}) -{" "}
                          {formatCurrency(Number(product.price))}
                        </option>
                      ))}
                    </select>

                    {selectedProduct && (
                      <p className="mt-2 text-xs text-emerald-600">
                        Available stock: {selectedStock} units
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-500">
                      Quantity
                    </label>

                    <input
                      type="number"
                      min="1"
                      max={selectedStock || undefined}
                      value={quantity}
                      onChange={(event) =>
                        setQuantity(event.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addProduct}
                  disabled={!selectedProductId}
                  className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={17} />
                  Add Product
                </button>
              </section>

              {/* Order Items */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                  <ShoppingCart size={19} className="text-indigo-600" />
                  Order Items ({items.length})
                </h3>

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
                              <input
                                type="number"
                                min="1"
                                max={item.available_stock}
                                value={item.quantity}
                                onChange={(event) =>
                                  updateQuantity(
                                    item.product_id,
                                    event.target.value
                                  )
                                }
                                className="w-20 rounded-lg border border-slate-200 px-2 py-2 outline-none focus:border-indigo-500"
                              />
                            </td>

                            <td className="px-4 py-4 font-semibold text-slate-800">
                              {formatCurrency(
                                item.price * item.quantity
                              )}
                            </td>

                            <td className="px-4 py-4">
                              <button
                                type="button"
                                onClick={() =>
                                  removeProduct(item.product_id)
                                }
                                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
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

              {/* Total */}
              <section className="flex justify-end">
                <div className="w-full max-w-sm rounded-2xl bg-indigo-50 p-5">
                  <p className="text-sm text-indigo-700">
                    Order Total
                  </p>

                  <h3 className="mt-2 text-3xl font-bold text-indigo-900">
                    {formatCurrency(orderTotal)}
                  </h3>

                  <p className="mt-2 text-xs text-indigo-600">
                    Final prices and order status will be calculated
                    and validated by the backend.
                  </p>
                </div>
              </section>
            </>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || saving || items.length === 0}
              className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating Order..." : "Create Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
