import { useState } from "react";
import { Link } from "wouter";
import { useGetPriorityAreas } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { AlertTriangle, MapPin, Users } from "lucide-react";
import { ClaimAreaModal } from "@/components/claim-area-modal";

export default function PriorityPage() {
  const { data: priorityAreas, isLoading } = useGetPriorityAreas();
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);

  const handleClaimClick = (areaId: number) => {
    setSelectedAreaId(areaId);
    setClaimModalOpen(true);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary flex items-center gap-3">
            <AlertTriangle className="text-destructive h-8 w-8" />
            Priority Zones
          </h1>
          <p className="text-muted-foreground mt-1">High priority areas with critical gaps in NGO coverage.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : !priorityAreas || priorityAreas.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Users className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-foreground">No Priority Gaps</h3>
            <p className="text-muted-foreground mt-2 max-w-md">
              All registered disaster areas currently have at least some level of NGO coverage.
            </p>
            <Button asChild className="mt-6" variant="outline">
              <Link href="/areas">View All Areas</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {priorityAreas.map((area) => (
            <Card key={area.id} className="overflow-hidden border-destructive/40 shadow-sm transition-all hover:shadow-md">
              <div className="bg-destructive/5 border-b border-destructive/10 px-6 py-3 flex justify-between items-center">
                <StatusBadge status={area.status} />
                <span className="text-xs font-medium text-destructive">0 NGOs Deployed</span>
              </div>
              <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1 flex-1">
                  <h3 className="text-xl font-bold">
                    <Link href={`/areas/${area.id}`} className="hover:underline">{area.name}</Link>
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      {area.disasterType}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {area.population.toLocaleString()} affected
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      [{area.latitude.toFixed(2)}, {area.longitude.toFixed(2)}]
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-shrink-0 gap-3">
                  <Button variant="outline" asChild>
                    <Link href={`/areas/${area.id}`}>View Details</Link>
                  </Button>
                  <Button className="bg-destructive hover:bg-destructive/90 text-white" onClick={() => handleClaimClick(area.id)}>
                    Deploy NGO Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ClaimAreaModal 
        open={claimModalOpen} 
        onOpenChange={setClaimModalOpen} 
        areaId={selectedAreaId} 
      />
    </div>
  );
}