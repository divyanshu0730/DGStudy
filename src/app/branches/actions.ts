"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/guards";

// Chapter page ab static (cached) hai aur user ki bookmark/completed jankari
// browser se aati hai, isliye chapter page ko revalidate nahi karte (_path ab use nahi hota).
export async function toggleBookmark(chapterId: string, currentlyBookmarked: boolean, _path: string) {
  const { supabase, user } = await requireUser();

  if (currentlyBookmarked) {
    await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("chapter_id", chapterId);
  } else {
    await supabase.from("bookmarks").insert({ user_id: user.id, chapter_id: chapterId });
  }
  revalidatePath("/dashboard/bookmarks");
}

export async function toggleCompleted(chapterId: string, currentlyCompleted: boolean, _path: string) {
  const { supabase, user } = await requireUser();

  if (currentlyCompleted) {
    await supabase.from("progress").delete().eq("user_id", user.id).eq("chapter_id", chapterId);
  } else {
    await supabase
      .from("progress")
      .upsert(
        { user_id: user.id, chapter_id: chapterId, completed: true, completed_at: new Date().toISOString() },
        { onConflict: "user_id,chapter_id" }
      );
  }
  revalidatePath("/dashboard");
}