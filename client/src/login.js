document.getElementById("loginForm").addEventListener("submit", login);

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
        } else {
            const errorText = await result.text();
            alert("Login failed: " + errorText);
            console.error("Login failed with status:", result.status);
        }
    } catch (error) {
        console.error("Login failed.", error);
    }
}