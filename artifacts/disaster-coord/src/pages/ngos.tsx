import { useState } from "react";
import { Link } from "wouter";
import { useListNgos } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Search, Plus, MapPin, Phone, Mail, Globe, ExternalLink } from "lucide-react";

export default function Ngos() {
  const { data: ngos, isLoading } = useListNgos();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredNgos = ngos?.filter((ngo) => 
    ngo.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ngo.focusAreas.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">NGO Registry</h1>
          <p className="text-muted-foreground">Manage and coordinate with all participating organizations.</p>
        </div>
        <Button asChild>
          <Link href="/ngos/register">
            <Plus className="mr-2 h-4 w-4" />
            Register NGO
          </Link>
        </Button>
      </div>

      <Card className="shadow-sm border-border overflow-hidden bg-card">
        <div className="p-4 border-b flex items-center gap-4 bg-muted/10">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search NGOs by name or focus area..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold">Organization</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Focus Areas</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="bg-card">
                    <td className="px-6 py-4"><Skeleton className="h-5 w-40" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-20" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-8 w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredNgos?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 opacity-20" />
                      <p>No NGOs found matching your search.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredNgos?.map((ngo) => (
                  <tr key={ngo.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm border border-black/10" 
                          style={{ backgroundColor: ngo.color }} 
                        />
                        <div>
                          <div className="font-bold text-foreground group-hover:text-primary transition-colors">
                            <Link href={`/ngos/${ngo.id}`}>{ngo.name}</Link>
                          </div>
                          {ngo.website && (
                            <a href={ngo.website} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 mt-0.5">
                              <Globe className="h-3 w-3" /> Website
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={ngo.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-[200px] truncate text-muted-foreground" title={ngo.focusAreas}>
                        {ngo.focusAreas}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-muted-foreground">
                        <div className="flex items-center gap-2" title={ngo.contactEmail}>
                          <Mail className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate max-w-[150px]">{ngo.contactEmail}</span>
                        </div>
                        {ngo.contactPhone && (
                          <div className="flex items-center gap-2" title={ngo.contactPhone}>
                            <Phone className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate max-w-[150px]">{ngo.contactPhone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button asChild variant="outline" size="sm" className="h-8">
                        <Link href={`/ngos/${ngo.id}`}>
                          View Profile <ExternalLink className="ml-2 h-3 w-3" />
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
    </div>
  );
}
