const express = require('express')

const app = express()

const PORT = 5000

app.get('/health',(req, res)=>{
    res.json({message:"Server is healthy and up"})
})

app.listen(PORT, ()=>{
    console.log("Server is running")
})