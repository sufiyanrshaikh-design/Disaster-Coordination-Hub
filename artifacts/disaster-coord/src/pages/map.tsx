import { useListAreas } from "@workspace/api-client-react";
import { CoverageMap } from "@/components/map";
import { Skeleton } from "@/components/ui/skeleton";
import { ClaimAreaModal } from "@/components/claim-area-modal";
import { useState } from "react";

export default function MapPage() {
  const { data: areas = [], isLoading } = useListAreas();
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);

  const handleClaimClick = (areaId: number) => {
    setSelectedAreaId(areaId);
    setClaimModalOpen(true);
  };

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen w-full flex flex-col">
      <div className="p-4 bg-background border-b z-10 flex-shrink-0 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Coverage Map</h1>
          <p className="text-sm text-muted-foreground">Interactive geographic view of all disaster areas and coverage.</p>
        </div>
      </div>
      <div className="flex-1 relative z-0">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-muted/20">
             <Skeleton className="w-16 h-16 rounded-full" />
          </div>
        ) : (
          <CoverageMap areas={areas} height="100%" onClaimClick={handleClaimClick} />
        )}
      </div>

      <ClaimAreaModal 
        open={claimModalOpen} 
        onOpenChange={setClaimModalOpen} 
        areaId={selectedAreaId} 
      />
    </div>
  );
}