import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { CHAT_PERSONALITIES, DEFAULT_FREQUENCY, MIN_FREQUENCY, MAX_FREQUENCY } from "@/lib/constants";
import type { PersonalityWeight } from "@/lib/types";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  frequency: number;
  onFrequencyChange: (frequency: number) => void;
  personalities: PersonalityWeight[];
  onPersonalitiesChange: (personalities: PersonalityWeight[]) => void;
}

export function SettingsDialog({
  open,
  onOpenChange,
  frequency,
  onFrequencyChange,
  personalities,
  onPersonalitiesChange,
}: SettingsDialogProps) {
  const [localFrequency, setLocalFrequency] = useState(frequency);
  const [localPersonalities, setLocalPersonalities] = useState(personalities);

  const handleSave = () => {
    onFrequencyChange(localFrequency);
    onPersonalitiesChange(localPersonalities);
    onOpenChange(false);
  };

  const handleReset = () => {
    setLocalFrequency(DEFAULT_FREQUENCY);
    setLocalPersonalities(
      CHAT_PERSONALITIES.map((p) => ({ id: p.id, weight: 50 }))
    );
  };

  const updatePersonalityWeight = (id: string, weight: number) => {
    setLocalPersonalities((prev) =>
      prev.map((p) => (p.id === id ? { ...p, weight } : p))
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chat Settings</DialogTitle>
          <DialogDescription>
            Customize chat message frequency and personality weights
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Message Frequency: {localFrequency}s
            </label>
            <Slider
              min={MIN_FREQUENCY}
              max={MAX_FREQUENCY}
              step={1}
              value={[localFrequency]}
              onValueChange={([value]) => setLocalFrequency(value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Time between AI-generated messages
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-3">Personality Weights</h3>
            <div className="space-y-4">
              {CHAT_PERSONALITIES.map((personality) => {
                const weight =
                  localPersonalities.find((p) => p.id === personality.id)
                    ?.weight || 0;
                return (
                  <div key={personality.id}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">
                        {personality.emoji} {personality.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {weight}%
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={100}
                      step={5}
                      value={[weight]}
                      onValueChange={([value]) =>
                        updatePersonalityWeight(personality.id, value)
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={handleReset}>
              Reset to Defaults
            </Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
