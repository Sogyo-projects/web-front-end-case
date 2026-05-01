document.getElementById("logout").addEventListener("click", logout);

if (localStorage.getItem("currentUserId")) {
    document.getElementById('myorders').style.display = 'block';
    document.getElementById('login').style.display = 'none';
    document.getElementById('logout').style.display = 'block';

    if (Number(localStorage.getItem("currentUserId")) === 2) {
        document.getElementById('admin').style.display = 'block';
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    // We assume the user is logged in because the link was visible
    const userId = localStorage.getItem('currentUserId');

    try {
        const response = await fetch(`/api/myorders/${userId}`);
        const data = await response.json();

        const container = document.getElementById('orders-display-container');

        if (data.length === 0) {
            container.innerHTML = "<p style='padding:20px;'>You haven't placed any orders yet!</p>";
            return;
        }

        // 1. Group the flattened rows by order_id to handle the One-to-Many relationship
        const groupedOrders = groupOrders(data);

        // 2. Render the grouped orders using your templates
        renderOrders(groupedOrders);

    } catch (error) {
        console.error("Failed to load orders:", error);
        document.getElementById('orders-display-container').innerHTML =
            "<p style='padding:20px;'>Error loading order history. Please try again later.</p>";
    }
});

function logout() {
    localStorage.removeItem("currentUserId");
    location.reload();
}

function groupOrders(rows) {
    const orders = {};

    rows.forEach(row => {
        if (!orders[row.order_id]) {
            orders[row.order_id] = {
                id: row.order_id,
                total: row.order_price,
                lines: []
            };
        }
        // Add the specific park/line item to the correct order
        orders[row.order_id].lines.push(row);
    });

    return Object.values(orders);
}

function renderOrders(ordersList) {
    const container = document.getElementById('orders-display-container');
    const orderTemplate = document.getElementById('order-history-template');
    const lineTemplate = document.getElementById('orderline-template');

    ordersList.forEach(order => {
        const orderClone = orderTemplate.content.cloneNode(true);
        orderClone.querySelector('.order-id').textContent = order.id;
        orderClone.querySelector('.order-total-amount').textContent = order.total;

        const itemsList = orderClone.querySelector('.order-items-list');

        order.lines.forEach(line => {
            const lineClone = lineTemplate.content.cloneNode(true);

            lineClone.querySelector('.parkname').textContent = line.parkname;
            lineClone.querySelector('.numberofadults .number').textContent = line.orderline_number_adults;
            lineClone.querySelector('.numberofkids .number').textContent = line.orderline_number_kids;
            lineClone.querySelector('.totalprice .price').textContent = line.orderline_price;

            itemsList.appendChild(lineClone);
        });

        container.appendChild(orderClone);
    });
}

