document.addEventListener('DOMContentLoaded', () => {
    const session = getSession();
    if (window.location.pathname.includes('user-dashboard.html') && (!session || session.role !== 'user')) {
        window.location.href = 'user-login.html';
    }

    // Register
    const regForm = document.getElementById('user-register-form');
    if (regForm) {
        regForm.addEventListener('submit', e => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const pw = document.getElementById('password').value;
            const error = document.getElementById('register-error');

            if (!validateEmail(email)) return error.textContent = 'Invalid email.';
            if (users.some(u => u.email === email)) return error.textContent = 'Email taken.';

            const newUser = { id: users.length + 1, name, email, password: hashPassword(pw), profile: {} };
            users.push(newUser);
            setLocal('users', users);
            alert('Registered! Login now.');
            window.location.href = 'user-login.html';
        });
    }

    // Login
    const loginForm = document.getElementById('user-login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', e => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const pw = document.getElementById('password').value;
            const error = document.getElementById('login-error');

            const user = users.find(u => u.email === email && u.password === hashPassword(pw));
            if (!user) return error.textContent = 'Invalid credentials.';

            setSession('user', user.id);
            window.location.href = 'user-dashboard.html';
        });
    }

    // Dashboard functions
    window.showUserBookings = () => {
        const content = document.getElementById('user-content');
        const userId = getSession().id;
        const userBookings = bookings.filter(b => b.userId === userId);
        content.innerHTML = '<h4 class="text-2xl mb-4">Your Bookings</h4>';
        if (!userBookings.length) content.innerHTML += '<p>No bookings yet.</p>';
        else {
            const list = document.createElement('ul');
            userBookings.forEach(b => {
                const trainer = trainers.find(t => t.id === b.trainerId);
                const li = document.createElement('li');
                li.className = 'mb-2';
                li.innerHTML = `${trainer.name} on ${b.date} at ${b.time} - Status: ${b.status}`;
                if (b.status === 'pending') {
                    const cancelBtn = document.createElement('button');
                    cancelBtn.textContent = 'Cancel';
                    cancelBtn.className = 'ml-2 bg-red-500 text-white px-2 py-1';
                    cancelBtn.onclick = () => {
                        bookings = bookings.filter(bb => bb !== b);
                        setLocal('bookings', bookings);
                        showUserBookings();
                    };
                    li.appendChild(cancelBtn);
                }
                list.appendChild(li);
            });
            content.appendChild(list);
        }
    };

    window.showTrainerBrowser = async () => {
        await loadTrainers();
        const content = document.getElementById('user-content');
        content.innerHTML = '<h4 class="text-2xl mb-4">Browse Trainers</h4><input id="user-search" type="text" placeholder="Search" class="mb-4 p-2 border w-full">';
        const list = document.createElement('div');
        list.className = 'grid grid-cols-1 md:grid-cols-2 gap-4';
        trainers.forEach(t => {
            const card = document.createElement('div');
            card.className = 'bg-gray-100 p-4 rounded';
            card.innerHTML = `<h5 class="font-bold">${t.name}</h5><p>${t.specialty}</p><p>${t.bio}</p>`;
            const form = document.createElement('form');
            form.innerHTML = `
                <input type="date" class="p-2 border" min="${new Date().toISOString().split('T')[0]}" required>
                <input type="time" class="p-2 border ml-2" required>
                <button type="submit" class="bg-green-500 text-white px-4 py-2 mt-2">Book</button>
            `;
            form.onsubmit = e => {
                e.preventDefault();
                const date = e.target[0].value;
                const time = e.target[1].value;
                if (!isSlotAvailable(t.id, date, time)) return alert('Slot not available.');
                bookings.push({ id: bookings.length + 1, userId: getSession().id, trainerId: t.id, date, time, status: 'pending' });
                setLocal('bookings', bookings);
                alert('Booking requested!');
                showTrainerBrowser();
            };
            card.appendChild(form);
            list.appendChild(card);
        });
        content.appendChild(list);
        // Search listener
        document.getElementById('user-search').addEventListener('input', e => {
            const term = e.target.value.toLowerCase();
            Array.from(list.children).forEach(card => {
                card.style.display = card.textContent.toLowerCase().includes(term) ? 'block' : 'none';
            });
        });
    };

    window.showUserProfile = () => {
        const content = document.getElementById('user-content');
        const user = users.find(u => u.id === getSession().id);
        content.innerHTML = '<h4 class="text-2xl mb-4">Edit Profile</h4>';
        const form = document.createElement('form');
        form.innerHTML = `
            <textarea placeholder="Bio" class="p-2 border w-full mb-4">${user.profile.bio || ''}</textarea>
            <button type="submit" class="bg-blue-500 text-white px-4 py-2">Save</button>
        `;
        form.onsubmit = e => {
            e.preventDefault();
            user.profile.bio = e.target[0].value;
            setLocal('users', users);
            alert('Profile updated!');
        };
        content.appendChild(form);
    };

    // Logout
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) logoutBtn.onclick = clearSession;

    // Initial load
    if (window.location.pathname.includes('user-dashboard.html')) showUserBookings();
});