document.addEventListener('DOMContentLoaded', async () => {
    await loadTrainers();
    const session = getSession();
    if (window.location.pathname.includes('trainer-dashboard.html') && (!session || session.role !== 'trainer')) {
        window.location.href = 'trainer-login.html';
    }

    // Login
    const loginForm = document.getElementById('trainer-login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', e => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const pw = document.getElementById('password').value;
            const error = document.getElementById('login-error');

            const trainer = trainers.find(t => t.email === email && t.password === hashPassword(pw));
            if (!trainer) return error.textContent = 'Invalid credentials.';

            setSession('trainer', trainer.id);
            window.location.href = 'trainer-dashboard.html';
        });
    }

    // Dashboard functions
    window.showPendingBookings = () => {
        const content = document.getElementById('trainer-content');
        const trainerId = getSession().id;
        const pending = bookings.filter(b => b.trainerId === trainerId && b.status === 'pending');
        content.innerHTML = '<h4 class="text-2xl mb-4">Pending Bookings</h4>';
        if (!pending.length) content.innerHTML += '<p>No pending bookings.</p>';
        else {
            const list = document.createElement('ul');
            pending.forEach(b => {
                const user = users.find(u => u.id === b.userId);
                const li = document.createElement('li');
                li.className = 'mb-2';
                li.innerHTML = `${user.name} on ${b.date} at ${b.time}`;
                const approveBtn = document.createElement('button');
                approveBtn.textContent = 'Approve';
                approveBtn.className = 'ml-2 bg-green-500 text-white px-2 py-1';
                approveBtn.onclick = () => {
                    b.status = 'approved';
                    setLocal('bookings', bookings);
                    alert('Approved!');
                    showPendingBookings();
                };
                const rejectBtn = document.createElement('button');
                rejectBtn.textContent = 'Reject';
                rejectBtn.className = 'ml-2 bg-red-500 text-white px-2 py-1';
                rejectBtn.onclick = () => {
                    b.status = 'rejected';
                    setLocal('bookings', bookings);
                    alert('Rejected!');
                    showPendingBookings();
                };
                li.append(approveBtn, rejectBtn);
                list.appendChild(li);
            });
            content.appendChild(list);
        }
    };

    window.showAvailabilityManager = () => {
        const content = document.getElementById('trainer-content');
        const trainer = trainers.find(t => t.id === getSession().id);
        content.innerHTML = '<h4 class="text-2xl mb-4">Manage Availability</h4>';
        const list = document.createElement('ul');
        trainer.availability.forEach((s, idx) => {
            const li = document.createElement('li');
            li.textContent = `${s.date} at ${s.time}`;
            const delBtn = document.createElement('button');
            delBtn.textContent = 'Delete';
            delBtn.className = 'ml-2 bg-red-500 text-white px-2 py-1';
            delBtn.onclick = () => {
                trainer.availability.splice(idx, 1);
                updateTrainer(trainer);
                showAvailabilityManager();
            };
            li.appendChild(delBtn);
            list.appendChild(li);
        });
        content.appendChild(list);
        const form = document.createElement('form');
        form.innerHTML = `
            <input type="date" class="p-2 border" min="${new Date().toISOString().split('T')[0]}" required>
            <input type="time" class="p-2 border ml-2" required>
            <button type="submit" class="bg-green-500 text-white px-4 py-2 mt-2">Add Slot</button>
        `;
        form.onsubmit = e => {
            e.preventDefault();
            const date = e.target[0].value;
            const time = e.target[1].value;
            if (trainer.availability.some(s => s.date === date && s.time === time)) return alert('Slot exists.');
            trainer.availability.push({ date, time });
            updateTrainer(trainer);
            alert('Slot added!');
            showAvailabilityManager();
        };
        content.appendChild(form);
    };

    window.showTrainerProfile = () => {
        const content = document.getElementById('trainer-content');
        const trainer = trainers.find(t => t.id === getSession().id);
        content.innerHTML = '<h4 class="text-2xl mb-4">Edit Profile</h4>';
        const form = document.createElement('form');
        form.innerHTML = `
            <input type="text" placeholder="Specialty" value="${trainer.specialty}" class="p-2 border w-full mb-4" required>
            <textarea placeholder="Bio" class="p-2 border w-full mb-4">${trainer.bio}</textarea>
            <button type="submit" class="bg-blue-500 text-white px-4 py-2">Save</button>
        `;
        form.onsubmit = e => {
            e.preventDefault();
            trainer.specialty = e.target[0].value;
            trainer.bio = e.target[1].value;
            updateTrainer(trainer);
            alert('Profile updated!');
        };
        content.appendChild(form);
    };

    // Logout
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) logoutBtn.onclick = clearSession;

    // Initial load
    if (window.location.pathname.includes('trainer-dashboard.html')) showPendingBookings();
});