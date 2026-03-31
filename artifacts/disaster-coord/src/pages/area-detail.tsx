import { useParams, Link, useLocation } from "wouter";
import { useGetArea, useUnclaimArea, getListAreasQueryKey, getGetStatsQueryKey, getGetPriorityAreasQueryKey, getGetAreaQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { AlertTriangle, MapPin, Users, ArrowLeft, Trash2, Building2 } from "lucide-react";
import { ClaimAreaModal } from "@/components/claim-area-modal";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { CoverageMap } from "@/components/map";

export default function AreaDetailPage() {
  const params = useParams();
  const areaId = params.id ? parseInt(params.id, 10) : 0;
  const { data: area, isLoading } = useGetArea(areaId, { query: { enabled: !!areaId, queryKey: getGetAreaQueryKey(areaId) } });
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const unclaimArea = useUnclaimArea();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleUnclaim = (ngoId: number) => {
    if (!confirm("Are you sure you want to remove this NGO's coverage from the area? Coverage levels will drop.")) return;
    unclaimArea.mutate({ data: { areaId, ngoId } }, {
      onSuccess: () => {
        toast({ title: "Coverage Removed", description: "The NGO has been withdrawn from this area." });
        queryClient.invalidateQueries({ queryKey: getGetAreaQueryKey(areaId) });
        queryClient.invalidateQueries({ queryKey: getListAreasQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPriorityAreasQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.error || "Failed to unclaim area.", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-[400px] md:col-span-2" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    );
  }

  if (!area) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-bold">Area Not Found</h2>
        <Button asChild className="mt-4"><Link href="/areas">Back to Areas</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 mb-2">
        <Button asChild variant="outline" size="icon" className="h-8 w-8 rounded-full">
          <Link href="/areas"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-primary flex items-center gap-3">
            {area.name}
            <StatusBadge status={area.status} />
          </h1>
        </div>
        <Button onClick={() => setClaimModalOpen(true)}>
          Deploy NGO
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card className="shadow-sm border-border overflow-hidden">
            <div className="h-[400px] relative">
               <CoverageMap areas={[{ ...area, claims: undefined } as any]} height="100%" />
            </div>
            <div className="bg-card p-6 border-t flex flex-wrap gap-8">
              <div>
                <p className="text-sm font-semibold text-muted-foreground uppercase mb-1">Disaster Type</p>
                <div className="flex items-center gap-2 font-medium text-lg">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  {area.disasterType}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground uppercase mb-1">Population</p>
                <div className="flex items-center gap-2 font-medium text-lg">
                  <Users className="h-5 w-5 text-blue-500" />
                  {area.population.toLocaleString()}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground uppercase mb-1">Coordinates</p>
                <div className="flex items-center gap-2 font-medium text-lg">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  {area.latitude.toFixed(4)}, {area.longitude.toFixed(4)}
                </div>
              </div>
            </div>
            {area.description && (
              <div className="p-6 border-t bg-muted/10">
                <p className="text-sm font-semibold text-muted-foreground uppercase mb-2">Situation Description</p>
                <p className="text-foreground whitespace-pre-wrap">{area.description}</p>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm border-border h-full flex flex-col">
            <CardHeader className="bg-muted/20 border-b pb-4">
              <CardTitle className="text-lg flex items-center justify-between">
                <span>Deployed NGOs</span>
                <span className="bg-primary text-primary-foreground text-xs py-1 px-2 rounded-full font-bold">
                  {area.claims.length}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-auto">
              {area.claims.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                  <Building2 className="h-12 w-12 opacity-20 mb-3" />
                  <p>No NGOs are currently deployed to this area.</p>
                  <Button variant="outline" size="sm" className="mt-4" onClick={() => setClaimModalOpen(true)}>
                    Claim Now
                  </Button>
                </div>
              ) : (
                <div className="divide-y">
                  {area.claims.map((claim) => (
                    <div key={claim.id} className="p-4 hover:bg-muted/20 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: claim.ngoColor }}></div>
                          <span className="font-bold">{claim.ngoName}</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => handleUnclaim(claim.ngoId)}
                          disabled={unclaimArea.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1"><strong className="text-foreground">Contact:</strong> {claim.ngoContact}</p>
                      <p className="text-sm text-muted-foreground"><strong className="text-foreground">Resources:</strong> {claim.ngoResources}</p>
                      <p className="text-xs text-muted-foreground mt-3 pt-3 border-t">Claimed on {new Date(claim.claimedAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ClaimAreaModal 
        open={claimModalOpen} 
        onOpenChange={setClaimModalOpen} 
        areaId={areaId} 
      />
    </div>
  );
}