import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateNgo } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, CheckCircle2, ShieldPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListNgosQueryKey } from "@workspace/api-client-react";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  contactEmail: z.string().email("Please enter a valid email address."),
  contactPhone: z.string().optional(),
  focusAreas: z.string().min(5, "Please list main focus areas (e.g. Medical, Shelter)."),
  description: z.string().optional(),
  website: z.string().url("Please enter a valid URL including http:// or https://").optional().or(z.literal("")),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/i, "Must be a valid hex color code."),
});

type FormValues = z.infer<typeof formSchema>;

const PRESET_COLORS = [
  "#2563eb", "#3b82f6", "#0284c7", "#0d9488", "#059669", 
  "#16a34a", "#65a30d", "#ca8a04", "#d97706", "#ea580c", 
  "#e11d48", "#be123c", "#9f1239", "#7e22ce", "#6b21a8"
];

export default function NgoRegister() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createNgo = useCreateNgo();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      contactEmail: "",
      contactPhone: "",
      focusAreas: "",
      description: "",
      website: "",
      color: PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)],
    },
  });

  const onSubmit = (values: FormValues) => {
    // Convert empty string website to null for the API
    const dataToSubmit = {
      ...values,
      website: values.website === "" ? null : values.website,
      contactPhone: values.contactPhone === "" ? null : values.contactPhone,
      description: values.description === "" ? null : values.description,
    };

    createNgo.mutate({ data: dataToSubmit }, {
      onSuccess: (data) => {
        toast({
          title: "NGO Registered Successfully",
          description: `${data.name} has been added to the registry.`,
        });
        queryClient.invalidateQueries({ queryKey: getListNgosQueryKey() });
        setLocation(`/ngos/${data.id}`);
      },
      onError: (error) => {
        toast({
          title: "Registration Failed",
          description: error.error || "An unexpected error occurred.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full">
          <Link href="/ngos"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Register New NGO</h1>
          <p className="text-muted-foreground text-sm">Add a responding organization to the command center database.</p>
        </div>
      </div>

      <Card className="shadow-sm border-border">
        <CardHeader className="bg-muted/20 border-b pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShieldPlus className="h-5 w-5 text-primary" />
            Organization Details
          </CardTitle>
          <CardDescription>Enter the official details for the participating NGO.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="font-semibold">Organization Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Global Relief Initiative" className="bg-background" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Primary Contact Email *</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="coordinator@ngo.org" className="bg-background" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Emergency Phone</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="+1 (555) 000-0000" className="bg-background" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="focusAreas"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="font-semibold">Primary Focus Areas *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Medical, Clean Water, Shelter, Search & Rescue" className="bg-background" {...field} />
                      </FormControl>
                      <FormDescription>Comma-separated list of capabilities.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel className="font-semibold">Operational Summary</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief description of the organization's capacities and resources..." 
                          className="min-h-[100px] resize-none bg-background" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Website</FormLabel>
                      <FormControl>
                        <Input type="url" placeholder="https://www.ngo.org" className="bg-background" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Map Marker Color *</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-3">
                          <Input 
                            type="color" 
                            className="w-12 h-10 p-1 cursor-pointer bg-background" 
                            {...field} 
                          />
                          <Input 
                            type="text" 
                            className="flex-1 font-mono uppercase bg-background" 
                            {...field} 
                            onChange={(e) => {
                              // Ensure # prefix
                              let val = e.target.value;
                              if (!val.startsWith('#') && val.length > 0) val = '#' + val;
                              field.onChange(val);
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormDescription>Used to identify the NGO on the coordination map.</FormDescription>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {PRESET_COLORS.map(color => (
                          <div 
                            key={color}
                            className={`w-6 h-6 rounded-full cursor-pointer border shadow-sm transition-transform hover:scale-110 ${field.value === color ? 'ring-2 ring-primary ring-offset-2' : 'border-black/10'}`}
                            style={{ backgroundColor: color }}
                            onClick={() => field.onChange(color)}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t">
                <Button type="button" variant="outline" onClick={() => setLocation("/ngos")}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createNgo.isPending} className="min-w-[140px]">
                  {createNgo.isPending ? "Registering..." : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Register NGO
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
