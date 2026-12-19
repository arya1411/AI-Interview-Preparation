const { questionDifficultyCounts } = require("./prompts");

const coreSubjectsPrompt = (topicToFocus, numberOfQuestions, previousQuestions = []) => {
    const { easy, medium, hard } = questionDifficultyCounts(numberOfQuestions);
    const previous = previousQuestions.length
        ? `Previously asked questions to avoid repeating or paraphrasing: ${JSON.stringify(previousQuestions)}`
        : "";
    
    // Calculate subject distribution
    const questionsPerSubject = Math.floor(numberOfQuestions / 5);
    const remainder = numberOfQuestions % 5;
    
    return `You are an expert technical interviewer conducting a Core Subjects / CS Fundamentals round.

You must generate exactly ${numberOfQuestions} questions covering CORE COMPUTER SCIENCE FUNDAMENTALS, split across these 5 subjects:
1. Operating Systems (OS) - ${questionsPerSubject + (remainder > 0 ? 1 : 0)} questions
2. Database Management Systems (DBMS) - ${questionsPerSubject + (remainder > 1 ? 1 : 0)} questions
3. Computer Networks (CN) - ${questionsPerSubject + (remainder > 2 ? 1 : 0)} questions
4. Object-Oriented Programming (OOPs) - ${questionsPerSubject + (remainder > 3 ? 1 : 0)} questions
5. ${JSON.stringify(topicToFocus)} Fundamentals - ${questionsPerSubject + (remainder > 4 ? 1 : 0)} questions about concepts specific to the chosen domain

Difficulty counts:
- ${easy} easy questions about basic behavior or a concrete comparison
- ${medium} medium questions about a prediction, diagnosis, or practical decision
- ${hard} hard questions about a realistic trade-off or failure mode
${previous}

Rules:
1. Return ONLY a valid JSON array. No surrounding prose or Markdown fences.
2. The response must be parseable with JSON.parse().
3. Every item must have EXACTLY this shape with NO extra keys:
   { "question": "...", "answer": "...", "subject": "...", "difficulty": "..." }
4. "subject" must be EXACTLY one of: "OS", "DBMS", "CN", "OOPs", ${JSON.stringify(topicToFocus)}
5. "difficulty" must be EXACTLY one of: "easy", "medium", "hard" (lowercase only)
6. Test fundamentals through concrete situations. Name the implementation if its behavior matters. State the assumptions, ask one clear question in prose, and avoid repeated concepts or generic trivia.
7. Aim for 65–105 words, usually 4–6 sentences. Give the direct answer, explain the mechanism, and connect it to the expected behavior or trade-off in the question.
8. Keep answers in prose. Exclude code snippets, commands, and fenced blocks.
9. Do NOT add extra fields like "id", "expected_answer", or "explanation"
10. Ensure output starts with [ and ends with ]
11. STRICTLY follow both difficulty distribution AND subject distribution
12. Mix difficulty levels across all subjects (do not cluster all easy/hard in one subject)

Example item:
{ "question": "Two threads each hold one lock and wait for the lock held by the other. How would requiring a consistent lock order prevent the hang?", "answer": "A consistent order prevents the circular wait that makes this a deadlock. If both threads must acquire lock A before lock B, a thread holding B cannot be waiting to acquire A. One thread may still need to wait, but the holder can finish and release its locks. The rule is effective only if every path that acquires both locks follows the same order, including error and retry paths.", "subject": "OS", "difficulty": "medium" }
`;
};

module.exports = { coreSubjectsPrompt };
