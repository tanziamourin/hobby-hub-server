import express from 'express';
import cors from 'cors';
import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const uri = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());

const client = new MongoClient(uri);



// Connect to MongoDB first, then start the server
async function run() {
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const groupsCollection = client.db('hobbyHubDB').collection('groups');
const joinedCollection = client.db('hobbyHubDB').collection('joinedGroups');
// const usersCollection = client.db('hobbyHubDB').collection('users');
    
    // Routes go here AFTER the connection
    app.post('/groups', async (req, res) => {
      try {
        const group = req.body;
        const result = await groupsCollection.insertOne(group);
        res.status(201).send(result);
      } catch (error) {
        console.error('Insert Error:', error.message);
        res.status(500).json({ error: 'Failed to create group', details: error.message });
      }
    });

    app.get('/groups', async (req, res) => {
      const result = await groupsCollection.find().toArray();
      res.send(result);
    });

    app.get('/groups/:id', async (req, res) => {
      const id = req.params.id;
      const result = await groupsCollection.findOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    app.delete('/groups/:id', async (req, res) => {
      const id = req.params.id;
      const result = await groupsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    app.put('/groups/:id', async (req, res) => {
      const id = req.params.id;
      const updatedGroup = req.body;
      const result = await groupsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedGroup }
      );
      res.send(result);
    });

    app.get('/myGroups', async (req, res) => {
      const email = req.query.email;
      if (!email) return res.status(400).send({ error: "Email is required" });
      const result = await groupsCollection.find({ userEmail: email }).toArray();
      res.send(result);
    });

    app.get('/featuredGroups', async (req, res) => {
      const today = new Date().toISOString().split('T')[0];
      const result = await groupsCollection
        .find({ endDate: { $gte: today } })
        .sort({ endDate: 1 })
        .limit(6)
        .toArray();
      res.send(result);
    });

    // User api
    // app.post('/users' , async(req , res)=>{
    //   const userProfile = req.body;
    //   console.log(userProfile)
    //   const result = await usersCollection.insertOne(userProfile);
    //   res.send(result);
    // })
    
    app.post('/joinedGroups', async (req, res) => {
      try {
        const joinedInfo = req.body;
        const result = await joinedCollection.insertOne(joinedInfo);
        res.status(201).send(result);
      } catch (error) {
        console.error('Join Save Error:', error.message);
        res.status(500).send({ error: 'Failed to save join info' });
      }

});
    app.listen(port, () => {
      console.log(`🚀 Server is running on port ${port}`);
    });

  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

run();
