const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require('cors');
const app = express();
const port = 3000;
app.use(cors());
app.use(express.json());

const uri = "mongodb+srv://model-db:r6M0YLR4litYTMPy@cluster0.qyacehm.mongodb.net/?appName=Cluster0";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    const db = client.db('model-db');
    const modelCollection = db.collection('models');

    // read api in get method by find, findOne 
    app.get('/models', async (req, res) => {
      const result = await modelCollection.find().toArray();
      res.send(result);
    });

    // details api as read operation
    app.get('/models/:id', async (req, res) => {
      const { id } = req.params;
      const objectId = new ObjectId(id);
      const result = await modelCollection.findOne({ _id: objectId });
      res.send({ success: true, result });
    });

    // create api in post method by insertMany, insertOne and saved in mongodb
    app.post('/models', async (req, res) => {
      const data = req.body;
      const result = await modelCollection.insertOne(data)
      res.send({
        success: true,
        data: result
      })
    });

    //UPDATE - updateOne, updateMany
    app.put('/models/:id', async (req, res) => {
      const { id } = req.params;
      const data = req.body;
      const objectId = new ObjectId(id);
      const filter = { _id: objectId };
      const update = {
        $set: data
      };
      const result = await modelCollection.updateOne(filter, update);
      res.send({
        success: true, result
      });
    });

    // Delete - deleteOne, deleteMany
    app.delete('/models/:id', async (req, res) => {
      const { id } = req.params;
      const objectId = new ObjectId(id);
      const filter = { _id: objectId };
      const result = await modelCollection.deleteOne(filter)
      res.send({
        success: true, result
      });
    });

    // latest 6 datas in gep api by find
    app.get('/latest-model', async (req, res) => {
      const result = await modelCollection.find().sort({ created_at: 'asc' }).limit(3).toArray();
      console.log(result);
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {

  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Backend Server is running');
})

app.listen(port, (req, res) => {
  console.log(`Backend server is running on port ${port}`);
})