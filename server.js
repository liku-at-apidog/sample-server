const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

const fs = require('fs');
const path = require('path');

// Helper functions for file persistence
const dataDir = path.join(__dirname, 'data');

const readData = (filename) => {
    const filePath = path.join(dataDir, filename);
    if (!fs.existsSync(filePath)) {
        return [];
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
};

const writeData = (filename, data) => {
    const filePath = path.join(dataDir, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// --- Pets Routes ---

app.get('/pets/:id', (req, res) => {
    const pets = readData('pets.json');
    const pet = pets.find(p => p.id == req.params.id);
    if (pet) {
        res.json(pet);
    } else {
        res.status(404).send('Pet not found');
    }
});

app.put('/pets/:id', (req, res) => {
    const pets = readData('pets.json');
    const index = pets.findIndex(p => p.id == req.params.id);

    if (index !== -1) {
        // Merge existing pet with new data
        const updatedPet = { ...pets[index], ...req.body };
        // Ensure ID remains consistent if not provided in body
        updatedPet.id = parseInt(req.params.id);

        pets[index] = updatedPet;
        writeData('pets.json', pets);
        res.json(updatedPet);
    } else {
        // If not found, create it (idempotent PUT behavior) or error
        // For simplicity, we'll error 404 here or fake update
        res.status(404).send('Pet not found');
    }
});

app.delete('/pets/:id', (req, res) => {
    let pets = readData('pets.json');
    const initialLength = pets.length;
    pets = pets.filter(p => p.id != req.params.id);

    if (pets.length < initialLength) {
        writeData('pets.json', pets);
        res.json({ message: "Pet deleted successfully." });
    } else {
        res.status(404).send('Pet not found');
    }
});

app.post('/pets', (req, res) => {
    const pets = readData('pets.json');
    const newPet = req.body;

    // Auto-generate ID if not provided
    if (!newPet.id) {
        newPet.id = Date.now();
    }

    pets.push(newPet);
    writeData('pets.json', pets);
    res.json(newPet);
});

app.get('/pets', (req, res) => {
    const pets = readData('pets.json');
    res.json(pets);
});

app.post('/pets/:petId/images', upload.single('file'), (req, res) => {
    // In a real implementation, we would associate the image with the pet in pets.json
    res.json({
        code: 200,
        type: "unknown",
        message: "File uploaded successfully"
    });
});


// --- Store Routes ---

app.post('/orders/:orderId/payment', (req, res) => {
    // Payment logic remains mocked as it doesn't directly persist to our simple files
    // In a real app, this would update order status
    res.json({
        id: "2e3b4f5a-6b7c-8d9e-0f1a-2b3c4d5e6f7a",
        amount: 49.99,
        currency: "gbp",
        source: {
            object: "card",
            name: "J. Doe",
            number: "************4242",
            cvc: "123",
            exp_month: 12,
            exp_year: 2025,
            address_country: "gb",
            address_post_code: "N12 9XX"
        },
        status: "succeeded",
        links: {
            order: "https://api.example.com/orders/1725ff48-ab45-4bb5-9d02-88745177dedb/payment"
        }
    });
});

app.get('/inventories', (req, res) => {
    const pets = readData('pets.json');
    const inventory = {};

    pets.forEach(pet => {
        const status = pet.status || 'available';
        inventory[status] = (inventory[status] || 0) + 1;
    });

    res.json(inventory);
});

app.post('/orders', (req, res) => {
    const orders = readData('orders.json');
    const newOrder = req.body;

    if (!newOrder.id) {
        newOrder.id = Date.now();
    }
    newOrder.complete = false; // Default

    orders.push(newOrder);
    writeData('orders.json', orders);
    res.json(newOrder);
});

app.get('/orders/:id', (req, res) => {
    const orders = readData('orders.json');
    const order = orders.find(o => o.id == req.params.id);
    if (order) {
        res.json(order);
    } else {
        res.status(404).send('Order not found');
    }
});

app.delete('/orders/:id', (req, res) => {
    let orders = readData('orders.json');
    const initialLength = orders.length;
    orders = orders.filter(o => o.id != req.params.id);

    if (orders.length < initialLength) {
        writeData('orders.json', orders);
        res.json({ message: "Order deleted successfully." });
    } else {
        res.status(404).send('Order not found');
    }
});


// --- User Routes ---

app.post('/users', (req, res) => {
    const users = readData('users.json');
    const newUser = req.body;

    // Simple check if user exists
    if (users.find(u => u.username === newUser.username)) {
        return res.status(400).send('User already exists');
    }

    if (!newUser.id) {
        newUser.id = Date.now();
    }

    users.push(newUser);
    writeData('users.json', users);
    res.json({ message: "User created successfully." });
});

app.put('/users/:username', (req, res) => {
    const users = readData('users.json');
    const index = users.findIndex(u => u.username === req.params.username);

    if (index !== -1) {
        const updatedUser = { ...users[index], ...req.body };
        // Ensure username remains consistent if meant to be immutable key
        updatedUser.username = req.params.username;

        users[index] = updatedUser;
        writeData('users.json', users);
        res.json({ message: "User updated successfully." });
    } else {
        res.status(404).send('User not found');
    }
});

app.get('/users/:username', (req, res) => {
    const users = readData('users.json');
    const user = users.find(u => u.username === req.params.username);
    if (user) {
        res.json(user);
    } else {
        res.status(404).send('User not found');
    }
});

app.delete('/users/:username', (req, res) => {
    let users = readData('users.json');
    const initialLength = users.length;
    users = users.filter(u => u.username !== req.params.username);

    if (users.length < initialLength) {
        writeData('users.json', users);
        res.json({ message: "User deleted successfully." });
    } else {
        res.status(404).send('User not found');
    }
});

app.get('/login', (req, res) => {
    // Emulate login - return a fake token in header or body as per spec
    // Spec shows response body schema as string and headers X-Expires-After etc.
    res.set('X-Expires-After', new Date(Date.now() + 3600 * 1000).toISOString());
    res.set('X-Rate-Limit', '5000');
    res.json("logged-in-session-token-xxxxx");
});

app.get('/logout', (req, res) => {
    res.json({ message: "User logged out." });
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
