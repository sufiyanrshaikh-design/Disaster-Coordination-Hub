import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: string }) {
  if (status === "RED") {
    return <Badge className="bg-destructive text-destructive-foreground hover:bg-destructive/90 border-transparent font-bold">RED: HIGH PRIORITY</Badge>;
  }
  if (status === "YELLOW") {
    return <Badge className="bg-amber-500 text-white hover:bg-amber-600 border-transparent font-bold">YELLOW: PARTIAL</Badge>;
  }
  if (status === "GREEN") {
    return <Badge className="bg-green-500 text-white hover:bg-green-600 border-transparent font-bold">GREEN: COVERED</Badge>;
  }
  return <Badge variant="outline">{status}</Badge>;
}