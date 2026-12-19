import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const input = req.nextUrl.searchParams.get("q")?.trim();

  if (!input) {
    return NextResponse.json(
      { error: "User ID atau Username kosong." },
      { status: 400 }
    );
  }

  try {
    let userId: number | null = /^\d+$/.test(input) ? Number(input) : null;

    if (!userId) {
      const lookupRes = await fetch(
        "https://users.roblox.com/v1/usernames/users",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            usernames: [input],
            excludeBannedUsers: false,
          }),
          cache: "no-store",
        }
      );

      if (!lookupRes.ok) {
        return NextResponse.json(
          { error: "Gagal menghubungi API Roblox." },
          { status: 502 }
        );
      }

      const lookupData = await lookupRes.json();
      userId = lookupData.data?.[0]?.id ?? null;

      if (!userId) {
        return NextResponse.json(
          { error: "Akun Roblox tidak ditemukan." },
          { status: 404 }
        );
      }
    }

    const [userRes, thumbRes] = await Promise.all([
      fetch(`https://users.roblox.com/v1/users/${userId}`, {
        cache: "no-store",
      }),
      fetch(
        `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=420x420&format=Png&isCircular=false`,
        { cache: "no-store" }
      ),
    ]);

    if (!userRes.ok) {
      return NextResponse.json(
        { error: "User ID tidak ditemukan." },
        { status: 404 }
      );
    }

    const user = await userRes.json();
    const thumb = thumbRes.ok ? await thumbRes.json() : null;

    return NextResponse.json({
      id: user.id,
      username: user.name,
      displayName: user.displayName,
      description: user.description || "",
      created: user.created,
      isBanned: Boolean(user.isBanned),
      avatarUrl: thumb?.data?.[0]?.imageUrl || "",
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat cek akun Roblox." },
      { status: 500 }
    );
  }
}