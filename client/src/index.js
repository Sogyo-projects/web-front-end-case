showBadge();
showAttractions();

document.getElementById("logout").addEventListener("click", logout);

if (localStorage.getItem("currentUserId")) {
    document.getElementById('myorders').style.display = 'block';
    document.getElementById('login').style.display = 'none';
    document.getElementById('logout').style.display = 'block';

    if (Number(localStorage.getItem("currentUserId")) === 2) {
        document.getElementById('admin').style.display = 'block';
    }
}

function logout() {
    localStorage.removeItem("currentUserId");
    location.reload();
}


function orderbuttonclicked(event) {
    const article = event.target.parentNode.parentNode;
    const parkname = article.querySelector('.parkname').innerText;
    const order = article.querySelector(".order");
    const numberofadults = Number(order.querySelector('.numberofadults').value);
    const numberofkids = Number(order.querySelector('.numberofkids').value);

    const adultprice = Number(article.querySelector('.adultprice .price').innerText)
    const kidsprice = Number(article.querySelector('.kidsprice .price').innerText);

    const min_adults = Number(article.querySelector('.order .prices .discountrequirement .adults').innerText);
    const min_kids = Number(article.querySelector('.order .prices .discountrequirement .child').innerText);
    const discount = Number(article.querySelector('.order .prices .discountrequirement .percentage').innerText);

    let parkprice = Number(numberofadults * adultprice + numberofkids * kidsprice);
    if (numberofadults >= min_adults && numberofkids >= min_kids) {
        parkprice *= ((100 - discount) / 100);
    }

    saveOrderInShoppingBasket(parkname, numberofadults, numberofkids, parkprice);
}

function saveOrderInShoppingBasket(parkname, numberofadults, numberofkids, parkprice) {
    let validOrder = (numberofadults >= 0 && numberofkids >= 0 && numberofadults + numberofkids > 0);

    if (validOrder) {
        let raw = localStorage.getItem('winkelwagendata');
        let winkelwagendata = raw ? JSON.parse(raw) : [];

        let orderline = winkelwagendata.find(order => order.parkname === parkname);

        if (orderline) {
            orderline.numberofadults += numberofadults;
            orderline.numberofkids += numberofkids;
            orderline.parkprice = parkprice;
        } else {
            orderline = {
                parkname: parkname,
                numberofadults: numberofadults,
                numberofkids: numberofkids,
                parkprice: parkprice
            }
            winkelwagendata.push(orderline);
        }

        raw = JSON.stringify(winkelwagendata);
        localStorage.setItem('winkelwagendata', raw);

        showBadge();
    }
}

async function showAttractions() {
    try {
        const attractionsfetch = await fetch("api/attractions");
        const attractions = await attractionsfetch.json();

        insertShoppingCartHTML(attractions);

    } catch (error) {
        console.error("Failed to load attractions from database.", error);
    }
}

function insertShoppingCartHTML(attractions) {
    const main = document.querySelector('main');
    const template = document.getElementById('attractions');

    attractions.forEach((attraction, index) => {
        let clone = template.content.cloneNode(true);

        clone.querySelector('.parkname').innerHTML = `<strong>${attraction.name}</strong>`;
        clone.querySelector('.parkdescription').innerHTML += `${attraction.description}`;
        clone.querySelector('.adultprice').querySelector('.price').innerHTML += `${attraction.adult_price}`;
        clone.querySelector('.kidsprice').querySelector('.price').innerHTML += `${attraction.kids_price}`;
        clone.querySelector('.percentage').innerHTML = `${attraction.discount}`;
        clone.querySelector('.adults').innerHTML = `${attraction.min_adults}`;
        clone.querySelector('.child').innerHTML = `${attraction.min_kids}`;
        clone.querySelector('.total').querySelector('.price').innerText = 0;
        const inputadults = clone.querySelector('.numberofadults');
        if (inputadults) {
            inputadults.addEventListener("input", updatetotalprice);
        }
        const inputkids = clone.querySelector('.numberofkids');
        if (inputkids) {
            inputkids.addEventListener("input", updatetotalprice);
        }
        const btn = clone.querySelector(".orderbutton");
        if (Number(attraction.available_tickets) === 0) {
            btn.innerHTML = 'No tickets available';
        } else {
            btn.addEventListener("click", orderbuttonclicked);
        }

        main.prepend(clone);
    });
}

async function updatetotalprice(event) {
    const articlepark = event.target.parentNode.parentNode;
    let attractions;

    try {
        const attractionsfetch = await fetch('api/attractions');
        if (!attractionsfetch.ok) {throw new Error("Database fetch failed.")}
        attractions = await attractionsfetch.json();
    } catch (error) {
        console.error(error.message);
        return;
    }

    const attractionname = articlepark.querySelector('.parkname').innerText;
    const attraction = attractions.find(n => n.name.toUpperCase() === attractionname.toUpperCase());

    let pricefield = articlepark.querySelector('.total').querySelector('.price');

    const inputadults = articlepark.querySelector('.numberofadults').valueAsNumber || 0;
    const adultprice = attraction.adult_price;
    const inputkids = articlepark.querySelector('.numberofkids').valueAsNumber || 0;
    const kidsprice = attraction.kids_price;

    const adultminimum = attraction.min_adults;
    const kidsminimum = attraction.min_kids;

    let isdiscount = (inputadults >= adultminimum && inputkids >= kidsminimum);
    let discount = attraction.discount;

    let totalprice = inputadults * adultprice + inputkids * kidsprice;

    if (isdiscount) {
        totalprice *= ((100 - discount) / 100);
    }

    if (totalprice % 1 == 0) {
        pricefield.innerHTML = `${totalprice},-`;
    } else {
        pricefield.innerHTML = `${totalprice.toFixed(2)}`;
    }
}