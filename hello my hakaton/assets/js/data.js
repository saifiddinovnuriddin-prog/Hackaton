let trainers = [];
let users = getLocal('users');
let bookings = getLocal('bookings');

// Fetch initial trainers from JSON
async function loadTrainers() {
    try {
        const res = await fetch('assets/data/trainers.json');
        trainers = await res.json();
        // Merge with local changes if any (e.g., updated availability)
        const localTrainers = getLocal('trainers', []);
        localTrainers.forEach(local => {
            const idx = trainers.findIndex(t => t.id === local.id);
            if (idx !== -1) trainers[idx] = { ...trainers[idx], ...local };
        });
    } catch (err) {
        console.error('Failed to load trainers:', err);
        alert('Error loading data. Using local fallback.');
    }
    return trainers;
}

// Save trainer updates to local
function updateTrainer(updated) {
    const localTrainers = getLocal('trainers');
    const idx = localTrainers.findIndex(t => t.id === updated.id);
    if (idx !== -1) localTrainers[idx] = updated;
    else localTrainers.push(updated);
    setLocal('trainers', localTrainers);
    trainers = trainers.map(t => t.id === updated.id ? updated : t);
}

// Check slot conflict
function isSlotAvailable(trainerId, date, time) {
    const trainer = trainers.find(t => t.id === trainerId);
    return trainer.availability.some(s => s.date === date && s.time === time && !bookings.some(b => b.trainerId === trainerId && b.date === date && b.time === time && b.status !== 'rejected'));
}

