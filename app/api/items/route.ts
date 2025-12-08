import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query("SELECT * FROM items ORDER BY id DESC");
    return NextResponse.json(rows);
  } catch (err: any) {
    console.error("🚨 MYSQL ERROR:", err.message || err);
    return new NextResponse("Database fetch error", { status: 500 });
  }
}



// CREATE item
export async function POST(req: Request) {
  try {
    const { title, type, genre, release_year } = await req.json();
    await db.query(
      "INSERT INTO items (title, type, genre, release_year) VALUES (?, ?, ?, ?)",
      [title, type, genre, release_year]
    );
    return new NextResponse("Item created", { status: 201 });
  } catch (err) {
    console.error(err);
    return new NextResponse("Failed to create", { status: 500 });
  }
}

// UPDATE item
export async function PUT(req: Request) {
  try {
    const { id, title, type, genre, release_year } = await req.json();
    await db.query(
      "UPDATE items SET title=?, type=?, genre=?, release_year=? WHERE id=?",
      [title, type, genre, release_year, id]
    );
    return new NextResponse("Item updated", { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse("Failed to update", { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();

    await db.query("DELETE FROM items WHERE id=?", [id]);

    return new NextResponse("Item deleted", { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse("Failed to delete", { status: 500 });
  }
}

console.log("Connecting to MySQL with:", {
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  database: process.env.MYSQL_DATABASE,
});
