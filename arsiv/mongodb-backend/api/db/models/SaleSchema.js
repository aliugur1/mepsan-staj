const mongoose = require("mongoose")

const saleSchema= new mongoose.Schema({
    pump: {type:mongoose.Schema.Types.ObjectId,ref: "PumpSchema",required:true},
    customer: {type:mongoose.Schema.Types.ObjectId,ref: "UserSchema",required:true},
    fuelType:{
        
    }
})

module.exports = mongoose.model('SaleSchema', saleSchema);