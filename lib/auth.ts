import { getCurrentUser } from "@/lib/security";

export async function isAuthenticatedAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "admin";
}
