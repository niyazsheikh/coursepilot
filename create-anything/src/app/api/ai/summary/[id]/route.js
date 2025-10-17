import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const summary = await sql`
      SELECT * FROM summary_notes WHERE course_id = ${id} LIMIT 1
    `;
    
    if (summary.length === 0) {
      return Response.json({ summary: null });
    }
    
    return Response.json({ summary: summary[0] });
  } catch (err) {
    console.error("GET /api/ai/summary/[id] error", err);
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
      SELECT * FROM summary_notes WHERE course_id = ${id} LIMIT 1
    `;

    if (existing.length > 0) {
      return Response.json({ summary: existing[0] });
    }

    const aiResponse = await fetch('/integrations/google-gemini-2-5-pro/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are an expert educator creating comprehensive summary notes. Generate detailed, well-structured notes that cover key concepts, important topics, and learning objectives.',
          },
          {
            role: 'user',
            content: `Create comprehensive summary notes for this course:
Title: ${course[0].title}
Description: ${course[0].description || 'No description'}
Category: ${course[0].category}
Difficulty: ${course[0].difficulty}
Duration: ${course[0].duration_minutes || 'N/A'} minutes

Write detailed summary notes (200-400 words) covering:
- Main topics and concepts
- Key takeaways
- Important points to remember
- Practical applications

Format the notes in a clear, organized manner with paragraphs.`,
          },
        ],
      }),
    });

    if (!aiResponse.ok) {
      throw new Error('AI generation failed');
    }

    const aiData = await aiResponse.json();
    const summaryContent = aiData.choices[0].message.content;

    const result = await sql`
      INSERT INTO summary_notes (course_id, content)
      VALUES (${id}, ${summaryContent})
      RETURNING *
    `;

    return Response.json({ summary: result[0] });
  } catch (err) {
    console.error("POST /api/ai/summary/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
