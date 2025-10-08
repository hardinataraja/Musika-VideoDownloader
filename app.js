async function downloadVideo() {
  const url = document.getElementById('url').value.trim();
  const result = document.getElementById('result');
  result.innerHTML = "<p style='color:#0ff'>⏳ Memproses...</p>";

  if (!url) {
    result.innerHTML = "<p style='color:red'>⚠️ URL tidak boleh kosong.</p>";
    return;
  }

  const platform = detectPlatform(url);
  if (platform === "unknown") {
    result.innerHTML = "<p style='color:red'>⚠️ Platform tidak dikenali.</p>";
    return;
  }

  try {
    let downloadUrl = null;

    if (platform === "tiktok") {
      const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      downloadUrl = data.data?.play;
    }

    if (platform === "instagram") {
      const formData = new FormData();
      formData.append("q", url);
      const res = await fetch("https://saveig.app/api/ajaxSearch", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      downloadUrl = data?.data?.[0]?.url || data?.data?.url;
    }

    if (platform === "facebook") {
      const formData = new FormData();
      formData.append("url", url);
      const res = await fetch("https://snapsave.app/action.php", {
        method: "POST",
        body: formData
      });
      const html = await res.text();
      const match = html.match(/https:\/\/.*?\.mp4/);
      downloadUrl = match ? match[0] : null;
    }

    if (downloadUrl) {
      result.innerHTML = `
        <a class="download-link" href="${downloadUrl}" target="_blank" download>
          ⬇️ Klik untuk Download Video
        </a>
      `;
    } else {
      result.innerHTML = "<p style='color:red'>❌ Gagal menemukan link video.</p>";
    }

  } catch (err) {
    console.error(err);
    result.innerHTML = "<p style='color:red'>⚠️ Terjadi kesalahan koneksi atau API.</p>";
  }
}

function detectPlatform(url) {
  if (url.includes("tiktok.com")) return "tiktok";
  if (url.includes("instagram.com")) return "instagram";
  if (url.includes("facebook.com") || url.includes("fb.watch")) return "facebook";
  return "unknown";
}