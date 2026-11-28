import LostGame from "@/components/LostGame";

// Any unknown URL lands in the same game instead of a dead 404 screen.
export default function NotFound() {
  return <LostGame />;
}
