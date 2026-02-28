const mongoose = require('mongoose');


const connectDB = async () => {
    await mongoose.connect(`mongodb+srv://${process.env.DbUserName}:${process.env.DbPassword}@cluster0.pnylst0.mongodb.net/${process.env.DbName}`)
}

module.exports = connectDB;