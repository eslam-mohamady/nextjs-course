import Image from "next/image";
import { Heart } from "lucide-react";

export default function Home() {
  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold text-brand">كتّابنا</h1>
      <p className="text-gray-600 dark:text-gray-300">مدونة بنبنيها مع بعض</p>
      <Image
        src="http://localhost:8000/hero.jpg"
        width={1200}
        height={600}
        alt="صورة رئيسية"
        priority
        className="mt-4 rounded-xl"
      />
      <Heart size={18} className="mt-4" />
    </main>
  );
}
