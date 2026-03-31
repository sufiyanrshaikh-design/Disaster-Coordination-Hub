import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateZone, useListNgos, getListZonesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, MapPin, CheckCircle2, Navigation } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

// Need to use search params manual parsing since wouter's useSearch isn't ideal here
function useQuery() {
  return new URLSearchParams(window.location.search);
}

const formSchema = z.object({
  ngoId: z.coerce.number().min(1, "Please select an organization"),
  name: z.string().min(2, "Zone name must be at least 2 characters."),
  disasterType: z.string().min(1, "Please select a disaster type"),
  status: z.string().min(1, "Please select an initial status"),
  centerLat: z.coerce.number().min(-90).max(90),
  centerLng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(0.1, "Radius must be at least 0.1 km"),
  populationAffected: z.coerce.number().optional().or(z.literal("")),
  description: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function ZoneClaim() {
  const [, setLocation] = useLocation();
  const query = useQuery();
  const prefillNgoId = query.get("ngoId");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createZone = useCreateZone();
  const { data: ngos, isLoading: loadingNgos } = useListNgos();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ngoId: prefillNgoId ? Number(prefillNgoId) : 0,
      name: "",
      disasterType: "",
      status: "active",
      centerLat: 0,
      centerLng: 0,
      radiusKm: 10,
      populationAffected: "",
      description: "",
      notes: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    const dataToSubmit = {
      ...values,
      populationAffected: values.populationAffected === "" ? null : Number(values.populationAffected),
      description: values.description === "" ? null : values.description,
      notes: values.notes === "" ? null : values.notes,
    };

    createZone.mutate({ data: dataToSubmit }, {
      onSuccess: (data) => {
        toast({
          title: "Zone Claimed Successfully",
          description: `${data.name} is now registered on the coordination map.`,
        });
        queryClient.invalidateQueries({ queryKey: getListZonesQueryKey() });
        setLocation(`/zones/${data.id}`);
      },
      onError: (error) => {
        toast({
          title: "Failed to Claim Zone",
          description: error.error || "An unexpected error occurred.",
          variant: "destructive",
        });
      }
    });
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        form.setValue("centerLat", Number(position.coords.latitude.toFixed(6)));
        form.setValue("centerLng", Number(position.coords.longitude.toFixed(6)));
      }, (error) => {
        toast({ title: "Location Error", description: error.message, variant: "destructive" });
      });
    } else {
      toast({ title: "Not Supported", description: "Geolocation is not supported by this browser.", variant: "destructive" });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full">
          <Link href="/zones"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Claim Operational Zone</h1>
          <p className="text-muted-foreground text-sm">Register a new geographical area under NGO management.</p>
        </div>
      </div>

      <Card className="shadow-sm border-border">
        <CardHeader className="bg-muted/20 border-b pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Zone Details
          </CardTitle>
          <CardDescription>Define the scope, location, and nature of the emergency operation.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="ngoId"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="font-semibold">Operating Organization *</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(Number(val))} 
                        defaultValue={field.value ? field.value.toString() : ""}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-background">
                            <SelectValue placeholder="Select an NGO" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {loadingNgos ? (
                            <SelectItem value="loading" disabled>Loading organizations...</SelectItem>
                          ) : ngos?.map((ngo) => (
                            <SelectItem key={ngo.id} value={ngo.id.toString()}>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ngo.color }}></div>
                                {ngo.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Zone Identifier Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Sector 4 - North Valley" className="bg-background" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="disasterType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Event Type *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-background">
                              <SelectValue placeholder="Type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="earthquake">Earthquake</SelectItem>
                            <SelectItem value="flood">Flood</SelectItem>
                            <SelectItem value="hurricane">Hurricane / Typhoon</SelectItem>
                            <SelectItem value="conflict">Conflict / War</SelectItem>
                            <SelectItem value="drought">Drought</SelectItem>
                            <SelectItem value="fire">Wildfire</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold">Initial Status *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-background">
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="active">Active Operation</SelectItem>
                            <SelectItem value="monitoring">Monitoring Only</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="md:col-span-2 border rounded-md p-4 bg-muted/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Navigation className="h-4 w-4 text-primary" /> Geographical Center
                    </h3>
                    <Button type="button" variant="outline" size="sm" onClick={handleGetLocation}>
                      Use Current Location
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="centerLat"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Latitude *</FormLabel>
                          <FormControl>
                            <Input type="number" step="any" placeholder="0.000000" className="font-mono bg-background" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="centerLng"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Longitude *</FormLabel>
                          <FormControl>
                            <Input type="number" step="any" placeholder="0.000000" className="font-mono bg-background" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="radiusKm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Radius (km) *</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" min="0.1" placeholder="10.0" className="bg-background" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="populationAffected"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Est. Population Affected</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 50000" className="bg-background" {...field} />
                      </FormControl>
                      <FormDescription>Estimated number of people in the zone.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="font-semibold">Zone Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Provide context about the specific impact and needs in this zone..." 
                          className="min-h-[80px] resize-none bg-background" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="font-semibold">Operational Notes (Internal)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Logistics issues, security concerns, or internal coordination notes..." 
                          className="min-h-[80px] resize-none bg-background" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t">
                <Button type="button" variant="outline" onClick={() => setLocation("/zones")}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createZone.isPending} className="min-w-[140px]">
                  {createZone.isPending ? "Claiming..." : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Claim Zone
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
