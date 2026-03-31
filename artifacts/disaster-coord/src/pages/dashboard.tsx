import { Link } from "wouter";
import { useGetDashboardSummary, useGetZoneStatusBreakdown, useGetNgoActivity, useListZones } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoverageMap } from "@/components/map";
import { StatusBadge } from "@/components/status-badge";
import { Users, AlertTriangle, ShieldAlert, Activity, ArrowRight, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: statusBreakdown, isLoading: loadingStatus } = useGetZoneStatusBreakdown();
  const { data: activity, isLoading: loadingActivity } = useGetNgoActivity();
  const { data: zones = [], isLoading: loadingZones } = useListZones();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Command Center</h1>
          <p className="text-muted-foreground">Real-time overview of disaster response operations.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" className="border-primary/20 hover:bg-primary/5">
            <Link href="/ngos/register">Register NGO</Link>
          </Button>
          <Button asChild>
            <Link href="/zones/claim">Claim Zone</Link>
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Active NGOs</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-3xl font-bold">{summary?.activeNgos}</div>
                <p className="text-xs text-muted-foreground mt-1">Out of {summary?.totalNgos} total registered</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-chart-1 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Active Zones</CardTitle>
            <ShieldAlert className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-3xl font-bold">{summary?.activeZones}</div>
                <p className="text-xs text-muted-foreground mt-1">Out of {summary?.totalZones} total zones</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-chart-3 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pop. Covered</CardTitle>
            <HeartPulse className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-3xl font-bold">{summary?.totalPopulationCovered.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground mt-1">People in coverage areas</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-destructive shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Coverage Gaps</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-3xl font-bold">{summary?.coverageGaps}</div>
                <p className="text-xs text-muted-foreground mt-1">Identified critical gaps</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* Main Map */}
        <Card className="md:col-span-5 shadow-sm border-border overflow-hidden flex flex-col">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Live Coverage Map
            </CardTitle>
            <CardDescription>Real-time geographic distribution of NGO active zones.</CardDescription>
          </CardHeader>
          <CardContent className="p-0 flex-1 relative min-h-[500px]">
            {loadingZones ? (
              <div className="w-full h-full min-h-[500px] flex items-center justify-center bg-muted/20">
                <div className="flex flex-col items-center gap-2">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <span className="text-sm font-medium text-muted-foreground">Loading mapping data...</span>
                </div>
              </div>
            ) : (
              <CoverageMap zones={zones} height="100%" />
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          {/* Status Breakdown */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Zone Status</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingStatus ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : !statusBreakdown?.length ? (
                <div className="text-sm text-muted-foreground py-4 text-center">No zone data available.</div>
              ) : (
                <div className="space-y-4">
                  {statusBreakdown.map((status) => (
                    <div key={status.status} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={status.status} />
                      </div>
                      <span className="font-bold text-lg">{status.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top NGO Activity */}
          <Card className="shadow-sm flex-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Active NGOs</span>
                <Link href="/ngos" className="text-xs font-normal text-muted-foreground hover:text-primary flex items-center">
                  View all <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingActivity ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-1 flex-1">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !activity?.length ? (
                <div className="text-sm text-muted-foreground py-4 text-center">No active NGOs.</div>
              ) : (
                <div className="space-y-5">
                  {activity.slice(0, 5).map((ngo) => (
                    <div key={ngo.ngoId} className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0 mt-1 shadow-sm" 
                        style={{ backgroundColor: ngo.ngoColor || '#cbd5e1' }}
                      />
                      <div className="flex-1 min-w-0">
                        <Link href={`/ngos/${ngo.ngoId}`} className="text-sm font-semibold truncate hover:underline text-foreground block">
                          {ngo.ngoName}
                        </Link>
                        <p className="text-xs text-muted-foreground truncate">
                          {ngo.activeZones} active zones
                        </p>
                      </div>
                      <div className="text-xs font-medium text-right flex-shrink-0">
                        {ngo.populationCovered.toLocaleString()}<br/>
                        <span className="text-[10px] text-muted-foreground font-normal">covered</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
