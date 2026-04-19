document.addEventListener('DOMContentLoaded', () => {
    // Auth logic
    const loginScreen = document.getElementById('admin-login-screen');
    const mainContent = document.getElementById('admin-main-content');
    const loginForm = document.getElementById('admin-login-form');
    const loginError = document.getElementById('login-error');

    const isAuthenticated = sessionStorage.getItem('admin_authenticated');
    if (isAuthenticated === 'true') {
        if (loginScreen) loginScreen.style.display = 'none';
        if (mainContent) mainContent.style.display = 'flex';
    } else {
        if (loginScreen) loginScreen.style.display = 'flex';
        if (mainContent) mainContent.style.display = 'none';
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pwd = document.getElementById('admin-password').value;
            if (pwd === '2802') {
                sessionStorage.setItem('admin_authenticated', 'true');
                loginScreen.style.display = 'none';
                mainContent.style.display = 'flex';
            } else {
                loginError.style.display = 'block';
                document.getElementById('admin-password').value = '';
            }
        });
    }
    // Theme Management for Admin
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    
    // Check saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }

    // Load Bookings Table
    const bookingsTbody = document.getElementById('bookings-tbody');
    const totalBookingsEl = document.getElementById('total-bookings');
    
    function loadBookings() {
        const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
        
        if (totalBookingsEl) {
            totalBookingsEl.textContent = bookings.length;
        }

        if (bookingsTbody) {
            bookingsTbody.innerHTML = '';
            
            if (bookings.length === 0) {
                bookingsTbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding: 30px; color: var(--text-color); opacity: 0.7;">Нет активных бронирований</td></tr>';
                return;
            }

            // Sort by date created (newest first)
            bookings.sort((a, b) => new Date(b.date) - new Date(a.date));

            bookings.forEach(booking => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${booking.id}</strong></td>
                    <td>${booking.name}</td>
                    <td><a href="mailto:${booking.email}" style="color: var(--primary-color); text-decoration: none;">${booking.email || '—'}</a></td>
                    <td>${booking.room}</td>
                    <td>${formatDate(booking.checkIn)}</td>
                    <td>${formatDate(booking.checkOut)}</td>
                    <td><span class="badge">${booking.status}</span></td>
                    <td><button class="delete-btn" data-id="${booking.id}" aria-label="Удалить" style="background: none; border: none; color: #f44336; cursor: pointer; font-size: 1.1rem; padding: 5px;"><i class="fas fa-trash"></i></button></td>
                `;
                bookingsTbody.appendChild(tr);
            });
        }
    }

    // Load VIP Purchases Table
    const vipTbody = document.getElementById('vip-tbody');

    function loadVipPurchases() {
        if (!vipTbody) return;
        const purchases = JSON.parse(localStorage.getItem('vip_purchases')) || [];
        
        vipTbody.innerHTML = '';
        
        if (purchases.length === 0) {
            vipTbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 30px; color: var(--text-color); opacity: 0.7;">Истории покупок пока нет</td></tr>';
            return;
        }

        purchases.sort((a, b) => new Date(b.date) - new Date(a.date));

        purchases.forEach(purchase => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${purchase.id}</strong></td>
                <td>${purchase.userName}</td>
                <td><span class="badge" style="background: rgba(212, 175, 55, 0.2); color: var(--primary-color);">${purchase.plan}</span></td>
                <td>${purchase.price}</td>
                <td>${formatDate(purchase.date)}</td>
                <td><button class="delete-vip-btn" data-id="${purchase.id}" style="background: none; border: none; color: #f44336; cursor: pointer; font-size: 1.1rem; padding: 5px;"><i class="fas fa-trash"></i></button></td>
            `;
            vipTbody.appendChild(tr);
        });
    }

    function formatDate(dateString) {
        const options = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('ru-RU', options);
    }

    // Initialize
    loadBookings();
    loadVipPurchases();

    // Event listener for delete buttons
    if (bookingsTbody) {
        bookingsTbody.addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-btn');
            if (btn) {
                const id = btn.getAttribute('data-id');
                if (confirm('Вы уверены, что хотите удалить бронирование ' + id + '?')) {
                    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
                    bookings = bookings.filter(b => b.id !== id);
                    localStorage.setItem('bookings', JSON.stringify(bookings));
                    loadBookings();
                }
            }
        });
    }

    if (vipTbody) {
        vipTbody.addEventListener('click', (e) => {
            const btn = e.target.closest('.delete-vip-btn');
            if (btn) {
                const id = btn.getAttribute('data-id');
                if (confirm('Удалить запись о покупке ' + id + '?')) {
                    let purchases = JSON.parse(localStorage.getItem('vip_purchases')) || [];
                    purchases = purchases.filter(p => p.id !== id);
                    localStorage.setItem('vip_purchases', JSON.stringify(purchases));
                    loadVipPurchases();
                }
            }
        });
    }

    // Listen for storage changes if multiple tabs are open
    window.addEventListener('storage', (e) => {
        if (e.key === 'bookings') {
            loadBookings();
        }
        if (e.key === 'vip_purchases') {
            loadVipPurchases();
        }
    });
});
