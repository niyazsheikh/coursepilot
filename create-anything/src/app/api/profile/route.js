import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await sql`
      SELECT id, email, name, role, xp_points, current_streak, longest_streak, level, last_activity_date
      FROM users WHERE email = ${session.user.email} LIMIT 1
    `;
    
    const user = rows?.[0] || null;
    return Response.json({ user });
  } catch (err) {
    console.error("GET /api/profile error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { role } = body || {};

    if (!role || !['student', 'teacher'].includes(role)) {
      return Response.json({ error: "Invalid role" }, { status: 400 });
    }

    const existing = await sql`
      SELECT id FROM users WHERE email = ${session.user.email} LIMIT 1
    `;

    if (existing.length > 0) {
      return Response.json({ error: "Profile already exists" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO users (email, name, role, xp_points, current_streak, longest_streak, level, last_activity_date)
      VALUES (${session.user.email}, ${session.user.name || 'User'}, ${role}, 0, 0, 0, 1, CURRENT_DATE)
      RETURNING id, email, name, role, xp_points, current_streak, longest_streak, level
    `;

    return Response.json({ user: result[0] });
  } catch (err) {
    console.error("POST /api/profile error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.email) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (body.xp_points !== undefined) {
      updates.push(`xp_points = $${paramIndex++}`);
      values.push(body.xp_points);
    }

    if (body.current_streak !== undefined) {
      updates.push(`current_streak = $${paramIndex++}`);
      values.push(body.current_streak);
    }

    if (body.longest_streak !== undefined) {
      updates.push(`longest_streak = $${paramIndex++}`);
      values.push(body.longest_streak);
    }

    if (body.level !== undefined) {
      updates.push(`level = $${paramIndex++}`);
      values.push(body.level);
    }

    if (body.last_activity_date !== undefined) {
      updates.push(`last_activity_date = $${paramIndex++}`);
      values.push(body.last_activity_date);
    }

    if (updates.length === 0) {
      return Response.json({ error: "No valid fields to update" }, { status: 400 });
    }

    values.push(session.user.email);
    const query = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE email = $${paramIndex}
      RETURNING id, email, name, role, xp_points, current_streak, longest_streak, level
    `;

    const result = await sql(query, values);
    return Response.json({ user: result[0] });
  } catch (err) {
    console.error("PUT /api/profile error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
