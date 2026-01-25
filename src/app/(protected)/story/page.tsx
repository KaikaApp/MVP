import type { Metadata } from "next";
import StoryMode from "@/components/story/story-mode";

export const metadata: Metadata = {
  title: "Mode Story",
  description: "Un dialogue guidé pour revisiter ton histoire — enfance, adolescence, aujourd’hui.",
};

export default function StoryPage() {
  return <StoryMode />;
}






