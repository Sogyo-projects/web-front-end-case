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

var map = L.map('discoverablemap').setView([52.1026406, 5.175044799999999], 7.5);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

addAttractionMarkers();

function logout() {
    localStorage.removeItem("currentUserId");
    location.reload();
}

async function addAttractionMarkers() {
    const result = await fetch("api/attractions");
    const attractions = await result.json();

    for (attraction of attractions) {
        let latitude = attraction.latitude;
        let longitude = attraction.longitude;

        var marker = L.marker([latitude, longitude]).addTo(map);
        marker.bindPopup(`<div class="attractionnamemap"><b>Attraction</b>: ${attraction.name}  <br><br> </div>
                            ${attraction.description} <br><br>
                            
                           <b> Adult price </b>: &euro; ${attraction.adult_price} <br>
                           <b> Kids price </b>: &euro; ${attraction.kids_price} <br><br>
                            
                           Profit from a ${attraction.discount}% discount when ordering <br>
                           ${attraction.min_adults} adult tickets and ${attraction.min_kids} child tickets! <br><br>`);
    }
}



// ALLES HIER BENEDEN PUUR VOOR DE LOL GEVIBECODED

let searchCircle = null; // Global variable to track the red circle

document.getElementById('search-radius-btn').addEventListener('click', () => {
    const userLat = parseFloat(document.getElementById('user-lat').value);
    const userLon = parseFloat(document.getElementById('user-lon').value);

    if (isNaN(userLat) || isNaN(userLon)) {
        alert("Please enter valid coordinates!");
        return;
    }

    // 1. Remove existing circle if it exists
    if (searchCircle) {
        map.removeLayer(searchCircle);
    }

    // 2. Draw the 50km red circle
    searchCircle = L.circle([userLat, userLon], {
        color: 'red',
        fillColor: '#f03',
        fillOpacity: 0.2,
        radius: 50000 // Leaflet uses meters, so 50,000m = 50km
    }).addTo(map);

    // 3. Find and pop up attractions within the radius
    checkAttractionsInRadius(userLat, userLon);

    // 4. Center map on search
    map.setView([userLat, userLon], 8);
});

async function checkAttractionsInRadius(userLat, userLon) {
    const result = await fetch("api/attractions");
    const attractions = await result.json();

    attractions.forEach(attraction => {
        const dist = calculateDistance(userLat, userLon, attraction.latitude, attraction.longitude);

        if (dist <= 50) {
            // Find the marker for this attraction or create a temporary one to open the popup
            const marker = L.marker([attraction.latitude, attraction.longitude]).addTo(map);
            marker.bindPopup(`<b>${attraction.name}</b> is within 50km!`).openPopup();
        }
    });
}

// The Haversine Formula to calculate distance between two points in km
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}