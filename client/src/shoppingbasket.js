showShoppingCart();
showBadge();

document.getElementById("logout").addEventListener("click", logout);

if (localStorage.getItem("currentUserId")) {
    document.getElementById('myorders').style.display = 'block';
    document.getElementById('login').style.display = 'none';
    document.getElementById('logout').style.display = 'block';

    if (Number(localStorage.getItem("currentUserId")) === 2) {
        document.getElementById('admin').style.display = 'block';
    }
}

const emptyshoppingcartbutton = document.getElementById("emptyshoppingcartbutton");
const finalizepaymentbutton = document.getElementById("finalizepaymentbutton");
emptyshoppingcartbutton.addEventListener("click", emptyShoppingCart);
finalizepaymentbutton.addEventListener("click", finalizepayment);

async function showShoppingCart() {
    let raw = localStorage.getItem('winkelwagendata');
    let winkelwagendata = raw ? JSON.parse(raw) : [];

    if (winkelwagendata.length > 0) {
        document.getElementById('emptyshoppingcartbutton').style.display = 'inline-block';
        document.getElementById('finalizepaymentbutton').style.display = 'inline-block';
    } else {
        document.getElementById('emptyshoppingcartbutton').style.display = 'none';
        document.getElementById('finalizepaymentbutton').style.display = 'none';
    }

    let main = document.querySelector("main");

    let template = document.getElementById('ticket');

    const existingTickets = main.querySelectorAll('article');
    existingTickets.forEach(ticket => ticket.remove());

    //let attractions = await fetch("api/attractions");
    //attractions = await attractions.json();

    winkelwagendata.forEach((order, index) => {
        let clone = template.content.cloneNode(true);

        clone.querySelector('.parkname').innerHTML = `<strong>${order.parkname}</strong>`;

        clone.querySelector('.numberofadults').querySelector('.number').innerHTML = `<strong>${order.numberofadults}</strong>`;
        clone.querySelector('.numberofkids').querySelector('.number').innerHTML = ` <strong>${order.numberofkids}</strong>`;
        let parkprice = order.parkprice;


        if (Number(parkprice) % 1 === 0) {
            clone.querySelector('.totalprice').querySelector('.price').innerHTML = `${parkprice},-`;
        } else {
            clone.querySelector('.totalprice').querySelector('.price').innerHTML = `${parkprice.toFixed(2)}`;
        }

        clone.querySelector('button').addEventListener("click", () => emptyTicket(index));

        main.prepend(clone);
    });
}

function emptyTicket(index) {
    raw = localStorage.getItem('winkelwagendata');
    let winkelwagendata = JSON.parse(raw);

    winkelwagendata.splice(index,1);

    localStorage.setItem('winkelwagendata', JSON.stringify(winkelwagendata));

    showShoppingCart();
    showBadge();
}

function logout() {
    localStorage.removeItem("currentUserId");
    location.reload();
}


function emptyShoppingCart() {
    localStorage.removeItem('winkelwagendata');
    showBadge();
    showShoppingCart();
}

function checkIfLoggedIn() {
    const userId = localStorage.getItem("currentUserId");

    return userId ? userId : 0;
}

async function finalizepayment() {
    const userId = checkIfLoggedIn()

    if (!userId) {
        alert("User not logged in, can't place an order");
        return;
    }

    const rawwinkelwagendata = localStorage.getItem('winkelwagendata');
    if (!rawwinkelwagendata) {
        alert("Winkelwagen leeg, er valt niets te bestellen!");
    }

    const winkelwagendata = JSON.parse(rawwinkelwagendata);

    const envelope = {
        userId: userId,
        items: winkelwagendata
    };

    let placeorder = await fetch("api/placeorder", {
        method: 'POST',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(envelope)
    });

    if (placeorder.status === 400) {
        alert(`Unfortunately, there are not enough tickets.`);
    } else if (placeorder.ok) {
        emptyShoppingCart();
        window.location.replace("orderplaced.html");
    }

    console.log(placeorder.status);
}