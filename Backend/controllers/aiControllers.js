const Groq = require("groq-sdk");
const { questionAnswerPrompt, conceptExplainPrompt, explanationAngles, mcqGenerationPrompt } = require("../utils/prompts");
const { coreSubjectsPrompt } = require("../utils/coreSubjectPrompt");

const GROQ_MODEL = "qwen/qwen3.8-27b";
const QUESTION_BATCH_MODEL = "openai/gpt-oss-120b";

const getGroqClient = () => new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const completeQuestionBatch = (prompt) => getGroqClient().chat.completions.create({
    model: QUESTION_BATCH_MODEL,
    messages: [{ role: "user", content: prompt }],
    reasoning_effort: "low",
    reasoning_format: "hidden",
    temperature: 0.7,
    top_p: 0.95,
    max_tokens: 4096,
});

const extractJsonArray = (text) => {
    if (!text || typeof text !== "string") return null;

    try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) return parsed;
    } catch (_error) {
        // ignore and fallback to extraction
    }

    const firstOpen = text.indexOf("[");
    const lastClose = text.lastIndexOf("]");
    if (firstOpen !== -1 && lastClose > firstOpen) {
        const candidate = text.slice(firstOpen, lastClose + 1);
        try {
            const parsed = JSON.parse(candidate);
            if (Array.isArray(parsed)) return parsed;
        } catch (_error) {
            // ignore and fallback to regex extraction
        }
    }

    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
        try {
            const parsed = JSON.parse(match[0]);
            if (Array.isArray(parsed)) return parsed;
        } catch (_error) {
            // ignore
        }
    }

    return null;
};

const extractJsonObject = (text) => {
    if (!text || typeof text !== "string") return null;

    try {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === "object") return parsed;
    } catch (_error) {
        // ignore and fallback
    }

    const firstOpen = text.indexOf("{");
    const lastClose = text.lastIndexOf("}");
    if (firstOpen !== -1 && lastClose > firstOpen) {
        const candidate = text.slice(firstOpen, lastClose + 1);
        try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === "object") return parsed;
        } catch (_error) {
            // ignore
        }
    }

    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
        try {
            const parsed = JSON.parse(match[0]);
            if (parsed && typeof parsed === "object") return parsed;
        } catch (_error) {
            // ignore
        }
    }

    return null;
};

const generateInterviewQuestions = async (req, res) => {
    try {
        const { role, experience, experince, topicToFocus, numberOfQuestions, previousQuestions } = req.body;
        const candidateExperience = experience ?? experince;

        // Validation
        if (!role || candidateExperience === undefined || candidateExperience === null || candidateExperience === "" || !topicToFocus || !numberOfQuestions) {
            return res.status(400).json({ message: "Missing Required Field" });
        }

        const askedQuestions = Array.isArray(previousQuestions)
            ? previousQuestions.slice(-30).filter((question) => typeof question === "string")
                .map((question) => question.trim().slice(0, 400)).filter(Boolean)
            : [];
        const prompt = questionAnswerPrompt(role, candidateExperience, topicToFocus, numberOfQuestions, askedQuestions);

        const completion = await completeQuestionBatch(prompt);

        const rawText = completion.choices[0]?.message?.content;

        if (!rawText) {
            return res.status(500).json({ message: "AI returned an empty response" });
        }

        const data = extractJsonArray(rawText);
        if (!data) {
            return res.status(500).json({ message: "AI did not return a valid JSON array" });
        }

        const questionKey = (question) => question.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
        const seen = new Set(askedQuestions.map(questionKey));
        const normalized = data
            .map((item) => {
                const question = typeof item?.question === "string" ? item.question : "";
                const answer = typeof item?.answer === "string"
                    ? item.answer
                    : typeof item?.expected_answer === "string"
                        ? item.expected_answer
                        : "";
                const difficulty = typeof item?.difficulty === "string" 
                    ? ["easy", "medium", "hard"].includes(item.difficulty.toLowerCase()) 
                        ? item.difficulty.toLowerCase() 
                        : "medium"
                    : "medium";

                const key = questionKey(question);
                if (!key || !answer.trim() || seen.has(key)) return null;
                seen.add(key);
                return { question, answer, difficulty };
            })
            .filter(Boolean);

        if (!normalized.length) {
            return res.status(500).json({ message: "AI did not return usable question data" });
        }

        res.status(200).json(normalized);

    } catch (error) {
        const status = error?.status || error?.response?.status || 500;
        const message = error?.message || "Unknown AI generation error";
        res.status(status === 404 ? 502 : 500).json({
            message: status === 404 ? "Groq model unavailable for this account" : "Failed To Generate Question",
            error: message
        });
    }
};

