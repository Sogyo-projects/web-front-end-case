document.getElementById('myorders').style.display = 'block';
document.getElementById('logout').style.display = 'block';
document.getElementById('admin').style.display = 'block';
document.getElementById("logout").addEventListener("click", logout);

function logout() {
    localStorage.removeItem("currentUserId");
    location.reload();
}
