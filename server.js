// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- API Routes ---

const readData = (fileName) => {
    try {
        const dataPath = path.join(__dirname, 'data', `${fileName}.json`);
        if (!fs.existsSync(dataPath)) {
            fs.writeFileSync(dataPath, JSON.stringify([], null, 2));
        }
        const data = fs.readFileSync(dataPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading ${fileName}.json:`, error);
        return [];
    }
};

const writeData = (fileName, data) => {
    try {
        const dataDir = path.join(__dirname, 'data');
        if (!fs.existsSync(dataDir)){
            fs.mkdirSync(dataDir);
        }
        fs.writeFileSync(path.join(dataDir, `${fileName}.json`), JSON.stringify(data, null, 2));
    } catch (error) {
        console.error(`Error writing to ${fileName}.json:`, error);
    }
};

app.get('/api/:feature', (req, res) => {
    const data = readData(req.params.feature);
    res.json(data);
});

app.post('/api/:feature', (req, res) => {
    const feature = req.params.feature;
    const data = readData(feature);
    const newItem = { id: Date.now().toString(), ...req.body };
    data.push(newItem);
    writeData(feature, data);
    res.status(201).json(newItem);
});

app.put('/api/:feature/:id', (req, res) => {
    const { feature, id } = req.params;
    let data = readData(feature);
    const index = data.findIndex(item => item.id === id);
    if (index !== -1) {
        data[index] = { ...data[index], ...req.body };
        writeData(feature, data);
        res.json(data[index]);
    } else {
        res.status(404).json({ message: 'Item not found' });
    }
});

app.delete('/api/:feature/:id', (req, res) => {
    const { feature, id } = req.params;
    let data = readData(feature);
    const filteredData = data.filter(item => item.id !== id);
    if (data.length !== filteredData.length) {
        writeData(feature, filteredData);
        res.status(204).send();
    } else {
        res.status(404).json({ message: 'Item not found' });
    }
});

// --- Serve Frontend ---
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});