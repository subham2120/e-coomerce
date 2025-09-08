document.addEventListener("DOMContentLoaded", function () {
    // Sidebar toggle
    const sidebar = document.getElementById("sidebarMenu");
    const sidebarToggle = document.getElementById("sidebarToggle");
    sidebarToggle.addEventListener("click", function () {
        sidebar.classList.toggle("show");
    });

    // Navigation
    function showSection(sectionId) {
        document.getElementById("dashboardSection").classList.add("d-none");
        document.getElementById("productsSection").classList.add("d-none");
        if (sectionId === "dashboard") {
            document.getElementById("dashboardSection").classList.remove("d-none");
        } else if (sectionId === "products") {
            document.getElementById("productsSection").classList.remove("d-none");
        }
    }
    document.getElementById("navDashboard").addEventListener("click", () => showSection("dashboard"));
    document.getElementById("navProducts").addEventListener("click", () => showSection("products"));
    showSection("dashboard");

    // Toast
    function showToast(msg, type = "success") {
        const toastEl = document.getElementById("mainToast");
        toastEl.classList.remove("text-bg-success", "text-bg-danger");
        toastEl.classList.add(type === "success" ? "text-bg-success" : "text-bg-danger");
        toastEl.querySelector(".toast-body").textContent = msg;
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
    }

    // Chart.js
    const ctx = document.getElementById("salesChart").getContext("2d");
    new Chart(ctx, {
        type: "line",
        data: {
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            datasets: [{
                label: "Sales",
                data: [1200, 1900, 3000, 2500, 3200, 4000],
                borderColor: "#007bff",
                backgroundColor: "rgba(0,123,255,0.1)",
                tension: 0.4,
                fill: true
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
    });

    // Dummy orders table
    const orders = [
        { id: "ORD001", user: "John Doe", date: "2025-09-01", status: "Pending", total: "$120.00" },
        { id: "ORD002", user: "Jane Smith", date: "2025-09-02", status: "Completed", total: "$89.99" },
        { id: "ORD003", user: "Alice Brown", date: "2025-09-03", status: "Shipped", total: "$45.50" },
    ];
    const ordersTableBody = document.querySelector("#ordersTable tbody");
    orders.forEach(order => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${order.id}</td>
            <td>${order.user}</td>
            <td>${order.date}</td>
            <td><span class="badge ${order.status === "Completed" ? "bg-success" : order.status === "Pending" ? "bg-warning" : "bg-info"}">${order.status}</span></td>
            <td>${order.total}</td>
            <td>
                <button class="btn btn-sm btn-primary" title="View"><i class="bi bi-eye"></i></button>
                <button class="btn btn-sm btn-danger" title="Delete"><i class="bi bi-trash"></i></button>
            </td>
        `;
        ordersTableBody.appendChild(tr);
    });

    // Export CSV
    document.getElementById("exportBtn").addEventListener("click", function () {
        let csv = "Order ID,User,Date,Status,Total\n";
        orders.forEach(o => {
            csv += `${o.id},${o.user},${o.date},${o.status},${o.total}\n`;
        });
        const blob = new Blob([csv], { type: "text/csv" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "orders.csv";
        link.click();
        showToast("Orders exported as CSV!", "success");
    });

    // ✅ Backend Integration
    const API_URL = "http://localhost:8080/api/products";
    const adminProductList = document.getElementById("adminProductList");
    const addProductForm = document.getElementById("addProductForm");

    async function loadProducts() {
        try {
            const res = await fetch(API_URL);
            const products = await res.json();
            adminProductList.innerHTML = "";
            products.forEach(p => {
                adminProductList.innerHTML += `
                    <div class="col-md-4 mb-3">
                        <div class="card h-100 shadow-sm">
                            <img src="${p.imageUrl}" class="card-img-top" alt="${p.name}" style="height:180px;object-fit:cover;">
                            <div class="card-body">
                                <h5 class="card-title">${p.name}</h5>
                                <p class="card-text">${p.description}</p>
                                <span class="badge bg-primary">${p.category}</span>
                                <span class="float-end fw-bold">$${p.price}</span>
                            </div>
                            <div class="card-footer d-flex justify-content-between">
                                <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})"><i class="bi bi-trash"></i> Delete</button>
                            </div>
                        </div>
                    </div>
                `;
            });
        } catch (err) {
            console.error("Error loading products:", err);
        }
    }

    // Add Product
    addProductForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const newProduct = {
            name: document.getElementById("productName").value,
            description: document.getElementById("productDesc").value,
            price: parseFloat(document.getElementById("productPrice").value),
            imageUrl: document.getElementById("productImage").value,
            category: document.getElementById("productCategory").value
        };
        try {
            const res = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newProduct)
            });
            if (res.ok) {
                showToast("Product added successfully!");
                addProductForm.reset();
                loadProducts();
            } else {
                showToast("Failed to add product", "danger");
            }
        } catch (err) {
            console.error("Error adding product:", err);
            showToast("Server error", "danger");
        }
    });

    // Delete Product
    window.deleteProduct = async function (id) {
        try {
            const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            if (res.ok) {
                showToast("Product deleted!");
                loadProducts();
            } else {
                showToast("Failed to delete", "danger");
            }
        } catch (err) {
            console.error("Error deleting product:", err);
            showToast("Server error", "danger");
        }
    };

    // Initial load
    loadProducts();

    // Logout mock
    document.getElementById("logoutBtn").addEventListener("click", function () {
        showToast("Logged out!", "success");
    });
});