const generateConceptExplanation = async (req, res) => {
    try {
        const { topic, shortAnswer = "", currentExplanation = "", angle = "deeper" } = req.body || {};

        if (typeof topic !== "string" || !topic.trim()) {
            return res.status(400).json({ message: "Topic is required" });
        }
        if (typeof shortAnswer !== "string" || typeof currentExplanation !== "string" ||
            typeof angle !== "string" || !Object.hasOwn(explanationAngles, angle)) {
            return res.status(400).json({ message: "Invalid explanation context or angle" });
        }

        const completion = await getGroqClient().chat.completions.create({
            model: GROQ_MODEL,
            messages: [
                { role: "system", content: conceptExplainPrompt(angle) },
                { role: "user", content: JSON.stringify({ question: topic, shortAnswer, currentExplanation }) },
            ],
            temperature: 0.7,
            top_p: 0.95,
            max_tokens: 2048,
            response_format: { type: "json_object" },
        }, { timeout: 45000, maxRetries: 0 });

        const choice = completion.choices[0];
        if (choice?.finish_reason === "length") {
            return res.status(502).json({ message: "The explanation was cut off. Please try again." });
        }

        const rawText = choice?.message?.content;
        const parsed = extractJsonObject(rawText?.replace(/<think>[\s\S]*?<\/think>/gi, ""));
        let explanation;
        if (angle === "code") {
            const code = typeof parsed?.code === "string" ? parsed.code.trim() : "";
            if (!code) {
                return res.status(422).json({ message: "No usable code snippet was generated. Try another angle for this question." });
            }
            const language = typeof parsed.language === "string" && /^[a-z0-9_+-]+$/i.test(parsed.language)
                ? parsed.language
                : "text";
            explanation = "```" + language + "\n" + code + "\n```";
        } else {
            explanation = typeof parsed?.explanation === "string" ? parsed.explanation.trim() : "";
            if (!explanation) {
                return res.status(502).json({ message: "The AI returned no usable explanation. Please try again." });
            }
        }

        const normalize = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");
        const candidate = normalize(explanation);
        if ([shortAnswer, currentExplanation].some((answer) => normalize(answer).includes(candidate))) {
            return res.status(422).json({ message: "The AI repeated an existing answer. Try a different angle." });
        }

        return res.status(200).json({ title: typeof parsed.title === "string" ? parsed.title : "", explanation });
    } catch (error) {
        if (error.status === 429) {
            const retryAfter = error.headers?.get("retry-after");
            if (retryAfter) res.set("Retry-After", retryAfter);
            return res.status(429).json({ message: "The AI provider is busy. Please try again shortly." });
        }
        if (error instanceof Groq.APIConnectionTimeoutError) {
            return res.status(504).json({ message: "The AI took too long to respond. Please try again." });
        }
        console.error("Explanation generation failed:", error.status || error.name);
        return res.status(502).json({ message: "Could not generate an explanation. Please try again." });
    }
};

