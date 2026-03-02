import { Request, Response } from 'express';
import { sarahKnowledge } from '../config/sarahKnowledge';

export const chatWithSarah = async (req: Request, res: Response): Promise<void> => {
    try {
        const { message } = req.body;
        if (!message) {
            res.status(400).json({ error: "Message is required" });
            return;
        }

        const query = message.toLowerCase();
        let response = "I'm Sarah, your iShine assistant. I couldn't find a specific answer in my catalog for that. How can I help you generally?";

        // Simple Keyword Matching Logic
        if (query.includes("price") || query.includes("how much") || query.includes("cost")) {
            const found = sarahKnowledge.pricing.find(p => query.includes(p.name.toLowerCase()) || query.includes(p.category.toLowerCase().split(' ')[0]));
            if (found) {
                response = `The price for ${found.name} is ${found.price}. It's currently in our ${found.category} catalog.`;
            } else {
                response = "I have pricing for several models like Galaxy S24 Ultra ($88.50) and Moto G Play ($17.95). Which specific model are you looking for?";
            }
        }
        else if (query.includes("iphone") || query.includes("apple") || query.includes("ipad")) {
            response = `iShine carries parts for virtually all Apple models, including ${sarahKnowledge.models.Apple.slice(0, 3).join(", ")}. We even have the new iPhone 17 series!`;
        }
        else if (query.includes("samsung") || query.includes("galaxy")) {
            response = `For Samsung, we support the latest ${sarahKnowledge.models.Samsung.slice(0, 3).join(", ")} and the A-series. Our S24 Ultra LCD is a hot item at $88.50.`;
        }
        else if (query.includes("moto") || query.includes("motorola")) {
            response = `We have a deep Motorola catalog ranging from 2021 to the upcoming 2026 models like ${sarahKnowledge.models.Motorola[0]}.`;
        }
        else if (query.includes("address") || query.includes("location") || query.includes("where")) {
            response = `We are located at ${sarahKnowledge.general.address}. Come visit us!`;
        }
        else if (query.includes("contact") || query.includes("phone") || query.includes("email")) {
            response = `You can call us at ${sarahKnowledge.general.phone} or email ${sarahKnowledge.general.email}. We're open ${sarahKnowledge.general.hours}.`;
        }
        else if (query.includes("shipping") || query.includes("delivery")) {
            response = sarahKnowledge.general.shipping;
        }
        else if (query.includes("hello") || query.includes("hi") || query.includes("who are you")) {
            response = "Hello! I'm Sarah, your iShine Wireless AI assistant. Ask me about our catalog, pricing, or store info!";
        }

        res.json({ reply: response });
    } catch (error) {
        console.error("Sarah AI Error:", error);
        res.status(500).json({ error: "Sarah is having a bit of trouble right now. Try again later!" });
    }
};
