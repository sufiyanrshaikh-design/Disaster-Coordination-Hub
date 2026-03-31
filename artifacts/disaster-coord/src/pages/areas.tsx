import { useState } from "react";
import { Link } from "wouter";
import { useListAreas } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { Search, Plus, MapPin, Users, AlertTriangle, Eye } from "lucide-react";
import { ClaimAreaModal } from "@/components/claim-area-modal";

export default function AreasPage() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);

  const { data: areas, isLoading } = useListAreas({
    status: statusFilter === "ALL" ? undefined : statusFilter
  });

  const filteredAreas = areas?.filter((area) => 
    area.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    area.disasterType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleClaimClick = (areaId: number) => {
    setSelectedAreaId(areaId);
    setClaimModalOpen(true);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Disaster Areas</h1>
          <p className="text-muted-foreground mt-1">Manage affected zones and their coverage status.</p>
        </div>
        <Button asChild>
          <Link href="/areas/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Area
          </Link>
        </Button>
      </div>

      <Card className="shadow-sm border-border overflow-hidden">
        <div className="p-4 border-b flex flex-col md:flex-row items-center gap-4 bg-muted/20">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or disaster type..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="RED">Red (0 NGOs)</SelectItem>
                <SelectItem value="YELLOW">Yellow (1-2 NGOs)</SelectItem>
                <SelectItem value="GREEN">Green (3+ NGOs)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold">Area Name</th>
                <th className="px-6 py-4 font-semibold">Disaster Type</th>
                <th className="px-6 py-4 font-semibold">Population</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-40" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-28" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-8 w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredAreas?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 opacity-20" />
                      <p>No disaster areas found matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAreas?.map((area) => (
                  <tr key={area.id} className={`hover:bg-muted/30 transition-colors ${area.status === 'RED' ? 'bg-destructive/5' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="font-bold text-foreground">
                        <Link href={`/areas/${area.id}`} className="hover:underline">{area.name}</Link>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <MapPin className="h-3 w-3" />
                        [{area.latitude.toFixed(4)}, {area.longitude.toFixed(4)}]
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <AlertTriangle className="h-4 w-4" />
                        {area.disasterType}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-medium">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {area.population.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={area.status} />
                      <div className="text-xs text-muted-foreground mt-1">
                        {area.ngoCount} NGOs Deployed
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleClaimClick(area.id)}>
                        Claim
                      </Button>
                      <Button variant="secondary" size="sm" asChild>
                        <Link href={`/areas/${area.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ClaimAreaModal 
        open={claimModalOpen} 
        onOpenChange={setClaimModalOpen} 
        areaId={selectedAreaId} 
      />
    </div>
  );
}