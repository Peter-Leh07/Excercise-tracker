const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }));
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

let idCount = 0;
const database = []

app.post("/api/users" , function(req , res){
  database.push({
    username : req.body.username,
    _id : idCount.toString()
  })
  res.json(database[idCount++])
})

app.get("/api/users" , function(req , res){ 
  const users = database.map(user => ({
    username: user.username,
    _id:   user._id
  }));
  res.json(users);
})

function parseValidDate(dateStr) {
  if (typeof dateStr !== 'string')
    return new Date();
  dateStr = dateStr.trim();

  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr))
    return new Date();

  const date = new Date(dateStr);

  if (isNaN(date.getTime()))
    return new Date();
  return date;
}

app.post("/api/users/:_id/exercises" , function(req , res){
  const id = req.params._id
  const idAsNumber = Number(id)
  let durationNumber = Number(req.body.duration)

  let date = parseValidDate(req.body.date)

  if(!database[idAsNumber].log){ database[idAsNumber].log = [{
    description : req.body.description,
    duration : durationNumber ,
    date: date
  }]}
    else{database[idAsNumber].log.push({
    description : req.body.description,
    duration : durationNumber,
    date: date
  })}  
  res.json({
  username: database[idAsNumber].username,
  description: database[idAsNumber].log[database[idAsNumber].log.length - 1].description,
  duration: database[idAsNumber].log[database[idAsNumber].log.length - 1].duration,
  date: database[idAsNumber].log[database[idAsNumber].log.length - 1].date.toDateString(),
  _id: database[idAsNumber]._id
})
})

app.get("/api/users/:_id/logs" , function(req , res){
  const id = req.params._id
  const idAsNumber = Number(id)

  const responseObject = {
  "username": database[idAsNumber].username,
  "_id": database[idAsNumber]._id ,
  "count": database[idAsNumber].log.length,
    "log" :  []
}

responseObject.log = database[idAsNumber].log.map(exercise => {
 return {description : exercise.description,
  duration : exercise.duration,
  date: new Date(exercise.date).toDateString()
 }
})

if(req.query.from &&  req.query.from.trim() !== ""){
  responseObject.log = responseObject.log.filter(entry => {
    const comparedDate = new Date(entry.date)

    const startingDate = new Date(req.query.from)

    return startingDate <= comparedDate

  })
  responseObject.count = responseObject.log.length
}

if(req.query.to &&  req.query.to.trim() !== ""){
   responseObject.log = responseObject.log.filter(entry => {
    const comparedDate = new Date(entry.date)

    const endingDate = new Date(req.query.to)

    return endingDate >= comparedDate

  })
  responseObject.count = responseObject.log.length
}

if(req.query.limit &&  req.query.limit.trim() !== ""){
  responseObject.log = responseObject.log.slice(0 , req.query.limit)
  responseObject.count = responseObject.log.length
}

  res.json(responseObject)
})


const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
