const cloudData = [
    { id: 1, name: "Midnight Cumulus", artisan: "Elara Vo", price: 85, humidity: "72%", type: "Stormy", image: "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&q=80&w=400" },
    { id: 2, name: "Sunset Cirrus", artisan: "Kaelen Dew", price: 120, humidity: "15%", type: "Golden Hour", image: "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?auto=format&fit=crop&q=80&w=400" },
    { id: 3, name: "Morning Mist (Alpine)", artisan: "Soren Mist", price: 65, humidity: "90%", type: "Low-Lying", image: "https://images.unsplash.com/photo-1485236715598-c8879a632001?auto=format&fit=crop&q=80&w=400" },
    { id: 4, name: "Nebula Stratus", artisan: "Nova Skye", price: 210, humidity: "45%", type: "Iridescent", image: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&q=80&w=400" },
    { id: 5, name: "Arctic Altocumulus", artisan: "Bjorn Freeze", price: 95, humidity: "30%", type: "Chilled", image: "https://images.unsplash.com/photo-1517685323121-02bf070d890b?auto=format&fit=crop&q=80&w=400" },
    { id: 6, name: "Lavender Lenticular", artisan: "Lila Bloom", price: 175, humidity: "55%", type: "UFO-shaped", image: "https://images.unsplash.com/photo-1532456745301-b2c645d8b80d?auto=format&fit=crop&q=80&w=400" }
];

let cart = JSON.parse(localStorage.getItem('cloudCart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    initMarketplace();
    setupEventListeners();
    updateCartUI();
});

function initMarketplace() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    grid.innerHTML = cloudData.map(cloud => `
        <div class="cloud-card" data-type="${cloud.type}">
            <div class="card-image" style="background-image: url('${cloud.image}')">
                <span class="humidity-tag">${cloud.humidity} Humidity</span>
            </div>
            <div class="card-content">
                <div class="card-header">
                    <h3>${cloud.name}</h3>
                    <span class="price">$${cloud.price}</span>
                </div>
                <p class="artisan">Harvested by ${cloud.artisan}</p>
                <p class="type-label">Aesthetic: <strong>${cloud.type}</strong></p>
                <button class="add-to-cart" onclick="addToCart(${cloud.id})">Bottle & Buy</button>
            </div>
        </div>
    `).join('');
}

function setupEventListeners() {
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const cartOverlay = document.getElementById('cart-overlay');
    const searchInput = document.getElementById('cloud-search');
    const filterButtons = document.querySelectorAll('.filter-btn');

    cartToggle?.addEventListener('click', () => {
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    closeCart?.addEventListener('click', () => {
        cartOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    searchInput?.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.cloud-card');
        cards.forEach(card => {
            const title = card.querySelector('h3').innerText.toLowerCase();
            card.style.display = title.includes(term) ? 'block' : 'none';
        });
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            const cards = document.querySelectorAll('.cloud-card');
            
            cards.forEach(card => {
                if (filter === 'all' || card.dataset.type.toLowerCase().includes(filter.toLowerCase())) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

window.addToCart = function(productId) {
    const product = cloudData.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    showToast(`Captured ${product.name} in a bottle.`);
};

window.removeFromCart = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
};

window.updateQuantity = function(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
};

function saveCart() {
    localStorage.setItem('cloudCart', JSON.stringify(cart));
}

function updateCartUI() {
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');

    if (!cartItems) return;

    cartCount.innerText = cart.reduce((acc, item) => acc + item.quantity, 0);

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-msg">Your atmosphere is currently empty.</p>';
        cartTotal.innerText = '0.00';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>$${item.price} x ${item.quantity}</p>
            </div>
            <div class="item-controls">
                <button onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">&times;</button>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    cartTotal.innerText = total.toFixed(2);
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerText = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// Visual fluff: Atmospheric parallax effect on scroll
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-section');
    if (hero) {
        hero.style.backgroundPositionY = -(scrolled * 0.5) + 'px';
    }
});

// Simulate checkout
window.checkout = function() {
    if (cart.length === 0) return;
    
    const btn = document.querySelector('.checkout-btn');
    btn.innerText = "Releasing Atmosphere...";
    btn.disabled = true;

    setTimeout(() => {
        alert("Success! Your unique clouds are being shipped in pressurized glass canisters. Check your email for humidity tracking info.");
        cart = [];
        saveCart();
        updateCartUI();
        document.getElementById('cart-overlay').classList.remove('active');
        btn.innerText = "Checkout";
        btn.disabled = false;
    }, 2000);
};