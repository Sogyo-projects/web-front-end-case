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
