import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

function extractYouTubeVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  
  return null;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    
    let query;
    if (category && category !== 'All') {
      query = sql`
        SELECT c.*, u.name as teacher_name 
        FROM courses c 
        LEFT JOIN users u ON c.teacher_id = u.id
        WHERE c.category = ${category}
        ORDER BY c.created_at DESC
      `;
    } else {
      query = sql`
        SELECT c.*, u.name as teacher_name 
        FROM courses c 
        LEFT JOIN users u ON c.teacher_id = u.id
        ORDER BY c.created_at DESC
      `;
    }
    
    const courses = await query;
    return Response.json({ courses });
  } catch (err) {
    console.error("GET /api/courses error", err);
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

    if (!userProfile.length || userProfile[0].role !== 'teacher') {
      return Response.json({ error: "Only teachers can create courses" }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, category, youtube_url, duration_minutes, difficulty } = body;

    if (!title || !youtube_url || !category) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const videoId = extractYouTubeVideoId(youtube_url);
    if (!videoId) {
      return Response.json({ error: "Invalid YouTube URL" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO courses (title, description, category, youtube_url, youtube_video_id, teacher_id, duration_minutes, difficulty)
      VALUES (${title}, ${description || ''}, ${category}, ${youtube_url}, ${videoId}, ${userProfile[0].id}, ${duration_minutes || null}, ${difficulty || 'Beginner'})
      RETURNING *
    `;

    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("POST /api/courses error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
