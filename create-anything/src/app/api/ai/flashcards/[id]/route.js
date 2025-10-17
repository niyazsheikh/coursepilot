import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const flashcards = await sql`
      SELECT * FROM flashcards WHERE course_id = ${id} ORDER BY created_at ASC
    `;
    
    return Response.json({ flashcards });
  } catch (err) {
    console.error("GET /api/ai/flashcards/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = params;
    
    const course = await sql`
      SELECT * FROM courses WHERE id = ${id} LIMIT 1
    `;

    if (course.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    const existing = await sql`
      SELECT * FROM flashcards WHERE course_id = ${id} LIMIT 1
    `;

    if (existing.length > 0) {
      const allCards = await sql`
        SELECT * FROM flashcards WHERE course_id = ${id} ORDER BY created_at ASC
      `;
      return Response.json({ flashcards: allCards });
    }

    const aiResponse = await fetch('/integrations/google-gemini-2-5-pro/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are an expert educator creating study flashcards. Generate 5-7 high-quality question-answer pairs based on the course information provided. Focus on key concepts, important facts, and practical knowledge.',
          },
          {
            role: 'user',
            content: `Create flashcards for this course:
Title: ${course[0].title}
Description: ${course[0].description || 'No description'}
Category: ${course[0].category}
Difficulty: ${course[0].difficulty}

Generate 5-7 flashcards with clear questions and concise answers.`,
          },
        ],
        json_schema: {
          name: 'flashcards',
          schema: {
            type: 'object',
            properties: {
              flashcards: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: { type: 'string' },
                    answer: { type: 'string' },
                  },
                  required: ['question', 'answer'],
                  additionalProperties: false,
                },
              },
            },
            required: ['flashcards'],
            additionalProperties: false,
          },
        },
      }),
    });

    if (!aiResponse.ok) {
      throw new Error('AI generation failed');
    }

    const aiData = await aiResponse.json();
    const generated = JSON.parse(aiData.choices[0].message.content);

    const insertedCards = [];
    for (const card of generated.flashcards) {
      const result = await sql`
        INSERT INTO flashcards (course_id, question, answer)
        VALUES (${id}, ${card.question}, ${card.answer})
        RETURNING *
      `;
      insertedCards.push(result[0]);
    }

    return Response.json({ flashcards: insertedCards });
  } catch (err) {
    console.error("POST /api/ai/flashcards/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
