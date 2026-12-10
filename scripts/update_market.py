"""Perbarui data/market.json dari Yahoo Finance.

Dijalankan otomatis oleh GitHub Actions tiap pagi (lihat .github/workflows/update-market.yml).
Kalau satu data gagal diambil, nilai lama di market.json dipertahankan.
"""
import datetime as dt
import json
import os

import pandas as pd
import yfinance as yf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "data", "market.json")
BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

SAHAM = [
    ("BBCA", "Bank Central Asia", "Perbankan"),
    ("BBRI", "Bank Rakyat Indonesia", "Perbankan"),
    ("BMRI", "Bank Mandiri", "Perbankan"),
    ("BBNI", "Bank Negara Indonesia", "Perbankan"),
    ("TLKM", "Telkom Indonesia", "Telekomunikasi"),
    ("ASII", "Astra International", "Otomotif & konglomerasi"),
]


def tgl(d, tahun=True):
    s = f"{d.day} {BLN[d.month - 1]}"
    return f"{s} {d.year}" if tahun else s


def ribu(n):
    return f"{n:,}".replace(",", ".")


def hist(ticker):
    try:
        h = yf.Ticker(ticker).history(period="14mo", interval="1d", auto_adjust=False)
        h = h.dropna(subset=["Close"])
        return h if len(h) else None
    except Exception as e:  # noqa: BLE001
        print("gagal", ticker, e)
        return None


def last(h):
    return float(h["Close"].iloc[-1]), h.index[-1].date()


def year_ago(h):
    batas = h.index[-1] - pd.Timedelta(days=365)
    s = h[h.index <= batas]
    return float(s["Close"].iloc[-1]) if len(s) else None


def prev_year_close(h):
    th = h.index[-1].year
    s = h[h.index.year < th]
    return float(s["Close"].iloc[-1]) if len(s) else None


def main():
    old = {}
    if os.path.exists(PATH):
        with open(PATH, encoding="utf-8") as f:
            old = json.load(f)
    out = dict(old)
    today = dt.date.today()
    tanggal = []

    # Kurs USD/IDR
    kurs = old.get("kurs")
    h = hist("IDR=X")
    if h is not None:
        kurs, d = last(h)
        kurs = round(kurs)
        out["kurs"], out["kursTgl"] = kurs, tgl(d)

    # IHSG
    h = hist("^JKSE")
    if h is not None:
        v, d = last(h)
        awal = prev_year_close(h) or (old.get("ihsg") or {}).get("awal")
        ytd = (v / awal - 1) * 100 if awal else 0
        out["ihsg"] = {
            "v": round(v, 2), "d": tgl(d), "awal": round(awal, 2) if awal else None,
            "ket": f"IHSG {'naik' if ytd >= 0 else 'turun'} {abs(ytd):.1f}% sejak awal tahun {d.year}.".replace(".", ",", 1),
        }
        tanggal.append(d)

    # Saham big caps
    lama = {x["k"]: x for x in old.get("saham", [])}
    saham = []
    for kode, nama, sektor in SAHAM:
        h = hist(kode + ".JK")
        if h is None:
            if kode in lama:
                saham.append(lama[kode])
            continue
        v, d = last(h)
        saham.append({"k": kode, "n": nama, "s": sektor, "h": round(v), "d": tgl(d, False), "lalu": round(year_ago(h) or v)})
        tanggal.append(d)
    if saham:
        out["saham"] = saham

    # Kripto
    kripto = []
    h = hist("BTC-USD")
    if h is not None:
        v, d = last(h)
        lalu = year_ago(h)
        kripto.append({"k": "BTC", "n": "Bitcoin", "usd": round(v), "d": tgl(d, False), "lalu_usd": round(lalu) if lalu else None})
    h = hist("ETH-USD")
    if h is not None and kurs:
        v, d = last(h)
        kripto.append({"k": "ETH", "n": "Ethereum", "idr": round(v * kurs), "usd": round(v), "d": tgl(d, False)})
    if kripto:
        out["kripto"] = kripto

    # Emas dunia (perkiraan rupiah per gram, bukan harga Antam)
    h = hist("GC=F")
    if h is not None and kurs:
        v, d = last(h)
        out["emasDunia"] = {"idr_gram": round(v / 31.1035 * kurs), "usd_oz": round(v, 1), "d": tgl(d)}

    catatan = []
    if out.get("kurs"):
        catatan.append(f"Kurs rupiah sekitar Rp{ribu(out['kurs'])} per US$ ({out.get('kursTgl', '')}).")
    if out.get("emasDunia"):
        catatan.append(f"Emas dunia setara sekitar Rp{ribu(out['emasDunia']['idr_gram'])} per gram, belum termasuk biaya cetak dan pajak Antam.")
    out["catatan"] = catatan or old.get("catatan", [])
    out["tgl"] = tgl(max(tanggal)) if tanggal else old.get("tgl")
    out["updAt"] = tgl(today)

    with open(PATH, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("market.json diperbarui:", out["tgl"])


if __name__ == "__main__":
    main()
