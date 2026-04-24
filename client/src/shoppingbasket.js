showShoppingCart();
showBadge();

const emptyshoppingcartbutton = document.getElementById("emptyshoppingcartbutton");
const finalizepaymentbutton = document.getElementById("finalizepaymentbutton");
emptyshoppingcartbutton.addEventListener("click", emptyShoppingCart);
finalizepaymentbutton.addEventListener("click", finalizepayment);

async function showShoppingCart() {
    let raw = localStorage.getItem('winkelwagendata');
    winkelwagendata = raw ? JSON.parse(raw) : [];

    let main = document.querySelector("main");

    let template = document.getElementById('ticket');

    const existingTickets = main.querySelectorAll('article');
    existingTickets.forEach(ticket => ticket.remove());

    let attractions = await fetch("api/attractions");
    attractions = await attractions.json();

    winkelwagendata.forEach((order, index) => {
        let clone = template.content.cloneNode(true);

        clone.querySelector('.parkname').innerHTML = `<strong>${order.parkname}</strong>`;

        clone.querySelector('.numberofadults').querySelector('.number').innerHTML = `<strong>${order.numberofadults}</strong>`;
        clone.querySelector('.numberofkids').querySelector('.number').innerHTML = ` <strong>${order.numberofkids}</strong>`;

        const attraction = attractions.find(a => a.name.toUpperCase() === order.parkname.toUpperCase());

        let totalprice = order.numberofadults * attraction.adultPrice +  order.numberofkids * attraction.kidsPrice;

        let isdiscount = (order.numberofadults >= attraction.minimumNumberOfAdults && order.numberofkids >= attraction.minimumNumberOfKids);
        let discount = Number(attraction.discount);

        if (isdiscount) {
            totalprice *= ((100 - discount) / 100);
        }

        if (Number(totalprice) % 1 === 0) {
            clone.querySelector('.totalprice').querySelector('.price').innerHTML = `${totalprice},-`;
        } else {
            clone.querySelector('.totalprice').querySelector('.price').innerHTML = `${totalprice.toFixed(2)}`;
        }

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

async function finalizepayment() {
    const tickets = document.querySelector('main').querySelectorAll('article');

    rawwinkelwagendata = localStorage.getItem('winkelwagendata');

    let placeorder = await fetch("api/placeorder", {
        method: 'POST',
        headers: {
            "Content-Type": "application/json"
        },
        body: rawwinkelwagendata
    });

    if (Number(placeorder.status) === 400) {
        alert(`Unfortunately, there are not enough tickets.`);
    } else if (Number(placeorder.status) == 200) {
        emptyShoppingCart();
        window.location.replace("orderplaced.html");
    }

    console.log(placeorder.status);
}