import { GoogleGenerativeAI } from "@google/generative-ai";

// Establish connection with Google Gemini
const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
);

// Common Gemini configuration
const GEMINI_MODEL = "gemini-3.8-flash";

const MAX_RETRIES = 3;

const INITIAL_RETRY_DELAY = 1000;


// Helper: Sleep
const sleep = (ms) => {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
};


// Helper: Check whether Gemini error is retryable
const isRetryableError = (error) => {

    const status =
        error?.status ??
        error?.code ??
        error?.response?.status;

    return (
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504
    );
};


// Helper: Generate Gemini content with retry
const generateWithRetry = async (prompt) => {

    const model = genAI.getGenerativeModel({
        model: GEMINI_MODEL
    });

    for (
        let attempt = 0;
        attempt <= MAX_RETRIES;
        attempt++
    ) {

        try {

            const result = await model.generateContent(prompt);

            return result.response.text();

        } catch (error) {

            console.error(
                `Gemini request failed (attempt ${attempt + 1}):`,
                error
            );

            const retryable = isRetryableError(error);

            const isLastAttempt =
                attempt === MAX_RETRIES;

            // Don't retry permanent errors
            // or when all attempts are finished
            if (!retryable || isLastAttempt) {

                throw new Error(
                    "The AI service is temporarily unavailable. Please try again in a moment."
                );
            }

            const delay =
                INITIAL_RETRY_DELAY *
                Math.pow(2, attempt);

            console.warn(
                `Retrying Gemini request in ${delay}ms...`
            );

            await sleep(delay);
        }
    }
};


// Clean Gemini response
const cleanGeminiResponse = (text) => {

    return text
        // Remove bold markdown: **text**
        .replace(/\*\*(.*?)\*\*/g, "$1")

        // Remove italic markdown: *text*
        .replace(/\*(.*?)\*/g, "$1")

        // Remove markdown headings: ### Heading
        .replace(/^#+\s*/gm, "")

        // Remove bullet points: - item
        .replace(/^\s*[-•]\s+/gm, "")

        // Remove unnecessary spaces
        .replace(/[ \t]+/g, " ")

        // Remove excessive blank lines
        .replace(/\n{3,}/g, "\n\n")

        .trim();
};


// GENERATE SUMMARY

export const generateSummary = async (text) => {

    if (!text || typeof text !== "string") {

        throw new Error(
            "Text is required for summary generation"
        );
    }

    const prompt = `
You are an expert academic reviewer.

Analyze the following research paper and generate a professional summary.

Rules:

- Do not use markdown.
- Do not use # symbols.
- Do not use ** symbols.
- Do not use * symbols.
- Use emojis in headings.
- Keep the response under 300 words.
- Use simple and professional language.

Format exactly like this:

📄 SHORT SUMMARY

Write a concise summary here.

🔑 KEY POINTS

1. Point one
2. Point two
3. Point three

🏷️ KEYWORDS

keyword1, keyword2, keyword3

Research Paper:

${text}
`;

    try {

        const summary = await generateWithRetry(prompt);

        const cleanSummary =
            cleanGeminiResponse(summary);

        console.log(
            "Summary:",
            cleanSummary
        );

        return cleanSummary;

    } catch (error) {

        console.error(
            "Gemini Summary Error:",
            error
        );

        throw error;
    }
};

// GENERATE RAG ANSWER

// export const generateRagAnswer = async (
//     question,
//     context
// ) => {

//     if (!question || typeof question !== "string") {

//         throw new Error(
//             "Question is required for RAG answer"
//         );
//     }

//     if (!context || typeof context !== "string") {

//         throw new Error(
//             "Context is required for RAG answer"
//         );
//     }

//     const prompt = `
// You are an academic research paper assistant.

// Your task is to answer the user's question using ONLY the provided context.

// STRICT RULES:

// 1. Use only information present in the provided context.

// 2. Do not use outside knowledge.

// 3. Do not invent, assume, or guess information.

// 4. If the answer cannot be found in the context, respond exactly:

// "I could not find the answer in this paper."

// 5. Give a direct and concise answer.

// 6. Use simple and professional language.

// 7. Do not use Markdown.

// 8. Do not use:
//    - **bold**
//    - *italic*
//    - # headings
//    - bullet symbols
//    - Markdown code blocks

// 9. If multiple points are necessary, use numbered points.

// 10. Do not repeat the user's question.

// 11. Do not mention the provided context in your answer.

// 12. Do not add information that is not supported by the context.

// Context:

// ${context}

// Question:

// ${question}

// Answer:
// `;

//     try {

//         const answer =
//             await generateWithRetry(prompt);

//         // Clean Gemini response
//         const cleanAnswer =
//             cleanGeminiResponse(answer);

//         console.log(
//             "RAG Answer:",
//             cleanAnswer
//         );

//         return cleanAnswer;

//     } catch (error) {

//         console.error(
//             "Gemini RAG Error:",
//             error
//         );

//         throw error;
//     }
// };