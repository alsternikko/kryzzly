interface Props {
  category: string;
}

export function LoadingScreen({ category }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-20">
      <div className="relative">
        <div className="w-24 h-24 rounded-lego border-4 border-lego-yellow bg-lego-red shadow-lego-lg animate-bounce" />
        <div className="absolute -top-2 -right-2 w-24 h-24 rounded-lego border-4 border-lego-yellow bg-lego-blue shadow-lego animate-bounce"
             style={{ animationDelay: '0.15s' }} />
        <div className="absolute -top-4 -right-4 w-24 h-24 rounded-lego border-4 border-lego-yellow bg-lego-green shadow-lego animate-bounce"
             style={{ animationDelay: '0.3s' }} />
      </div>
      <div className="text-center mt-8">
        <h2 className="text-xl md:text-2xl font-black text-lego-black mb-2">
          Bygger ditt korsord...
        </h2>
        <p className="text-lego-black/50 font-bold">
          Tema: <span className="inline-block bg-lego-blue text-white px-3 py-0.5 rounded-full text-sm">{category}</span>
        </p>
        <p className="text-sm text-lego-black/30 mt-3 font-bold">
          Detta kan ta nagra sekunder
        </p>
      </div>
    </div>
  );
}
