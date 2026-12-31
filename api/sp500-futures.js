module.exports = async function (req, res) {
  try {
    const url = "https://query1.finance.yahoo.com/v8/finance/chart/ES%3DF?range=1d&interval=5m";
    const upstream = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    if (!upstream.ok) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(502).json({ error: "upstream_error" });
    }
    const data = await upstream.json();
    const result = data && data.chart && data.chart.result && data.chart.result[0];
    const meta = result && result.meta;
    const price = Number(meta && meta.regularMarketPrice);
    res.setHeader("Cache-Control", "no-store");
    if (!price || Number.isNaN(price)) {
      return res.status(502).json({ error: "invalid_price" });
    }
    const prevClose = Number((meta && (meta.previousClose || meta.chartPreviousClose)) || 0);
    const hasPrev = prevClose > 0 && !Number.isNaN(prevClose);
    const change = hasPrev ? Number((price - prevClose).toFixed(2)) : null;
    const changePct = hasPrev ? Number((((price - prevClose) / prevClose) * 100).toFixed(2)) : null;
    const ts = Number(meta.regularMarketTime || Math.floor(Date.now() / 1000)) * 1000;
    const dt = new Date(ts);
    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    return res.status(200).json({
      symbol: "ES=F",
      price: Number(price.toFixed(2)),
      prevClose: hasPrev ? Number(prevClose.toFixed(2)) : null,
      change,
      changePct,
      date: `${yyyy}-${mm}-${dd}`,
      time: Number(meta.regularMarketTime || 0)
    });
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(500).json({ error: "fetch_failed" });
  }
};
