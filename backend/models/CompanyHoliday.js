const mongoose = require("mongoose");

const companyHolidaySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    date: {
      type: Date,
      required: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

// Prevent duplicate holiday dates
companyHolidaySchema.index(
  { date: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "CompanyHoliday",
  companyHolidaySchema
);