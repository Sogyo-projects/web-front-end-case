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
        clone.querySelector('.adultprice').innerHTML += `${attraction.adultPrice}`;
        clone.querySelector('.kidsprice').innerHTML += `${attraction.kidsPrice}`;
        clone.querySelector('.adults').innerHTML = `${attraction.minimumNumberOfAdults}`;
        clone.querySelector('.child').innerHTML = `${attraction.minimumNumberOfKids}`;
        clone.querySelector('.percentage').innerHTML = `${attraction.discount}`;
        // const inputadults = clone.querySelector('.numberofadults');
        // if (inputadults) {
        //     inputadults.addEventListener("input", updatetotalprice);
        // }
        // const inputkids = clone.querySelector('.numberofkids');
        // if (inputkids) {
        //     inputkids.addEventListener("input", updatetotalprice);
        // }
        const btn = clone.querySelector(".orderbutton");
        if (btn) {
            btn.addEventListener("click", orderbuttonclicked);
        }

        main.prepend(clone);
    });
}

// function updatetotalprice(event) {
//     let totalprice = document.querySelector('.total').querySelector('.price');
    
//     totalprice.innerHTML = 
//     event.target.value
// }