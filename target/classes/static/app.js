document.addEventListener("DOMContentLoaded", function () {
    // ------------------ PRODUCTS ------------------
    let products = [];

    async function loadProducts() {
        try {
            const res = await fetch("http://localhost:8080/api/products");
            products = await res.json();
            renderMain(products, true, "home");
        } catch (err) {
            console.error("Error loading products:", err);
            products = [];
            renderMain([], true, "home");
        }
    }

    // ------------------ CART ------------------
    function getCart() {
        return JSON.parse(localStorage.getItem("cart")) || {};
    }
    function saveCart(cart) {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    window.addToCart = function (id) {
        id = Number(id);
        const cart = getCart();
        const currentQty = Number(cart[id]) || 0;
        cart[id] = currentQty + 1;
        saveCart(cart);
        renderCart();
    };

    window.removeFromCart = function (id) {
        id = Number(id);
        const cart = getCart();
        const currentQty = Number(cart[id]) || 0;
        if (currentQty > 1) {
            cart[id] = currentQty - 1;
        } else {
            delete cart[id];
        }
        saveCart(cart);
        renderCart();
    };

    function renderCart() {
        const cart = getCart();
        let total = 0, count = 0, html = "";

        Object.keys(cart).forEach((id) => {
            const product = products.find((p) => p.id == id);
            const qty = Number(cart[id]) || 0;
            if (product && qty > 0) {
                total += product.price * qty;
                count += qty;
                html += `
                    <div class="d-flex align-items-center mb-3">
                        <img src="${product.imageUrl}" style="width:48px;height:48px;object-fit:cover;border-radius:8px;">
                        <div class="ms-2 flex-grow-1">
                            <div class="fw-semibold">${product.name}</div>
                            <div class="text-muted">$${product.price} x ${qty}</div>
                        </div>
                        <button class="btn btn-sm btn-danger" onclick="removeFromCart(${product.id})"><i class="bi bi-trash"></i></button>
                    </div>`;
            }
        });

        document.getElementById("cartItems").innerHTML = html || `<p class="text-muted text-center">Cart is empty.</p>`;
        document.getElementById("cartTotal").textContent = `Total: $${total}`;
        document.getElementById("cartCount").textContent = count;
    }

    // ------------------ CART SIDEBAR ------------------
    document.getElementById("cartBtn").onclick = () => {
        document.getElementById("cartSidebar").classList.add("active");
        document.getElementById("cartOverlay").classList.add("active");
    };
    document.getElementById("closeCart").onclick = () => {
        document.getElementById("cartSidebar").classList.remove("active");
        document.getElementById("cartOverlay").classList.remove("active");
    };
    document.getElementById("cartOverlay").onclick = () => {
        document.getElementById("cartSidebar").classList.remove("active");
        document.getElementById("cartOverlay").classList.remove("active");
    };

    // ------------------ RENDER PRODUCTS ------------------
    function renderMain(productList, showSlider = false, sliderType = "home") {
        const grid = document.getElementById("mainContent");
        let html = '';

        if (showSlider) {
            html += `
            <div id="mainCarousel" class="carousel slide mb-4" data-bs-ride="carousel" style="border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.15);">
                <div class="carousel-inner">
                    <div class="carousel-item active">
                        <img src="https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=1200&q=80" class="d-block w-100" style="height:400px;object-fit:cover;">
                        <div class="carousel-caption d-none d-md-block">
                            <h2>Welcome to ShopEase</h2>
                            <p>Find the best products at best prices</p>
                        </div>
                    </div>
                </div>
            </div>`;
        }

        html += `
            <div class="row">
                ${productList.map(p => `
                    <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                        <div class="card h-100 shadow-sm">
                            <img src="${p.imageUrl}" class="card-img-top" style="height:200px;object-fit:cover;">
                            <div class="card-body">
                                <h5 class="card-title">${p.name}</h5>
                                <p class="card-text">${p.description}</p>
                                <p class="fw-bold">$${p.price}</p>
                                <button class="btn btn-primary w-100" onclick="addToCart(${p.id})">Add to Cart</button>
                            </div>
                        </div>
                    </div>
                `).join("")}
            </div>`;
        grid.innerHTML = html;
    }

    // ------------------ NAVIGATION ------------------
    document.getElementById("navHome").onclick = () => renderMain(products, true, "home");
    document.getElementById("navMen").onclick = () => renderMain(products.filter(p => p.category === "men"), true, "men");
    document.getElementById("navWomen").onclick = () => renderMain(products.filter(p => p.category === "women"), true, "women");
    document.getElementById("navKids").onclick = () => renderMain(products.filter(p => p.category === "kids"), true, "kids");
    document.getElementById("navSport").onclick = () => renderMain(products.filter(p => p.category === "sport"), true, "sport");
    document.getElementById("navKitchen").onclick = () => renderMain(products.filter(p => p.category === "kitchen"), true, "kitchen");

    document.getElementById("navSearchForm").onsubmit = function (e) {
        e.preventDefault();
        const query = document.getElementById("navSearchInput").value.trim().toLowerCase();
        const results = products.filter(p =>
            p.name.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            (p.category && p.category.toLowerCase().includes(query))
        );
        renderMain(results);
    };

    // ------------------ INIT ------------------
    loadProducts();
    renderCart();

    // ------------------ PROFILE ------------------
    document.getElementById("profileSignIn").onclick = function(e) {
        e.preventDefault();
        const loginModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("loginModal"));
        loginModal.show();
        document.getElementById("showSignup").onclick = function(ev) {
            ev.preventDefault();
            loginModal.hide();
            const signupModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("signupModal"));
            signupModal.show();
        };
    };
});
