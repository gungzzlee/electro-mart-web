import React, { Suspense } from "react";
import ChatClient from "@/components/ChatClient";

export const metadata = {
  title: "Chat Penjual — GUNG MART",
};

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-[#6B6B6B]">
          Memuat percakapan GUNG MART...
        </div>
      }
    >
      <ChatClient />
    </Suspense>
  );
}
