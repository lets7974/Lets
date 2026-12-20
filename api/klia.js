module.exports = async function (req, res) {
  try {
    const upstream = await fetch("https://barunva.com/funds/L72-KLVL726800M", {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    if (!upstream.ok) {
      res.setHeader("Cache-Control", "public, max-age=1800");
      return res.status(502).json({ error: "upstream_error" });
    }
    const html = await upstream.text();
    const tbodyMatch = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
    if (!tbodyMatch) {
      res.setHeader("Cache-Control", "public, max-age=1800");
      return res.status(502).json({ error: "table_not_found" });
    }
    const cells = [...tbodyMatch[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)]
      .map(m => m[1].replace(/<[^>]+>/g, "").trim());
    if (cells.length < 11) {
      res.setHeader("Cache-Control", "public, max-age=1800");
      return res.status(502).json({ error: "unexpected_columns" });
    }
    const dateMatch = html.match(/데이터 기준일[\s\S]{0,120}?(\d{4}\.\s*\d{2}\.\s*\d{2})/);
    const asOf = dateMatch ? dateMatch[1].replace(/\s+/g, "") : null;

    res.setHeader("Cache-Control", "public, max-age=1800");
    return res.status(200).json({
      fund: "M사 미국주식형",
      asOf,
      y3: cells[5],
      y5: cells[6],
      y7: cells[7],
      y10: cells[8],
      y15: cells[9],
      cum: cells[10]
    });
  } catch (err) {
    res.setHeader("Cache-Control", "public, max-age=1800");
    return res.status(500).json({ error: "fetch_failed" });
  }
};
