showBadge();
showAttractions();

function orderbuttonclicked(event) {
    const article = event.target.parentNode.parentNode;
    const parkname = article.querySelector('.parkname').innerText;
    const order = article.querySelector(".order");
    const numberofadults = Number(order.querySelector('.numberofadults').value);
    const numberofkids = Number(order.querySelector('.numberofkids').value);

    console.log('Park: ' + parkname + '\n' +
        'Number of adults: ' + numberofadults + '\n' +
        'Number of kids: ' + numberofkids);

    saveOrderInShoppingBasket(parkname, numberofadults, numberofkids);
}

function saveOrderInShoppingBasket(parkname, numberofadults, numberofkids) {
    let validOrder = (numberofadults >= 0 && numberofkids >= 0 && numberofadults + numberofkids > 0);

    if (validOrder) {
        let raw = localStorage.getItem('winkelwagendata');
        winkelwagendata = raw ? JSON.parse(raw) : [];

        let order = winkelwagendata.find(order => order.parkname === parkname);

        if (order) {
            order.numberofadults += numberofadults;
            order.numberofkids += numberofkids;
        } else {
            order = {
                parkname: parkname,
                numberofadults: numberofadults,
                numberofkids: numberofkids
            }
            winkelwagendata.push(order);
        }

        raw = JSON.stringify(winkelwagendata);
        localStorage.setItem('winkelwagendata', raw);

        showBadge();
    }
}

async function showAttractions() {
    let attractionsfetch = await fetch("api/attractions");
    const attractions = await attractionsfetch.json();
    const main = document.querySelector('main');
    const template = document.getElementById('attractions');

    console.log(attractions[0]);

    attractions.forEach((attraction, index) => {
        let clone = template.content.cloneNode(true);

        clone.querySelector('.parkname').innerHTML = `<strong>${attraction.name}</strong>`;
        clone.querySelector('.parkdescription').innerHTML = `${attraction.description}`;
        clone.querySelector('.order').querySelector('.prices').querySelector('.adultprice').innerHTML += `${attraction.adultPrice}`;
        clone.querySelector('.order').querySelector('.prices').querySelector('.kidsprice').innerHTML += `${attraction.kidsPrice}`;
        clone.querySelector('.order').querySelector('.prices').querySelector('.adults').innerHTML = `${attraction.minimumNumberOfAdults}`;
        clone.querySelector('.order').querySelector('.prices').querySelector('.child').innerHTML = `${attraction.minimumNumberOfKids}`;
        clone.querySelector('.order').querySelector('.prices').querySelector('.percentage').innerHTML = `${attraction.discount}`;

        const btn = clone.querySelector(".orderbutton");
        if (btn) {
            btn.addEventListener("click", orderbuttonclicked);
        }

        main.prepend(clone);
    });

}