const mongoose = require("mongoose")


module.exports.dbConnect = async () => {

    try {
      await mongoose
        .connect(process.env.DB_URL)
        .then(() => console.log("Db Connected Succesfully...."));
    } catch (error) {
      console.log(error.message,"errr");
    }
  };
  