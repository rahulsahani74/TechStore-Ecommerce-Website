// ========================================
// GLOBAL VARIABLES
// ========================================

let cart = [];

// ========================================
// INITIALIZE ON PAGE LOAD
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Load cart from memory
    loadCart();
    
    // Update cart count on all pages
    updateCartCount();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize page-specific functions
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'cart.html') {
        displayCartItems();
    } else if (currentPage === 'checkout.html') {
        displayCheckoutItems();
        initPaymentToggle();
    } else if (currentPage === 'success.html') {
        displaySuccessPage();
    }
    
    // Newsletter form submission
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for subscribing to our newsletter!');
            this.reset();
        });
    }

    // Initialize auth pages
    if (currentPage === 'auth.html') {
        initModernAuthPage();
    }

    // Check if user is logged in and update UI
    updateUserUI();
});

// ========================================
// MOBILE MENU TOGGLE
// ========================================

function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', function() {
            mobileMenu.classList.toggle('active');
            
            // Animate hamburger
            const spans = hamburger.querySelectorAll('span');
            if (mobileMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }
}

// ========================================
// CART MANAGEMENT FUNCTIONS
// ========================================

// Load cart from memory (simulated storage)
function loadCart() {
    // In a real application, this would load from localStorage
    // For demo purposes, cart is stored in memory
    if (window.cartData) {
        cart = window.cartData;
    }
}

// Save cart to memory
function saveCart() {
    window.cartData = cart;
    updateCartCount();
}

// Update cart count badge
function updateCartCount() {
    const cartCounts = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    cartCounts.forEach(count => {
        count.textContent = totalItems;
        if (totalItems > 0) {
            count.style.display = 'flex';
        } else {
            count.style.display = 'none';
        }
    });
}

// Add item to cart
function addToCart(id, name, price) {
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    saveCart();
    
    // Show success message
    showNotification(`${name} added to cart!`);
}

// Remove item from cart
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    displayCartItems();
    showNotification('Item removed from cart');
}

// Update item quantity
function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            displayCartItems();
        }
    }
}

// Buy Now function - redirect to checkout with single item
function buyNow(id, name, price) {
    // Create a temporary cart with just this item
    const buyNowItem = [{
        id: id,
        name: name,
        price: price,
        quantity: 1
    }];
    
    // Save to buy now storage
    window.buyNowData = buyNowItem;
    
    // Redirect to checkout
    window.location.href = 'checkout.html';
}

// ========================================
// CART PAGE FUNCTIONS
// ========================================

function displayCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCart = document.getElementById('empty-cart');
    const cartContent = document.getElementById('cart-content');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        emptyCart.style.display = 'block';
        cartContent.style.display = 'none';
    } else {
        emptyCart.style.display = 'none';
        cartContent.style.display = 'grid';
        
        cartItemsContainer.innerHTML = '';
        
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-image">
                    <i class="fas ${getIconForProduct(item.name)} product-placeholder"></i>
                </div>
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <p class="cart-item-price">$${item.price}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
                <div class="cart-item-total">
                    <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
                </div>
            `;
            cartItemsContainer.appendChild(cartItem);
        });
        
        updateCartSummary();
    }
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 10 : 0;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;
    
    document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cart-shipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('cart-tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('cart-total').textContent = `$${total.toFixed(2)}`;
}

function proceedToCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    window.location.href = 'checkout.html';
}

// ========================================
// CHECKOUT PAGE FUNCTIONS
// ========================================

function displayCheckoutItems() {
    const checkoutItemsContainer = document.getElementById('checkout-items');
    
    if (!checkoutItemsContainer) return;
    
    // Determine which items to display (buy now or cart)
    const itemsToDisplay = window.buyNowData || cart;
    
    if (itemsToDisplay.length === 0) {
        checkoutItemsContainer.innerHTML = '<p>No items to checkout</p>';
        return;
    }
    
    checkoutItemsContainer.innerHTML = '';
    
    itemsToDisplay.forEach(item => {
        const checkoutItem = document.createElement('div');
        checkoutItem.className = 'checkout-item';
        checkoutItem.innerHTML = `
            <div class="checkout-item-image">
                <i class="fas ${getIconForProduct(item.name)}"></i>
            </div>
            <div class="checkout-item-info">
                <h4>${item.name}</h4>
                <p>Qty: ${item.quantity}</p>
                <p class="checkout-item-price">$${(item.price * item.quantity).toFixed(2)}</p>
            </div>
        `;
        checkoutItemsContainer.appendChild(checkoutItem);
    });
    
    updateCheckoutSummary(itemsToDisplay);
}

function updateCheckoutSummary(items) {
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 10;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;
    
    document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkout-shipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('checkout-total').textContent = `$${total.toFixed(2)}`;
}

function initPaymentToggle() {
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const cardDetails = document.getElementById('card-details');
    const upiDetails = document.getElementById('upi-details');
    
    if (!paymentRadios.length) return;
    
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'card') {
                cardDetails.style.display = 'block';
                upiDetails.style.display = 'none';
            } else if (this.value === 'upi') {
                cardDetails.style.display = 'none';
                upiDetails.style.display = 'block';
            } else {
                cardDetails.style.display = 'none';
                upiDetails.style.display = 'none';
            }
        });
    });
}

function placeOrder() {
    const form = document.getElementById('checkout-form');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    // Get form data
    const firstName = document.getElementById('first-name').value;
    const lastName = document.getElementById('last-name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const state = document.getElementById('state').value;
    const zip = document.getElementById('zip').value;
    const country = document.getElementById('country').value;
    
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    // Validate all fields
    if (!firstName || !lastName || !email || !phone || !address || !city || !state || !zip || !country) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Store order data
    const itemsToOrder = window.buyNowData || cart;
    const subtotal = itemsToOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 10;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;
    
    window.orderData = {
        orderNumber: 'TS-2024-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0'),
        date: new Date().toLocaleDateString(),
        items: itemsToOrder,
        total: total,
        paymentMethod: paymentMethod,
        customer: {
            firstName,
            lastName,
            email,
            phone,
            address,
            city,
            state,
            zip,
            country
        }
    };
    
    // Clear cart if not buy now
    if (!window.buyNowData) {
        cart = [];
        saveCart();
    }
    
    // Clear buy now data
    window.buyNowData = null;
    
    // Redirect to success page
    window.location.href = 'success.html';
}

// ========================================
// SUCCESS PAGE FUNCTIONS
// ========================================

function displaySuccessPage() {
    const orderData = window.orderData;
    
    if (!orderData) {
        // If no order data, redirect to home
        window.location.href = 'index.html';
        return;
    }
    
    // Display order details
    document.getElementById('order-number').textContent = orderData.orderNumber;
    document.getElementById('order-date').textContent = orderData.date;
    document.getElementById('order-total').textContent = `$${orderData.total.toFixed(2)}`;
    
    const paymentMethodText = orderData.paymentMethod === 'upi' ? 'UPI Payment' :
                             orderData.paymentMethod === 'card' ? 'Credit/Debit Card' :
                             'Cash on Delivery';
    document.getElementById('payment-method').textContent = paymentMethodText;
    
    // Display items
    const successItemsContainer = document.getElementById('success-items');
    successItemsContainer.innerHTML = '';
    
    orderData.items.forEach(item => {
        const successItem = document.createElement('div');
        successItem.className = 'success-item';
        successItem.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <p>Quantity: ${item.quantity}</p>
            </div>
            <div>
                <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
            </div>
        `;
        successItemsContainer.appendChild(successItem);
    });
}

// ========================================
// HELPER FUNCTIONS
// ========================================

