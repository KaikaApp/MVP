import { PublicProfileView } from "@/components/profile/public-profile-view";

export default async function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PublicProfileView key={id} userId={id} />;
}
