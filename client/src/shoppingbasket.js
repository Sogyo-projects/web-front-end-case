showShoppingCart();
showBadge();

const emptyshoppingcartbutton = document.getElementById("emptyshoppingcartbutton");
const finalizepaymentbutton = document.getElementById("finalizepaymentbutton");
emptyshoppingcartbutton.addEventListener("click", emptyShoppingCart);
finalizepaymentbutton.addEventListener("click", finalizepayment);

function showShoppingCart() {
    let raw = localStorage.getItem('winkelwagendata');
    winkelwagendata = raw ? JSON.parse(raw) : [];

    let main = document.querySelector("main");

    let template = document.getElementById('ticket');

    const existingTickets = main.querySelectorAll('article');
    existingTickets.forEach(ticket => ticket.remove());

    winkelwagendata.forEach((order, index) => {
        let clone = template.content.cloneNode(true);

        clone.querySelector('.parkname').innerHTML = `<strong>${order.parkname}</strong>`;

        clone.querySelector('.numberofadults').innerHTML += `<strong>${order.numberofadults}</strong>`;
        clone.querySelector('.numberofkids').innerHTML += ` <strong>${order.numberofkids}</strong>`;
        clone.querySelector('button').addEventListener("click", () => emptyTicket(index));

        main.prepend(clone);
    });
}

function emptyTicket(index) {
    raw = localStorage.getItem('winkelwagendata');
    winkelwagendata = JSON.parse(raw);

    winkelwagendata.splice(index,1);

    localStorage.setItem('winkelwagendata', JSON.stringify(winkelwagendata));

    showShoppingCart();
    showBadge();
}

function emptyShoppingCart() {
    localStorage.removeItem('winkelwagendata');
    showBadge();
    showShoppingCart();
}

function finalizepayment() {
    const tickets = document.querySelector('main').querySelectorAll('article');

    if (tickets) {
        emptyShoppingCart();
        window.location.replace("orderplaced.html");
    }
}