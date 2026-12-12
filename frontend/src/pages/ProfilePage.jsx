import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Plus, Trash2, User, Package, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";

export default function ProfilePage() {
  const { user, refreshUser, logoutUser } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    recipient_name: user?.full_name || "",
    phone: user?.phone || "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "United States",
    is_default: true,
  });

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setPhone(user.phone || "");
    }
    api.getAddresses().then(setAddresses).catch(console.error);
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateProfile({ full_name: fullName, phone });
      await refreshUser();
      showToast("Profile updated successfully.");
    } catch (err) {
      showToast(err.message || "Failed to update profile.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.createAddress(newAddress);
      const updated = await api.getAddresses();
      setAddresses(updated);
      setShowAddressForm(false);
      setNewAddress({
        recipient_name: user?.full_name || "",
        phone: user?.phone || "",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "United States",
        is_default: false,
      });
      showToast("Shipping address saved.");
    } catch (err) {
      showToast(err.message || "Could not save address.", "error");
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast("Address removed.", "info");
    } catch (err) {
      showToast(err.message || "Could not remove address.", "error");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-neutral-200 pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-velora-accent font-semibold">
            Client Account
          </p>
          <h1 className="font-editorial text-4xl text-neutral-950 mt-1">
            Welcome, {user?.full_name}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 border border-neutral-950 px-5 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-neutral-950 hover:text-white transition-colors"
          >
            <Package className="w-4 h-4" /> My Orders
          </Link>
          <button
            type="button"
            onClick={logoutUser}
            className="inline-flex items-center gap-2 border border-neutral-300 px-4 py-2.5 text-xs uppercase tracking-[0.18em] text-neutral-600 hover:text-red-700 hover:border-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Personal Information */}
        <div className="lg:col-span-5">
          <div className="border border-neutral-200 p-6 sm:p-8 bg-white">
            <h2 className="font-editorial text-2xl text-neutral-950 flex items-center gap-2 pb-4 border-b border-neutral-200">
              <User className="w-5 h-5 text-velora-accent" /> Personal Details
            </h2>

            <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-500 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full border border-neutral-200 bg-velora-stone px-3.5 py-2.5 text-sm text-neutral-500"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-600 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-neutral-600 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-neutral-950"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full bg-neutral-950 text-white py-3 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        </div>

        {/* Saved Shipping Addresses */}
        <div className="lg:col-span-7">
          <div className="border border-neutral-200 p-6 sm:p-8 bg-white">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
              <h2 className="font-editorial text-2xl text-neutral-950 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-velora-accent" /> Saved Addresses
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressForm((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] bg-neutral-950 text-white px-4 py-2 hover:bg-neutral-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add Address
              </button>
            </div>

            {showAddressForm && (
              <form onSubmit={handleAddAddress} className="mt-6 p-5 bg-velora-stone/70 border border-neutral-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Recipient Name"
                    value={newAddress.recipient_name}
                    onChange={(e) => setNewAddress({ ...newAddress, recipient_name: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Address Line 1"
                  value={newAddress.address_line1}
                  onChange={(e) => setNewAddress({ ...newAddress, address_line1: e.target.value })}
                  className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Apartment, Suite, etc. (Optional)"
                  value={newAddress.address_line2}
                  onChange={(e) => setNewAddress({ ...newAddress, address_line2: e.target.value })}
                  className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Postal Code"
                    value={newAddress.postal_code}
                    onChange={(e) => setNewAddress({ ...newAddress, postal_code: e.target.value })}
                    className="border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xs text-neutral-700">
                    <input
                      type="checkbox"
                      checked={newAddress.is_default}
                      onChange={(e) => setNewAddress({ ...newAddress, is_default: e.target.checked })}
                      className="accent-neutral-950"
                    />
                    Set as default shipping address
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-4 py-2 text-xs uppercase tracking-wider text-neutral-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-neutral-950 text-white text-xs uppercase tracking-wider"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="mt-6 space-y-4">
              {addresses.length === 0 ? (
                <p className="text-sm text-neutral-500 py-6 text-center">
                  No saved addresses yet. Add one above or during checkout.
                </p>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-4 border border-neutral-200 flex items-start justify-between gap-4"
                  >
                    <div className="text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-950">{addr.recipient_name}</span>
                        {addr.is_default && (
                          <span className="text-[10px] uppercase tracking-[0.16em] bg-neutral-950 text-white px-2 py-0.5">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-neutral-600 mt-1">
                        {addr.address_line1}
                        {addr.address_line2 ? `, ${addr.address_line2}` : ""}
                      </p>
                      <p className="text-neutral-600">
                        {addr.city}, {addr.state} {addr.postal_code}, {addr.country}
                      </p>
                      <p className="text-xs text-neutral-500 mt-1">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-neutral-400 hover:text-red-700 p-1"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
