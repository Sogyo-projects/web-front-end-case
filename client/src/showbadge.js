function showBadge() {
    let raw = localStorage.getItem('winkelwagendata');
    winkelwagendata = raw ? JSON.parse(raw) : [];

    let badge = document.querySelector('.badge');

    badge.innerText = winkelwagendata.length;
}