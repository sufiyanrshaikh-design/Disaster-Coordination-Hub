import { useState } from "react";
import { Link } from "wouter";
import { useListZones, useListNgos } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, MapPin, ActivitySquare, AlertTriangle, ExternalLink, Filter } from "lucide-react";
import { format } from "date-fns";

export default function Zones() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [ngoFilter, setNgoFilter] = useState<string>("all");

  const { data: zones, isLoading: loadingZones } = useListZones(
    statusFilter !== "all" || ngoFilter !== "all" 
      ? { 
          ...(statusFilter !== "all" && { status: statusFilter }),
          ...(ngoFilter !== "all" && { ngoId: Number(ngoFilter) })
        }
      : undefined
  );
  
  const { data: ngos } = useListNgos();

  const filteredZones = zones?.filter((zone) => 
    zone.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    zone.disasterType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Zone Claims</h1>
          <p className="text-muted-foreground">Monitor and coordinate geographical operational areas.</p>
        </div>
        <Button asChild>
          <Link href="/zones/claim">
            <Plus className="mr-2 h-4 w-4" />
            Claim Zone
          </Link>
        </Button>
      </div>

      <Card className="shadow-sm border-border overflow-hidden bg-card">
        <div className="p-4 border-b bg-muted/10 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search zones by name or disaster type..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] bg-background">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="monitoring">Monitoring</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="abandoned">Abandoned</SelectItem>
              </SelectContent>
            </Select>

            <Select value={ngoFilter} onValueChange={setNgoFilter}>
              <SelectTrigger className="w-[200px] bg-background">
                <SelectValue placeholder="Organization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Organizations</SelectItem>
                {ngos?.map(ngo => (
                  <SelectItem key={ngo.id} value={ngo.id.toString()}>{ngo.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold">Zone & Disaster</th>
                <th className="px-6 py-4 font-semibold">Organization</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Scale</th>
                <th className="px-6 py-4 font-semibold text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingZones ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="bg-card">
                    <td className="px-6 py-4"><Skeleton className="h-10 w-48" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-6 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-8 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-24 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredZones?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3">
                      <MapPin className="h-10 w-10 opacity-20" />
                      <p className="text-base">No zones found matching your filters.</p>
                      {(statusFilter !== 'all' || ngoFilter !== 'all' || searchTerm) && (
                        <Button variant="link" onClick={() => {
                          setSearchTerm("");
                          setStatusFilter("all");
                          setNgoFilter("all");
                        }}>Clear filters</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredZones?.map((zone) => (
                  <tr key={zone.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                          <Link href={`/zones/${zone.id}`}>{zone.name}</Link>
                          {zone.disasterType === "earthquake" || zone.disasterType === "flood" || zone.disasterType === "hurricane" ? (
                            <AlertTriangle className="h-3 w-3 text-destructive" />
                          ) : null}
                        </div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1 font-medium">
                          {zone.disasterType}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/ngos/${zone.ngoId}`} className="flex items-center gap-2 hover:underline hover:text-primary group/ngo">
                        <div 
                          className="w-3 h-3 rounded-full flex-shrink-0 shadow-sm border border-black/10" 
                          style={{ backgroundColor: zone.ngoColor }} 
                        />
                        <span className="font-medium truncate max-w-[200px]" title={zone.ngoName}>{zone.ngoName}</span>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={zone.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col text-xs">
                        <span className="font-semibold text-foreground text-sm">{zone.radiusKm} km <span className="text-muted-foreground text-xs font-normal">radius</span></span>
                        {zone.populationAffected ? (
                          <span className="text-muted-foreground mt-0.5">{zone.populationAffected.toLocaleString()} people</span>
                        ) : (
                          <span className="text-muted-foreground opacity-50 mt-0.5">Unknown pop.</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-xs text-muted-foreground">
                      {format(new Date(zone.updatedAt), "MMM d, HH:mm")}
                      <div className="mt-1">
                        <Button asChild variant="ghost" size="sm" className="h-6 px-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/zones/${zone.id}`}>Details</Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
