import mongoose from "mongoose";

const StockSchema = new mongoose.Schema({
    
    symbol: {
        type: String,
        required: true,
        unique: true,
    },

    companyName: {
        type: String,
        required: true,
    },

    iconUrl: {
        type: String,
        required: true,
    },

    lastDayTradedPrice: {
        type: Number,
        required: true,
    },

    currentPrice: {
        type: Number,
        required: true,
    },

    dayTimeSeries: {
        type: [Object],
        default: [],
    },

    tenMinTimeSeries: {
        type: [Object],
        default: [],
    },

    fiveMinTimeSeries: {
        type: [Object],
        default: [],
    },

});

export default mongoose.model("Stock", StockSchema);