function getIconForProduct(name) {
    const lowerName = name.toLowerCase();
    
    if (lowerName.includes('phone') || lowerName.includes('iphone') || 
        lowerName.includes('galaxy') || lowerName.includes('pixel') || 
        lowerName.includes('oneplus') || lowerName.includes('xiaomi')) {
        return 'fa-mobile-alt';
    } else if (lowerName.includes('laptop') || lowerName.includes('macbook') || 
               lowerName.includes('dell') || lowerName.includes('hp') || 
               lowerName.includes('lenovo') || lowerName.includes('asus')) {
        return 'fa-laptop';
    } else if (lowerName.includes('ipad') || lowerName.includes('tablet') || 
               lowerName.includes('surface')) {
        return 'fa-tablet-alt';
    } else if (lowerName.includes('airpod') || lowerName.includes('headphone') || 
               lowerName.includes('sony')) {
        return 'fa-headphones';
    } else {
        return 'fa-box';
    }
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    
    const bgColor = type === 'success' ? '#10b981' : '#ef4444';
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.innerHTML = `
        <i class="fas ${icon}"></i> ${message}
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ========================================
// MODERN COMBINED AUTH PAGE
// ========================================

function initModernAuthPage() {
    const tabs = document.querySelectorAll('.auth-tab');
    const tabsContainer = document.querySelector('.auth-tabs');
    const loginContent = document.getElementById('login-content');
    const registerContent = document.getElementById('register-content');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const regPassword = document.getElementById('reg-password');
    
    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Update indicator
            tabsContainer.setAttribute('data-active', targetTab);
            
            // Show/hide content
            if (targetTab === 'login') {
                loginContent.classList.add('active');
                registerContent.classList.remove('active');
            } else {
                registerContent.classList.add('active');
                loginContent.classList.remove('active');
            }
        });
    });
    
    // Login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const remember = document.getElementById('login-remember').checked;
            
            if (!email || !password) {
                showNotification('Please fill in all fields', 'error');
                return;
            }
            
            // Check if user exists (demo - checking stored users)
            const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
            const user = storedUsers.find(u => u.email === email);
            
            if (user && user.password === password) {
                // Successful login
                const userData = {
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    phone: user.phone,
                    loggedIn: true,
                    loginTime: new Date().toISOString()
                };
                
                localStorage.setItem('currentUser', JSON.stringify(userData));
                showNotification('Login successful! Welcome back!', 'success');
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                showNotification('Invalid email or password', 'error');
            }
        });
    }
    
    // Register form submission
    if (registerForm) {
        // Password strength check
        if (regPassword) {
            regPassword.addEventListener('input', function() {
                checkPasswordStrengthNew(this.value);
            });
        }
        
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const firstName = document.getElementById('reg-firstname').value;
            const lastName = document.getElementById('reg-lastname').value;
            const email = document.getElementById('reg-email').value;
            const phone = document.getElementById('reg-phone').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            const termsAccepted = document.getElementById('reg-terms').checked;
            
            // Validation
            if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
                showNotification('Please fill in all required fields', 'error');
                return;
            }
            
            if (!termsAccepted) {
                showNotification('Please accept Terms & Conditions', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showNotification('Passwords do not match!', 'error');
                return;
            }
            
            if (password.length < 6) {
                showNotification('Password must be at least 6 characters', 'error');
                return;
            }
            
            // Check if email already exists
            const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
            const existingUser = storedUsers.find(u => u.email === email);
            
            if (existingUser) {
                showNotification('Email already registered. Please login.', 'error');
                return;
            }
            
            // Store new user
            const newUser = {
                firstName,
                lastName,
                email,
                phone,
                password,
                registeredDate: new Date().toISOString()
            };
            
            storedUsers.push(newUser);
            localStorage.setItem('users', JSON.stringify(storedUsers));
            
            // Auto login after registration
            const userData = {
                firstName,
                lastName,
                email,
                phone,
                loggedIn: true,
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('currentUser', JSON.stringify(userData));
            showNotification('Registration successful! Welcome to TechStore!', 'success');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        });
    }
}

// Toggle password visibility for new design
function togglePasswordNew(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Check password strength with new design
function checkPasswordStrengthNew(password) {
    const bars = document.querySelectorAll('.strength-bar');
    const label = document.querySelector('.strength-label');
    
    if (!bars.length) return;
    
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    // Reset all bars
    bars.forEach(bar => {
        bar.style.background = 'var(--border-color)';
    });
    
    let color, text;
    
    switch(strength) {
        case 0:
        case 1:
            color = '#ef4444';
            text = 'Weak';
            bars[0].style.background = color;
            break;
        case 2:
            color = '#f59e0b';
            text = 'Fair';
            bars[0].style.background = color;
            bars[1].style.background = color;
            break;
        case 3:
            color = '#3b82f6';
            text = 'Good';
            bars[0].style.background = color;
            bars[1].style.background = color;
            bars[2].style.background = color;
            break;
        case 4:
        case 5:
            color = '#10b981';
            text = 'Strong';
            bars.forEach(bar => bar.style.background = color);
            break;
    }
    
    label.textContent = text;
    label.style.color = color;
}

// Update UI based on login status
function updateUserUI() {
    const userBtn = document.getElementById('user-btn');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (currentUser && currentUser.loggedIn) {
        // User is logged in
        if (userBtn) {
            userBtn.innerHTML = '<i class="fas fa-user-circle"></i>';
            userBtn.title = `${currentUser.firstName} ${currentUser.lastName}`;
            
            // Add dropdown menu for logged in user
            const dropdown = document.createElement('div');
            dropdown.className = 'user-dropdown';
            dropdown.innerHTML = `
                <div class="user-info">
                    <strong>${currentUser.firstName} ${currentUser.lastName}</strong>
                    <span>${currentUser.email}</span>
                </div>
                <a href="#"><i class="fas fa-user"></i> My Account</a>
                <a href="#"><i class="fas fa-box"></i> My Orders</a>
                <a href="#"><i class="fas fa-heart"></i> Wishlist</a>
                <a href="#" onclick="logout(); return false;"><i class="fas fa-sign-out-alt"></i> Logout</a>
            `;
            
            userBtn.style.position = 'relative';
            userBtn.appendChild(dropdown);
            
            userBtn.addEventListener('click', function(e) {
                e.preventDefault();
                dropdown.classList.toggle('show');
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', function(e) {
                if (!userBtn.contains(e.target)) {
                    dropdown.classList.remove('show');
                }
            });
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    showNotification('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Check if user is logged in before checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (!currentUser || !currentUser.loggedIn) {
        showNotification('Please login to continue', 'error');
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1500);
        return;
    }
    
    window.location.href = 'checkout.html';
}

// Update buyNow to check login
function buyNow(id, name, price) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (!currentUser || !currentUser.loggedIn) {
        showNotification('Please login to buy products', 'error');
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1500);
        return;
    }
    
    // Create a temporary cart with just this item
    const buyNowItem = [{
        id: id,
        name: name,
        price: price,
        quantity: 1
    }];
    
    // Save to buy now storage
    window.buyNowData = buyNowItem;
    
    // Redirect to checkout
    window.location.href = 'checkout.html';
}