const generateMCQQuestions = async (req, res) => {
    try {
        const { role, experience, experince, topicToFocus, numberOfQuestions } = req.body;
        const candidateExperience = experience ?? experince;

        if (!role || candidateExperience === undefined || candidateExperience === null || candidateExperience === "" || !topicToFocus || !numberOfQuestions) {
            return res.status(400).json({ message: "Missing Required Field" });
        }

        const prompt = mcqGenerationPrompt(role, candidateExperience, topicToFocus, numberOfQuestions);

        const completion = await completeQuestionBatch(prompt);

        const rawText = completion.choices[0]?.message?.content;
        if (!rawText) return res.status(500).json({ message: "AI returned an empty response" });

        // Strip <think> blocks from qwen models
        const cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        const data = extractJsonArray(cleaned) || extractJsonArray(rawText);

        if (!data) return res.status(500).json({ message: "AI did not return a valid JSON array" });

        const normalized = data
            .map((item) => {
                const question = typeof item?.question === "string" ? item.question : "";
                const options   = Array.isArray(item?.options) && item.options.length === 4 ? item.options : null;
                const correctOption = typeof item?.correctOption === "number" &&
                    item.correctOption >= 0 && item.correctOption <= 3
                    ? item.correctOption : null;
                const answer = typeof item?.answer === "string" ? item.answer : "";
                const difficulty = typeof item?.difficulty === "string" &&
                    ["easy", "medium", "hard"].includes(item.difficulty.toLowerCase())
                    ? item.difficulty.toLowerCase() : "medium";

                if (!question || !options || correctOption === null) return null;
                return { question, options, correctOption, answer, difficulty };
            })
            .filter(Boolean);

        if (!normalized.length) return res.status(500).json({ message: "AI did not return usable MCQ data" });

        res.status(200).json(normalized);
    } catch (error) {
        const status = error?.status || error?.response?.status || 500;
        const message = error?.message || "Unknown AI generation error";
        res.status(status === 404 ? 502 : 500).json({
            message: status === 404 ? "Groq model unavailable" : "Failed To Generate MCQ Questions",
            error: message,
        });
    }
};

const generateCoreSubjects = async (req, res) => {
    try {
        const { topicToFocus, numberOfQuestions, previousQuestions } = req.body || {};
        const domain = typeof topicToFocus === 'string' ? topicToFocus.trim() : '';
        const count = typeof numberOfQuestions === 'number' || typeof numberOfQuestions === 'string'
            ? Number(numberOfQuestions) : NaN;

        if (!domain || domain.length > 255 || !Number.isSafeInteger(count) || count < 1) {
            return res.status(400).json({
                message: "A domain subject of up to 255 characters and a positive question count are required",
            });
        }

        const askedQuestions = Array.isArray(previousQuestions)
            ? previousQuestions.filter((question) => typeof question === 'string' && question.trim()).slice(-30)
            : [];
        const prompt = coreSubjectsPrompt(domain, count, askedQuestions);
        console.log('[Core Subjects] Prompt generated, length:', prompt.length);

        const completion = await completeQuestionBatch(prompt);

        const rawText = completion.choices[0]?.message?.content;
        console.log('[Core Subjects] Raw AI response length:', rawText?.length || 0);
        
        if (!rawText) return res.status(500).json({ message: "AI returned an empty response" });

        // Strip <think>...</think> reasoning blocks emitted by qwen models
        const stripped = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        const data = extractJsonArray(stripped) || extractJsonArray(rawText);

        if (!data) {
            console.error('[Core Subjects] Failed to extract JSON array from:', stripped.substring(0, 200));
            return res.status(500).json({ message: "AI did not return a valid JSON array" });
        }

        console.log('[Core Subjects] Extracted', data.length, 'questions from AI');

        const normalized = data
            .map((item) => {
                const question   = typeof item?.question  === "string" ? item.question  : "";
                const answer     = typeof item?.answer    === "string" ? item.answer    : "";
                const subject    = typeof item?.subject   === "string" ? item.subject   : "";
                const difficulty = typeof item?.difficulty === "string" &&
                    ["easy", "medium", "hard"].includes(item.difficulty.toLowerCase())
                    ? item.difficulty.toLowerCase() : "medium";

                if (!question || !answer || !subject) return null;
                return { question, answer, subject, difficulty };
            })
            .filter(Boolean);

        if (!normalized.length) {
            console.error('[Core Subjects] No valid questions after normalization');
            return res.status(500).json({ message: "AI did not return usable core subject data" });
        }

        console.log('[Core Subjects] Returning', normalized.length, 'normalized questions');
        res.status(200).json(normalized);
    } catch (error) {
        console.error('[Core Subjects] Error:', error.message);
        console.error('[Core Subjects] Stack:', error.stack);
        
        const status = error?.status || error?.response?.status || 500;
        const message = error?.message || "Unknown AI generation error";
        res.status(status === 404 ? 502 : 500).json({
            message: status === 404 ? "Groq model unavailable" : "Failed To Generate Core Subject Questions",
            error: message,
        });
    }
};

module.exports = { generateInterviewQuestions, generateConceptExplanation, generateMCQQuestions, generateCoreSubjects };
