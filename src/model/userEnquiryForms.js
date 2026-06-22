const {Schema, model} = require('mongoose');

const userEnquiryFormSchema = new Schema({
    userId:{
        type:Schema.Types.ObjectId,
        ref:'users'
    },
    fullName:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    mobileNumber:{
        type:String,
        required:true
    },
    courseInterested:{
        type:String,
        required:true,
        enum:["Engineering","Medical","Management","Law","Arts","Science","Commerce","Other"]
    },
    message:{
        type:String
    }
},{versionKey:false,timestamps:true});

const userEnquiryForms = model('userEnquiryForms',userEnquiryFormSchema);

module.exports = userEnquiryForms;