import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello, this is our first page of Backend SushiMania!');
});

app.listen(PORT, () => {
  console.log(`server working on http://localhost:${PORT}`);
});
