import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const result = await sql`
      SELECT c.*, u.name as teacher_name 
      FROM courses c 
      LEFT JOIN users u ON c.teacher_id = u.id
      WHERE c.id = ${id}
      LIMIT 1
    `;
    
    if (result.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }
    
    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("GET /api/courses/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
