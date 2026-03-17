interface Props {
  baseline: string;
  challenger: string;
}

export function ContentDiff({ baseline, challenger }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <span className="text-xs text-zinc-500 block mb-1">Baseline</span>
        <pre className="bg-zinc-800 rounded-lg p-3 text-xs text-zinc-300 whitespace-pre-wrap overflow-auto max-h-48 font-mono">
          {baseline}
        </pre>
      </div>
      <div>
        <span className="text-xs text-zinc-500 block mb-1">Challenger</span>
        <pre className="bg-zinc-800 rounded-lg p-3 text-xs text-blue-300 whitespace-pre-wrap overflow-auto max-h-48 font-mono">
          {challenger}
        </pre>
      </div>
    </div>
  );
}
