async function fetchNames() {
  const loading = document.getElementById('loading');
  const list = document.getElementById('names-list');
  loading.style.display = 'block';
  try {
    const res = await fetch('/api/names');
    if (!res.ok) throw new Error('Network response was not ok: ' + res.status);
    const data = await res.json();
    loading.style.display = 'none';
    if (!Array.isArray(data)) {
      list.innerHTML = '<li>Unexpected response</li>';
      return;
    }
    list.innerHTML = data.map(item => '<li>' + escapeHtml(item.name) + '</li>').join('');
  } catch (err) {
    loading.textContent = 'Failed to load names: ' + err.message;
  }
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }
document.addEventListener('DOMContentLoaded', fetchNames);
