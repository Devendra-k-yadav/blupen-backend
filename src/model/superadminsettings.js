const { Schema, model, SchemaType } = require("mongoose");

const settingsSchema = new Schema({
  maitainacemode: { type: Boolean },
  Termsandconditions: { type: String },
  privacypolicies: { type: String },
  Supportemail: { type: String },
  Customercarephonenumer: { type: Number },
});
