type Alignment = "aligned" | "transitioning" | "misaligned" | "unknown";

interface AlignmentBadgeProps {
  alignment: Alignment;
}

const styleMap: Record<Alignment, string> = {
  aligned: "bg-green-100 text-green-800",
  transitioning: "bg-amber-100 text-amber-800",
  misaligned: "bg-red-100 text-red-800",
  unknown: "bg-gray-100 text-gray-500",
};

export default function AlignmentBadge({ alignment }: AlignmentBadgeProps) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${styleMap[alignment]}`}>
      {alignment}
    </span>
  );
}
