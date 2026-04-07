interface Props {
  category: string;
}

export function LoadingScreen({ category }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-20">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin" />
        <span className="absolute inset-0 flex items-center justify-center text-2xl">
          🧩
        </span>
      </div>
      <div className="text-center">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
          Skapar ditt korsord...
        </h2>
        <p className="text-gray-500">
          Tema: <span className="font-semibold text-purple-600">{category}</span>
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Detta kan ta några sekunder
        </p>
      </div>
    </div>
  );
}
