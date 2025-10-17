import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userProfile = await sql`
      SELECT id FROM users WHERE email = ${session.user.email} LIMIT 1
    `;

    if (!userProfile.length) {
      return Response.json({ enrollments: [] });
    }

    const enrollments = await sql`
      SELECT e.*, c.title, c.description, c.category, c.youtube_video_id, c.duration_minutes, c.difficulty
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = ${userProfile[0].id}
      ORDER BY e.enrolled_at DESC
    `;

    return Response.json({ enrollments });
  } catch (err) {
    console.error("GET /api/enrollments error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userProfile = await sql`
      SELECT id, role FROM users WHERE email = ${session.user.email} LIMIT 1
    `;

    if (!userProfile.length || userProfile[0].role !== 'student') {
      return Response.json({ error: "Only students can enroll in courses" }, { status: 403 });
    }

    const body = await request.json();
    const { course_id } = body;

    if (!course_id) {
      return Response.json({ error: "Missing course_id" }, { status: 400 });
    }

    const existing = await sql`
      SELECT id FROM enrollments 
      WHERE student_id = ${userProfile[0].id} AND course_id = ${course_id}
    `;

    if (existing.length > 0) {
      return Response.json({ error: "Already enrolled" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO enrollments (student_id, course_id, progress_percentage, completed)
      VALUES (${userProfile[0].id}, ${course_id}, 0, false)
      RETURNING *
    `;

    await sql`
      UPDATE users 
      SET xp_points = xp_points + 10 
      WHERE id = ${userProfile[0].id}
    `;

    return Response.json({ enrollment: result[0] });
  } catch (err) {
    console.error("POST /api/enrollments error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
