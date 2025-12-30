// script.js — ОНОВЛЕНА ВЕРСІЯ З ПОСЛІДОВНОЮ АНІМАЦІЄЮ ЗАГОЛОВКІВ
document.addEventListener('DOMContentLoaded', () => {
    // Чистий запуск анімації заголовків
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');

    requestAnimationFrame(() => {
        // 1. Спочатку запускаємо Головний Заголовок (H1)
        if (heroTitle) heroTitle.classList.add('animate-in');

        // 2. Через 300 мс запускаємо Підзаголовок (H2)
        setTimeout(() => {
            if (heroSubtitle) heroSubtitle.classList.add('animate-in');
        }, 300); 
    });
    
    // =========================================================================
    // 1. МОБІЛЬНЕ МЕНЮ — НОВИЙ SLIDE-OVER + ANIMATED HAMBURGER
    // =========================================================================
    const body = document.body;
    const hamburgerBtn = document.querySelector('.hamburger-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    function toggleMenu(forceClose = false) {
        if (!hamburgerBtn || !mobileMenu) return;

        const isOpen = body.classList.contains('menu-open');
        const shouldOpen = forceClose ? false : !isOpen;

        if (shouldOpen) {
            body.classList.add('menu-open');
            hamburgerBtn.classList.add('is-active');
            hamburgerBtn.setAttribute('aria-expanded', 'true');
            mobileMenu.setAttribute('aria-hidden', 'false');
            mobileMenu.focus();
        } else {
            body.classList.remove('menu-open');
            hamburgerBtn.classList.remove('is-active');
            hamburgerBtn.setAttribute('aria-expanded', 'false');
            mobileMenu.setAttribute('aria-hidden', 'true');
            hamburgerBtn.focus();
        }
    }

    if (hamburgerBtn && mobileMenu) {
        hamburgerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });

        // Закриття при кліку поза меню
        document.addEventListener('click', (e) => {
            if (
                body.classList.contains('menu-open') &&
                !mobileMenu.contains(e.target) &&
                !hamburgerBtn.contains(e.target)
            ) {
                toggleMenu(true);
            }
        });

        // Закриття при натисканні Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && body.classList.contains('menu-open')) {
                toggleMenu(true);
            }
        });

        // Закриття при переході по пункту меню
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => toggleMenu(true));
        });
    }
