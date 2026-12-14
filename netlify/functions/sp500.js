exports.handler = async function () {
  try {
    const url = "https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?range=5d&interval=1d";
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    if (!res.ok) {
      return { statusCode: 502, body: JSON.stringify({ error: "upstream_error" }) };
    }
    const data = await res.json();
    const result = data && data.chart && data.chart.result && data.chart.result[0];
    const meta = result && result.meta;
    const price = Number(meta && meta.regularMarketPrice);
    if (!price || Number.isNaN(price)) {
      return { statusCode: 502, body: JSON.stringify({ error: "invalid_price" }) };
    }
    const ts = Number(meta.regularMarketTime || Math.floor(Date.now() / 1000)) * 1000;
    const dt = new Date(ts);
    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300"
      },
      body: JSON.stringify({
        symbol: "^GSPC",
        price: Number(price.toFixed(2)),
        date: `${yyyy}-${mm}-${dd}`,
        year: yyyy
      })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "fetch_failed" }) };
  }
};
