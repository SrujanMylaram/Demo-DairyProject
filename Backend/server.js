const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const mySql = require('mysql2');

const app = express();

app.use(cors());
app.use(express.urlencoded({extended:true}));

const db = mySql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Msrujan@1102',
    database: 'DairyDatabase'

})

db.connect((err)=>{
    if(err){
        console.log(err);;
        return;
    }
    console.log('connected to database');
})


app.post('/registerUser',async(req,res)=>{
    // console.log(req.body);
    const {email,password} = req.body;
    try{
        const hashedPassword = await bcrypt.hash(password,10);

        console.log({
           email,
           hashedPassword
        })
         db.query(`insert into users(EmailID,HashedPassword) values('${email}','${hashedPassword}')`,(err,result)=>{
            if(err){
                console.log(err);
                return res.status(400).send({message:'Error in registration'});
                }
                res.send({message:'User Registered Successfully'});
                })
    }
    catch{
        console.log('Error');
        return res.status(500).send('hashing error')
    }
   
})

app.post('/userLogin', async (req,res)=>{
    // console.log(req.body);
    const {email,password} = req.body;
    
    console.log('user login',{email,password});
    
        //let hasedPassword = '$2b$10$qI4cqjJkV4AghwMhiogaRe9pdzQ4XyN2/IdaacS32o7Zk4HX4YcNG';    

        let hashedPassword = '';
        let UserID = '';

        db.query(`select ID,HashedPassword from users where EmailID = '${email}'`,async(err,result)=>{
            if(err){
                console.log(err);
                return
            }
            console.log(result);

            hashedPassword = result[0].HashedPassword;
            UserID = result[0].ID;

            console.log(hashedPassword);
            const response = await bcrypt.compare(password,hashedPassword);
            console.log(response);

            if(response){
                res.status(200).json({userID:UserID});
                return
            }else{
            res.status(500);
            return
            }
        })
        
})

app.post('/newPost',async (req,res)=>{
//   console.log(req.body)

   const {userID,post,postDescription} = req.body;

   console.log({userID,post,postDescription});
   if(post != '' && postDescription != ''){

   db.query(`insert into post (UserID,PostTitle,PostDes) values ('${userID}','${post}','${postDescription}')`,(err,result)=>{
    if(err){
        console.log(err);
        return
    }
    res.status(200).send(result);
   })
}
   
})

// app.get('/getMyPosts', async (req,res)=>{
//     console.log(req.query);
    
//     db.query(`select * from post where UserID = '${req.query.userID}'`,async(err,result)=>{
//         if(err){
//            console.log(err);
//            return
//         }
//         res.status(200).send(result);
//         console.log(result);
//     })
// })

app.get('/getMyPosts', async (req, res) => {
  const userID = req.query.userID;

  if (!userID) {
    return res.status(400).json({ message: "Missing userID in query params" });
  }

  try {
    db.query(
      'SELECT * FROM post WHERE UserID = ?',
      [userID],
      (err, result) => {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ message: "Internal Server Error" });
        }
        res.status(200).json(result);
      }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ message: "Unexpected Server Error" });
  }
});

app.delete('/deletePost/:id', (req, res) => {
  const postId = req.params.id;

  db.query('DELETE FROM post WHERE ID = ?', [postId], (err, result) => {
    if (err) {
      console.error("Error deleting post:", err);
      return res.status(500).json({ message: 'Failed to delete post' });
    }

    res.status(200).json({ message: 'Post deleted successfully' });
  });
});

app.get('/getPost/:id', (req, res) => {
  const postId = req.params.id;
  

  db.query('SELECT * FROM post WHERE ID = ?', [postId], (err, result) => {
    if (err) {
      console.error("Error deleting post:", err);
      return res.status(500).json({ message: 'Failed to delete post' });
    }

    res.status(200).send(result);
  });
});

app.listen(3000,(req,res)=>{
    console.log("server created at 3000 port");
})