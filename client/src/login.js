document.getElementById("loginForm").addEventListener("submit", login);
document.getElementById("registerForm").addEventListener("submit", register);
document.getElementById("logout").addEventListener("click", logout);

showBadge();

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

function toggleAuth() {
    const loginDiv = document.getElementById('loginContainer');
    const registerDiv = document.getElementById('registerContainer');

    if (loginDiv.style.display === 'none') {
        loginDiv.style.display = 'block';
        registerDiv.style.display = 'none';
    } else {
        loginDiv.style.display = 'none';
        registerDiv.style.display = 'block';
    }
}

async function login(event) {
    event.preventDefault();

    const username = document.getElementById("loginUsername").value;
    const password = document.getElementById("loginPassword").value;

    const credentials = {
        username: username,
        password: password
    };

    try {
        const result = await fetch("api/login", {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(credentials)
        });

        if (result.ok) {
            const resultdata = await result.json();

            localStorage.setItem("currentUserId", resultdata.userId);

            console.log("Login successful! User ID:", resultdata.userId);

            window.location.replace("index.html");

            document.getElementById('myorders').style.display= 'block';
        } else {
            const errorText = await result.text();
            alert("Login failed: " + errorText);
            console.error("Login failed with status:", result.status);
        }
    } catch (error) {
        alert("Login failed: " + error);
        console.error("Login failed.", error);
    }
}

async function register(event) {
    event.preventDefault();

    const username = document.getElementById("regUsername").value;
    const password = document.getElementById("regPassword").value;
    const confirmpassword = document.getElementById("regConfirmPassword").value;

    if (password !== confirmpassword) {
        alert("Registration failed: entered passwords are not equal.");
        return;
    }

    const credentials = {
        username: username,
        password: password
    };

    try {
        const result = await fetch("api/register", {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(credentials)
        });

        if (result.ok) {
            const resultdata = await result.json();

            console.log("Registration successful! User ID:", resultdata.userId);
            alert("Registration successful!");

            toggleAuth();

        } else {
            const errorText = await result.text();
            alert("Registration failed: " + errorText);
            console.error("Login failed with status:", result.status);
        }
    } catch (error) {
        console.error("Registration failed.", error);
    }
}