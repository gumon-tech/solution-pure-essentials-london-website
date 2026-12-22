import { closuresForBuild } from "@/lib/closures-data";
import { closureLabel } from "@/lib/hours-text";

/** Upcoming closures and changed hours under the hours table on /contact/ (data/closures.json). Nothing when there are none. */
export default function ClosuresList() {
  const list = closuresForBuild();
  if (list.length === 0) return null;
  return (
    <div id="closures" className="mt-4 text-sm text-cocoa">
      <h3 className="font-medium text-espresso">Upcoming changes</h3>
      <ul className="mt-1 space-y-1">
        {list.map((c) => (
          <li key={c.code} data-closure-row={c.code}>
            <span className="font-medium">{c.label}:</span> {closureLabel(c)}
          </li>
        ))}
      </ul>
    </div>
  );
}
