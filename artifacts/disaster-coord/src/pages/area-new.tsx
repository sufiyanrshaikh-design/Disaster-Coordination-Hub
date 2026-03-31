import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateArea, getListAreasQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Map } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  latitude: z.coerce.number().min(-90).max(90, "Latitude must be between -90 and 90."),
  longitude: z.coerce.number().min(-180).max(180, "Longitude must be between -180 and 180."),
  population: z.coerce.number().min(1, "Population must be at least 1."),
  disasterType: z.string().min(2, "Please specify the disaster type."),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function AreaNewPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createArea = useCreateArea();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      latitude: 0,
      longitude: 0,
      population: 1000,
      disasterType: "",
      description: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    const dataToSubmit = {
      ...values,
      description: values.description || null,
    };

    createArea.mutate({ data: dataToSubmit }, {
      onSuccess: (data) => {
        toast({
          title: "Area Added",
          description: `${data.name} has been added successfully.`,
        });
        queryClient.invalidateQueries({ queryKey: getListAreasQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        setLocation("/areas");
      },
      onError: (error) => {
        toast({
          title: "Failed to Add Area",
          description: error.error || "An unexpected error occurred.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon" className="h-8 w-8 rounded-full">
          <Link href="/areas"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Add Disaster Area</h1>
          <p className="text-muted-foreground text-sm">Register a new affected zone for coordination.</p>
        </div>
      </div>

      <Card className="shadow-sm border-border">
        <CardHeader className="bg-muted/20 border-b">
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5 text-primary" />
            Zone Details
          </CardTitle>
          <CardDescription>Enter geographic and demographic data for the affected area.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Area Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. North Valley District" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Latitude</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.000001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Longitude</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.000001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="disasterType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Disaster Type</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Flood, Earthquake" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="population"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Affected Population</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Description / Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional details about the situation..." 
                        className="resize-none min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 flex justify-end gap-3 border-t">
                <Button asChild variant="outline">
                  <Link href="/areas">Cancel</Link>
                </Button>
                <Button type="submit" disabled={createArea.isPending}>
                  {createArea.isPending ? "Adding..." : "Add Area"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}