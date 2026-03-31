import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useListNgos, useClaimArea, getListAreasQueryKey, getGetStatsQueryKey, getGetPriorityAreasQueryKey, getGetAreaQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export function ClaimAreaModal({ areaId, open, onOpenChange }: { areaId: number | null, open: boolean, onOpenChange: (open: boolean) => void }) {
  const { data: ngos } = useListNgos();
  const [ngoId, setNgoId] = useState<string>("");
  const claimArea = useClaimArea();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleClaim = () => {
    if (!areaId || !ngoId) return;
    claimArea.mutate({ data: { areaId, ngoId: parseInt(ngoId, 10) } }, {
      onSuccess: (res) => {
        toast({ title: "Area Claimed", description: res.warning ? `Claimed, but: ${res.warning}` : "Successfully claimed area." });
        queryClient.invalidateQueries({ queryKey: getListAreasQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPriorityAreasQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAreaQueryKey(areaId) });
        onOpenChange(false);
        setNgoId("");
      },
      onError: (err) => {
        toast({ title: "Error", description: err.error || "Failed to claim area.", variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Claim Disaster Area</DialogTitle>
          <DialogDescription>Select an NGO to deploy to this area.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Select value={ngoId} onValueChange={setNgoId}>
            <SelectTrigger>
              <SelectValue placeholder="Select an NGO" />
            </SelectTrigger>
            <SelectContent>
              {ngos?.map(ngo => (
                <SelectItem key={ngo.id} value={ngo.id.toString()}>{ngo.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleClaim} className="w-full" disabled={!ngoId || claimArea.isPending}>
            {claimArea.isPending ? "Claiming..." : "Submit Claim"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}