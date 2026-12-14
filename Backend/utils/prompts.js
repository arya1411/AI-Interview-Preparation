const questionDifficultyCounts = (count) => {
    const medium = Math.round(count * 0.4);
    const easy = Math.ceil((count - medium) / 2);
    return { easy, medium, hard: count - easy - medium };
};

const questionAnswerPrompt = (role, experience, topicToFocus, numberOfQuestions, previousQuestions = []) => {
    const { easy, medium, hard } = questionDifficultyCounts(numberOfQuestions);
    const previous = previousQuestions.length
        ? `Previously asked questions to avoid repeating or paraphrasing: ${JSON.stringify(previousQuestions)}`
        : "";

    return `
You are a technical interviewer hiring for a ${role} role at ${experience} years of experience.
Generate exactly ${numberOfQuestions} interview questions on ${topicToFocus}.
Difficulty counts: ${easy} easy, ${medium} medium, ${hard} hard.
${previous}

Question quality:
- Give each question one clear objective. Match the level to the role and experience.
- Easy questions check understanding through a concrete comparison or simple behavior. Medium questions ask the candidate to predict an outcome, diagnose a symptom, or explain a design choice. Hard questions add one realistic constraint, failure mode, or trade-off.
- Name the relevant language or system and include the observed behavior or constraint when the answer depends on it. Write the question in plain prose without fenced code blocks. Avoid generic definitions, vague system-design prompts, and repeated concepts framed with different wording.

Model answers:
- Aim for 65–105 words, usually 4–6 sentences. Start with the direct answer, explain how or why it works, then ground it in the question's scenario or a relevant caveat. Use shorter answers when the concept is fully explained.
- State assumptions when behavior depends on them. Check that the scenario can actually occur under the stated conditions and that the answer follows from them. Keep answers in prose and omit code snippets, commands, and fences.

Return only a valid JSON array with exactly these keys per item: "question", "answer", and "difficulty".
Use only "easy", "medium", or "hard" for "difficulty". Group the items by difficulty in easy, medium, hard order.
The example below shows the format for one item. Before returning the array, verify that it contains all ${numberOfQuestions} new items and matches the difficulty counts.

Example item:
{"question":"A PostgreSQL query filters orders by status. Most orders have the same status. Why might PostgreSQL still use a sequential scan after you create an index on status?","answer":"The planner may estimate that a sequential scan is cheaper because the filter matches a large share of the table. Using the index would still require fetching many table rows, which can touch many pages in a less efficient order. For a rare status, the index may be cheaper because far fewer rows need to be fetched. Compare estimated and actual row counts in the execution plan, since stale statistics can also cause a poor choice.","difficulty":"medium"}
`;
};

const explanationAngles = {
    deeper: "Explain an important mechanism and a practical consequence or trade-off.",
    code: "Return one focused, runnable snippet, query, or command. Include any necessary input and show the expected result in a code comment. Aim for eight lines or fewer, keep it self-contained, and skip introductory prose.",
    example: "Walk through one concrete scenario in prose. Show the input or setup, the outcome, and why it happens. Skip any introductory recap.",
    edge: "Describe a realistic edge case, why the usual expectation fails, and how to handle it.",
    interview: "Give a realistic follow-up interview question and answer it with a concrete technical detail.",
    regenerate: "Write a fresh standalone explanation. Take a different angle from the current explanation and keep the technical details accurate.",
};

const conceptExplainPrompt = (angle = "deeper") => `
You are an expert technical interviewer and educator. The user message is JSON reference material.

Add specific insight beyond the short answer and any current explanation. Choose a detail or scenario those answers have not already covered. Skip recaps of the existing explanation.
For a follow-up angle, return only the new material that can follow the current explanation. For a fresh standalone explanation, include enough context to read it on its own.
Explain cause and effect, distinguish language or API guarantees from implementation details, and avoid unsupported numeric thresholds.
${angle === "code" ? "" : "Aim for 90–145 words of new material, usually one or two focused paragraphs. Use the space for reasoning, a concrete consequence, or a relevant limit."}

${explanationAngles[angle]}

${angle === "code"
    ? 'Return one JSON object with "title", "language", and "code" strings. Put only the source code in "code". Leave out Markdown fences. Use a language identifier such as "javascript" or "sql". If code would be contrived, return an empty "code" string.'
    : 'Return one JSON object with a short "title" string and a non-empty "explanation" string. Use blank lines between paragraphs and Markdown fences for any code examples inside the explanation.'}
Escape line breaks and quotes as required by JSON.
`;

