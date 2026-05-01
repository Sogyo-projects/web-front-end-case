/**
 * Server side code using the express framework running on a Node.js server.
 * 
 * Load the express framework and create an app.
 */
const express = require('express');
const pool = require('./db');
const app = express();

/** 
 * Host all files in the client folder as static resources.
 * That means: localhost:8080/someFileName.js corresponds to client/someFileName.js.
 */
app.use(express.static('client'));

app.use(express.json());

/**
 * A route is like a method call. It has a name, some parameters and some return value.
 * 
 * Name: /api/attractions
 * Parameters: the request as made by the browser
 * Return value: the list of attractions defined above as JSON
 * 
 * In addition to this, it has a HTTP method: GET, POST, PUT, DELETE
 * 
 * Whenever we make a request to our server,
 * the Express framework will call one of the methods defined here.
 * These are just regular functions. You can edit, expand or rewrite the code here as needed.
 */
app.get("/api/attractions", async (request, response) => {
    console.log("Api call received for /attractions");

    try {
        const attractionsdata = await pool.query('SELECT * FROM attractions');
        response.json(attractionsdata.rows);
    } catch (err) {
        console.error(err.message);
        response.status(500).json({ error: err.message});
    }
});

app.post("/api/placeorder", async function (request, response) {
    console.log("Api call received for /placeorder");

    const envelope = request.body;
    const userId = envelope.userId;

    const order = envelope.items;

    console.log(order[0].parkprice);

    try {
        attractions = (await pool.query('SELECT * FROM attractions')).rows;
    } catch (error) {
        console.error(error.message);
        response.status(500).json({ error: error.message});
        return;
    }

    for (const parkorder of order) {
        let parkname = parkorder.parkname;
        let orderedattraction = attractions.find(attraction => attraction.name.toUpperCase() === parkname.toUpperCase());

        let canbeordered = (orderedattraction.available_tickets >= (parkorder.numberofadults + parkorder.numberofkids));
        if (!canbeordered) {
            return response.status(400).json({message: "Sorry, there are no remaining tickets."});
        }
    }

    let totalprice = 0;
    for (const ord of order) {
        totalprice += ord.parkprice;
    }

    const order_id = (await pool.query('INSERT INTO orders (price, user_id) VALUES ($1, $2) RETURNING ' +
        'id', [totalprice, userId])).rows[0].id;

    for (const parkorder of order) {
        let parkname = parkorder.parkname;
        let orderedattraction = attractions.find(attraction => attraction.name.toUpperCase() === parkname.toUpperCase());

        let orderlineprice = Number(parkorder.parkprice);
        let parkid = (await pool.query('SELECT id FROM attractions WHERE name = $1', [orderedattraction.name])).rows[0].id;

        if (parkorder.numberofadults >= orderedattraction.min_adults && parkorder.numberofkids >= orderedattraction.min_kids) {
            orderlineprice *= ((100 - orderedattraction.discount) / 100);
        }

        console.log(orderlineprice);

        await pool.query('INSERT INTO orderlines (price, park_id, number_adults, number_kids, order_id) VALUES ($1, $2, $3, $4, $5)',
            [orderlineprice, parkid, parkorder.numberofadults, parkorder.numberofkids, order_id]);

        let orderedattraction_available = orderedattraction.available_tickets - (parkorder.numberofkids + parkorder.numberofadults);

        await pool.query('UPDATE attractions SET available_tickets = $1 WHERE name = $2', [orderedattraction_available, orderedattraction.name]);
    }
    response.status(200).json({message: "Success, tickets ordered!"});
});

app.post("/api/login", async (req, res) => {
    console.log('Api call received for /login');

    const { username, password } = req.body;

    const result = await pool.query(
        'SELECT id FROM users WHERE username = $1 AND password = $2',
        [username, password]
    );

    if (result.rows.length > 0) {
        // Send the ID back to the frontend
        res.json({ userId: result.rows[0].id });
    } else {
        res.status(401).send("Login failed");
    }
});

app.post("/api/register", async (req, res) => {
    console.log('Api call received for /register');

    const { username, password } = req.body;

    try {
        const result = await pool.query(
            'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id',
            [username, password]
        );

        if (result.rows.length > 0) {
            res.json({userId: result.rows[0].id })
        } else {
            res.status(401).send("Registration failed");
        }
    } catch (error) {
        console.log("Database error", error.message);
        res.status(500).send("Registration failed due to a server error.");
    }
});

app.get("/api/myorders/:userId", async function (request, response) {
    console.log("Api call received for /myorders");

    const userId = request.params.userId;

    try {
        const orders = await pool.query('SELECT o.id as order_id, o.price as order_price, ol.id as orderline_id, ol.price as orderline_price, ol.number_adults as orderline_number_adults, ol.number_kids as orderline_number_kids, a.name as parkname from orders o join orderlines ol ON o.id = ol.order_id ' +
            'JOIN attractions a ON ol.park_id = a.id WHERE user_id = $1 ORDER BY o.id DESC', [userId]);

        if (orders.rows.length > 0) {
            response.json(orders.rows);
        } else {
            response.json();
        }

    } catch (error) {
        console.error("Database error", error);
        response.status(500).send("Failed to retrieve order history.");
    }
});

app.get("/api/admin/edit", function (request, response) {
    console.log("Api call received for /admin/edit");

    response.sendStatus(200);
});

/**
 * Make our webserver available on port 8000.
 * Visit localhost:8000 in any browser to see your site!
 */
app.listen(8000, () => console.log('Example app listening on port 8000!'));