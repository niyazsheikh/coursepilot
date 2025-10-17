import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (body.progress_percentage !== undefined) {
      updates.push(`progress_percentage = $${paramIndex++}`);
      values.push(body.progress_percentage);
    }

    if (body.completed !== undefined) {
      updates.push(`completed = $${paramIndex++}`);
      values.push(body.completed);
    }

    if (body.last_watched_at !== undefined) {
      updates.push(`last_watched_at = $${paramIndex++}`);
      values.push(body.last_watched_at);
    }

    if (updates.length === 0) {
      return Response.json({ error: "No valid fields to update" }, { status: 400 });
    }

    values.push(id);
    const query = `
      UPDATE enrollments 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await sql(query, values);

    if (body.completed && !result[0].completed) {
      const enrollment = await sql`SELECT student_id FROM enrollments WHERE id = ${id}`;
      if (enrollment.length > 0) {
        await sql`
          UPDATE users 
          SET xp_points = xp_points + 50 
          WHERE id = ${enrollment[0].student_id}
        `;
      }
    }

    return Response.json({ enrollment: result[0] });
  } catch (err) {
    console.error("PUT /api/enrollments/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
