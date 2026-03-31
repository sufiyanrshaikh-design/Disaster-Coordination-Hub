import { useParams, Link, useLocation } from "wouter";
import { useGetNgo, getGetNgoQueryKey, useListZones, getListZonesQueryKey, useDeleteNgo } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { CoverageMap } from "@/components/map";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ArrowLeft, Mail, Phone, Globe, Calendar, MapPin, Building2, Trash2, Edit } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function NgoDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: ngo, isLoading: loadingNgo } = useGetNgo(id, {
    query: { enabled: !!id, queryKey: getGetNgoQueryKey(id) }
  });
  
  const { data: zones = [], isLoading: loadingZones } = useListZones(
    { ngoId: id },
    { query: { enabled: !!id, queryKey: getListZonesQueryKey({ ngoId: id }) } }
  );

  const deleteMutation = useDeleteNgo();

  const handleDelete = () => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "NGO deleted successfully" });
        setLocation("/ngos");
      },
      onError: (error) => {
        toast({ title: "Failed to delete NGO", description: error.error, variant: "destructive" });
      }
    });
  };

  if (loadingNgo) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Card><CardContent className="h-64 pt-6"><Skeleton className="h-full w-full" /></CardContent></Card>
      </div>
    );
  }

  if (!ngo) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-muted-foreground">NGO Not Found</h2>
        <Button asChild className="mt-4" variant="outline"><Link href="/ngos">Back to Registry</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full">
            <Link href="/ngos"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <div 
                className="w-4 h-4 rounded-full shadow-sm border border-black/10" 
                style={{ backgroundColor: ngo.color }} 
              />
              <h1 className="text-2xl font-bold tracking-tight text-primary">{ngo.name}</h1>
              <StatusBadge status={ngo.status} />
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/10">
                <Trash2 className="h-4 w-4 mr-2" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently remove {ngo.name} from the registry.
                  All associated zones will be marked as abandoned.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="shadow-sm border-border">
            <CardHeader className="bg-muted/20 border-b pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-5 text-sm">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">Focus Areas</h4>
                <p className="font-medium">{ngo.focusAreas}</p>
              </div>
              
              {ngo.description && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">Description</h4>
                  <p className="text-muted-foreground leading-relaxed">{ngo.description}</p>
                </div>
              )}

              <div className="pt-4 border-t space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${ngo.contactEmail}`} className="hover:underline hover:text-primary font-medium">{ngo.contactEmail}</a>
                </div>
                {ngo.contactPhone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <a href={`tel:${ngo.contactPhone}`} className="hover:underline hover:text-primary font-medium">{ngo.contactPhone}</a>
                  </div>
                )}
                {ngo.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <a href={ngo.website} target="_blank" rel="noreferrer" className="hover:underline hover:text-primary font-medium text-primary">
                      {new URL(ngo.website).hostname.replace('www.', '')}
                    </a>
                  </div>
                )}
              </div>
              
              <div className="pt-4 border-t">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Registered {format(new Date(ngo.createdAt), "MMM d, yyyy")}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-border overflow-hidden h-full flex flex-col">
            <CardHeader className="bg-muted/20 border-b pb-4 flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Claimed Coverage Zones
                </CardTitle>
                <CardDescription>Areas currently managed by {ngo.name}</CardDescription>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href={`/zones/claim?ngoId=${ngo.id}`}>Add Zone</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0 flex-1 relative min-h-[400px]">
              {loadingZones ? (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/10">
                  <Skeleton className="h-12 w-12 rounded-full" />
                </div>
              ) : zones.length > 0 ? (
                <div className="h-full flex flex-col">
                  <div className="flex-1 min-h-[300px]">
                    <CoverageMap zones={zones} height="100%" />
                  </div>
                  <div className="bg-background border-t p-4 max-h-[300px] overflow-y-auto">
                    <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wider">Active Operations ({zones.length})</h3>
                    <div className="space-y-2">
                      {zones.map(zone => (
                        <Link key={zone.id} href={`/zones/${zone.id}`} className="block">
                          <div className="p-3 rounded-md border bg-card hover:border-primary/50 hover:bg-muted/20 transition-all flex items-center justify-between group">
                            <div>
                              <div className="font-bold group-hover:text-primary transition-colors">{zone.name}</div>
                              <div className="text-xs text-muted-foreground capitalize flex items-center gap-2 mt-1">
                                <StatusBadge status={zone.status} />
                                <span>•</span>
                                <span>{zone.disasterType}</span>
                              </div>
                            </div>
                            <div className="text-right text-sm">
                              <div className="font-medium">{zone.populationAffected?.toLocaleString() || "Unknown"}</div>
                              <div className="text-xs text-muted-foreground">affected</div>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/10 p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <MapPin className="h-8 w-8 text-muted-foreground/50" />
                  </div>
                  <h3 className="text-lg font-semibold">No active zones</h3>
                  <p className="text-muted-foreground text-sm max-w-sm mt-1 mb-4">
                    This organization hasn't claimed any geographical zones yet. Claim a zone to update the coordination map.
                  </p>
                  <Button asChild>
                    <Link href={`/zones/claim?ngoId=${ngo.id}`}>Claim First Zone</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
