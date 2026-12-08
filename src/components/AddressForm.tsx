"use client";

import React, { useState } from "react";
import { AddressInput, validateAddressInput } from "@/lib/addresses";

interface AddressFormProps {
  initialValue?: Partial<AddressInput>;
  submitLabel?: string;
  onSubmit: (data: AddressInput) => void;
  onCancel?: () => void;
}

export default function AddressForm({
  initialValue,
  submitLabel = "Simpan alamat",
  onSubmit,
  onCancel,
}: AddressFormProps) {
  const [recipientName, setRecipientName] = useState(
    initialValue?.recipientName ?? ""
  );
  const [phone, setPhone] = useState(initialValue?.phone ?? "");
  const [fullAddress, setFullAddress] = useState(
    initialValue?.fullAddress ?? ""
  );
  const [city, setCity] = useState(initialValue?.city ?? "");
  const [province, setProvince] = useState(initialValue?.province ?? "");
  const [postalCode, setPostalCode] = useState(
    initialValue?.postalCode ?? ""
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof AddressInput, string>>
  >({});

  const clearError = (key: keyof AddressInput) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: AddressInput = {
      recipientName,
      phone,
      fullAddress,
      city,
      province,
      postalCode,
    };
    const validation = validateAddressInput(payload);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    onSubmit(payload);
  };

  const inputClass = (hasError?: string) =>
    `w-full h-11 px-3.5 text-sm bg-white text-[#111111] placeholder:text-[#6B6B6B] border rounded-lg focus:outline-none transition-colors ${
      hasError
        ? "border-[#DC2626] focus:border-[#DC2626]"
        : "border-[#E5E5E5] focus:border-[#2453FF]"
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="addr-recipient"
            className="block text-sm font-medium text-[#111111]"
          >
            Nama penerima
          </label>
          <input
            id="addr-recipient"
            type="text"
            value={recipientName}
            onChange={(e) => {
              setRecipientName(e.target.value);
              clearError("recipientName");
            }}
            placeholder="Contoh: Andi Pratama"
            className={inputClass(errors.recipientName)}
          />
          {errors.recipientName && (
            <p className="text-xs text-[#DC2626]">{errors.recipientName}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-phone"
            className="block text-sm font-medium text-[#111111]"
          >
            Nomor HP
          </label>
          <input
            id="addr-phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError("phone");
            }}
            placeholder="081234567890"
            className={inputClass(errors.phone)}
          />
          {errors.phone && (
            <p className="text-xs text-[#DC2626]">{errors.phone}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="addr-full"
          className="block text-sm font-medium text-[#111111]"
        >
          Alamat lengkap
        </label>
        <textarea
          id="addr-full"
          rows={3}
          value={fullAddress}
          onChange={(e) => {
            setFullAddress(e.target.value);
            clearError("fullAddress");
          }}
          placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
          className={`w-full p-3.5 text-sm bg-white text-[#111111] placeholder:text-[#6B6B6B] border rounded-lg focus:outline-none transition-colors ${
            errors.fullAddress
              ? "border-[#DC2626] focus:border-[#DC2626]"
              : "border-[#E5E5E5] focus:border-[#2453FF]"
          }`}
        />
        {errors.fullAddress && (
          <p className="text-xs text-[#DC2626]">{errors.fullAddress}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="addr-city"
            className="block text-sm font-medium text-[#111111]"
          >
            Kota / Kabupaten
          </label>
          <input
            id="addr-city"
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              clearError("city");
            }}
            placeholder="Jakarta Selatan"
            className={inputClass(errors.city)}
          />
          {errors.city && (
            <p className="text-xs text-[#DC2626]">{errors.city}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-province"
            className="block text-sm font-medium text-[#111111]"
          >
            Provinsi
          </label>
          <input
            id="addr-province"
            type="text"
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              clearError("province");
            }}
            placeholder="DKI Jakarta"
            className={inputClass(errors.province)}
          />
          {errors.province && (
            <p className="text-xs text-[#DC2626]">{errors.province}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="addr-postal"
            className="block text-sm font-medium text-[#111111]"
          >
            Kode pos
          </label>
          <input
            id="addr-postal"
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={postalCode}
            onChange={(e) => {
              setPostalCode(e.target.value.replace(/\D/g, ""));
              clearError("postalCode");
            }}
            placeholder="12730"
            className={inputClass(errors.postalCode)}
          />
          {errors.postalCode && (
            <p className="text-xs text-[#DC2626]">{errors.postalCode}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-11 px-4 rounded-lg border border-[#E5E5E5] bg-white text-sm font-medium text-[#111111] hover:border-[#111111] gm-btn"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          className="h-11 px-5 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] gm-btn"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
