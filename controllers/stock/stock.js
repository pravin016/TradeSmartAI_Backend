import { StatusCodes } from "http-status-codes";
import { BadRequestError, NotFoundError } from "../../errors/index.js";
import Stock from "../../models/Stock.js";

// Register Stock
const registerStock = async (req, res) => {
  const {
    symbol,
    companyName,
    currentPrice,
    lastDayTradedPrice,
    iconUrl,
  } = req.body;

  if (
    !symbol ||
    !companyName ||
    !currentPrice ||
    !lastDayTradedPrice ||
    !iconUrl
  ) {
    throw new BadRequestError("Please provide all values");
  }

  try {
    const stockAlreadyExists = await Stock.findOne({ symbol });

    if (stockAlreadyExists) {
      throw new BadRequestError("Stock already exists");
    }

    const stock = await Stock.create({
      symbol,
      companyName,
      currentPrice,
      lastDayTradedPrice,
      iconUrl,
    });

    res.status(StatusCodes.CREATED).json({
      msg: "Stock added successfully!",
      data: stock,
    });
  } catch (error) {
    throw new BadRequestError(error.message);
  }
};

// Get All Stocks
const getAllStocks = async (req, res) => {
  try {
    const stocks = await Stock.find().select(
      "-dayTimeSeries -tenMinTimeSeries"
    );

    res.status(StatusCodes.OK).json({
      msg: "Stocks retrieved successfully!",
      data: stocks,
    });
  } catch (error) {
    throw new BadRequestError(
      "Failed to retrieve stocks. " + error.message
    );
  }
};

// Get Stock By Symbol
const getStockBySymbol = async (req, res) => {
  const { stock: symbol } = req.query;

  if (!symbol) {
    throw new BadRequestError("Please provide stock symbol");
  }

  try {
    const stock = await Stock.findOne({ symbol }).select(
      "-dayTimeSeries -tenMinTimeSeries"
    );

    if (!stock) {
      throw new NotFoundError("Stock not found");
    }

    res.status(StatusCodes.OK).json({
      msg: "Stock retrieved successfully!",
      data: stock,
    });
  } catch (error) {
    throw new BadRequestError(
      "Failed to retrieve stock. " + error.message
    );
  }
};

export {
  registerStock,
  getAllStocks,
  getStockBySymbol,
};