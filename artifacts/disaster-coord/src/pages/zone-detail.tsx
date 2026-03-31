import { useParams, Link, useLocation } from "wouter";
import { useGetZone, getGetZoneQueryKey, useDeleteZone, useUpdateZone, getListZonesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { CoverageMap } from "@/components/map";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ArrowLeft, MapPin, Trash2, Edit, AlertTriangle, Users, Calendar, ActivitySquare, Edit2, Navigation } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";

export default function ZoneDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: zone, isLoading: loadingZone } = useGetZone(id, {
    query: { enabled: !!id, queryKey: getGetZoneQueryKey(id) }
  });

  const deleteMutation = useDeleteZone();
  const updateMutation = useUpdateZone();

  const handleDelete = () => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Zone removed successfully" });
        queryClient.invalidateQueries({ queryKey: getListZonesQueryKey() });
        setLocation("/zones");
      },
      onError: (error) => {
        toast({ title: "Failed to remove zone", description: error.error, variant: "destructive" });
      }
    });
  };

  const handleStatusChange = (newStatus: string) => {
    updateMutation.mutate({ id, data: { status: newStatus } }, {
      onSuccess: (data) => {
        toast({ title: "Status updated", description: `Zone is now marked as ${newStatus}.` });
        queryClient.setQueryData(getGetZoneQueryKey(id), data);
        queryClient.invalidateQueries({ queryKey: getListZonesQueryKey() });
      }
    });
  };

  if (loadingZone) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Card><CardContent className="h-96 pt-6"><Skeleton className="h-full w-full" /></CardContent></Card>
      </div>
    );
  }

  if (!zone) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-muted-foreground">Zone Not Found</h2>
        <Button asChild className="mt-4" variant="outline"><Link href="/zones">Back to Zones</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full flex-shrink-0">
            <Link href="/zones"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight text-primary">{zone.name}</h1>
              <StatusBadge status={zone.status} />
              <div className="text-xs font-semibold uppercase tracking-widest bg-muted px-2 py-1 rounded text-muted-foreground border">
                {zone.disasterType}
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
              Managed by <Link href={`/ngos/${zone.ngoId}`} className="font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: zone.ngoColor }}></span>
                {zone.ngoName}
              </Link>
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 self-start md:self-auto">
          <Select value={zone.status} onValueChange={handleStatusChange} disabled={updateMutation.isPending}>
            <SelectTrigger className="w-[140px] font-medium border-primary/20">
              <SelectValue placeholder="Update Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="monitoring">Monitoring</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="abandoned">Abandoned</SelectItem>
            </SelectContent>
          </Select>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="icon" className="text-destructive border-destructive/20 hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Release this zone?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove the zone claim permanently. Only do this if the zone was created in error.
                  If operations have ceased, update the status to "Completed" or "Abandoned" instead.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete Claim
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-border overflow-hidden h-full flex flex-col">
            <CardHeader className="bg-muted/20 border-b pb-4 px-4 py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  Tactical Map
                </CardTitle>
                <div className="text-xs font-mono bg-background border px-2 py-1 rounded text-muted-foreground flex items-center gap-2 shadow-sm">
                  <Navigation className="h-3 w-3" />
                  {zone.centerLat}, {zone.centerLng}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 relative min-h-[500px]">
              <CoverageMap zones={[zone]} zoom={11} height="100%" />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm border-border">
            <CardHeader className="bg-muted/20 border-b pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <ActivitySquare className="h-5 w-5 text-primary" />
                Operational Intel
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/30 p-3 rounded-lg border">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-semibold flex items-center gap-1.5">
                    <ActivitySquare className="h-3.5 w-3.5" /> Radius
                  </div>
                  <div className="text-xl font-bold">{zone.radiusKm} <span className="text-sm font-normal text-muted-foreground">km</span></div>
                </div>
                <div className="bg-muted/30 p-3 rounded-lg border border-l-4 border-l-chart-3">
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 font-semibold flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-chart-3" /> Population
                  </div>
                  <div className="text-xl font-bold">{zone.populationAffected ? zone.populationAffected.toLocaleString() : "Unknown"}</div>
                </div>
              </div>

              {zone.description && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Situation Overview</h4>
                  <div className="text-sm bg-muted/20 p-4 rounded-md border text-foreground/90 leading-relaxed">
                    {zone.description}
                  </div>
                </div>
              )}

              {zone.notes && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Internal Notes</h4>
                  <div className="text-sm bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200/80 p-4 rounded-md border border-amber-200 dark:border-amber-900/50 leading-relaxed">
                    {zone.notes}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Created</span>
                  <span>{format(new Date(zone.createdAt), "MMM d, yyyy HH:mm")}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5"><ActivitySquare className="h-3 w-3" /> Last Updated</span>
                  <span>{format(new Date(zone.updatedAt), "MMM d, yyyy HH:mm")}</span>
                </div>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
