import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5000; 

app.use(cors());
app.use(express.json());

app.get('/api/message', (req, res) => {
  res.json({ text: "hello" });
});

app.listen(PORT, () => {
  console.log(`server working on http://localhost:${PORT}`);
});
