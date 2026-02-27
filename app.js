// --- Product Data ---
const products = [
    {
        id: 1,
        title: "Midnight Noir Embroidered Lawn",
        category: "Ladies Unstitched",
        price: 8500,
        image: "assets/images/ladies_1.png",
        section: "ladies"
    },
    {
        id: 2,
        title: "Pastel Dream Chiffon Formals",
        category: "Ladies Party Wear",
        price: 15500,
        image: "assets/images/ladies_2.png",
        section: "ladies"
    },
    {
        id: 3,
        title: "Ruby Red Festive Kurta",
        category: "Ladies Pret",
        price: 6500,
        image: "assets/images/ladies_3.png",
        section: "ladies"
    },
    {
        id: 4,
        title: "Traditional Blush Pink Frock",
        category: "Kids Girls",
        price: 4500,
        image: "assets/images/kids_1.png",
        section: "kids"
    },
    {
        id: 5,
        title: "Classic Ivory Kurta Shalwar",
        category: "Kids Boys",
        price: 3800,
        image: "assets/images/kids_2.png",
        section: "kids"
    }
];

// --- State Management ---
let cart = JSON.parse(localStorage.getItem('na_cart')) || [];

// --- DOM Elements ---
const ladiesGrid = document.getElementById('ladies-grid');
const kidsGrid = document.getElementById('kids-grid');
const cartToggleBtn = document.getElementById('cart-toggle');
const closeCartBtn = document.getElementById('close-cart');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const cartTotalPriceEl = document.getElementById('cart-total-price');
const toastContainer = document.getElementById('toast-container');

// --- Initialization ---
function init() {
    renderProducts();
    updateCartUI();
    setupEventListeners();
}

// --- Render Products ---
function renderProducts() {
    products.forEach(product => {
        const productHtml = `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.title}" onerror="this.src='https://placehold.co/300x400/eaeaea/a0a0a0?text=Premium+Suit'">
                    <div class="add-to-cart-overlay">
                        <button class="btn-add" data-id="${product.id}">Add to Cart</button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-category">${product.category}</div>
                    <h3 class="product-title">${product.title}</h3>
                    <div class="product-price">Rs ${product.price.toLocaleString()}</div>
                </div>
            </div>
        `;
        
        if(product.section === 'ladies') {
            ladiesGrid.insertAdjacentHTML('beforeend', productHtml);
        } else if(product.section === 'kids') {
            kidsGrid.insertAdjacentHTML('beforeend', productHtml);
        }
    });

    // Attach event listeners to newly created buttons
    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.getAttribute('data-id'));
            addToCart(productId);
        });
    });
}

// --- Cart Logic ---
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if(existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    showToast(`${product.title} added to cart!`);
    openCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if(item) {
        item.quantity += change;
        if(item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function saveCart() {
    localStorage.setItem('na_cart', JSON.stringify(cart));
}

function updateCartUI() {
    // Update Badge Count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = totalItems;

    // Update Items List
    cartItemsContainer.innerHTML = '';
    
    if(cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="cart-empty-msg">Your cart is currently empty.</p>';
    } else {
        cart.forEach(item => {
            const itemHtml = `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.title}" class="cart-item-img" onerror="this.src='https://placehold.co/80x100/eaeaea/a0a0a0?text=Suit'">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.title}</div>
                        <div class="cart-item-price">Rs ${(item.price * item.quantity).toLocaleString()}</div>
                        <div class="cart-item-actions">
                            <div class="qty-controls">
                                <button class="qty-btn minus" data-id="${item.id}">-</button>
                                <span class="qty-val">${item.quantity}</span>
                                <button class="qty-btn plus" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-item" data-id="${item.id}">Remove</button>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', itemHtml);
        });

        // Add Listeners to Cart Item Buttons
        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => updateQuantity(parseInt(e.target.dataset.id), -1));
        });
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => updateQuantity(parseInt(e.target.dataset.id), 1));
        });
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => removeFromCart(parseInt(e.target.dataset.id)));
        });
    }

    // Update Total
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalPriceEl.textContent = `Rs ${totalPrice.toLocaleString()}`;
}

// --- UI Interactions ---
function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function setupEventListeners() {
    cartToggleBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if(window.scrollY > 50) {
            navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        } else {
            navbar.style.boxShadow = 'none';
        }
    });
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4cd137" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        ${message}
    `;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Boot
document.addEventListener('DOMContentLoaded', init);
