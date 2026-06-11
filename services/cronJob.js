import cron from "node-cron";
import Stock from "../models/Stock.js";
import {
  store10Min,
  generateStockData,
} from "./stocksUtils.js";

const holidays = [
  "2025-08-24",
  "2025-08-31",
];

// Check market trading hours
const isTradingHour = () => {
  const now = new Date();

  const dayOfWeek = now.getDay(); // 0-6
  const isWeekday =
    dayOfWeek > 0 && dayOfWeek < 6;

  const isTradingTime =
    (now.getHours() === 9 &&
      now.getMinutes() >= 30) ||

    (now.getHours() > 9 &&
      now.getHours() < 15) ||

    (now.getHours() === 15 &&
      now.getMinutes() <= 30);

  // 9:30 AM → 3:30 PM

  const today = new Date()
    .toISOString()
    .slice(0, 10);

  // Always return true in development for 24/7 simulation
  return true;
};


// New trade day check
const isNewTradeDay = () => {
  const now = new Date();

  const dayOfWeek = now.getDay();

  const isWeekday =
    dayOfWeek > 0 &&
    dayOfWeek < 6;

  const today = now
    .toISOString()
    .slice(0, 10);

  return (
    isWeekday &&
    !holidays.includes(today)
  );
};


// Reset at 9:15 AM every weekday
const scheduleDayReset = () => {
  cron.schedule(
    "15 9 * * 1-5",
    async () => {
      try {

        if (isNewTradeDay()) {

          await Stock.updateMany(
            {},
            [
              {
                $set: {
                  dayTimeSeries: [],
                  tenMinTimeSeries: [],
                  lastDayTradedPrice:
                    "$currentPrice",
                },
              },

              {
                $set: {
                  __v: 0,
                },
              },
            ]
          );

          console.log(
            "Day reset completed at 9:15 AM"
          );
        }

      } catch (error) {
        console.log(
          "Reset Error:", 
          error.message
        );
      }
    }
  );
};


// Create 10-min candle
const update10minCandle = () => {

  cron.schedule(
    "*/10 * * * *",
    async () => {

      try {

        if (isTradingHour()) {

          const stocks =
            await Stock.find();

          for (const s of stocks) {
            await store10Min(
              s.symbol
            );
          }
        }

      } catch (error) {
        console.log(
          error.message
        );
      }
    }
  );
};


// Generate random stock data every 5 sec
const generateRandomDataEvery5Second =
  () => {

    cron.schedule(
      "*/5 * * * * *",
      async () => {

        try {

          if (isTradingHour()) {

            const stocks =
              await Stock.find();

            for (const s of stocks) {

              await generateStockData(
                s.symbol
              );
            }
          }

        } catch (error) {
          console.log(
            error.message
          );
        }
      }
    );
};

export {
  scheduleDayReset,
  update10minCandle,
  generateRandomDataEvery5Second,
};