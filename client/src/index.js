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
        clone.querySelector('.parkdescription').innerHTML += `${attraction.description}`;
        clone.querySelector('.adultprice').querySelector('.price').innerHTML += `${attraction.adultPrice}`;
        clone.querySelector('.kidsprice').querySelector('.price').innerHTML += `${attraction.kidsPrice}`;
        clone.querySelector('.adults').innerHTML = `${attraction.minimumNumberOfAdults}`;
        clone.querySelector('.child').innerHTML = `${attraction.minimumNumberOfKids}`;
        clone.querySelector('.percentage').innerHTML = `${attraction.discount}`;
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
        if (Number(attraction.available) === 0) {
            btn.innerHTML = 'No tickets available';
        } else {
            btn.addEventListener("click", orderbuttonclicked);
        }

        main.prepend(clone);
    });
}

function updatetotalprice(event) {
    const articlepark = event.target.parentNode.parentNode;

    let pricefield = articlepark.querySelector('.total').querySelector('.price');

    const inputadults = articlepark.querySelector('.numberofadults').valueAsNumber || 0;
    const adultprice = Number(articlepark.querySelector('.adultprice').querySelector('.price').innerText);
    const inputkids = articlepark.querySelector('.numberofkids').valueAsNumber || 0;
    const kidsprice = Number(articlepark.querySelector('.kidsprice').querySelector('.price').innerText);

    const adultminimum = Number(articlepark.querySelector('.discountrequirement').querySelector('.adults').innerText);
    const kidsminimum = Number(articlepark.querySelector('.discountrequirement').querySelector('.child').innerText);

    let isdiscount = (inputadults >= adultminimum && inputkids >= kidsminimum);
    let discount = Number(articlepark.querySelector('.discountrequirement').querySelector('.percentage').innerText);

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