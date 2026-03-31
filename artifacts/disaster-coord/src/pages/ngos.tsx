import { useState } from "react";
import { Link } from "wouter";
import { useListNgos } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Plus, Phone, Mail, Box } from "lucide-react";

export default function NgosPage() {
  const { data: ngos, isLoading } = useListNgos();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredNgos = ngos?.filter((ngo) => 
    ngo.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ngo.resources.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">NGO Registry</h1>
          <p className="text-muted-foreground mt-1">Manage and coordinate participating organizations.</p>
        </div>
        <Button asChild>
          <Link href="/ngos/register">
            <Plus className="mr-2 h-4 w-4" />
            Register NGO
          </Link>
        </Button>
      </div>

      <Card className="shadow-sm border-border overflow-hidden">
        <div className="p-4 border-b flex items-center gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search NGOs by name or resources..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b">
              <tr>
                <th className="px-6 py-4 font-semibold">Organization</th>
                <th className="px-6 py-4 font-semibold">Resources</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Claims</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-40" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-16" /></td>
                  </tr>
                ))
              ) : filteredNgos?.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 opacity-20" />
                      <p>No NGOs found matching your search.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredNgos?.map((ngo) => (
                  <tr key={ngo.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full shadow-sm flex-shrink-0" 
                          style={{ backgroundColor: ngo.color || "#ccc" }} 
                        />
                        <div className="font-bold text-foreground">
                          {ngo.name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2 text-muted-foreground">
                        <Box className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2 max-w-[250px]" title={ngo.resources}>{ngo.resources}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-muted-foreground">
                        <div className="flex items-center gap-2" title={ngo.contact}>
                          <Phone className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate max-w-[200px]">{ngo.contact}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-muted text-foreground font-semibold">
                        {ngo.claimCount}
                      </span>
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