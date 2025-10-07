document.addEventListener('DOMContentLoaded', async () => {
    if (!window.location.pathname.includes('index.html')) return;
    if (!window.location.pathname.includes('tereners.html')) return;

    const loading = document.getElementById('loading');
    await loadTrainers();
    loading.style.display = 'none';

    // Populate specialties filter
    const specialties = [...new Set(trainers.map(t => t.specialty))];
    const filterSelect = document.getElementById('filter-specialty');
    specialties.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        filterSelect.appendChild(opt);
    });

    // Render trainers
    function renderTrainers(filtered) {
        const list = document.getElementById('trainers-list');
        list.innerHTML = '';
        filtered.forEach(t => {
            const card = document.createElement('div');
            card.className = 'bg-white p-4 rounded shadow hover:scale-105 transition';
            card.innerHTML = `
                <h4 class="text-xl font-bold">${t.name}</h4>
                <p>${t.specialty}</p>
                <p>${t.bio}</p>
                <a href="user-login.html" class="bg-green-500 text-white px-4 py-2 mt-2 rounded inline-block">Book Now</a>
            `;
            list.appendChild(card);
        });
    }
    renderTrainers(trainers);

    // Search and filter
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', filterTrainers);
    filterSelect.addEventListener('change', filterTrainers);

    function filterTrainers() {
        const term = searchInput.value.toLowerCase();
        const spec = filterSelect.value;
        const filtered = trainers.filter(t => 
            (t.name.toLowerCase().includes(term) || t.specialty.toLowerCase().includes(term)) &&
            (!spec || t.specialty === spec)
        );
        renderTrainers(filtered);
    }
});














