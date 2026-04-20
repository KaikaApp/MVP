"use client";

interface FloatingBlobsProps {
  variant?: "hero" | "section" | "subtle";
  className?: string;
}

export function FloatingBlobs({ variant = "section", className = "" }: FloatingBlobsProps) {
  const blobs = {
    hero: [
      { size: "w-96 h-96", color: "bg-rose-200/30", position: "top-0 -left-48" },
      { size: "w-80 h-80", color: "bg-lilas-200/25", position: "top-1/4 -right-40" },
      { size: "w-72 h-72", color: "bg-peach-200/20", position: "bottom-0 left-1/4" },
      { size: "w-64 h-64", color: "bg-lavender-200/20", position: "bottom-1/3 right-1/4" },
    ],
    section: [
      { size: "w-64 h-64", color: "bg-rose-200/20", position: "-top-32 -left-32" },
      { size: "w-48 h-48", color: "bg-lilas-200/15", position: "-bottom-24 -right-24" },
    ],
    subtle: [
      { size: "w-40 h-40", color: "bg-rose-100/15", position: "top-1/2 -left-20" },
      { size: "w-32 h-32", color: "bg-lilas-100/10", position: "bottom-1/4 -right-16" },
    ],
  };

  const currentBlobs = blobs[variant];

  const motionClass = ["animate-float", "animate-float-slow", "animate-float", "animate-float-slow"];
  const delays = ["delay-0", "delay-700", "delay-300", "delay-1000"];

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {currentBlobs.map((blob, index) => (
        <div
          key={index}
          className={`absolute rounded-full blur-3xl will-change-transform opacity-90 ${motionClass[index % motionClass.length]} ${delays[index % delays.length]} ${blob.size} ${blob.color} ${blob.position}`}
        />
      ))}
    </div>
  );
}