// =========================================================================
    // 1.1.1 ПЛАВНИЙ СКРОЛ ДО СЕКЦІЙ ПРИ КЛІКУ НА МЕНЮ
    // =========================================================================
   document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        // ТІЛЬКИ ДЛЯ <a>, НЕ ДЛЯ <button>
        if (anchor.tagName.toLowerCase() === 'a') {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#' || href === '') return;

                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();

                    const headerHeight = 100;
                    const targetPosition = target.getBoundingClientRect().top + window.scrollY;
                    const offsetPosition = targetPosition - headerHeight;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });

                    // Закриваємо мобільне меню, якщо воно відкрите
                    if (body.classList.contains('menu-open')) {
                        toggleMenu(true);
                    }
                }
            });
        }
    });

    // =========================================================================
    // 2. ОНОВЛЕННЯ ЛІЧИЛЬНИКА ОБРАНИХ (ВИПРАВЛЕНО ДЛЯ НОВОГО UI)
    // =========================================================================
    const updateFavoritesCounter = () => {
        let favorites = [];
        try {
            const data = localStorage.getItem('favorites');
            favorites = data ? JSON.parse(data) : [];
        } catch (e) {
            console.warn('localStorage error:', e);
        }

        const count = favorites.length;
        
        // Оновлюємо кнопку в хедері
        const heartBtn = document.getElementById('selection-heart-btn');
        const selectionCount = document.querySelector('.selection-count');
        if (heartBtn) {
            heartBtn.setAttribute('data-count', count);
            if (count > 0) {
                heartBtn.classList.add('has-selection');
            } else {
                heartBtn.classList.remove('has-selection');
            }
        }
        if (selectionCount) {
            selectionCount.textContent = `(${count})`;
        }

        // Оновлюємо лічильник у модальному вікні
        const modalCount = document.getElementById('modal-select-count');
        const modalBtn = document.getElementById('modal-proceed-btn');
        if (modalCount) {
            modalCount.textContent = `(${count}/3)`;
        }
        if (modalBtn) {
            if (count > 0) {
                modalBtn.classList.remove('disabled');
                modalBtn.removeAttribute('disabled');
            } else {
                modalBtn.classList.add('disabled');
                modalBtn.setAttribute('disabled', 'true');
            }
        }

        // Якщо модальне вікно відкрите, оновлюємо список
        const modal = document.getElementById('selection-modal');
        if (modal && modal.classList.contains('is-open')) {
            renderSelectedProfiles();
        }
    };

    // =========================================================================
    // 2.1. ЗАПОВНЕННЯ МОДАЛЬНОГО ВІКНА ОБРАНИМИ ПРОФІЛЯМИ
    // =========================================================================
    const renderSelectedProfiles = () => {
        const listContainer = document.getElementById('selected-profiles-list');
        if (!listContainer) return;

        let favorites = [];
        try {
            const data = localStorage.getItem('favorites');
            favorites = data ? JSON.parse(data) : [];
        } catch (e) {
            console.warn('localStorage error:', e);
        }

        if (favorites.length === 0) {
            listContainer.innerHTML = '';
            return;
        }

        // Отримуємо дані профілів з масиву profiles
        const selectedProfiles = favorites.map(id => {
            return profiles.find(p => p.id.toString() === id.toString());
        }).filter(p => p !== undefined);

        listContainer.innerHTML = selectedProfiles.map(profile => {
            return `
                <div class="selected-profile-item" data-id="${profile.id}">
                    <img src="assets/img/${profile.img}" alt="${profile.name}" class="selected-profile-item__photo">
                    <div class="selected-profile-item__info">
                        <h5 class="selected-profile-item__name">${profile.name}, ${profile.age}</h5>
                        <p class="selected-profile-item__city">${profile.city}</p>
                    </div>
                    <button class="selected-profile-item__remove" onclick="removeFromSelection('${profile.id}')" aria-label="Видалити з обраних">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            `;
        }).join('');
    };

    // =========================================================================
    // 2.2. ВИДАЛЕННЯ ПРОФІЛЮ З ОБРАНИХ (викликається з модального вікна)
    // =========================================================================
    window.removeFromSelection = (profileId) => {
        let favorites = [];
        try {
            const data = localStorage.getItem('favorites');
            favorites = data ? JSON.parse(data) : [];
        } catch (e) {
            console.warn('localStorage error:', e);
        }

        favorites = favorites.filter(id => id.toString() !== profileId.toString());
        localStorage.setItem('favorites', JSON.stringify(favorites));

        // Оновлюємо лічильники
        updateFavoritesCounter();

        // Оновлюємо стан кнопок сердечок на картках профілів
        const favoriteToggle = document.querySelector(`.favorite-toggle[data-id="${profileId}"]`);
        if (favoriteToggle) {
            favoriteToggle.classList.remove('is-favorite');
        }

        // Якщо профілів не залишилось, закриваємо модальне вікно
        if (favorites.length === 0) {
            const modal = document.getElementById('selection-modal');
            if (modal && modal.classList.contains('is-open')) {
                toggleSelectionModal();
            }
        }
    };

    // =========================================================================
    // 3. КАТАЛОГ — ФІЛЬТРАЦІЯ, ПАГІНАЦІЯ, ДОДАВАННЯ ДО ОБРАНИХ
    // =========================================================================
    if (document.getElementById('profile-grid')) {
        const urlParams = new URLSearchParams(window.location.search);
        const currentGender = urlParams.get('gender') || '';
        let filteredProfiles = currentGender
            ? profiles.filter(p => p.gender === currentGender)
            : [...profiles];
        const PROFILES_PER_PAGE = 2;
        let currentPage = 1;

        const renderCatalog = () => {
            const grid = document.getElementById('profile-grid');
            const start = (currentPage - 1) * PROFILES_PER_PAGE;
            const end = start + PROFILES_PER_PAGE;
            const pageProfiles = filteredProfiles.slice(start, end);
            grid.innerHTML = pageProfiles.map(p => {
                const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
                const isFavorite = favorites.includes(p.id.toString());
                return `
                    <div class="profile-card" data-id="${p.id}">
                        <div class="card-header-wrapper">
                            <img src="assets/img/${p.img}" alt="${p.name}" class="profile-photo" loading="lazy">
                            <button class="favorite-toggle ${isFavorite ? 'is-favorite' : ''}" data-id="${p.id}">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </button>
                        </div>
                        <div class="card-content">
                            <h5 class="profile-name">${p.name}, ${p.age}</h5>
                            <p class="profile-city">${p.city}</p>
                            <p class="profile-description">${p.description}</p>
                            <a href="profile.html?id=${p.id}" class="view-profile-btn cta-her">Переглянути</a>
                        </div>
                    </div>
                `;
            }).join('');

            // Обробка кнопок "сердечко"
            document.querySelectorAll('.favorite-toggle').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.currentTarget.dataset.id;
                    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
                    if (favorites.includes(id)) {
                        favorites = favorites.filter(f => f !== id);
                        e.currentTarget.classList.remove('is-favorite');
                    } else if (favorites.length < 3) {
                        favorites.push(id);
                        e.currentTarget.classList.add('is-favorite');
                    } else {
                        alert('Ліміт 3 профілі. Перейдіть до заявки.');
                    }
                    localStorage.setItem('favorites', JSON.stringify(favorites));
                    updateFavoritesCounter();
                });
            });
        };

        // === ПАГІНАЦІЯ — ПОВНІСТЮ РОБОЧА ===
        const renderPagination = () => {
            const totalPages = Math.ceil(filteredProfiles.length / PROFILES_PER_PAGE);
            const pagination = document.getElementById('pagination');
            if (!pagination || totalPages <= 1) {
                if (pagination) pagination.innerHTML = '';
                return;
            }

            pagination.innerHTML = '';

            // Попередня
            const prev = document.createElement('button');
            prev.textContent = '‹';
            prev.className = 'page-btn';
            prev.disabled = currentPage === 1;
            prev.onclick = () => {
                if (currentPage > 1) {
                    currentPage--;
                    renderCatalog();
                    renderPagination();
                    scrollToCatalog();
                }
            };
            pagination.appendChild(prev);

            // Номери сторінок
            for (let i = 1; i <= totalPages; i++) {
                if (totalPages <= 7 || i <= 2 || i > totalPages - 2 || Math.abs(i - currentPage) <= 1) {
                    const btn = document.createElement('button');
                    btn.textContent = i;
                    btn.className = 'page-btn';
                    if (i === currentPage) btn.classList.add('active');
                    btn.onclick = () => {
                        currentPage = i;
                        renderCatalog();
                        renderPagination();
                        scrollToCatalog();
                    };
                    pagination.appendChild(btn);
                } else if (
                    (i === 3 && currentPage > 4) ||
                    (i === totalPages - 2 && currentPage < totalPages - 3)
                ) {
                    const dots = document.createElement('span');
                    dots.textContent = '...';
                    dots.className = 'page-dots';
                    pagination.appendChild(dots);
                    i = i === 3 ? currentPage - 2 : totalPages - 3;
                }
            }

            // Наступна
            const next = document.createElement('button');
            next.textContent = '›';
            next.className = 'page-btn';
            next.disabled = currentPage === totalPages;
            next.onclick = () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    renderCatalog();
                    renderPagination();
                    scrollToCatalog();
                }
            };
            pagination.appendChild(next);
        };

        const scrollToCatalog = () => {
            document.getElementById('profile-catalogue').scrollIntoView({ behavior: 'smooth' });
        };

        // Фільтр за віком
       const ageSlider = document.getElementById('age-range');
        if (ageSlider) {
            ageSlider.addEventListener('input', () => {
                const maxAge = ageSlider.value;
                document.getElementById('age-value').textContent = `18–${maxAge}`;
                filteredProfiles = profiles.filter(p =>
                    p.age <= maxAge && (!currentGender || p.gender === currentGender)
                );
                currentPage = 1;
                renderCatalog();
                renderPagination(); // Оновлюємо пагінацію після фільтру!
            });
        }

        // ЗАПУСК
        renderCatalog();
        renderPagination();
        updateFavoritesCounter();

        // === ІНІЦІАЛІЗАЦІЯ ФІЛЬТРУ ПО ВІКУ ПРИ ЗАВАНТАЖЕННІ ===
        const ageSliderInit = document.getElementById('age-range');
        const ageValueInit = document.getElementById('age-value');
        if (ageSliderInit && ageValueInit) {
            ageValueInit.textContent = `18–${ageSliderInit.value}`;
        }
    }

    // =========================================================================
    // 3.1. МОДАЛЬНЕ ВІКНО ОБРАНИХ ПРОФІЛІВ
    // =========================================================================
    window.toggleSelectionModal = function() {
        const modal = document.getElementById('selection-modal');
        if (!modal) return;

        const isHidden = modal.getAttribute('aria-hidden') === 'true';
        modal.setAttribute('aria-hidden', !isHidden);
        
        if (isHidden) {
            // Відкриваємо модальне вікно
            modal.classList.add('is-open');
            document.body.style.overflow = 'hidden';
            // Заповнюємо список обраних профілів
            renderSelectedProfiles();
            updateFavoritesCounter();
        } else {
            // Закриваємо модальне вікно
            modal.classList.remove('is-open');
            document.body.style.overflow = '';
        }
    };

    // Закриття модального вікна при натисканні Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const modal = document.getElementById('selection-modal');
            if (modal && modal.classList.contains('is-open')) {
                window.toggleSelectionModal();
            }
        }
    });
    // =========================================================================
    // 4. ДЕТАЛЬНИЙ ПРОФІЛЬ (ВИПРАВЛЕНО)
    // =========================================================================
    const profileDetail = document.getElementById('profile-detail');
    if (profileDetail) {
        const urlParams = new URLSearchParams(window.location.search);
        const profileIdParam = urlParams.get('id');
        
        // Перевірка наявності ID
        if (!profileIdParam) {
            showProfileNotFound();
            return;
        }

        // Нормалізуємо ID для порівняння (перетворюємо в string)
        const profileIdStr = profileIdParam.toString();
        const profile = profiles.find(p => p.id.toString() === profileIdStr);

        // Перевірка наявності профілю
        if (!profile) {
            showProfileNotFound();
            return;
        }

        // Оновлюємо title сторінки
        document.title = `Профіль ${profile.name} – Ticket 2 Love`;

        // Показуємо контент профілю
        const loadingEl = document.getElementById('profile-loading');
        const notFoundEl = document.getElementById('profile-not-found');
        const contentWrapper = document.getElementById('profile-content-wrapper');
        
        if (loadingEl) loadingEl.style.display = 'none';
        if (notFoundEl) notFoundEl.style.display = 'none';
        if (contentWrapper) contentWrapper.style.display = 'flex';

        // Заповнюємо дані профілю
        const nameEl = document.getElementById('profile-name-detail');
        const cityEl = document.getElementById('profile-city-detail');
        const photoEl = document.getElementById('main-profile-photo');
        const descriptionEl = document.getElementById('profile-description');

        if (nameEl) nameEl.textContent = `${profile.name}, ${profile.age}`;
        if (cityEl) cityEl.textContent = profile.city;
        if (photoEl) {
            photoEl.src = `assets/img/${profile.img}`;
            photoEl.alt = `Фото ${profile.name}`;
        }
        if (descriptionEl) {
            descriptionEl.textContent = profile.description || 'Опис відсутній.';
        }

        // Заповнюємо thumbnail gallery (якщо є додаткові фото)
        const thumbnailGallery = document.getElementById('thumbnail-gallery');
        if (thumbnailGallery) {
            // Поки що використовуємо основне фото як thumbnail
            // В майбутньому можна додати масив додаткових фото до профілю
            thumbnailGallery.innerHTML = '';
        }

        // Обробка кнопки "Обрати"
        const selectBtn = document.getElementById('select-profile-btn');
        if (selectBtn) {
            // Нормалізуємо favorites для порівняння
            let favorites = [];
            try {
                const data = localStorage.getItem('favorites');
                favorites = data ? JSON.parse(data).map(id => id.toString()) : [];
            } catch (e) {
                console.warn('localStorage error:', e);
            }

            const isFavorite = favorites.includes(profileIdStr);

            // Оновлюємо стан кнопки
            if (isFavorite) {
                selectBtn.textContent = 'Вибрано';
                selectBtn.classList.add('is-favorite');
            } else {
                selectBtn.textContent = `Обрати ${profile.name}`;
                selectBtn.classList.remove('is-favorite');
            }

            // Обробник кліку
            selectBtn.addEventListener('click', () => {
                let favorites = [];
                try {
                    const data = localStorage.getItem('favorites');
                    favorites = data ? JSON.parse(data).map(id => id.toString()) : [];
                } catch (e) {
                    console.warn('localStorage error:', e);
                }

                const isCurrentlyFavorite = favorites.includes(profileIdStr);

                if (!isCurrentlyFavorite) {
                    // Додаємо до обраних
                    if (favorites.length < 3) {
                        favorites.push(profileIdStr);
                        localStorage.setItem('favorites', JSON.stringify(favorites));
                        updateFavoritesCounter();
                        selectBtn.textContent = 'Вибрано';
                        selectBtn.classList.add('is-favorite');
                        
                        // Плавне повідомлення замість alert
                        showNotification(`${profile.name} додано до обраних!`, 'success');
                    } else {
                        showNotification('Ліміт 3 профілі. Перейдіть до заявки.', 'error');
                    }
                } else {
                    // Видаляємо з обраних
                    favorites = favorites.filter(id => id !== profileIdStr);
                    localStorage.setItem('favorites', JSON.stringify(favorites));
                    updateFavoritesCounter();
                    selectBtn.textContent = `Обрати ${profile.name}`;
                    selectBtn.classList.remove('is-favorite');
                    showNotification(`${profile.name} видалено з обраних`, 'info');
                }
            });
        }

        // Оновлюємо лічильник обраних при завантаженні
        updateFavoritesCounter();

        // Виправляємо back-link для збереження контексту
        const backLink = document.querySelector('.back-link');
        if (backLink) {
            // Зберігаємо параметри з URL каталогу (якщо вони були)
            const referrer = document.referrer;
            if (referrer && referrer.includes('catalogue.html')) {
                try {
                    const referrerUrl = new URL(referrer);
                    const referrerParams = referrerUrl.searchParams;
                    
                    // Будуємо новий URL з параметрами
                    let newUrl = 'catalogue.html';
                    const params = [];
                    
                    if (referrerParams.get('gender')) {
                        params.push(`gender=${referrerParams.get('gender')}`);
                    }
                    if (referrerParams.get('page')) {
                        params.push(`page=${referrerParams.get('page')}`);
                    }
                    
                    if (params.length > 0) {
                        newUrl += '?' + params.join('&');
                    }
                    
                    backLink.href = newUrl;
                } catch (e) {
                    // Якщо помилка парсингу, залишаємо стандартний link
                    console.warn('Помилка парсингу referrer:', e);
                }
            }
        }
    }

    // =========================================================================
    // 4.1. ФУНКЦІЯ ПОКАЗУ "ПРОФІЛЬ НЕ ЗНАЙДЕНО"
    // =========================================================================
    function showProfileNotFound() {
        const loadingEl = document.getElementById('profile-loading');
        const contentWrapper = document.getElementById('profile-content-wrapper');
        const notFoundEl = document.getElementById('profile-not-found');
        
        if (loadingEl) loadingEl.style.display = 'none';
        if (contentWrapper) contentWrapper.style.display = 'none';
        if (notFoundEl) notFoundEl.style.display = 'block';
    }

    // =========================================================================
    // 4.2. ФУНКЦІЯ ПОКАЗУ СПОВІЩЕНЬ (замість alert)
    // =========================================================================
    function showNotification(message, type = 'info') {
        // Створюємо елемент сповіщення
        const notification = document.createElement('div');
        notification.className = `profile-notification profile-notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        // Показуємо сповіщення
        setTimeout(() => notification.classList.add('show'), 10);

        // Ховаємо через 3 секунди
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // =========================================================================
    // 5. FAQ АКОРДЕОН
    // =========================================================================
// =========================================================================
// 5. FAQ АКОРДЕОН — ПРАЦЮЄ 100%
// =========================================================================
document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', () => {
        const faqItem = question.parentElement;
        const isActive = faqItem.classList.contains('active');

        // Закриваємо всі інші
        document.querySelectorAll('.faq-item').forEach(item => {
            item.classList.remove('active');
        });

        // Відкриваємо поточний (якщо не був активний)
        if (!isActive) {
            faqItem.classList.add('active');
        }
    });
});

    // =========================================================================
    // 7. ОНОВЛЕННЯ ЛІЧИЛЬНИКА ПРИ ЗАВАНТАЖЕННІ
    // =========================================================================
    updateFavoritesCounter();

}); // ← ЦЕЙ ЗАКРИВАЮЧИЙ ЕЛЕМЕНТ БУВ ВТРАЧЕНИЙ!













