import { useGetStats, useListAreas, useGetPriorityAreas } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CoverageMap } from "@/components/map";
import { ClaimAreaModal } from "@/components/claim-area-modal";
import { AlertTriangle, Users, MapPin, Activity, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: stats, isLoading: loadingStats } = useGetStats();
  const { data: areas = [], isLoading: loadingAreas } = useListAreas();
  const { data: priorityAreas = [], isLoading: loadingPriority } = useGetPriorityAreas();
  
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);

  const handleClaimClick = (areaId: number) => {
    setSelectedAreaId(areaId);
    setClaimModalOpen(true);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Command Center</h1>
        <p className="text-muted-foreground mt-1">Real-time overview of disaster coverage and NGO deployment.</p>
      </div>

      {stats?.highPriorityCount && stats.highPriorityCount > 0 ? (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle className="text-lg font-bold">URGENT: CRITICAL GAPS DETECTED</AlertTitle>
          <AlertDescription className="text-base font-medium">
            {stats.highPriorityCount} areas have NO NGO coverage. Coordinate immediately.
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Stats Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase">Total Areas</CardTitle>
            <MapPin className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-3xl font-bold">{stats?.totalAreas}</div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase">Active NGOs</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-3xl font-bold">{stats?.totalNgos}</div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase">Pop. Covered</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-3xl font-bold">{stats?.coveredPopulation.toLocaleString()}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">out of {stats?.totalPopulation.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase">Zone Status</CardTitle>
            <ShieldAlert className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-full" /> : (
              <div className="flex items-center gap-2 mt-1">
                <div className="flex flex-col items-center">
                  <div className="text-lg font-bold text-destructive">{stats?.redZones}</div>
                  <div className="w-8 h-1 bg-destructive rounded-full"></div>
                </div>
                <div className="flex flex-col items-center">
                  <div className="text-lg font-bold text-amber-500">{stats?.yellowZones}</div>
                  <div className="w-8 h-1 bg-amber-500 rounded-full"></div>
                </div>
                <div className="flex flex-col items-center">
                  <div className="text-lg font-bold text-green-500">{stats?.greenZones}</div>
                  <div className="w-8 h-1 bg-green-500 rounded-full"></div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle>Global Coverage Map</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 min-h-[500px]">
            {loadingAreas ? (
              <div className="w-full h-full flex items-center justify-center bg-muted/20">
                <Skeleton className="w-16 h-16 rounded-full" />
              </div>
            ) : (
              <CoverageMap areas={areas} height="100%" onClaimClick={handleClaimClick} />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>High Priority Areas</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/priority">View All</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            {loadingPriority ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : priorityAreas.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <ShieldAlert className="h-12 w-12 text-green-500 mb-4 opacity-50" />
                <h3 className="text-lg font-semibold text-foreground">All Clear</h3>
                <p className="text-sm text-muted-foreground mt-1">No high priority areas currently need coverage.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {priorityAreas.slice(0, 5).map(area => (
                  <div key={area.id} className="p-3 rounded-lg border border-destructive/20 bg-destructive/5 flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm">{area.name}</h4>
                        <p className="text-xs text-muted-foreground">{area.disasterType}</p>
                      </div>
                      <span className="text-xs font-semibold bg-destructive text-white px-2 py-0.5 rounded">RED</span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs">{area.population.toLocaleString()} pop.</span>
                      <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/50 hover:bg-destructive/10" onClick={() => handleClaimClick(area.id)}>
                        Claim
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ClaimAreaModal 
        open={claimModalOpen} 
        onOpenChange={setClaimModalOpen} 
        areaId={selectedAreaId} 
      />
    </div>
  );
}