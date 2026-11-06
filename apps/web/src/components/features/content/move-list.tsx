/**
 * The full move list of a famous game, server-rendered: one list item per
 * move number (White's and Black's ply), every ply marked `data-ply` (the
 * SEO check counts them against SEO_PAGES `article.plies`).
 */
export function MoveList({ labels }: { labels: string[] }) {
  const rows: string[][] = [];
  for (let i = 0; i < labels.length; i += 2) rows.push(labels.slice(i, i + 2));
  return (
    <ol
      className="mt-4 grid list-none grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-6 gap-y-1.5 font-read text-[1.0625rem] text-ink-soft md:text-[1.125rem]"
      data-move-list
      data-plies={labels.length}
    >
      {rows.map((pair, i) => (
        <li className="flex gap-2 tabular-nums" key={i}>
          <span className="w-8 text-right text-pencil">{i + 1}.</span>
          {pair.map((san, j) => (
            <span
              className="min-w-[3.5rem] font-medium text-ink"
              data-ply={i * 2 + j + 1}
              key={j}
            >
              {san}
            </span>
          ))}
        </li>
      ))}
    </ol>
  );
}
