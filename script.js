document.addEventListener('DOMContentLoaded', () => {
    // Theme Management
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

    const roomsContainer = document.getElementById('rooms-container');
    // Booking Modal Logic
    const modal = document.getElementById('booking-modal');
    const closeBtn = document.querySelector('.close-btn');
    const bookingForm = document.getElementById('booking-form');
    const roomIdInput = document.getElementById('room-id');

    if (roomsContainer) {
        roomsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('book-btn')) {
                const roomName = e.target.getAttribute('data-name');
                const modalTitle = document.querySelector('.modal-content h2');
                if (modalTitle) {
                    modalTitle.textContent = `Бронь: ${roomName}`;
                }
                roomIdInput.value = roomName;
                modal.classList.add('show');
            }
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('show');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });

    if (bookingForm) {
        // Set min date for check-in and check-out
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('check-in').setAttribute('min', today);
        document.getElementById('check-out').setAttribute('min', today);

        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const checkIn = document.getElementById('check-in').value;
            const checkOut = document.getElementById('check-out').value;
            const roomName = roomIdInput.value;

            // Simple validation
            if (new Date(checkOut) <= new Date(checkIn)) {
                alert('Дата выезда должна быть позже даты заезда.');
                return;
            }

            const booking = {
                id: 'BKN-' + Math.floor(1000 + Math.random() * 9000),
                name,
                email,
                room: roomName,
                checkIn,
                checkOut,
                status: 'Подтверждено',
                date: new Date().toISOString()
            };

            const existingBookings = JSON.parse(localStorage.getItem('bookings')) || [];
            existingBookings.push(booking);
            localStorage.setItem('bookings', JSON.stringify(existingBookings));

            alert('Бронирование успешно оформлено!');
            modal.classList.remove('show');
            bookingForm.reset();
        });
    }

    // Reviews Logic
    const reviewsContainer = document.getElementById('reviews-container');
    const reviewModal = document.getElementById('review-modal');
    const addReviewBtn = document.getElementById('add-review-btn');
    const closeReviewBtn = document.querySelector('.close-review-btn');
    const reviewForm = document.getElementById('review-form');

    function renderReviews() {
        if (!reviewsContainer) return;
        
        let reviews = [];
        try {
            const stored = localStorage.getItem('reviews');
            if (stored) {
                reviews = JSON.parse(stored);
                if (!Array.isArray(reviews)) reviews = [];
                
                // Автоматически удаляем конкретный нежелательный отзыв
                const originalLength = reviews.length;
                reviews = reviews.filter(r => !(r.name === 'пипи' && r.text === 'нир'));
                if (reviews.length < originalLength) {
                    localStorage.setItem('reviews', JSON.stringify(reviews));
                }
            }
        } catch (e) {
            console.error('Ошибка при загрузке отзывов:', e);
            reviews = [];
        }

        // Очищаем только добавленные через JS отзывы, оставляя HTML-карточки
        const dynamicCards = reviewsContainer.querySelectorAll('.dynamic-review');
        dynamicCards.forEach(card => card.remove());

        // Добавляем отзывы из localStorage в начало
        reviews.slice().reverse().forEach(review => {
            const rating = Math.min(5, Math.max(1, parseInt(review.rating) || 5));
            const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
            
            const card = document.createElement('div');
            card.className = 'review-card dynamic-review';
            
            const starsDiv = document.createElement('div');
            starsDiv.className = 'review-stars';
            starsDiv.textContent = stars;
            
            const textP = document.createElement('p');
            textP.className = 'review-text';
            textP.textContent = `"${review.text}"`;
            
            const authorH4 = document.createElement('h4');
            authorH4.className = 'review-author';
            authorH4.textContent = `- ${review.name}`;
            
            card.appendChild(starsDiv);
            card.appendChild(textP);
            card.appendChild(authorH4);
            
            reviewsContainer.insertBefore(card, reviewsContainer.firstChild);
        });
    }

    renderReviews();

    if (addReviewBtn) {
        addReviewBtn.addEventListener('click', () => {
            reviewModal.classList.add('show');
        });
    }

    if (closeReviewBtn) {
        closeReviewBtn.addEventListener('click', () => {
            reviewModal.classList.remove('show');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === reviewModal) {
            reviewModal.classList.remove('show');
        }
    });

    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('review-name').value.trim();
            const text = document.getElementById('review-text').value.trim();
            const rating = parseInt(document.getElementById('review-rating').value);

            if (!name || !text) {
                alert('Пожалуйста, заполните все поля.');
                return;
            }

            let reviews = [];
            try {
                const stored = localStorage.getItem('reviews');
                if (stored) {
                    reviews = JSON.parse(stored);
                    if (!Array.isArray(reviews)) reviews = [];
                }
            } catch (err) {
                reviews = [];
            }
            
            reviews.unshift({ name, text, rating });
            localStorage.setItem('reviews', JSON.stringify(reviews));

            renderReviews();
            reviewModal.classList.remove('show');
            reviewForm.reset();
            alert('Спасибо за ваш отзыв!');
        });
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Auth Logic
    const loginModal = document.getElementById('login-modal');
    const navLoginBtn = document.getElementById('nav-login-btn');
    const closeLoginBtn = document.querySelector('.close-login-btn');
    const loginForm = document.getElementById('user-login-form');
    const loginError = document.getElementById('user-login-error');
    const authContainer = document.getElementById('auth-container');

    const accounts = {
        'пришедший': { password: '123', role: 'guest', name: 'Гость' },
        'администратор': { password: 'admin', role: 'admin', name: 'Администратор' },
        'вип': { password: 'vip', role: 'vip', name: 'VIP Клиент' }
    };

    function updateAuthUI() {
        if (!authContainer) return;
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            let adminLink = currentUser.role === 'admin' ? '<a href="admin.html" style="margin-right: 15px; color: var(--primary-color); text-decoration: none; font-weight: bold;">Админка</a>' : '';
            
            let vipBadge = '';
            if (currentUser.role === 'vip') {
                let tierColor = 'var(--primary-color)';
                let tierName = currentUser.vipTier || 'VIP';
                
                if (tierName === 'Silver') tierColor = '#C0C0C0';
                if (tierName === 'Gold') tierColor = '#D4AF37';
                if (tierName === 'Platinum') tierColor = '#555555';
                
                vipBadge = `<span class="vip-badge" style="background: ${tierColor}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 0.7rem; margin-left: 5px; box-shadow: 0 0 5px ${tierColor};">${tierName} VIP</span>`;
            }

            authContainer.innerHTML = `
                ${adminLink}
                <span class="user-profile">Привет, ${currentUser.name}${vipBadge}</span>
                <button id="logout-btn" class="btn" style="background: transparent; border: 1px solid var(--border-color); color: var(--text-color); padding: 5px 15px; font-size: 0.8rem; margin-left: 10px;">Выйти</button>
            `;

            document.getElementById('logout-btn').addEventListener('click', () => {
                localStorage.removeItem('currentUser');
                if (currentUser.role === 'admin') sessionStorage.removeItem('admin_authenticated');
                window.location.reload();
            });

            if (currentUser.role === 'vip') {
                applyVipDiscounts(currentUser.vipTier);
            }
        } else {
            authContainer.innerHTML = '<button id="nav-login-btn" class="btn primary-btn" style="padding: 8px 20px; font-size: 0.9rem; margin-left: 10px;">Войти</button>';
            document.getElementById('nav-login-btn').addEventListener('click', () => {
                if (loginModal) loginModal.classList.add('show');
            });
        }
    }

    function applyVipDiscounts(tier) {
        const prices = document.querySelectorAll('.room-price');
        
        let discountMultiplier = 0.9; // Default 10%
        if (tier === 'Silver') discountMultiplier = 0.95; // 5%
        if (tier === 'Gold') discountMultiplier = 0.85; // 15%
        if (tier === 'Platinum') discountMultiplier = 0.75; // 25%

        prices.forEach(priceEl => {
            if (!priceEl.hasAttribute('data-original-price')) {
                const originalText = priceEl.textContent;
                const match = originalText.match(/\$(\d+)/);
                if (match) {
                    const originalPrice = parseInt(match[1]);
                    const newPrice = Math.round(originalPrice * discountMultiplier);
                    const discountPercent = Math.round((1 - discountMultiplier) * 100);
                    
                    priceEl.setAttribute('data-original-price', originalText);
                    priceEl.innerHTML = `<span class="vip-price-old">$${originalPrice}</span><span class="vip-price-new">$${newPrice} / ночь</span><span class="vip-badge" style="margin-left:5px;">-${discountPercent}% VIP</span>`;
                }
            }
        });
    }

    // Attach listener for the initial login button explicitly since updateAuthUI will replace it if not logged in
    // But updateAuthUI handles the 'else' block, so we just call it.
    if (navLoginBtn) {
        navLoginBtn.addEventListener('click', () => {
            if (loginModal) loginModal.classList.add('show');
        });
    }

    if (closeLoginBtn) {
        closeLoginBtn.addEventListener('click', () => {
            if (loginModal) loginModal.classList.remove('show');
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('login-username').value.trim().toLowerCase();
            const pass = document.getElementById('login-password').value;

            function finalizeLogin(userData, username) {
                // Check for persistent VIP upgrades linked to this username
                const upgrades = JSON.parse(localStorage.getItem('user_upgrades')) || {};
                if (upgrades[username]) {
                    userData.role = 'vip';
                    userData.vipTier = upgrades[username].tier;
                }
                
                localStorage.setItem('currentUser', JSON.stringify(userData));
                localStorage.setItem('currentUsername', username); // Store for future upgrades
                
                if (userData.role === 'admin') {
                    sessionStorage.setItem('admin_authenticated', 'true');
                }

                if (loginModal) loginModal.classList.remove('show');
                window.location.reload();
            }

            if (accounts[user] && accounts[user].password === pass) {
                finalizeLogin(accounts[user], user);
            } else {
                // Check localStorage users
                const localUsers = JSON.parse(localStorage.getItem('users')) || {};
                if (localUsers[user] && localUsers[user].password === pass) {
                    finalizeLogin(localUsers[user], user);
                } else {
                    if (loginError) loginError.style.display = 'block';
                }
            }
        });
    }

    // --- Registration Logic ---
    const registerModal = document.getElementById('register-modal');
    const showRegisterBtn = document.getElementById('show-register-btn');
    const showLoginBtn = document.getElementById('show-login-btn');
    const closeRegisterBtn = document.querySelector('.close-register-btn');
    const registerForm = document.getElementById('user-register-form');

    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loginModal.classList.remove('show');
            registerModal.classList.add('show');
        });
    }

    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            registerModal.classList.remove('show');
            loginModal.classList.add('show');
        });
    }

    if (closeRegisterBtn) {
        closeRegisterBtn.addEventListener('click', () => {
            registerModal.classList.remove('show');
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value.trim();
            const user = document.getElementById('reg-username').value.trim().toLowerCase();
            const pass = document.getElementById('reg-password').value;

            if (accounts[user]) {
                alert('Этот логин уже занят системным аккаунтом.');
                return;
            }

            const localUsers = JSON.parse(localStorage.getItem('users')) || {};
            if (localUsers[user]) {
                alert('Этот логин уже зарегистрирован.');
                return;
            }

            // Save new user locally
            localUsers[user] = { name, password: pass, role: 'guest' };
            localStorage.setItem('users', JSON.stringify(localUsers));

            // Sync with backend (Node.js server)
            fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: user,
                    password: pass,
                    name: name
                })
            })
            .then(response => response.json())
            .then(data => {
                console.log('Backend response:', data.message);
            })
            .catch(error => {
                console.error('Ошибка синхронизации с сервером:', error);
                // Even if backend fails, local registration is successful
            });

            alert('Регистрация успешна! Теперь вы можете войти.');
            registerModal.classList.remove('show');
            loginModal.classList.add('show');
        });
    }

    updateAuthUI();

    // --- Interactive Effects ---

    // 1. Scroll Animations (Intersection Observer)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply fade-in class and observe
    setTimeout(() => {
        document.querySelectorAll('.amenity-card, .room-card, .review-card').forEach(el => {
            el.classList.add('fade-in-section');
            observer.observe(el);
        });
    }, 100);

    // 2. Button Ripple Effect
    document.querySelectorAll('.btn').forEach(btn => {
        // Only if it doesn't already have relative position
        if (window.getComputedStyle(btn).position === 'static') {
            btn.style.position = 'relative';
        }
        btn.style.overflow = 'hidden';

        btn.addEventListener('click', function(e) {
            let x = e.clientX - e.target.getBoundingClientRect().left;
            let y = e.clientY - e.target.getBoundingClientRect().top;

            let ripples = document.createElement('span');
            ripples.className = 'ripple';
            ripples.style.left = x + 'px';
            ripples.style.top = y + 'px';
            this.appendChild(ripples);

            setTimeout(() => {
                ripples.remove();
            }, 600);
        });
    });

    // 3. 3D Tilt Effect on Cards
    const cards = document.querySelectorAll('.room-card, .amenity-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Limit the rotation angle
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // 4. Typing effect for hero subtitle
    const heroSubtitle = document.querySelector('.hero-content p');
    if (heroSubtitle) {
        const text = heroSubtitle.textContent;
        heroSubtitle.textContent = '';
        heroSubtitle.style.minHeight = '30px'; // Prevent height jump
        let i = 0;
        
        function typeWriter() {
            if (i < text.length) {
                heroSubtitle.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 40);
            }
        }
        
        setTimeout(typeWriter, 800); // Start after hero title animates
    }

    // --- VIP Purchase Logic ---
    const paymentModal = document.getElementById('payment-modal');
    const closePaymentBtn = document.querySelector('.close-payment-btn');
    const billingButtons = document.querySelectorAll('.billing-btn');
    const mockPaymentForm = document.getElementById('mock-payment-form');
    
    const paymentSteps = [
        document.getElementById('payment-step-1'),
        document.getElementById('payment-step-2'),
        document.getElementById('payment-step-3')
    ];

    if (billingButtons.length > 0) {
        billingButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                if (!currentUser) {
                    alert('Пожалуйста, войдите в аккаунт, чтобы оформить VIP.');
                    const loginModal = document.getElementById('login-modal');
                    if (loginModal) loginModal.classList.add('show');
                    return;
                }

                const plan = btn.getAttribute('data-plan');
                const price = btn.getAttribute('data-price');
                
                document.getElementById('selected-plan-name').textContent = plan;
                document.getElementById('final-plan-name').textContent = plan;
                document.getElementById('payment-amount').textContent = `$${price}.00`;
                
                showStep(0);
                paymentModal.classList.add('show');
            });
        });
    }

    function showStep(stepIndex) {
        paymentSteps.forEach((step, idx) => {
            if (step) step.classList.toggle('active', idx === stepIndex);
        });
    }

    if (closePaymentBtn) {
        closePaymentBtn.addEventListener('click', () => {
            paymentModal.classList.remove('show');
        });
    }

    // Card Number Formatting
    const cardNumberInput = document.getElementById('card-number');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            let formatted = value.match(/.{1,4}/g)?.join(' ') || '';
            e.target.value = formatted;
        });
    }

    // Expiry Date Formatting
    const cardExpiryInput = document.getElementById('card-expiry');
    if (cardExpiryInput) {
        cardExpiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 2) {
                e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
            } else {
                e.target.value = value;
            }
        });
    }

    if (mockPaymentForm) {
        mockPaymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Start mock processing
            showStep(1);
            
            const statusEl = document.getElementById('processing-status');
            const statuses = [
                'Соединение с банком...',
                'Проверка данных карты...',
                'Авторизация транзакции...',
                'Финальное подтверждение...'
            ];
            
            let currentStatus = 0;
            const interval = setInterval(() => {
                if (currentStatus < statuses.length) {
                    statusEl.textContent = statuses[currentStatus];
                    currentStatus++;
                } else {
                    clearInterval(interval);
                    completePayment();
                }
            }, 1000);
        });
    }

    function completePayment() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const currentUsername = localStorage.getItem('currentUsername'); // Retrieve username from login
        const plan = document.getElementById('selected-plan-name').textContent;
        const price = document.getElementById('payment-amount').textContent;

        if (currentUser) {
            currentUser.role = 'vip';
            currentUser.vipTier = plan;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Persistent upgrade storage (indexed by username)
            if (currentUsername) {
                const upgrades = JSON.parse(localStorage.getItem('user_upgrades')) || {};
                upgrades[currentUsername] = { tier: plan, date: new Date().toISOString() };
                localStorage.setItem('user_upgrades', JSON.stringify(upgrades));
            }

            // Sync with 'users' collection for registered users
            const users = JSON.parse(localStorage.getItem('users')) || {};
            if (currentUsername && users[currentUsername]) {
                users[currentUsername].role = 'vip';
                users[currentUsername].vipTier = plan;
                localStorage.setItem('users', JSON.stringify(users));
            }
            
            // Save purchase record for Admin
            const purchase = {
                id: 'VIP-' + Math.floor(1000 + Math.random() * 9000),
                userName: currentUser.name,
                login: currentUsername || 'anonymous',
                plan: plan,
                price: price,
                date: new Date().toISOString()
            };
            
            const purchases = JSON.parse(localStorage.getItem('vip_purchases')) || [];
            purchases.push(purchase);
            localStorage.setItem('vip_purchases', JSON.stringify(purchases));

            // Play success sound
            const successSound = new Audio('apple-pay-succes.mp3');
            successSound.play().catch(e => console.error('Ошибка воспроизведения звука:', e));

            updateAuthUI();
        }
        
        showStep(2);
    }

    // FAQ Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close all other items
                faqItems.forEach(otherItem => {
                    otherItem.classList.remove('active');
                });
                
                // Toggle current item
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });

});