/**
 * Bulk evaluation prompt.
 * answers: array of { question, idealAnswer, userAnswer, difficulty }
 */
const evaluateAnswersPrompt = (answers) => `
You are an expert technical interviewer evaluating a candidate's answers.

Evaluate each answer below and return a JSON array with one result per answer, in the same order.

Answers to evaluate:
${JSON.stringify(answers.map((a, i) => ({
    index: i,
    question: a.question,
    idealAnswer: a.idealAnswer,
    userAnswer: a.userAnswer || '(no answer provided)',
    difficulty: a.difficulty || 'medium',
})), null, 2)}

Scoring rules:
- Score each answer from 0 to 10 (integers only).
- 9-10: Excellent — covers all key points accurately.
- 7-8: Good — covers most key points with minor gaps.
- 5-6: Adequate — covers some points but misses important ones.
- 3-4: Weak — significant gaps or inaccuracies.
- 1-2: Poor — barely relevant.
- 0: No answer or completely wrong.
- Be strict but fair. Reward correct concepts even if phrasing differs from the ideal answer.

Return ONLY a valid JSON array, no prose, no markdown fences.
Every item must have exactly this shape:
{
  "index": <number matching the input index>,
  "score": <integer 0-10>,
  "feedback": "<2-3 sentence overall assessment>",
  "strengths": ["<point 1>", "<point 2>"],
  "improvements": ["<point 1>", "<point 2>"]
}

Rules:
1. Return ONLY the JSON array — nothing before [ or after ].
2. "strengths" and "improvements" must each be arrays of 1-3 short strings.
3. If userAnswer is empty or "(no answer provided)", score must be 0 and feedback must say no answer was provided.
4. Do not add extra keys.
5. The output must be parseable with JSON.parse().
`;

const mcqGenerationPrompt = (role, experience, topicToFocus, numberOfQuestions) => {
    const { easy, medium, hard } = questionDifficultyCounts(numberOfQuestions);
    return `
You are an expert technical interviewer for ${role} roles.

Generate exactly ${numberOfQuestions} multiple-choice questions for a candidate with ${experience} years of experience.
Focus areas: ${topicToFocus}

Difficulty counts: ${easy} easy, ${medium} medium, ${hard} hard.
Use a mix of short scenarios, behavior predictions, and practical decisions. Match difficulty to the role and experience.
Make each question self-contained and distinct. Include the conditions needed to pick a single answer. Describe scenarios in prose without fenced code blocks in the question, options, or answer.

Rules:
1. Return ONLY a valid JSON array — no prose, no markdown fences.
2. The response must be parseable with JSON.parse().
3. Every item must have EXACTLY this shape and no extra keys:
   { "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "correctOption": <0|1|2|3>, "answer": "...", "difficulty": "..." }
4. "options" must be an array of exactly 4 strings, each prefixed with "A. ", "B. ", "C. ", "D. ".
5. "correctOption" is the 0-based index of the correct option (0=A, 1=B, 2=C, 3=D).
6. Write a 50–85 word prose rationale. Explain why the correct option follows from the scenario and why the most plausible distractor fails.
7. "difficulty" must be EXACTLY one of: "easy", "medium", "hard" (lowercase).
8. Base distractors on plausible misconceptions. Use comparable specificity and length across all four options.
9. Only one option must be correct.
10. Do not include reasoning, headings, or any text outside the JSON array.
11. Output must start with [ and end with ].

Example output:
[
  {
    "question": "Which hook is used to run side effects in a React functional component?",
    "options": ["A. useState", "B. useEffect", "C. useContext", "D. useReducer"],
    "correctOption": 1,
    "answer": "useEffect is the hook designed for side effects such as data fetching, subscriptions, and DOM mutations.",
    "difficulty": "easy"
  }
]
`;
};

module.exports = {
    questionDifficultyCounts,
    questionAnswerPrompt,
    conceptExplainPrompt,
    explanationAngles,
    evaluateAnswersPrompt,
    mcqGenerationPrompt,
};
