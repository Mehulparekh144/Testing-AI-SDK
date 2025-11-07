import { generateObject } from "ai";
import { z } from "zod";
import { createOpenAI } from "@ai-sdk/openai";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is not set");
}

const provider = createOpenAI({ apiKey: OPENAI_API_KEY });

const outputSchema = z
  .object({
    items: z.array(
      z.object({
        item: z.string(),
        quantity: z.number(),
        price: z.number(),
      })
    ),
  })
  .describe("An object with an array of items with their quantity and price");

const imageBuffer = fs.readFileSync("receipt.png");
const imageBase64 = imageBuffer.toString("base64");

const { object } = await generateObject({
  model: provider("gpt-4o-mini"),
  schema: outputSchema,
  output: "array",
  system:
    "You are a helpful assistant that generates a list of items with their quantity and price based on the user's image. The image is a screenshot of a receipt. If there is no quantity, set it to 1. Return the result as a JSON object directly, not wrapped in an object.",
  messages: [
    {
      role: "user",
      content: [
        {
          type: "text",
          text: "Here is the receipt image. Extract all items with their quantities and prices.",
        },
        {
          type: "image",
          image: imageBase64,
        },
      ],
    },
  ],
});

for (const item of object || []) {
  if (item?.items) {
    for (const subItem of item.items) {
      console.log(`${subItem.item} - ${subItem.quantity} - ${subItem.price}`);
    }
  }
}
