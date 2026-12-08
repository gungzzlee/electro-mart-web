import { DEMO_ACCOUNT } from "@/lib/auth";

export interface Address {
  id: string;
  userId: string;
  recipientName: string;
  phone: string;
  fullAddress: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
}

export type AddressInput = Omit<Address, "id" | "userId" | "isPrimary">;

const ADDRESS_STORAGE_KEY = "gungmart_addresses_v1";
export const ADDRESS_CHANGE_EVENT = "gungmart:address-change";

const DEMO_SEED_ADDRESSES: Address[] = [
  {
    id: "addr-demo-01",
    userId: DEMO_ACCOUNT.id,
    recipientName: "Andi Pratama",
    phone: "081234567890",
    fullAddress: "Jl. Kemang Raya No. 42, Kelurahan Bangka, Kecamatan Mampang Prapatan",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    postalCode: "12730",
    isPrimary: true,
  },
  {
    id: "addr-demo-02",
    userId: DEMO_ACCOUNT.id,
    recipientName: "Andi Pratama (Kantor)",
    phone: "081234567890",
    fullAddress: "Jl. Jenderal Sudirman Kav. 28, Gedung Menara Lt. 7, Karet",
    city: "Jakarta Selatan",
    province: "DKI Jakarta",
    postalCode: "12920",
    isPrimary: false,
  },
];

function readAllAddresses(): Address[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        ADDRESS_STORAGE_KEY,
        JSON.stringify(DEMO_SEED_ADDRESSES)
      );
      return [...DEMO_SEED_ADDRESSES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAllAddresses(addresses: Address[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(addresses));
  window.dispatchEvent(new Event(ADDRESS_CHANGE_EVENT));
}

export function getAddresses(userId: string): Address[] {
  return readAllAddresses().filter((a) => a.userId === userId);
}

export function getPrimaryAddress(userId: string): Address | null {
  const list = getAddresses(userId);
  return list.find((a) => a.isPrimary) ?? list[0] ?? null;
}

export function validateAddressInput(
  input: AddressInput
): Partial<Record<keyof AddressInput, string>> {
  const errors: Partial<Record<keyof AddressInput, string>> = {};
  if (!input.recipientName.trim()) {
    errors.recipientName = "Nama penerima wajib diisi.";
  }
  if (!input.phone.trim()) {
    errors.phone = "Nomor HP penerima wajib diisi.";
  } else if (!/^[0-9+\s-]{9,16}$/.test(input.phone.trim())) {
    errors.phone = "Masukkan nomor HP yang valid.";
  }
  if (!input.fullAddress.trim()) {
    errors.fullAddress = "Alamat lengkap wajib diisi.";
  }
  if (!input.city.trim()) {
    errors.city = "Kota/Kabupaten wajib diisi.";
  }
  if (!input.province.trim()) {
    errors.province = "Provinsi wajib diisi.";
  }
  if (!input.postalCode.trim()) {
    errors.postalCode = "Kode pos wajib diisi.";
  } else if (!/^[0-9]{5}$/.test(input.postalCode.trim())) {
    errors.postalCode = "Kode pos harus 5 digit angka.";
  }
  return errors;
}

export function addAddress(userId: string, input: AddressInput): Address {
  const all = readAllAddresses();
  const userAddresses = all.filter((a) => a.userId === userId);
  const newAddr: Address = {
    id: `addr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    recipientName: input.recipientName.trim(),
    phone: input.phone.trim(),
    fullAddress: input.fullAddress.trim(),
    city: input.city.trim(),
    province: input.province.trim(),
    postalCode: input.postalCode.trim(),
    isPrimary: userAddresses.length === 0,
  };
  writeAllAddresses([...all, newAddr]);
  return newAddr;
}

export function updateAddress(
  userId: string,
  addressId: string,
  input: AddressInput
): Address | null {
  const all = readAllAddresses();
  const idx = all.findIndex((a) => a.id === addressId && a.userId === userId);
  if (idx === -1) return null;

  const updated: Address = {
    ...all[idx],
    recipientName: input.recipientName.trim(),
    phone: input.phone.trim(),
    fullAddress: input.fullAddress.trim(),
    city: input.city.trim(),
    province: input.province.trim(),
    postalCode: input.postalCode.trim(),
  };
  all[idx] = updated;
  writeAllAddresses(all);
  return updated;
}

export function deleteAddress(userId: string, addressId: string): void {
  const all = readAllAddresses();
  const target = all.find((a) => a.id === addressId && a.userId === userId);
  if (!target) return;

  const next = all.filter((a) => !(a.id === addressId && a.userId === userId));
  if (target.isPrimary) {
    const firstRemaining = next.find((a) => a.userId === userId);
    if (firstRemaining) {
      firstRemaining.isPrimary = true;
    }
  }
  writeAllAddresses(next);
}

export function setPrimaryAddress(userId: string, addressId: string): void {
  const all = readAllAddresses();
  const next = all.map((addr) => {
    if (addr.userId !== userId) return addr;
    return {
      ...addr,
      isPrimary: addr.id === addressId,
    };
  });
  writeAllAddresses(next);
}
