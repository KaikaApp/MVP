import type { Metadata } from "next";
import StoryMode from "@/components/story/story-mode";

export const metadata: Metadata = {
  title: "Mode Story",
  description: "Ton récit de vie guidé : 24 questions, de l'enfance à aujourd'hui.",
};

export default function StoryPage() {
  return <StoryMode />;
}
