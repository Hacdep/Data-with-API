  const API_URL = 'https://jsonplaceholder.typicode.com/photos';
  const PAGE_SIZE = 24;

  let allPhotos = [];
  let filteredPhotos = [];
  let visibleCount = 0;

  const gallery = document.getElementById('gallery');
  const statusEl = document.getElementById('status');
  const searchInput = document.getElementById('searchInput');
  const albumFilter = document.getElementById('albumFilter');
  const loadMoreBtn = document.getElementById('loadMore');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const closeBtn = document.getElementById('closeBtn');

  async function fetchPhotos() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP xato: ${response.status}`);
      const data = await response.json();

      allPhotos = data;
      filteredPhotos = data;
      statusEl.style.display = 'none';

      populateAlbumFilter(data);
      renderNextPage();
    } catch (error) {
      statusEl.textContent = `Xatolik yuz berdi vaheey: ${error.message}`;
    }
  }

  function populateAlbumFilter(data) {
    const albumIds = [...new Set(data.map(p => p.albumId))].sort((a, b) => a - b);
    albumIds.forEach(id => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = `Albom ${id}`;
      albumFilter.appendChild(opt);
    });
  }

  function renderNextPage() {
    const nextBatch = filteredPhotos.slice(visibleCount, visibleCount + PAGE_SIZE);

    nextBatch.forEach((photo, i) => {
      const figure = document.createElement('figure');
      // via.placeholder.com o'lik bo'lgani uchun, picsum.photos'dan
      // photo.id asosida barqaror (har doim bir xil) rasm olamiz
      const imgUrl = `https://picsum.photos/seed/${photo.id}/300/300`;
      figure.innerHTML = `
        <img src="${imgUrl}" alt="${photo.title}" loading="lazy">
        <figcaption>
          <span class="plate-number">#${photo.id}</span>${truncate(photo.title, 40)}
        </figcaption>
      `;
      figure.addEventListener('click', () => openLightbox(photo));
      gallery.appendChild(figure);
    });

    visibleCount += nextBatch.length;
    loadMoreBtn.style.display = visibleCount >= filteredPhotos.length ? 'none' : 'inline-block';
  }

  function truncate(text, max) {
    return text.length > max ? text.slice(0, max) + '…' : text;
  }

  function openLightbox(photo) {
    lightboxImg.src = `https://picsum.photos/seed/${photo.id}/700/700`;
    lightboxCaption.textContent = photo.title;
    lightboxMeta.textContent = `Plastina #${photo.id} — Albom ${photo.albumId}`;
    lightbox.classList.add('open');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
  }

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const albumValue = albumFilter.value;

    filteredPhotos = allPhotos.filter(photo => {
      const matchesQuery = photo.title.toLowerCase().includes(query);
      const matchesAlbum = albumValue === 'all' || photo.albumId === Number(albumValue);
      return matchesQuery && matchesAlbum;
    });

    gallery.innerHTML = '';
    visibleCount = 0;
    renderNextPage();
  }

  searchInput.addEventListener('input', applyFilters);
  albumFilter.addEventListener('change', applyFilters);
  loadMoreBtn.addEventListener('click', renderNextPage);
  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  fetchPhotos();