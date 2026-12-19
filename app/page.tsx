"use client";

import { useEffect, useState } from "react";

type RobloxUser = {
  id: number;
  username: string;
  displayName: string;
  description: string;
  created: string;
  isBanned: boolean;
  avatarUrl: string;
};

type PriceLog = {
  price: number;
  updatedAt: string;
};

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2000];

export default function Home() {
  const [tab, setTab] = useState<"order" | "admin">("order");

  const [pricePerRobux, setPricePerRobux] = useState<number>(130);
  const [draftPrice, setDraftPrice] = useState<number>(130);
  const [lastUpdated, setLastUpdated] = useState<string>("Belum diperbarui");
  const [priceLogs, setPriceLogs] = useState<PriceLog[]>([]);

  const [query, setQuery] = useState("");
  const [loadingCheck, setLoadingCheck] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [checkedUser, setCheckedUser] = useState<RobloxUser | null>(null);
  const [confirmedUser, setConfirmedUser] = useState<RobloxUser | null>(null);
  const [showPopup, setShowPopup] = useState(false);

  const [amount, setAmount] = useState<number>(500);
  const [orderMessage, setOrderMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("robuxflash_price");
    const savedDate = localStorage.getItem("robuxflash_price_updated");
    const savedLogs = localStorage.getItem("robuxflash_price_logs");

    if (saved) {
      const p = Number(saved);
      setPricePerRobux(p);
      setDraftPrice(p);
    }
    if (savedDate) setLastUpdated(savedDate);
    if (savedLogs) {
      try {
        setPriceLogs(JSON.parse(savedLogs));
      } catch {
        setPriceLogs([]);
      }
    }
  }, []);

  async function handleCheckAccount() {
    if (!query.trim()) {
      setCheckError("Masukkan User ID atau Username Roblox terlebih dahulu.");
      return;
    }

    setLoadingCheck(true);
    setCheckError("");
    try {
      const res = await fetch(
        `/api/roblox/check?q=${encodeURIComponent(query.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setCheckError(data.error || "Akun tidak ditemukan.");
        return;
      }
      setCheckedUser(data);
      setShowPopup(true);
    } catch {
      setCheckError("Gagal menghubungi server.");
    } finally {
      setLoadingCheck(false);
    }
  }

  function handleSavePrice() {
    if (!draftPrice || draftPrice < 1) return;
    const now = new Date().toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
    const nextLogs = [{ price: draftPrice, updatedAt: now }, ...priceLogs].slice(
      0,
      10
    );

    setPricePerRobux(draftPrice);
    setLastUpdated(now);
    setPriceLogs(nextLogs);

    localStorage.setItem("robuxflash_price", String(draftPrice));
    localStorage.setItem("robuxflash_price_updated", now);
    localStorage.setItem("robuxflash_price_logs", JSON.stringify(nextLogs));
  }

  function handleCheckout() {
    if (!confirmedUser) {
      setCheckError("Cek & konfirmasi akun Roblox dulu sebelum checkout.");
      return;
    }
    const total = amount * pricePerRobux;
    setOrderMessage(
      `Siap checkout: ${amount} Robux ke @${confirmedUser.username} (${confirmedUser.id}) — Total Rp${total.toLocaleString("id-ID")}. Hubungkan ke endpoint Midtrans Snap untuk pembayaran live.`
    );
  }

  const waTemplate =
    `*UPDATE HARGA ROBUXFLASH*\n` +
    `Update: ${lastUpdated}\n` +
    `Tarif: Rp${pricePerRobux.toLocaleString("id-ID")} / Robux\n\n` +
    QUICK_AMOUNTS.map(
      (qty) =>
        `• ${qty} Robux = Rp${(qty * pricePerRobux).toLocaleString("id-ID")}`
    ).join("\n") +
    `\n\nOrder via web & otomatis cek avatar sebelum bayar!`;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-emerald-400">
              RobuxFlash
            </h1>
            <p className="text-xs text-slate-400">
              Tarif aktif:{" "}
              <span className="text-white font-semibold">
                Rp{pricePerRobux.toLocaleString("id-ID")}/R$
              </span>{" "}
              · Update: {lastUpdated}
            </p>
          </div>
          <div className="flex gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setTab("order")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                tab === "order"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Order Robux
            </button>
            <button
              onClick={() => setTab("admin")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                tab === "admin"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Dashboard Admin
            </button>
          </div>
        </header>

        {tab === "order" && (
          <section className="space-y-5 bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                1. User ID atau Username Roblox
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCheckAccount()}
                  placeholder="Contoh: builderman atau 156"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={handleCheckAccount}
                  disabled={loadingCheck}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm rounded-lg whitespace-nowrap"
                >
                  {loadingCheck ? "Mengecek..." : "Cek Akun"}
                </button>
              </div>
              {checkError && (
                <p className="text-red-400 text-xs mt-2">{checkError}</p>
              )}
            </div>

            {confirmedUser && (
              <div className="flex items-center gap-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                {confirmedUser.avatarUrl && (
                  <img
                    src={confirmedUser.avatarUrl}
                    alt={confirmedUser.username}
                    className="w-12 h-12 rounded-lg bg-slate-800 object-cover"
                  />
                )}
                <div className="text-sm">
                  <p className="font-semibold text-emerald-300">
                    {confirmedUser.displayName}
                  </p>
                  <p className="text-xs text-slate-300">
                    @{confirmedUser.username} · ID: {confirmedUser.id}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                2. Pilih Nominal Robux
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
                {QUICK_AMOUNTS.map((qty) => (
                  <button
                    key={qty}
                    onClick={() => setAmount(qty)}
                    className={`py-2 px-2 rounded-lg text-sm font-medium border transition ${
                      amount === qty
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                        : "bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {qty} R$
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <div>
                <p className="text-xs text-slate-400">Total Pembayaran</p>
                <p className="text-2xl font-bold text-white">
                  Rp{(amount * pricePerRobux).toLocaleString("id-ID")}
                </p>
              </div>
              <button
                onClick={handleCheckout}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm"
              >
                Lanjut Bayar
              </button>
            </div>

            {orderMessage && (
              <div className="p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-emerald-300">
                {orderMessage}
              </div>
            )}
          </section>
        )}

        {tab === "admin" && (
          <section className="space-y-5">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-lg font-semibold">Atur Harga Robux Harian</h2>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={draftPrice}
                  onChange={(e) => setDraftPrice(Number(e.target.value) || 0)}
                  className="w-36 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
                {[-10, -5, 5, 10, 25].map((delta) => (
                  <button
                    key={delta}
                    onClick={() => setDraftPrice((p) => Math.max(1, p + delta))}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium"
                  >
                    {delta > 0 ? `+Rp${delta}` : `-Rp${Math.abs(delta)}`}
                  </button>
                ))}
                <button
                  onClick={handleSavePrice}
                  className="ml-auto px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-lg"
                >
                  Simpan Harga Baru
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
                {QUICK_AMOUNTS.map((qty) => (
                  <div
                    key={qty}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-center"
                  >
                    <p className="text-xs text-slate-400">{qty} R$</p>
                    <p className="text-sm font-semibold text-emerald-400">
                      Rp{(qty * draftPrice).toLocaleString("id-ID")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">
                  Template Broadcast Grup WA
                </h2>
                <button
                  onClick={() => navigator.clipboard.writeText(waTemplate)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-md text-xs"
                >
                  Salin Pesan
                </button>
              </div>
              <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs whitespace-pre-wrap text-slate-300">
                {waTemplate}
              </pre>
            </div>

            {priceLogs.length > 0 && (
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
                <h2 className="text-sm font-semibold">
                  Riwayat Perubahan Harga
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {priceLogs.map((log, i) => (
                    <li
                      key={i}
                      className="flex justify-between border-b border-slate-800/70 pb-1"
                    >
                      <span>Rp{log.price.toLocaleString("id-ID")} / Robux</span>
                      <span className="text-slate-500">{log.updatedAt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </div>

      {showPopup && checkedUser && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex flex-col items-center text-center gap-3">
              {checkedUser.avatarUrl ? (
                <img
                  src={checkedUser.avatarUrl}
                  alt={checkedUser.username}
                  className="w-28 h-28 rounded-2xl bg-slate-800 border border-slate-700 object-cover"
                />
              ) : (
                <div className="w-28 h-28 rounded-2xl bg-slate-800 flex items-center justify-center text-xs text-slate-400">
                  No Avatar
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-white">
                  {checkedUser.displayName}
                </h3>
                <p className="text-sm text-emerald-400">
                  @{checkedUser.username}
                </p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">User ID</span>
                <span className="font-mono text-white">{checkedUser.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Dibuat</span>
                <span className="text-white">
                  {new Date(checkedUser.created).toLocaleDateString("id-ID", {
                    dateStyle: "long",
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span
                  className={
                    checkedUser.isBanned
                      ? "text-red-400 font-semibold"
                      : "text-emerald-400 font-semibold"
                  }
                >
                  {checkedUser.isBanned ? "Banned" : "Aktif"}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowPopup(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-medium"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setConfirmedUser(checkedUser);
                  setShowPopup(false);
                }}
                disabled={checkedUser.isBanned}
                className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 rounded-xl text-sm font-bold"
              >
                Gunakan Akun Ini
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}