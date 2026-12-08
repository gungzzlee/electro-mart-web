"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  changePassword,
  logout,
  updateProfile,
  UserProfile,
} from "@/lib/auth";
import {
  addAddress,
  Address,
  AddressInput,
  deleteAddress,
  getAddresses,
  setPrimaryAddress,
  updateAddress,
} from "@/lib/addresses";
import { useCurrentUser, useStoreSignal } from "@/lib/hooks";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AddressForm from "@/components/AddressForm";
import PasswordInput from "@/components/PasswordInput";
import ConfirmDialog from "@/components/ConfirmDialog";

type ProfileTab = "data-diri" | "alamat" | "password";

export default function ProfileClient() {
  const router = useRouter();
  const { user, isReady } = useCurrentUser();
  const addrSignal = useStoreSignal("address");

  const [activeTab, setActiveTab] = useState<ProfileTab>("data-diri");

  useEffect(() => {
    if (isReady && !user) {
      router.replace("/login?redirect=/profil");
    }
  }, [isReady, user, router]);

  if (!isReady || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
        <Header />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
          <p className="text-sm text-[#6B6B6B]">Memeriksa sesi akun...</p>
        </main>
        <Footer />
      </div>
    );
  }

  void addrSignal;
  const addresses = getAddresses(user.id);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const navItems: Array<{ id: ProfileTab; label: string }> = [
    { id: "data-diri", label: "Data diri" },
    { id: "alamat", label: "Alamat" },
    { id: "password", label: "Ganti password" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#111111] tracking-tight">
            Akun & Profil
          </h1>
          <p className="text-sm text-[#6B6B6B] mt-0.5">
            Kelola informasi pribadi, daftar alamat pengiriman, dan kata sandi.
          </p>
        </div>

        {/* Mobile Tabs */}
        <div
          className="flex lg:hidden flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Menu profil"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(item.id)}
                className={`h-11 px-4 rounded-lg text-sm font-medium border transition-colors gm-btn ${
                  isActive
                    ? "bg-[#2453FF] border-[#2453FF] text-white"
                    : "bg-white border-[#E5E5E5] text-[#111111]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <Link
            href="/pesanan"
            className="h-11 px-4 rounded-lg text-sm font-medium border border-[#E5E5E5] bg-white text-[#2453FF] flex items-center"
          >
            Pesanan saya
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E5E5E5] rounded-xl p-4 space-y-2">
            <div className="px-3 py-2.5 border-b border-[#E5E5E5] mb-2">
              <p className="text-sm font-semibold text-[#111111] truncate">
                {user.name}
              </p>
              <p className="text-xs text-[#6B6B6B] truncate">{user.email}</p>
            </div>

            <nav className="space-y-1" aria-label="Menu akun">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left px-3.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors flex items-center ${
                      isActive
                        ? "bg-[#EEF2FF] text-[#2453FF]"
                        : "text-[#111111] hover:bg-[#F5F5F5]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <Link
                href="/pesanan"
                className="w-full px-3.5 min-h-[44px] rounded-lg text-sm font-medium text-[#111111] hover:bg-[#F5F5F5] flex items-center justify-between"
              >
                <span>Pesanan saya</span>
                <span className="text-xs text-[#2453FF]">Lihat</span>
              </Link>

              <div className="pt-2 mt-2 border-t border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3.5 min-h-[44px] rounded-lg text-sm font-medium text-[#DC2626] hover:bg-[#FEE2E2]/40 transition-colors"
                >
                  Keluar
                </button>
              </div>
            </nav>
          </aside>

          {/* Main Content Panel */}
          <section className="lg:col-span-9">
            {activeTab === "data-diri" && (
              <ProfileInfoPanel key={user.id} user={user} />
            )}
            {activeTab === "alamat" && (
              <ProfileAddressesPanel userId={user.id} addresses={addresses} />
            )}
            {activeTab === "password" && (
              <ProfilePasswordPanel userId={user.id} />
            )}

            {/* Mobile quick logout bar */}
            <div className="lg:hidden mt-4 bg-white border border-[#E5E5E5] rounded-xl p-4 flex items-center justify-between">
              <span className="text-sm text-[#6B6B6B]">Keluar dari akun</span>
              <button
                type="button"
                onClick={handleLogout}
                className="h-11 px-4 rounded-lg border border-[#DC2626] text-sm font-medium text-[#DC2626]"
              >
                Keluar
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ProfileInfoPanel({ user }: { user: UserProfile }) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    phone?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setFieldErrors({});
    setSuccessMsg("");

    const res = await updateProfile(user.id, { name, phone });
    setIsSaving(false);

    if (!res.ok) {
      if (res.fieldErrors) {
        setFieldErrors({
          name: res.fieldErrors.name,
          phone: res.fieldErrors.phone,
        });
      }
      return;
    }

    setSuccessMsg("Data diri berhasil diperbarui.");
  };

  return (
    <div className="bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#111111]">Data Diri</h2>
        <p className="text-sm text-[#6B6B6B] mt-0.5">
          Perbarui nama lengkap dan nomor HP aktif Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4 max-w-lg">
        <div className="space-y-1.5">
          <label
            htmlFor="prof-email"
            className="block text-sm font-medium text-[#111111]"
          >
            Email (hanya baca)
          </label>
          <input
            id="prof-email"
            type="email"
            value={user.email}
            readOnly
            disabled
            className="w-full h-11 px-3.5 text-sm bg-[#F5F5F5] text-[#6B6B6B] border border-[#E5E5E5] rounded-lg cursor-not-allowed"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prof-name"
            className="block text-sm font-medium text-[#111111]"
          >
            Nama lengkap
          </label>
          <input
            id="prof-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFieldErrors((p) => ({ ...p, name: undefined }));
              setSuccessMsg("");
            }}
            disabled={isSaving}
            className={`w-full h-11 px-3.5 text-sm bg-white text-[#111111] border rounded-lg focus:outline-none ${
              fieldErrors.name
                ? "border-[#DC2626] focus:border-[#DC2626]"
                : "border-[#E5E5E5] focus:border-[#2453FF]"
            }`}
          />
          {fieldErrors.name && (
            <p className="text-xs text-[#DC2626]">{fieldErrors.name}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="prof-phone"
            className="block text-sm font-medium text-[#111111]"
          >
            Nomor HP
          </label>
          <input
            id="prof-phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setFieldErrors((p) => ({ ...p, phone: undefined }));
              setSuccessMsg("");
            }}
            disabled={isSaving}
            className={`w-full h-11 px-3.5 text-sm bg-white text-[#111111] border rounded-lg focus:outline-none ${
              fieldErrors.phone
                ? "border-[#DC2626] focus:border-[#DC2626]"
                : "border-[#E5E5E5] focus:border-[#2453FF]"
            }`}
          />
          {fieldErrors.phone && (
            <p className="text-xs text-[#DC2626]">{fieldErrors.phone}</p>
          )}
        </div>

        {successMsg && (
          <div
            role="status"
            className="p-3 rounded-lg bg-[#DCFCE7] border border-[#BBF7D0] text-xs sm:text-sm text-[#15803D] font-medium"
          >
            {successMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="h-11 px-6 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-60 gm-btn"
        >
          {isSaving ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </form>
    </div>
  );
}

function ProfileAddressesPanel({
  userId,
  addresses,
}: {
  userId: string;
  addresses: Address[];
}) {
  const [modalMode, setModalMode] = useState<
    null | { type: "add" } | { type: "edit"; address: Address }
  >(null);
  const [deletingAddress, setDeletingAddress] = useState<Address | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!modalMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalMode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalMode]);

  const handleSave = (data: AddressInput) => {
    if (!modalMode) return;
    if (modalMode.type === "add") {
      addAddress(userId, data);
      setNotice("Alamat baru berhasil ditambahkan.");
    } else {
      updateAddress(userId, modalMode.address.id, data);
      setNotice("Alamat berhasil diperbarui.");
    }
    setModalMode(null);
  };

  return (
    <div className="bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#111111]">
            Daftar Alamat
          </h2>
          <p className="text-sm text-[#6B6B6B] mt-0.5">
            Alamat utama akan otomatis dipilih saat Anda melakukan checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNotice("");
            setModalMode({ type: "add" });
          }}
          className="h-11 px-4 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] gm-btn"
        >
          + Tambah alamat
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="p-3 rounded-lg bg-[#DCFCE7] border border-[#BBF7D0] text-xs sm:text-sm text-[#15803D] font-medium"
        >
          {notice}
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#F5F5F5] border border-[#E5E5E5] text-center space-y-2">
          <p className="text-sm font-medium text-[#111111]">
            Belum ada alamat tersimpan
          </p>
          <p className="text-xs text-[#6B6B6B]">
            Alamat pertama yang Anda tambahkan otomatis menjadi alamat utama.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr) => (
            <article
              key={addr.id}
              className={`p-4 sm:p-5 rounded-xl border ${
                addr.isPrimary
                  ? "border-[#2453FF] bg-[#EEF2FF]/25"
                  : "border-[#E5E5E5] bg-white"
              } space-y-3`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#111111]">
                      {addr.recipientName}
                    </span>
                    <span className="text-xs text-[#6B6B6B]">{addr.phone}</span>
                    {addr.isPrimary && (
                      <span className="px-2.5 py-0.5 rounded bg-[#2453FF] text-white text-[11px] font-medium">
                        Utama
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#6B6B6B] leading-relaxed">
                    {addr.fullAddress}, {addr.city}, {addr.province}{" "}
                    {addr.postalCode}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5E5E5]">
                {!addr.isPrimary && (
                  <button
                    type="button"
                    onClick={() => {
                      setPrimaryAddress(userId, addr.id);
                      setNotice(
                        `Alamat ${addr.recipientName} dijadikan alamat utama.`
                      );
                    }}
                    className="h-10 px-3.5 rounded-lg border border-[#2453FF] text-xs font-medium text-[#2453FF] hover:bg-[#EEF2FF] gm-btn"
                  >
                    Jadikan utama
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setModalMode({ type: "edit", address: addr });
                  }}
                  className="h-10 px-3.5 rounded-lg border border-[#E5E5E5] bg-white text-xs font-medium text-[#111111] hover:border-[#111111] gm-btn"
                >
                  Ubah
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingAddress(addr)}
                  className="h-10 px-3.5 rounded-lg border border-[#E5E5E5] bg-white text-xs font-medium text-[#DC2626] hover:border-[#DC2626] gm-btn"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-addr-modal-title"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full max-w-xl bg-white border border-[#E5E5E5] rounded-xl p-6 space-y-5 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="profile-addr-modal-title"
                className="text-lg font-semibold text-[#111111]"
              >
                {modalMode.type === "add" ? "Tambah Alamat Baru" : "Ubah Alamat"}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                aria-label="Tutup modal"
                className="w-10 h-10 rounded-lg border border-[#E5E5E5] text-[#6B6B6B] hover:text-[#111111] flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <AddressForm
              key={
                modalMode.type === "edit" ? modalMode.address.id : "new-address"
              }
              initialValue={
                modalMode.type === "edit" ? modalMode.address : undefined
              }
              submitLabel={
                modalMode.type === "add" ? "Simpan alamat" : "Simpan perubahan"
              }
              onSubmit={handleSave}
              onCancel={() => setModalMode(null)}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingAddress)}
        title="Hapus alamat ini?"
        description={
          deletingAddress
            ? deletingAddress.isPrimary
              ? `Alamat utama (${deletingAddress.recipientName}) akan dihapus. Jika masih ada alamat lain, alamat berikutnya otomatis menjadi utama.`
              : `Alamat penerima ${deletingAddress.recipientName} akan dihapus dari daftar Anda.`
            : ""
        }
        confirmLabel="Hapus alamat"
        onCancel={() => setDeletingAddress(null)}
        onConfirm={() => {
          if (deletingAddress) {
            deleteAddress(userId, deletingAddress.id);
            setNotice("Alamat berhasil dihapus.");
          }
          setDeletingAddress(null);
        }}
      />
    </div>
  );
}

function ProfilePasswordPanel({ userId }: { userId: string }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    oldPassword?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setFieldErrors({});
    setSuccessMsg("");

    const res = await changePassword(userId, {
      oldPassword,
      newPassword,
      confirmPassword,
    });
    setIsSaving(false);

    if (!res.ok) {
      if (res.fieldErrors) {
        setFieldErrors({
          oldPassword: res.fieldErrors.oldPassword,
          password: res.fieldErrors.password,
          confirmPassword: res.fieldErrors.confirmPassword,
        });
      }
      return;
    }

    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccessMsg("Kata sandi berhasil diperbarui.");
  };

  return (
    <div className="bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#111111]">
          Ganti Kata Sandi
        </h2>
        <p className="text-sm text-[#6B6B6B] mt-0.5">
          Gunakan minimal 8 karakter untuk kata sandi baru Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4 max-w-lg">
        <PasswordInput
          id="pw-old"
          label="Kata sandi lama"
          value={oldPassword}
          onChange={(val) => {
            setOldPassword(val);
            setFieldErrors((p) => ({ ...p, oldPassword: undefined }));
            setSuccessMsg("");
          }}
          placeholder="Masukkan kata sandi saat ini"
          autoComplete="current-password"
          error={fieldErrors.oldPassword}
          disabled={isSaving}
        />

        <PasswordInput
          id="pw-new"
          label="Kata sandi baru"
          value={newPassword}
          onChange={(val) => {
            setNewPassword(val);
            setFieldErrors((p) => ({ ...p, password: undefined }));
            setSuccessMsg("");
          }}
          placeholder="Minimal 8 karakter"
          autoComplete="new-password"
          error={fieldErrors.password}
          disabled={isSaving}
        />

        <PasswordInput
          id="pw-confirm"
          label="Konfirmasi kata sandi baru"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
            setSuccessMsg("");
          }}
          placeholder="Ulangi kata sandi baru"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
          disabled={isSaving}
        />

        {successMsg && (
          <div
            role="status"
            className="p-3 rounded-lg bg-[#DCFCE7] border border-[#BBF7D0] text-xs sm:text-sm text-[#15803D] font-medium"
          >
            {successMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="h-11 px-6 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-60 gm-btn"
        >
          {isSaving ? "Memproses..." : "Perbarui kata sandi"}
        </button>
      </form>
    </div>
  );
}
