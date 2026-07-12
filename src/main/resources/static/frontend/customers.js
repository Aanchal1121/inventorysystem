const API = "http://localhost:8080/api/customers";

if (localStorage.getItem("loggedIn") !== "true") {
    window.location.href = "/frontend/index.html";
}

function logout() {
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("currentUser");
    window.location.href = "/frontend/index.html";
}

async function fetchCustomers() {
    try {
        const res = await fetch(API);
        const customers = await res.json();
        displayCustomers(customers);
    } catch (err) {
        console.error("Error:", err);
    }
}

function displayCustomers(customers) {
    const table = document.getElementById("customerTable");
    table.innerHTML = "";
    if (customers.length === 0) {
        table.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#94a3b8; padding:20px;">No customers found</td></tr>`;
        return;
    }
    customers.forEach(c => {
        table.innerHTML += `
        <tr>
            <td>${c.id}</td>
            <td><strong>${c.name}</strong></td>
            <td>${c.email}</td>
            <td>${c.phone || '-'}</td>
            <td>${c.address || '-'}</td>
            <td>
                <button onclick="deleteCustomer(${c.id})"
                    style="padding:6px 12px; background:#ef4444; color:white; border:none; border-radius:6px; cursor:pointer; font-size:12px;">
                    🗑️ Delete
                </button>
            </td>
        </tr>`;
    });
}

async function addCustomer() {
    const name    = document.getElementById("customerName").value;
    const email   = document.getElementById("customerEmail").value;
    const phone   = document.getElementById("customerPhone").value;
    const address = document.getElementById("customerAddress").value;

    if (!name || !email) {
        alert("Name and Email are required!");
        return;
    }
    try {
        const res = await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, phone, address })
        });
        if (res.ok) {
            ["customerName","customerEmail","customerPhone","customerAddress"]
                .forEach(id => document.getElementById(id).value = "");
            fetchCustomers();
        } else {
            const data = await res.json();
            alert(data.message || "Customer could not be added!");
        }
    } catch (err) {
        console.error("Error:", err);
    }
}

async function deleteCustomer(id) {
    if (!confirm("Are you sure you want to delete this customer?")) return;
    try {
        const res = await fetch(`${API}/${id}`, { method: "DELETE" });
        if (res.ok) fetchCustomers();
        else alert("Could not delete!");
    } catch (err) {
        console.error("Error:", err);
    }
}

function searchCustomer() {
    const query = document.getElementById("search").value.toLowerCase();
    const rows = document.querySelectorAll("#customerTable tr");
    rows.forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(query) ? "" : "none";
    });
}

function toggleTheme() {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("theme",
        document.body.classList.contains("dark-mode") ? "dark" : "light"
    );
}

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

fetchCustomers();